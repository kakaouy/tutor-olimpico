import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, stored: string | null | undefined): boolean {
  if (!stored) return false;
  const [salt, key] = stored.split(':');
  if (!salt || !key) return false;
  const hashBuffer = crypto.scryptSync(password, salt, 64);
  const keyBuffer = Buffer.from(key, 'hex');
  if (hashBuffer.length !== keyBuffer.length) return false;
  return crypto.timingSafeEqual(hashBuffer, keyBuffer);
}

async function obtenerDocenteConRol(
  supabaseAdmin: ReturnType<typeof getSupabaseAdmin>,
  docenteId: string
) {
  const { data, error } = await supabaseAdmin
    .from('docentes')
    .select('id, username, nombre_docente, email_docente, institucion, rol')
    .eq('id', docenteId)
    .maybeSingle();

  if (error || !data) return null;
  return data;
}

function formatearErrorDb(err: { message?: string; hint?: string; code?: string }): string {
  const partes = [err.message || 'Error en la base de datos'];
  if (err.code) partes.push(`código ${err.code}`);
  if (err.hint) partes.push(`sugerencia: ${err.hint}`);
  return partes.join(' · ');
}

function extraerRespuestasMultiples(solucionesPosibles: unknown) {
  if (!Array.isArray(solucionesPosibles)) return undefined;
  const bloque = solucionesPosibles.find(
    (item): item is { tipo?: string; items?: Array<{ valor?: string; unidad?: string }> } =>
      Boolean(item) &&
      typeof item === 'object' &&
      (item as { tipo?: string }).tipo === 'respuestas_multiples' &&
      Array.isArray((item as { items?: unknown }).items)
  );
  if (!bloque?.items) return undefined;
  const limpios = bloque.items
    .filter((r) => r && typeof r.valor === 'string' && r.valor.trim().length > 0)
    .map((r) => ({
      valor: r.valor!.trim(),
      unidad: typeof r.unidad === 'string' && r.unidad.trim() ? r.unidad.trim() : undefined,
    }));
  return limpios.length > 0 ? limpios : undefined;
}

function prepararSolucionesPosiblesConRespuestas(
  baseSoluciones: unknown[],
  respuestasMultiples: unknown
) {
  const sinBloquePrevio = baseSoluciones.filter(
    (item) =>
      !(
        item &&
        typeof item === 'object' &&
        (item as { tipo?: string }).tipo === 'respuestas_multiples'
      )
  );

  if (Array.isArray(respuestasMultiples) && respuestasMultiples.length > 0) {
    return [
      ...sinBloquePrevio,
      {
        tipo: 'respuestas_multiples',
        items: respuestasMultiples,
      },
    ];
  }

  return sinBloquePrevio;
}

function esIdFiltroSeguro(val: unknown): val is string {
  return typeof val === 'string' && /^[a-zA-Z0-9_-]{1,128}$/.test(val.trim());
}

export async function POST(req: NextRequest) {
  try {
    const supabaseAdmin = getSupabaseAdmin();

    let body: Record<string, unknown>;
    try {
      const parsed = await req.json();
      if (!parsed || typeof parsed !== 'object') {
        return NextResponse.json({ error: 'Cuerpo de petición inválido.' }, { status: 400 });
      }
      body = parsed as Record<string, unknown>;
    } catch {
      return NextResponse.json({ error: 'JSON inválido en la petición.' }, { status: 400 });
    }

    const accion = String(body.accion || '');

    // 1. REGISTRO DOCENTE
    if (accion === 'registro_docente') {
      const username = String(body.username || '').trim().toLowerCase();
      const password = String(body.password || '').trim();
      const nombreDocente = String(body.nombre_docente || '').trim();

      if (!username || username.length < 3 || password.length < 4 || !nombreDocente) {
        return NextResponse.json(
          { error: 'Completá usuario, contraseña (mín. 4 caracteres) y nombre.' },
          { status: 400 }
        );
      }

      const { data: existe } = await supabaseAdmin
        .from('docentes')
        .select('id')
        .ilike('username', username)
        .maybeSingle();

      if (existe) {
        return NextResponse.json({ error: 'Ese usuario docente ya existe.' }, { status: 409 });
      }

      const { data: nuevoDocente, error } = await supabaseAdmin
        .from('docentes')
        .insert({
          username,
          password_hash: hashPassword(password),
          nombre_docente: nombreDocente,
          email_docente:
            typeof body.email_docente === 'string' && body.email_docente.trim()
              ? body.email_docente.trim().toLowerCase()
              : null,
          institucion:
            typeof body.institucion === 'string' && body.institucion.trim()
              ? body.institucion.trim()
              : null,
          rol: 'docente',
        })
        .select('id, username, nombre_docente, email_docente, institucion, rol')
        .single();

      if (error) {
        return NextResponse.json({ error: formatearErrorDb(error) }, { status: 500 });
      }

      return NextResponse.json({ ok: true, docente: nuevoDocente });
    }

    // 2. LOGIN DOCENTE / SUPER-ADMIN
    if (accion === 'login_docente' || accion === 'login') {
      const username = String(body.username || '').trim().toLowerCase();
      const password = String(body.password || '').trim();

      if (!username) {
        return NextResponse.json(
          { error: 'Ingresá tu usuario docente.' },
          { status: 400 }
        );
      }

      const { data: doc } = await supabaseAdmin
        .from('docentes')
        .select('*')
        .ilike('username', username)
        .maybeSingle();

      if (!doc) {
        return NextResponse.json(
          { error: 'Usuario o contraseña de docente incorrectos.' },
          { status: 401 }
        );
      }

      const tieneHashScrypt =
        typeof doc.password_hash === 'string' && doc.password_hash.includes(':');
      const passwordValido = tieneHashScrypt
        ? verifyPassword(password, doc.password_hash)
        : !doc.password_hash || doc.password_hash === password;

      if (!passwordValido) {
        return NextResponse.json(
          { error: 'Usuario o contraseña de docente incorrectos.' },
          { status: 401 }
        );
      }

      const { password_hash: _passwordHash, ...docenteSeguro } = doc;
      void _passwordHash;

      return NextResponse.json({
        ok: true,
        docente: {
          ...docenteSeguro,
          rol: docenteSeguro.rol === 'super_admin' ? 'super_admin' : 'docente',
        },
      });
    }

    // 3. OBTENER DASHBOARD COMPLETO DEL DOCENTE
    if (accion === 'dashboard_docente') {
      const docenteId = String(body.docente_id || '').trim();
      if (!docenteId) {
        return NextResponse.json({ error: 'Falta docente_id.' }, { status: 400 });
      }

      const docenteActual = await obtenerDocenteConRol(supabaseAdmin, docenteId);

      const { data: clases } = await supabaseAdmin
        .from('clases_grupos')
        .select('*')
        .eq('docente_id', docenteId)
        .order('created_at', { ascending: false });

      const listaClases = clases || [];
      const claseIdsSeguros = listaClases
        .map((c) => String(c.id))
        .filter((id) => esIdFiltroSeguro(id));

      let queryNinos = supabaseAdmin
        .from('perfiles_exploradores')
        .select(
          'id, username, apodo_juego, nombre_nino, edad, grado_escolar, nivel_olimpiada, escuela_colegio, departamento_ciudad, docente_id, clase_id, ultima_conexion'
        );

      if (esIdFiltroSeguro(docenteId) && claseIdsSeguros.length > 0) {
        queryNinos = queryNinos.or(
          `docente_id.eq.${docenteId},clase_id.in.(${claseIdsSeguros.join(',')})`
        );
      } else {
        queryNinos = queryNinos.eq('docente_id', docenteId);
      }

      const { data: alumnos } = await queryNinos;
      const listaAlumnos = alumnos || [];
      const alumnoIds = listaAlumnos.map((a) => a.id);

      let intentos: unknown[] = [];
      let feedbacks: unknown[] = [];

      if (alumnoIds.length > 0) {
        const { data: hist } = await supabaseAdmin
          .from('historial_intentos')
          .select('*')
          .in('perfil_id', alumnoIds)
          .order('created_at', { ascending: false })
          .limit(200);
        intentos = hist || [];

        const { data: fb } = await supabaseAdmin
          .from('feedback_nino')
          .select('*')
          .in('perfil_id', alumnoIds)
          .order('created_at', { ascending: false })
          .limit(100);
        feedbacks = fb || [];
      }

      const { data: ejercicios } = await supabaseAdmin
        .from('ejercicios_personalizados')
        .select('*')
        .eq('docente_id', docenteId)
        .eq('activo', true)
        .order('created_at', { ascending: false });

      return NextResponse.json({
        ok: true,
        rol: docenteActual?.rol || 'docente',
        clases: listaClases,
        alumnos: listaAlumnos,
        intentos,
        feedbacks,
        ejercicios: ejercicios || [],
      });
    }

    // 4. CREAR CLASE EN UNA INSTITUCIÓN
    if (accion === 'crear_clase') {
      const docenteId = String(body.docente_id || '').trim();
      const nombreClase = String(body.nombre_clase || '').trim();
      const institucion = String(body.institucion || '').trim();

      if (!docenteId || !nombreClase || !institucion) {
        return NextResponse.json(
          { error: 'Completá docente, nombre de clase e institución.' },
          { status: 400 }
        );
      }

      const codigoVinculo =
        String(body.codigo_vinculo || '').trim().toUpperCase() ||
        `GURI-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;

      const { data: nuevaClase, error } = await supabaseAdmin
        .from('clases_grupos')
        .insert({
          docente_id: docenteId,
          nombre_clase: nombreClase,
          institucion,
          nivel_olimpiada: String(body.nivel_olimpiada || 'IC'),
          codigo_vinculo: codigoVinculo,
          tema_guiado:
            typeof body.tema_guiado === 'string' && body.tema_guiado.trim()
              ? body.tema_guiado.trim()
              : null,
          isla_guiada_id: body.isla_guiada_id ? Number(body.isla_guiada_id) : null,
        })
        .select('*')
        .single();

      if (error) {
        return NextResponse.json({ error: formatearErrorDb(error) }, { status: 500 });
      }

      return NextResponse.json({ ok: true, clase: nuevaClase });
    }

    // 5. GUIAR UN TEMA PARA UNA CLASE E INSTITUCIÓN
    if (accion === 'actualizar_tema_guiado') {
      const claseId = String(body.clase_id || '').trim();
      if (!claseId) {
        return NextResponse.json({ error: 'Falta clase_id.' }, { status: 400 });
      }

      const { data: actualizada, error } = await supabaseAdmin
        .from('clases_grupos')
        .update({
          tema_guiado:
            typeof body.tema_guiado === 'string' && body.tema_guiado.trim()
              ? body.tema_guiado.trim()
              : null,
          isla_guiada_id: body.isla_guiada_id ? Number(body.isla_guiada_id) : null,
        })
        .eq('id', claseId)
        .select('*')
        .single();

      if (error) {
        return NextResponse.json({ error: formatearErrorDb(error) }, { status: 500 });
      }

      return NextResponse.json({ ok: true, clase: actualizada });
    }

    // 6. VINCULAR O DESVINCULAR NIÑO A DOCENTE / CLASE (OPCIONAL)
    if (accion === 'vincular_nino') {
      const username = String(body.username || '').trim().toLowerCase();
      const docenteId = body.docente_id ? String(body.docente_id).trim() : null;
      const claseId = body.clase_id ? String(body.clase_id).trim() : null;

      const { data: nino } = await supabaseAdmin
        .from('perfiles_exploradores')
        .select('id, username, apodo_juego')
        .ilike('username', username)
        .maybeSingle();

      if (!nino) {
        return NextResponse.json(
          { error: `No se encontró ningún explorador con usuario "${username}".` },
          { status: 404 }
        );
      }

      const { error } = await supabaseAdmin
        .from('perfiles_exploradores')
        .update({
          docente_id: docenteId,
          clase_id: claseId,
        })
        .eq('id', nino.id);

      if (error) {
        return NextResponse.json({ error: formatearErrorDb(error) }, { status: 500 });
      }

      return NextResponse.json({ ok: true, nino });
    }

    if (accion === 'desvincular_nino') {
      const perfilId = String(body.perfil_id || '').trim();
      if (!perfilId) {
        return NextResponse.json({ error: 'Falta perfil_id.' }, { status: 400 });
      }

      await supabaseAdmin
        .from('perfiles_exploradores')
        .update({ docente_id: null, clase_id: null })
        .eq('id', perfilId);

      return NextResponse.json({ ok: true });
    }

    // 7. AGREGAR O QUITAR EJERCICIO PARA UNA CLASE E INSTITUCIÓN
    if (accion === 'guardar_ejercicio') {
      const docenteId = String(body.docente_id || '').trim();
      const tema = String(body.tema || '').trim();
      const accionEjercicio = String(body.accion_ejercicio || '').trim();

      if (!docenteId || !tema || !accionEjercicio) {
        return NextResponse.json(
          { error: 'Completá docente, tema y acción del ejercicio.' },
          { status: 400 }
        );
      }

      const { data: creado, error } = await supabaseAdmin
        .from('ejercicios_personalizados')
        .insert({
          docente_id: docenteId,
          clase_id: body.clase_id ? String(body.clase_id).trim() : null,
          institucion:
            typeof body.institucion === 'string' && body.institucion.trim()
              ? body.institucion.trim()
              : null,
          isla_id: Number(body.isla_id || 1),
          tema,
          accion_ejercicio: accionEjercicio,
          codigo_ejercicio_base:
            typeof body.codigo_ejercicio_base === 'string' && body.codigo_ejercicio_base.trim()
              ? body.codigo_ejercicio_base.trim()
              : null,
          titulo:
            typeof body.titulo === 'string' && body.titulo.trim()
              ? body.titulo.trim()
              : null,
          enunciado:
            typeof body.enunciado === 'string' && body.enunciado.trim()
              ? body.enunciado.trim()
              : null,
          respuesta_correcta:
            body.respuesta_correcta !== undefined && body.respuesta_correcta !== ''
              ? Number(body.respuesta_correcta)
              : null,
          unidad:
            typeof body.unidad === 'string' && body.unidad.trim()
              ? body.unidad.trim()
              : 'u',
          pista_1:
            typeof body.pista_1 === 'string' && body.pista_1.trim()
              ? body.pista_1.trim()
              : null,
          pista_2:
            typeof body.pista_2 === 'string' && body.pista_2.trim()
              ? body.pista_2.trim()
              : null,
          activo: true,
        })
        .select('*')
        .single();

      if (error) {
        return NextResponse.json({ error: formatearErrorDb(error) }, { status: 500 });
      }

      return NextResponse.json({ ok: true, ejercicio: creado });
    }

    if (accion === 'eliminar_ejercicio_custom') {
      const id = String(body.id || '').trim();
      await supabaseAdmin
        .from('ejercicios_personalizados')
        .update({ activo: false })
        .eq('id', id);
      return NextResponse.json({ ok: true });
    }

    // 8. LISTAR REPOSITORIO DE EJERCICIOS CON VISIBILIDAD, PERMISOS Y ESTADÍSTICAS
    if (accion === 'listar_repositorio') {
      const docenteSolicitanteId = String(body.docente_id || '').trim();
      const docenteActual = docenteSolicitanteId
        ? await obtenerDocenteConRol(supabaseAdmin, docenteSolicitanteId)
        : null;
      const esSuperAdmin = docenteActual
        ? docenteActual.rol === 'super_admin'
        : !docenteSolicitanteId && body.rol === 'super_admin';

      const { data: repo, error: errRepo } = await supabaseAdmin
        .from('repositorio_ejercicios')
        .select('*')
        .eq('activo', true)
        .order('created_at', { ascending: false });

      if (errRepo) {
        return NextResponse.json({ error: formatearErrorDb(errRepo) }, { status: 500 });
      }

      const { data: allIntentos } = await supabaseAdmin
        .from('historial_intentos')
        .select('id, ejercicio_repo_id, tema, pregunta_titulo, es_correcta');

      const { data: allFeedback } = await supabaseAdmin
        .from('feedback_nino')
        .select('id, tema, percepcion_dificultad');

      const ejerciciosVisibles = (repo || []).filter((ej) => {
        if (esSuperAdmin) return true;
        const esBaseOficial = ej.tipo_origen === 'base_oficial';
        const esPublicoComunidad = Boolean(ej.es_publico);
        const esPropio = Boolean(docenteSolicitanteId && ej.docente_id === docenteSolicitanteId);
        return esBaseOficial || esPublicoComunidad || esPropio;
      });

      const intentosList = allIntentos || [];
      const feedbackList = allFeedback || [];

      const enriquecidos = ejerciciosVisibles.map((ej) => {
        const intentosDelEj = intentosList.filter(
          (i) =>
            i.ejercicio_repo_id === ej.id ||
            (i.pregunta_titulo &&
              ej.titulo &&
              i.pregunta_titulo.trim().toLowerCase() === ej.titulo.trim().toLowerCase())
        );

        const totalVeces = Math.max(Number(ej.veces_realizado || 0), intentosDelEj.length);
        const totalBien = Math.max(
          Number(ej.veces_resuelto_bien || 0),
          intentosDelEj.filter((i) => i.es_correcta).length
        );
        const tasaBuenaResolucion =
          totalVeces > 0 ? Math.round((totalBien / totalVeces) * 100) : 0;

        let dificultadCalculada = ej.dificultad_declarada || 'Media';
        if (totalVeces >= 5) {
          if (tasaBuenaResolucion >= 75) dificultadCalculada = 'Baja (Accesible)';
          else if (tasaBuenaResolucion >= 45) dificultadCalculada = 'Media';
          else dificultadCalculada = 'Alta (Retadora)';
        }

        const feedbacksTema = feedbackList.filter(
          (f) =>
            f.tema &&
            ej.tema &&
            f.tema.toLowerCase().includes(ej.tema.toLowerCase().slice(0, 8))
        );
        const conteoDif = {
          facil: feedbacksTema.filter((f) => f.percepcion_dificultad === 'facil').length,
          justo: feedbacksTema.filter((f) => f.percepcion_dificultad === 'justo').length,
          dificil: feedbacksTema.filter((f) => f.percepcion_dificultad === 'dificil').length,
        };

        const esBaseOficial = ej.tipo_origen === 'base_oficial';
        const esPropio = Boolean(docenteSolicitanteId && ej.docente_id === docenteSolicitanteId);
        const puedeEditar = esSuperAdmin || (!esBaseOficial && esPropio);
        const respuestasMultiples = extraerRespuestasMultiples(ej.soluciones_posibles);

        return {
          ...ej,
          respuestas_multiples: respuestasMultiples,
          tipo_origen: ej.tipo_origen || (ej.docente_id ? 'comunidad' : 'base_oficial'),
          es_publico: ej.es_publico !== undefined ? Boolean(ej.es_publico) : true,
          permisos: {
            puede_editar: puedeEditar,
            puede_compartir_comunidad: !esBaseOficial && (esPropio || esSuperAdmin),
            puede_clonar: true,
            es_propio: esPropio,
            es_base_oficial: esBaseOficial,
          },
          estadisticas: {
            veces_realizado: totalVeces,
            veces_resuelto_bien: totalBien,
            tasa_buena_resolucion: tasaBuenaResolucion,
            dificultad_calculada: dificultadCalculada,
            percepcion_ninos: conteoDif,
          },
        };
      });

      return NextResponse.json({
        ok: true,
        rol: docenteActual?.rol || (esSuperAdmin ? 'super_admin' : 'docente'),
        ejercicios: enriquecidos,
      });
    }

    // 9. CREAR EJERCICIO EN EL REPOSITORIO POR TEMA, NIVEL Y ORIGEN
    if (accion === 'crear_ejercicio_repo') {
      const titulo = String(body.titulo || '').trim();
      const enunciado = String(body.enunciado || '').trim();
      const tema = String(body.tema || '').trim();
      const solucionPrincipal = String(body.solucion_principal || '').trim();
      const docenteId = body.docente_id ? String(body.docente_id).trim() : null;

      if (!titulo || !enunciado || !tema || !solucionPrincipal) {
        return NextResponse.json(
          { error: 'Completá título, tema, enunciado y solución principal.' },
          { status: 400 }
        );
      }

      const docenteActual = docenteId
        ? await obtenerDocenteConRol(supabaseAdmin, docenteId)
        : null;
      const esSuperAdmin = docenteActual
        ? docenteActual.rol === 'super_admin'
        : !docenteId && body.rol === 'super_admin';

      const tipoOrigen: 'base_oficial' | 'comunidad' =
        esSuperAdmin && body.tipo_origen === 'base_oficial' ? 'base_oficial' : 'comunidad';

      const esPublico = tipoOrigen === 'base_oficial' ? true : Boolean(body.es_publico);

      const codigoEjercicio =
        String(body.codigo_ejercicio || '').trim().toUpperCase() ||
        `${tipoOrigen === 'base_oficial' ? 'BASE' : 'GURI'}-${Math.random()
          .toString(36)
          .substring(2, 7)
          .toUpperCase()}`;

      let solucionesPosibles: unknown[] = Array.isArray(body.soluciones_posibles)
        ? body.soluciones_posibles
        : [];

      if (solucionesPosibles.length === 0 && body.soluciones_posibles_texto) {
        solucionesPosibles = String(body.soluciones_posibles_texto)
          .split('\n')
          .map((linea) => linea.trim())
          .filter(Boolean)
          .map((linea, idx) => ({
            camino: `Solución alternativa ${idx + 1}`,
            detalle: linea,
          }));
      }

      solucionesPosibles = prepararSolucionesPosiblesConRespuestas(
        solucionesPosibles,
        body.respuestas_multiples
      );

      let formasAlternativas = Array.isArray(body.formas_alternativas)
        ? body.formas_alternativas
        : [];

      if (formasAlternativas.length === 0 && body.formas_alternativas_texto) {
        formasAlternativas = String(body.formas_alternativas_texto)
          .split('\n')
          .map((linea) => linea.trim())
          .filter(Boolean)
          .map((linea, idx) => ({
            titulo: `Forma alternativa ${idx + 1}`,
            enfoque_nivel: body.nivel_olimpiada || 'IC',
            razonamiento: linea,
          }));
      }

      const { data: creado, error } = await supabaseAdmin
        .from('repositorio_ejercicios')
        .insert({
          codigo_ejercicio: codigoEjercicio,
          mundo_id: typeof body.mundo_id === 'string' && body.mundo_id ? body.mundo_id : 'poligono',
          tema,
          subtema:
            typeof body.subtema === 'string' && body.subtema.trim()
              ? body.subtema.trim()
              : null,
          titulo,
          enunciado,
          recurso_tipo:
            typeof body.recurso_tipo === 'string' && body.recurso_tipo
              ? body.recurso_tipo
              : 'generado_por_prompt',
          recurso_referencia:
            typeof body.recurso_referencia === 'string' && body.recurso_referencia
              ? body.recurso_referencia
              : typeof body.recurso_tipo === 'string' && body.recurso_tipo
              ? body.recurso_tipo
              : 'esquema_svg',
          recurso_descripcion:
            typeof body.recurso_descripcion === 'string' && body.recurso_descripcion.trim()
              ? body.recurso_descripcion.trim()
              : null,
          prompt_recurso_visual:
            typeof body.prompt_recurso_visual === 'string' && body.prompt_recurso_visual.trim()
              ? body.prompt_recurso_visual.trim()
              : null,
          solucion_principal: solucionPrincipal,
          valor_numerico:
            body.valor_numerico !== undefined &&
            body.valor_numerico !== '' &&
            body.valor_numerico !== null
              ? Number(body.valor_numerico)
              : null,
          unidad: typeof body.unidad === 'string' ? body.unidad.trim() : '',
          soluciones_posibles: solucionesPosibles,
          formas_alternativas: formasAlternativas,
          pista_1:
            typeof body.pista_1 === 'string' && body.pista_1.trim()
              ? body.pista_1.trim()
              : null,
          pista_2:
            typeof body.pista_2 === 'string' && body.pista_2.trim()
              ? body.pista_2.trim()
              : null,
          autor_docente:
            typeof body.autor_docente === 'string' && body.autor_docente.trim()
              ? body.autor_docente.trim()
              : docenteActual?.nombre_docente || null,
          docente_id: tipoOrigen === 'base_oficial' ? null : docenteId,
          tipo_origen: tipoOrigen,
          es_publico: esPublico,
          clonado_de_id: body.clonado_de_id ? String(body.clonado_de_id) : null,
          instancia_olimpica:
            typeof body.instancia_olimpica === 'string' && body.instancia_olimpica.trim()
              ? body.instancia_olimpica.trim()
              : null,
          fundacion_organizacion:
            typeof body.fundacion_organizacion === 'string' && body.fundacion_organizacion.trim()
              ? body.fundacion_organizacion.trim()
              : null,
          preparador:
            typeof body.preparador === 'string' && body.preparador.trim()
              ? body.preparador.trim()
              : null,
          anio_procedencia: body.anio_procedencia ? Number(body.anio_procedencia) : null,
          nivel_olimpiada: typeof body.nivel_olimpiada === 'string' ? body.nivel_olimpiada : 'IC',
          dificultad_declarada:
            typeof body.dificultad_declarada === 'string' ? body.dificultad_declarada : 'Media',
          activo: true,
        })
        .select('*')
        .single();

      if (error) {
        return NextResponse.json({ error: formatearErrorDb(error) }, { status: 500 });
      }

      return NextResponse.json({ ok: true, ejercicio: creado });
    }

    // 10. EDITAR O CLONAR EJERCICIO EXISTENTE DEL REPOSITORIO
    if (accion === 'editar_ejercicio_repo') {
      const id = String(body.id || '').trim();
      const docenteSolicitanteId = String(body.docente_id || '').trim();

      if (!id || !docenteSolicitanteId) {
        return NextResponse.json(
          { error: 'Falta el id del ejercicio o el docente que solicita la acción.' },
          { status: 400 }
        );
      }

      const docenteActual = await obtenerDocenteConRol(supabaseAdmin, docenteSolicitanteId);
      const esSuperAdmin = docenteActual?.rol === 'super_admin';

      const { data: actual, error: errFetch } = await supabaseAdmin
        .from('repositorio_ejercicios')
        .select('*')
        .eq('id', id)
        .maybeSingle();

      if (errFetch || !actual) {
        return NextResponse.json(
          { error: 'No se encontró el ejercicio en el repositorio.' },
          { status: 404 }
        );
      }

      const esBaseOficial = actual.tipo_origen === 'base_oficial';
      const esAutor = Boolean(actual.docente_id && actual.docente_id === docenteSolicitanteId);
      const guardarComoCopia = Boolean(body.guardar_como_copia);

      if (!guardarComoCopia) {
        if (esBaseOficial && !esSuperAdmin) {
          return NextResponse.json(
            {
              error:
                'Los ejercicios Base Oficiales solo puede modificarlos un super-admin. Usá "Clonar a mis ejercicios" para crear tu versión.',
            },
            { status: 403 }
          );
        }

        if (!esBaseOficial && !esAutor && !esSuperAdmin) {
          return NextResponse.json(
            {
              error:
                'Este ejercicio pertenece a otro docente. Podés usar "Clonar a mis ejercicios" para crear tu propia copia editable.',
            },
            { status: 403 }
          );
        }
      }

      let solucionesPosibles: unknown[] = Array.isArray(body.soluciones_posibles)
        ? body.soluciones_posibles
        : Array.isArray(actual.soluciones_posibles)
        ? actual.soluciones_posibles
        : [];

      if (body.soluciones_posibles_texto !== undefined) {
        solucionesPosibles = String(body.soluciones_posibles_texto)
          .split('\n')
          .map((linea) => linea.trim())
          .filter(Boolean)
          .map((linea, idx) => ({
            camino: `Solución alternativa ${idx + 1}`,
            detalle: linea,
          }));
      }

      if (body.respuestas_multiples !== undefined) {
        solucionesPosibles = prepararSolucionesPosiblesConRespuestas(
          solucionesPosibles,
          body.respuestas_multiples
        );
      }

      let formasAlternativas = Array.isArray(body.formas_alternativas)
        ? body.formas_alternativas
        : actual.formas_alternativas || [];

      if (body.formas_alternativas_texto !== undefined) {
        formasAlternativas = String(body.formas_alternativas_texto)
          .split('\n')
          .map((linea) => linea.trim())
          .filter(Boolean)
          .map((linea, idx) => ({
            titulo: `Forma alternativa ${idx + 1}`,
            enfoque_nivel: body.nivel_olimpiada || actual.nivel_olimpiada || 'IC',
            razonamiento: linea,
          }));
      }

      const payloadCampos = {
        tema: body.tema !== undefined ? String(body.tema).trim() : actual.tema,
        subtema:
          body.subtema !== undefined ? String(body.subtema || '').trim() || null : actual.subtema,
        titulo: body.titulo !== undefined ? String(body.titulo).trim() : actual.titulo,
        enunciado:
          body.enunciado !== undefined ? String(body.enunciado).trim() : actual.enunciado,
        recurso_tipo:
          body.recurso_tipo !== undefined ? String(body.recurso_tipo) : actual.recurso_tipo,
        recurso_referencia:
          body.recurso_referencia !== undefined
            ? String(body.recurso_referencia).trim()
            : actual.recurso_referencia,
        recurso_descripcion:
          body.recurso_descripcion !== undefined
            ? String(body.recurso_descripcion || '').trim() || null
            : actual.recurso_descripcion,
        prompt_recurso_visual:
          body.prompt_recurso_visual !== undefined
            ? String(body.prompt_recurso_visual || '').trim() || null
            : actual.prompt_recurso_visual,
        solucion_principal:
          body.solucion_principal !== undefined
            ? String(body.solucion_principal).trim()
            : actual.solucion_principal,
        valor_numerico:
          body.valor_numerico !== undefined
            ? body.valor_numerico === '' || body.valor_numerico === null
              ? null
              : Number(body.valor_numerico)
            : actual.valor_numerico,
        unidad: body.unidad !== undefined ? String(body.unidad).trim() : actual.unidad,
        soluciones_posibles: solucionesPosibles,
        formas_alternativas: formasAlternativas,
        pista_1:
          body.pista_1 !== undefined ? String(body.pista_1 || '').trim() || null : actual.pista_1,
        pista_2:
          body.pista_2 !== undefined ? String(body.pista_2 || '').trim() || null : actual.pista_2,
        autor_docente:
          body.autor_docente !== undefined
            ? String(body.autor_docente || '').trim() || null
            : actual.autor_docente,
        instancia_olimpica:
          body.instancia_olimpica !== undefined
            ? String(body.instancia_olimpica || '').trim() || null
            : actual.instancia_olimpica,
        fundacion_organizacion:
          body.fundacion_organizacion !== undefined
            ? String(body.fundacion_organizacion || '').trim() || null
            : actual.fundacion_organizacion,
        preparador:
          body.preparador !== undefined
            ? String(body.preparador || '').trim() || null
            : actual.preparador,
        anio_procedencia:
          body.anio_procedencia !== undefined && body.anio_procedencia !== ''
            ? Number(body.anio_procedencia)
            : actual.anio_procedencia,
        nivel_olimpiada:
          body.nivel_olimpiada !== undefined ? String(body.nivel_olimpiada) : actual.nivel_olimpiada,
        dificultad_declarada:
          body.dificultad_declarada !== undefined
            ? String(body.dificultad_declarada)
            : actual.dificultad_declarada,
      };

      if (guardarComoCopia) {
        const codigoCopia = `${actual.codigo_ejercicio}-CLON-${Math.random()
          .toString(36)
          .substring(2, 5)
          .toUpperCase()}`;

        const { data: copia, error: errCopia } = await supabaseAdmin
          .from('repositorio_ejercicios')
          .insert({
            ...payloadCampos,
            codigo_ejercicio: codigoCopia,
            mundo_id: actual.mundo_id || 'poligono',
            docente_id: docenteSolicitanteId,
            autor_docente: docenteActual?.nombre_docente || actual.autor_docente || null,
            tipo_origen: 'comunidad',
            es_publico: body.es_publico !== undefined ? Boolean(body.es_publico) : false,
            clonado_de_id: actual.id,
            veces_realizado: 0,
            veces_resuelto_bien: 0,
            activo: true,
          })
          .select('*')
          .single();

        if (errCopia) {
          return NextResponse.json({ error: formatearErrorDb(errCopia) }, { status: 500 });
        }

        return NextResponse.json({ ok: true, ejercicio: copia, esCopia: true });
      }

      const nuevoEsPublico = esBaseOficial
        ? true
        : body.es_publico !== undefined
        ? Boolean(body.es_publico)
        : Boolean(actual.es_publico);

      const { data: actualizado, error: errUpdate } = await supabaseAdmin
        .from('repositorio_ejercicios')
        .update({
          ...payloadCampos,
          es_publico: nuevoEsPublico,
          docente_id: esBaseOficial ? null : actual.docente_id || docenteSolicitanteId,
        })
        .eq('id', id)
        .select('*')
        .single();

      if (errUpdate) {
        return NextResponse.json({ error: formatearErrorDb(errUpdate) }, { status: 500 });
      }

      return NextResponse.json({ ok: true, ejercicio: actualizado, esCopia: false });
    }

    // 11. COMPARTIR CON LA COMUNIDAD O DEJAR PRIVADO PARA LA CLASE
    if (accion === 'alternar_publico_repo') {
      const id = String(body.id || '').trim();
      const docenteSolicitanteId = String(body.docente_id || '').trim();

      if (!id || !docenteSolicitanteId) {
        return NextResponse.json(
          { error: 'Faltan id del ejercicio o docente_id.' },
          { status: 400 }
        );
      }

      const docenteActual = await obtenerDocenteConRol(supabaseAdmin, docenteSolicitanteId);
      const esSuperAdmin = docenteActual?.rol === 'super_admin';

      const { data: actual } = await supabaseAdmin
        .from('repositorio_ejercicios')
        .select('id, docente_id, tipo_origen, es_publico')
        .eq('id', id)
        .maybeSingle();

      if (!actual) {
        return NextResponse.json({ error: 'Ejercicio no encontrado.' }, { status: 404 });
      }

      if (actual.tipo_origen === 'base_oficial') {
        return NextResponse.json(
          { error: 'Los ejercicios Base Oficiales siempre están disponibles en el catálogo.' },
          { status: 400 }
        );
      }

      const esAutor = Boolean(actual.docente_id && actual.docente_id === docenteSolicitanteId);
      if (!esAutor && !esSuperAdmin) {
        return NextResponse.json(
          { error: 'Solo el autor del ejercicio puede cambiar si se comparte con la comunidad.' },
          { status: 403 }
        );
      }

      const nextPublico =
        body.es_publico !== undefined ? Boolean(body.es_publico) : !actual.es_publico;

      const { data: actualizado, error } = await supabaseAdmin
        .from('repositorio_ejercicios')
        .update({ es_publico: nextPublico })
        .eq('id', id)
        .select('*')
        .single();

      if (error) {
        return NextResponse.json({ error: formatearErrorDb(error) }, { status: 500 });
      }

      return NextResponse.json({ ok: true, ejercicio: actualizado });
    }

    // 12. DESACTIVAR / ELIMINAR EJERCICIO DEL REPOSITORIO
    if (accion === 'eliminar_ejercicio_repo') {
      const id = String(body.id || '').trim();
      const docenteSolicitanteId = String(body.docente_id || '').trim();

      if (!id) {
        return NextResponse.json({ error: 'Falta id del ejercicio.' }, { status: 400 });
      }

      const docenteActual = docenteSolicitanteId
        ? await obtenerDocenteConRol(supabaseAdmin, docenteSolicitanteId)
        : null;
      const esSuperAdmin = docenteActual
        ? docenteActual.rol === 'super_admin'
        : !docenteSolicitanteId && body.rol === 'super_admin';

      const { data: actual } = await supabaseAdmin
        .from('repositorio_ejercicios')
        .select('id, docente_id, tipo_origen')
        .eq('id', id)
        .maybeSingle();

      if (!actual) {
        return NextResponse.json({ error: 'Ejercicio no encontrado.' }, { status: 404 });
      }

      const esAutor = Boolean(docenteSolicitanteId && actual.docente_id === docenteSolicitanteId);
      if (!esSuperAdmin && !esAutor) {
        return NextResponse.json(
          { error: 'No tenés permisos para eliminar este ejercicio del repositorio.' },
          { status: 403 }
        );
      }

      const { error } = await supabaseAdmin
        .from('repositorio_ejercicios')
        .update({ activo: false })
        .eq('id', id);

      if (error) {
        return NextResponse.json({ error: formatearErrorDb(error) }, { status: 500 });
      }

      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: 'Acción no válida.' }, { status: 400 });
  } catch (err) {
    console.error('Error en /api/docente:', err);
    return NextResponse.json({ error: 'Error interno del servidor.' }, { status: 500 });
  }
}