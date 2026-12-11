import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';

function formatearErrorDb(err: { message?: string; hint?: string; code?: string }): string {
  const partes = [err.message || 'Error en la base de datos'];
  if (err.code) partes.push(`código ${err.code}`);
  if (err.hint) partes.push(`sugerencia: ${err.hint}`);
  return partes.join(' · ');
}

function esIdUuid(val: unknown): val is string {
  return (
    typeof val === 'string' &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      val.trim()
    )
  );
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

    const perfilIdRaw =
      typeof body.perfilId === 'string' && body.perfilId.trim()
        ? body.perfilId.trim()
        : null;
    const perfilId = esIdUuid(perfilIdRaw) ? perfilIdRaw : null;

    const ejercicioRepoId =
      typeof body.ejercicioId === 'string' && body.ejercicioId.trim()
        ? body.ejercicioId.trim()
        : null;
    const tema =
      typeof body.tema === 'string' && body.tema.trim()
        ? body.tema.trim()
        : 'Geometría';
    const preguntaTitulo =
      typeof body.titulo === 'string' && body.titulo.trim()
        ? body.titulo.trim()
        : 'Ejercicio';
    const respuestaFinal =
      typeof body.respuestaFinal === 'string' && body.respuestaFinal.trim()
        ? body.respuestaFinal.trim()
        : null;
    const justificacion =
      typeof body.justificacion === 'string' ? body.justificacion.trim() : '';
    const aprobado = Boolean(body.aprobado);
    const puntaje =
      typeof body.puntaje === 'number' && Number.isFinite(body.puntaje)
        ? Math.min(3, Math.max(1, Math.round(body.puntaje)))
        : 1;
    const pistasUsadas =
      typeof body.pistasUsadas === 'number' && Number.isFinite(body.pistasUsadas)
        ? Math.max(0, Math.round(body.pistasUsadas))
        : 0;

    if (!justificacion && !respuestaFinal) {
      return NextResponse.json(
        { error: 'Faltan la justificación o la respuesta del intento.' },
        { status: 400 }
      );
    }

    const { data: intentoCreado, error: errIntento } = await supabaseAdmin
      .from('historial_intentos')
      .insert({
        perfil_id: perfilId,
        ejercicio_repo_id: esIdUuid(ejercicioRepoId) ? ejercicioRepoId : null,
        tema,
        pregunta_titulo: preguntaTitulo,
        respuesta_enviada: respuestaFinal,
        justificacion_enviada: justificacion,
        es_correcta: aprobado,
        puntaje_justificacion: puntaje,
        pistas_usadas: pistasUsadas,
      })
      .select('*')
      .single();

    if (errIntento) {
      return NextResponse.json({ error: formatearErrorDb(errIntento) }, { status: 500 });
    }

    if (esIdUuid(ejercicioRepoId)) {
      const { data: repoActual } = await supabaseAdmin
        .from('repositorio_ejercicios')
        .select('id, veces_realizado, veces_resuelto_bien')
        .eq('id', ejercicioRepoId)
        .maybeSingle();

      if (repoActual) {
        const { error: errRepoUpdate } = await supabaseAdmin
          .from('repositorio_ejercicios')
          .update({
            veces_realizado: Number(repoActual.veces_realizado || 0) + 1,
            veces_resuelto_bien:
              Number(repoActual.veces_resuelto_bien || 0) + (aprobado ? 1 : 0),
          })
          .eq('id', repoActual.id);

        if (errRepoUpdate) {
          console.error('Error actualizando estadísticas de repositorio_ejercicios:', errRepoUpdate);
        }
      }
    }

    if (perfilId) {
      const { error: errPerfilUpdate } = await supabaseAdmin
        .from('perfiles_exploradores')
        .update({ ultima_conexion: new Date().toISOString() })
        .eq('id', perfilId);

      if (errPerfilUpdate) {
        console.error('Error actualizando ultima_conexion de perfiles_exploradores:', errPerfilUpdate);
      }
    }

    return NextResponse.json({ ok: true, intento: intentoCreado });
  } catch (err) {
    console.error('Error en /api/intentos:', err);
    return NextResponse.json({ error: 'Error interno del servidor.' }, { status: 500 });
  }
}