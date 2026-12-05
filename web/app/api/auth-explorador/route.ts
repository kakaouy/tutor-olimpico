import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const [salt, key] = stored.split(':');
  if (!salt || !key) return false;
  const hashBuffer = crypto.scryptSync(password, salt, 64);
  const keyBuffer = Buffer.from(key, 'hex');
  if (hashBuffer.length !== keyBuffer.length) return false;
  return crypto.timingSafeEqual(hashBuffer, keyBuffer);
}

export async function POST(req: NextRequest) {
  try {
    const supabaseAdmin = getSupabaseAdmin();
    const body = await req.json();
    const { accion } = body;

    // 1. REGISTRO DE NUEVO EXPLORADOR
    if (accion === 'registro') {
      const username = String(body.username || '').trim().toLowerCase();
      const password = String(body.password || '').trim();
      const apodoJuego = String(body.apodo_juego || username).trim();
      const aceptoAviso = Boolean(body.acepto_aviso_legal);

      if (!username || username.length < 3) {
        return NextResponse.json(
          { error: 'El usuario debe tener al menos 3 caracteres.' },
          { status: 400 }
        );
      }
      if (!password || password.length < 4) {
        return NextResponse.json(
          { error: 'La contraseña debe tener al menos 4 caracteres.' },
          { status: 400 }
        );
      }
      if (!aceptoAviso) {
        return NextResponse.json(
          { error: 'Un adulto responsable debe aceptar el aviso de privacidad educativa.' },
          { status: 400 }
        );
      }

      const { data: existente } = await supabaseAdmin
        .from('perfiles_exploradores')
        .select('id')
        .ilike('username', username)
        .maybeSingle();

      if (existente) {
        return NextResponse.json(
          { error: 'Ese nombre de usuario ya está en uso. Elegí otro.' },
          { status: 409 }
        );
      }

      const edadNum = body.edad ? Number(body.edad) : null;

      const { data: nuevoPerfil, error } = await supabaseAdmin
        .from('perfiles_exploradores')
        .insert({
          username,
          password_hash: hashPassword(password),
          apodo_juego: apodoJuego,
          nombre_nino: body.nombre_nino?.trim() || null,
          edad: edadNum && edadNum >= 5 && edadNum <= 18 ? edadNum : null,
          grado_escolar: body.grado_escolar || '6.º',
          nivel_olimpiada: body.nivel_olimpiada || 'IC',
          avatar_id: body.avatar_id || 'guri_estelar',
          escuela_colegio: body.escuela_colegio?.trim() || null,
          departamento_ciudad: body.departamento_ciudad?.trim() || null,
          nombre_tutor: body.nombre_tutor?.trim() || null,
          email_tutor: body.email_tutor?.trim().toLowerCase() || null,
          telefono_tutor: body.telefono_tutor?.trim() || null,
          acepto_aviso_legal: true,
          fecha_consentimiento: new Date().toISOString(),
        })
        .select(
          'id, username, apodo_juego, nombre_nino, edad, grado_escolar, nivel_olimpiada, avatar_id, escuela_colegio, departamento_ciudad, nombre_tutor, email_tutor, telefono_tutor, racha_dias'
        )
        .single();

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }

      // Sincronizar progreso inicial si venía jugando sin cuenta
      if (body.progreso_inicial && typeof body.progreso_inicial === 'object') {
        const filas = Object.entries(body.progreso_inicial).map(([islaId, val]: [string, any]) => ({
          perfil_id: nuevoPerfil.id,
          mundo_id: 'poligono',
          isla_id: Number(islaId),
          desbloqueada: Boolean(val.desbloqueada),
          estrellas: Number(val.estrellas || 0),
          niveles_resueltos: Array.isArray(val.nivelesResueltos)
            ? val.nivelesResueltos
            : [false, false, false],
          cartas_desbloqueadas: Array.isArray(body.cartas_iniciales) ? body.cartas_iniciales : [],
        }));

        if (filas.length > 0) {
          await supabaseAdmin.from('progreso_misiones').upsert(filas, {
            onConflict: 'perfil_id,mundo_id,isla_id',
          });
        }
      }

      return NextResponse.json({ ok: true, perfil: nuevoPerfil });
    }

    // 2. INICIO DE SESIÓN
    if (accion === 'login') {
      const username = String(body.username || '').trim().toLowerCase();
      const password = String(body.password || '').trim();

      const { data: usuarioDb } = await supabaseAdmin
        .from('perfiles_exploradores')
        .select('*')
        .ilike('username', username)
        .maybeSingle();

      if (!usuarioDb || !verifyPassword(password, usuarioDb.password_hash)) {
        return NextResponse.json(
          { error: 'Usuario o contraseña incorrectos.' },
          { status: 401 }
        );
      }

      await supabaseAdmin
        .from('perfiles_exploradores')
        .update({ ultima_conexion: new Date().toISOString() })
        .eq('id', usuarioDb.id);

      const { data: progresoDb } = await supabaseAdmin
        .from('progreso_misiones')
        .select('*')
        .eq('perfil_id', usuarioDb.id)
        .eq('mundo_id', 'poligono');

      const { password_hash, codigo_recuperacion, expira_recuperacion, ...perfilSeguro } = usuarioDb;

      return NextResponse.json({
        ok: true,
        perfil: perfilSeguro,
        progreso: progresoDb || [],
      });
    }

    // 3. ACTUALIZAR FICHA COMPLETA DEL EXPLORADOR
    if (accion === 'actualizar_perfil') {
      const perfilId = body.perfil_id;
      if (!perfilId) {
        return NextResponse.json({ error: 'Falta ID de perfil.' }, { status: 400 });
      }

      const edadNum = body.edad ? Number(body.edad) : null;

      const { data: actualizado, error } = await supabaseAdmin
        .from('perfiles_exploradores')
        .update({
          apodo_juego: body.apodo_juego?.trim() || undefined,
          nombre_nino: body.nombre_nino?.trim() || null,
          edad: edadNum && edadNum >= 5 && edadNum <= 18 ? edadNum : null,
          grado_escolar: body.grado_escolar || undefined,
          nivel_olimpiada: body.nivel_olimpiada || undefined,
          avatar_id: body.avatar_id || undefined,
          escuela_colegio: body.escuela_colegio?.trim() || null,
          departamento_ciudad: body.departamento_ciudad?.trim() || null,
          nombre_tutor: body.nombre_tutor?.trim() || null,
          email_tutor: body.email_tutor?.trim().toLowerCase() || null,
          telefono_tutor: body.telefono_tutor?.trim() || null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', perfilId)
        .select(
          'id, username, apodo_juego, nombre_nino, edad, grado_escolar, nivel_olimpiada, avatar_id, escuela_colegio, departamento_ciudad, nombre_tutor, email_tutor, telefono_tutor, racha_dias'
        )
        .single();

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }

      return NextResponse.json({ ok: true, perfil: actualizado });
    }

    // 4. SOLICITAR RECUPERACIÓN DE USUARIO / CONTRASEÑA
    if (accion === 'solicitar_recuperacion') {
      const dato = String(body.identificador || '').trim().toLowerCase();
      if (!dato) {
        return NextResponse.json(
          { error: 'Ingresá tu usuario o el email del adulto responsable.' },
          { status: 400 }
        );
      }

      const { data: usuarioDb } = await supabaseAdmin
        .from('perfiles_exploradores')
        .select('id, username, email_tutor')
        .or(`username.ilike.${dato},email_tutor.ilike.${dato}`)
        .maybeSingle();

      if (!usuarioDb) {
        return NextResponse.json(
          { error: 'No encontramos ninguna cuenta con ese usuario o email.' },
          { status: 404 }
        );
      }

      if (!usuarioDb.email_tutor) {
        return NextResponse.json(
          {
            error:
              'Esta cuenta no tiene un email de tutor asociado. Pedile a tu docente que restablezca tu clave desde el Panel Docente.',
          },
          { status: 400 }
        );
      }

      const codigo = String(Math.floor(100000 + Math.random() * 900000));
      const expira = new Date(Date.now() + 30 * 60 * 1000).toISOString();

      await supabaseAdmin
        .from('perfiles_exploradores')
        .update({
          codigo_recuperacion: codigo,
          expira_recuperacion: expira,
        })
        .eq('id', usuarioDb.id);

      // Si configurás Resend en .env.local (RESEND_API_KEY), envía el email real al tutor:
      if (process.env.RESEND_API_KEY) {
        await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: 'guriLAB <onboarding@resend.dev>',
            to: usuarioDb.email_tutor,
            subject: 'Código de recuperación de cuenta — guriLAB',
            html: `<p>Hola,</p><p>Tu usuario de explorador en <strong>guriLAB</strong> es: <strong>${usuarioDb.username}</strong></p><p>Tu código de recuperación (válido por 30 minutos) es: <strong style="font-size:20px;">${codigo}</strong></p>`,
          }),
        });
      }

      const emailOculto = usuarioDb.email_tutor.replace(/(.{2})(.*)(@.*)/, '$1***$3');

      return NextResponse.json({
        ok: true,
        username: usuarioDb.username,
        email_oculto: emailOculto,
        // Mientras no haya proveedor SMTP configurado, devolvemos el código en modo prueba para no bloquear al usuario
        codigo_demo: process.env.RESEND_API_KEY ? undefined : codigo,
      });
    }

    // 5. RESTABLECER CONTRASEÑA CON CÓDIGO
    if (accion === 'restablecer_password') {
      const username = String(body.username || '').trim().toLowerCase();
      const codigo = String(body.codigo || '').trim();
      const nuevaPassword = String(body.nueva_password || '').trim();

      if (nuevaPassword.length < 4) {
        return NextResponse.json(
          { error: 'La nueva contraseña debe tener al menos 4 caracteres.' },
          { status: 400 }
        );
      }

      const { data: usuarioDb } = await supabaseAdmin
        .from('perfiles_exploradores')
        .select('id, codigo_recuperacion, expira_recuperacion')
        .ilike('username', username)
        .maybeSingle();

      if (
        !usuarioDb ||
        usuarioDb.codigo_recuperacion !== codigo ||
        !usuarioDb.expira_recuperacion ||
        new Date(usuarioDb.expira_recuperacion) < new Date()
      ) {
        return NextResponse.json(
          { error: 'El código es incorrecto o ya venció.' },
          { status: 400 }
        );
      }

      await supabaseAdmin
        .from('perfiles_exploradores')
        .update({
          password_hash: hashPassword(nuevaPassword),
          codigo_recuperacion: null,
          expira_recuperacion: null,
        })
        .eq('id', usuarioDb.id);

      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: 'Acción no válida.' }, { status: 400 });
  } catch (err) {
    console.error('Error en /api/auth-explorador:', err);
    return NextResponse.json({ error: 'Error interno del servidor.' }, { status: 500 });
  }
}