import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';

export async function POST(req: NextRequest) {
  try {
    const supabaseAdmin = getSupabaseAdmin();
    const body = await req.json();
    const { accion, perfil_id } = body;

    if (!perfil_id) {
      return NextResponse.json({ ok: true, invitado: true });
    }

    // 1. REGISTRAR UN INTENTO DE PREGUNTA + ACTUALIZAR PROGRESO DE ISLA
    if (accion === 'registrar_intento') {
      await supabaseAdmin.from('historial_intentos').insert({
        perfil_id,
        mundo_id: body.mundo_id || 'poligono',
        isla_id: Number(body.isla_id),
        codigo_capsula: body.codigo_capsula || null,
        tema: body.tema || 'geometria_general',
        nivel_olimpiada: body.nivel_olimpiada || 'IC',
        nivel_dificultad: Number(body.nivel_dificultad || 1),
        pregunta_titulo: body.pregunta_titulo || null,
        respuesta_enviada: String(body.respuesta_enviada ?? ''),
        es_correcta: Boolean(body.es_correcta),
        trampa_activada: body.trampa_activada || null,
        pistas_pedidas: Number(body.pistas_pedidas || 0),
        consulto_gauss: Boolean(body.consulto_gauss),
        justificacion_texto: body.justificacion_texto || null,
        tiempo_respuesta_segundos: body.tiempo_respuesta_segundos
          ? Number(body.tiempo_respuesta_segundos)
          : null,
      });

      if (body.progreso_isla) {
        await supabaseAdmin.from('progreso_misiones').upsert(
          {
            perfil_id,
            mundo_id: body.mundo_id || 'poligono',
            isla_id: Number(body.isla_id),
            desbloqueada: Boolean(body.progreso_isla.desbloqueada),
            estrellas: Number(body.progreso_isla.estrellas || 0),
            niveles_resueltos: body.progreso_isla.nivelesResueltos || [false, false, false],
            cartas_desbloqueadas: body.cartas_desbloqueadas || [],
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'perfil_id,mundo_id,isla_id' }
        );
      }

      return NextResponse.json({ ok: true });
    }

    // 2. GUARDAR FEEDBACK DEL NIÑO SOBRE EL RECURSO / DESAFÍO
    if (accion === 'guardar_feedback') {
      await supabaseAdmin.from('feedback_nino').insert({
        perfil_id,
        mundo_id: body.mundo_id || 'poligono',
        isla_id: body.isla_id ? Number(body.isla_id) : null,
        tema: body.tema || null,
        percepcion_dificultad: body.percepcion_dificultad || null,
        utilidad_gauss: body.utilidad_gauss || null,
        comentario_libre: body.comentario_libre?.trim() || null,
      });

      return NextResponse.json({ ok: true });
    }

    // 3. CONSULTAR ESTADÍSTICAS E HISTORIAL DEL EXPLORADOR
    if (accion === 'obtener_estadisticas') {
      const { data: intentos } = await supabaseAdmin
        .from('historial_intentos')
        .select('tema, pregunta_titulo, respuesta_enviada, es_correcta, pistas_pedidas, created_at')
        .eq('perfil_id', perfil_id)
        .order('created_at', { ascending: false })
        .limit(30);

      const lista = intentos || [];
      const totalIntentos = lista.length;
      const aciertos = lista.filter((i) => i.es_correcta).length;

      const porTema: Record<string, { total: number; aciertos: number }> = {};
      lista.forEach((it) => {
        if (!porTema[it.tema]) porTema[it.tema] = { total: 0, aciertos: 0 };
        porTema[it.tema].total += 1;
        if (it.es_correcta) porTema[it.tema].aciertos += 1;
      });

      return NextResponse.json({
        ok: true,
        resumen: {
          totalIntentos,
          aciertos,
          tasaAcierto: totalIntentos > 0 ? Math.round((aciertos / totalIntentos) * 100) : 0,
          porTema,
          ultimosIntentos: lista.slice(0, 8),
        },
      });
    }

    return NextResponse.json({ error: 'Acción no reconocida.' }, { status: 400 });
  } catch (err) {
    console.error('Error en /api/progreso:', err);
    return NextResponse.json({ error: 'Error al guardar progreso.' }, { status: 500 });
  }
}