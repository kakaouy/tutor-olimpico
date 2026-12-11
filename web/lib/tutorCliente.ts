import { ESTACIONES_INICIALES } from '@/lib/bancoDocenteStorage';
import type { EjercicioSuperAdmin } from '@/components/PanelSuperAdmin';

export interface SolicitudTutorPayload {
  modo: 'pista' | 'evaluar_justificacion';
  nivelOlimpico?: string;
  tema?: string;
  subtema?: string;
  estacionId?: string;
  misionId?: string;
  resumenTeorico?: string;
  ejemploGuia?: string;
  focoPedagogico?: string;
  enunciado: string;
  intentoAlumno: string;
  diagnosticoTrampa?: string;
  criteriosRubrica?: string[];
  respuestaModelo?: string;
}

export interface RespuestaEvaluacionTutor {
  aprobado: boolean;
  puntaje: number;
  feedback: string;
}

export interface RegistrarIntentoInput {
  ejercicioId: string;
  titulo: string;
  tema: string;
  perfilId?: string | null;
  respuestaFinal?: string;
  justificacion: string;
  aprobado: boolean;
  puntaje: number;
  pistasUsadas: number;
}

export function construirPayloadTutorDesdeEjercicio(params: {
  ejercicio: EjercicioSuperAdmin;
  modo: 'pista' | 'evaluar_justificacion';
  intentoAlumno: string;
  indicePistaLocal?: number;
}): SolicitudTutorPayload {
  const { ejercicio, modo, intentoAlumno, indicePistaLocal = 0 } = params;

  const estacion =
    ESTACIONES_INICIALES.find((e) => e.id === ejercicio.estacionId) ||
    ESTACIONES_INICIALES.find(
      (e) => e.temaRepositorio.toLowerCase() === (ejercicio.tema || '').toLowerCase()
    );

  const mision =
    estacion?.misiones.find((m) => m.id === ejercicio.misionId) ||
    estacion?.misiones[0];

  const respuestaFormateada =
    Array.isArray(ejercicio.respuestas) && ejercicio.respuestas.length > 0
      ? ejercicio.respuestas
          .map((r) => `${r.valor}${r.unidad ? ` ${r.unidad}` : ''}`)
          .join(' | ')
      : `${ejercicio.respuesta}${ejercicio.unidad ? ` ${ejercicio.unidad}` : ''}`.trim();

  const criteriosRubrica = [
    ejercicio.subtema ? `Subtema trabajado: ${ejercicio.subtema}` : null,
    ejercicio.solucionExplicada
      ? `Razonamiento clave: ${ejercicio.solucionExplicada}`
      : null,
    ejercicio.solucionAlternativa
      ? `Enfoque alternativo válido: ${ejercicio.solucionAlternativa}`
      : null,
  ].filter((x): x is string => Boolean(x));

  const pistaLocal =
    ejercicio.pistas && ejercicio.pistas.length > 0
      ? ejercicio.pistas[indicePistaLocal % ejercicio.pistas.length]
      : undefined;

  return {
    modo,
    nivelOlimpico: ejercicio.nivelOlimpiada || 'IC',
    tema: ejercicio.tema,
    subtema: ejercicio.subtema,
    estacionId: estacion?.id || ejercicio.estacionId,
    misionId: mision?.id || ejercicio.misionId,
    resumenTeorico: mision?.resumenTeorico,
    ejemploGuia: mision?.ejemploGuia,
    focoPedagogico: mision?.contextoGauss.focoPedagogico,
    enunciado: ejercicio.enunciado,
    intentoAlumno,
    diagnosticoTrampa: pistaLocal,
    criteriosRubrica,
    respuestaModelo: respuestaFormateada || ejercicio.solucionExplicada,
  };
}

export async function pedirPistaGauss(
  payload: SolicitudTutorPayload
): Promise<string> {
  const res = await fetch('/api/tutor', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...payload, modo: 'pista' }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      typeof data?.error === 'string' ? data.error : 'Error al consultar a Gauss'
    );
  }

  return String(data.mensaje || payload.diagnosticoTrampa || '');
}

export async function evaluarJustificacionGauss(
  payload: SolicitudTutorPayload
): Promise<RespuestaEvaluacionTutor> {
  const res = await fetch('/api/tutor', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...payload, modo: 'evaluar_justificacion' }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      typeof data?.error === 'string' ? data.error : 'Error al evaluar explicación'
    );
  }

  return {
    aprobado: Boolean(data.aprobado),
    puntaje: Number(data.puntaje) || 1,
    feedback: String(data.feedback || ''),
  };
}

export async function registrarIntentoEnSupabase(
  datos: RegistrarIntentoInput
): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch('/api/intentos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datos),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        ok: false,
        error:
          typeof data?.error === 'string'
            ? data.error
            : 'No se pudo guardar el intento.',
      };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error ? err.message : 'Error de red al guardar el intento.',
    };
  }
}