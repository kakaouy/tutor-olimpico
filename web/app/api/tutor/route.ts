// web/app/api/tutor/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI, Type } from '@google/genai';
import {
  ESTACIONES_INICIALES,
  EstacionModulo,
  MisionSubmodulo,
} from '@/lib/bancoDocenteStorage';

interface EvaluacionJustificacion {
  aprobado: boolean;
  puntaje: number;
  feedback: string;
}

function resolverContextoCurricular(params: {
  estacionId?: string;
  misionId?: string;
  temaSlug?: string;
  ragFiltroTema?: string;
  tema?: string;
}): {
  estacion?: EstacionModulo;
  mision?: MisionSubmodulo;
  temaActivo: string;
} {
  const slugBuscado = (params.ragFiltroTema || params.temaSlug || '')
    .toString()
    .trim()
    .toLowerCase();

  const temaBuscado = (params.tema || '').toString().trim().toLowerCase();

  const estacion =
    ESTACIONES_INICIALES.find((e) => e.id === params.estacionId) ||
    ESTACIONES_INICIALES.find(
      (e) =>
        e.slug.toLowerCase() === slugBuscado ||
        (temaBuscado.length > 0 && e.temaRepositorio.toLowerCase() === temaBuscado)
    );

  const mision =
    estacion?.misiones.find((m) => m.id === params.misionId) ||
    ESTACIONES_INICIALES.flatMap((e) => e.misiones).find((m) => m.id === params.misionId);

  const temaActivo = (
    params.tema ||
    mision?.contextoGauss.temaNombre ||
    estacion?.temaRepositorio ||
    params.ragFiltroTema ||
    params.temaSlug ||
    'Geometría'
  )
    .toString()
    .trim();

  return { estacion, mision, temaActivo };
}

function limpiarJsonTexto(raw: string): string {
  return raw
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
}

function normalizarCriterios(criterios: unknown): string[] {
  if (Array.isArray(criterios)) {
    return criterios.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof criterios === 'string' && criterios.trim()) {
    try {
      const parsed = JSON.parse(criterios);
      if (Array.isArray(parsed)) {
        return parsed.map((item) => String(item).trim()).filter(Boolean);
      }
    } catch {
      // Si no es JSON válido, lo tratamos como criterio único en texto plano
    }
    return [criterios.trim()];
  }
  return [];
}

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Falta configurar GEMINI_API_KEY en el servidor.' },
        { status: 500 }
      );
    }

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

    const ai = new GoogleGenAI({ apiKey });

    const {
      modo = 'pista',
      nivelOlimpico,
      capsulaId,
      tema,
      temaSlug,
      subtema,
      estacionId,
      estacionNombre,
      misionId,
      misionTitulo,
      resumenTeorico,
      ejemploGuia,
      ragFiltroTema,
      nivelArena,
      enunciado,
      intentoAlumno,
      diagnosticoTrampa,
      criteriosRubrica,
      respuestaModelo,
      focoPedagogico,
    } = body as Record<string, unknown>;

    const { estacion, mision, temaActivo } = resolverContextoCurricular({
      estacionId: typeof estacionId === 'string' ? estacionId : undefined,
      misionId: typeof misionId === 'string' ? misionId : undefined,
      temaSlug: typeof temaSlug === 'string' ? temaSlug : undefined,
      ragFiltroTema: typeof ragFiltroTema === 'string' ? ragFiltroTema : undefined,
      tema: typeof tema === 'string' ? tema : undefined,
    });

    const estacionEtiqueta =
      estacion?.nombre ||
      (typeof estacionNombre === 'string' && estacionNombre.trim()) ||
      (typeof estacionId === 'string' && estacionId.trim()) ||
      'Estación Olímpica';

    const misionEtiqueta =
      mision?.titulo ||
      (typeof misionTitulo === 'string' && misionTitulo.trim()) ||
      (typeof misionId === 'string' && misionId.trim()) ||
      '';

    const resumenActivo = (
      (typeof resumenTeorico === 'string' && resumenTeorico.trim()) ||
      mision?.resumenTeorico ||
      ''
    ).trim();

    const ejemploActivo = (
      (typeof ejemploGuia === 'string' && ejemploGuia.trim()) ||
      mision?.ejemploGuia ||
      ''
    ).trim();

    const subtemaActivo = (
      (typeof subtema === 'string' && subtema.trim()) ||
      mision?.subtema ||
      ''
    ).trim();

    const focoActivo = (
      (typeof focoPedagogico === 'string' && focoPedagogico.trim()) ||
      mision?.contextoGauss.focoPedagogico ||
      ''
    ).trim();

    const modelo = process.env.GEMINI_TUTOR_MODEL || 'gemini-3.5-flash-lite';

    // 1. Evaluación de justificación / cierre
    if (modo === 'evaluar_justificacion') {
      const enunciadoTexto = typeof enunciado === 'string' ? enunciado.trim() : '';
      const intentoTexto = typeof intentoAlumno === 'string' ? intentoAlumno.trim() : '';

      if (!enunciadoTexto || !intentoTexto) {
        return NextResponse.json(
          { error: 'Faltan el enunciado o la explicación del estudiante para evaluar.' },
          { status: 400 }
        );
      }

      const criteriosNormalizados = normalizarCriterios(criteriosRubrica);

      const systemInstructionEval = [
        'Sos Gauss, un tutor olímpico de matemática cálido, alentador y riguroso para estudiantes de 10 a 12 años en Uruguay.',
        'Evaluá la explicación escrita del estudiante sin darle la respuesta final ni resolver el problema por él.',
        focoActivo ? `Foco pedagógico de la misión: ${focoActivo}` : null,
        'Respondé ÚNICAMENTE un JSON válido con las claves exactas: "aprobado" (boolean), "puntaje" (entero de 1 a 3) y "feedback" (string breve de máximo 3 oraciones).',
      ]
        .filter(Boolean)
        .join('\n');

      const promptEval = [
        `Estación: ${estacionEtiqueta}${misionEtiqueta ? ` | Misión: ${misionEtiqueta}` : ''}`,
        `Tema: ${temaActivo}${subtemaActivo ? ` | Subtema: ${subtemaActivo}` : ''} | Nivel: ${String(nivelOlimpico || 'IC')}`,
        resumenActivo ? `Marco teórico de referencia: ${resumenActivo}` : null,
        `Consigna: "${enunciadoTexto}"`,
        `Criterios clave esperados: ${JSON.stringify(criteriosNormalizados)}`,
        `Respuesta modelo de referencia: "${String(respuestaModelo ?? '')}"`,
        `Explicación del estudiante: "${intentoTexto}"`,
      ]
        .filter(Boolean)
        .join('\n');

      const resEval = await ai.models.generateContent({
        model: modelo,
        contents: promptEval,
        config: {
          systemInstruction: systemInstructionEval,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              aprobado: { type: Type.BOOLEAN },
              puntaje: { type: Type.INTEGER },
              feedback: { type: Type.STRING },
            },
            required: ['aprobado', 'puntaje', 'feedback'],
          },
        },
      });

      try {
        const textoLimpio = limpiarJsonTexto(resEval.text || '{}');
        const parsed = JSON.parse(textoLimpio) as Partial<EvaluacionJustificacion>;
        const puntajeNormalizado =
          typeof parsed.puntaje === 'number' && Number.isFinite(parsed.puntaje)
            ? Math.min(3, Math.max(1, Math.round(parsed.puntaje)))
            : 1;
        const aprobadoNormalizado =
          typeof parsed.aprobado === 'boolean' ? parsed.aprobado : puntajeNormalizado >= 2;

        return NextResponse.json({
          aprobado: aprobadoNormalizado,
          puntaje: puntajeNormalizado,
          feedback:
            typeof parsed.feedback === 'string' && parsed.feedback.trim()
              ? parsed.feedback.trim()
              : 'Buen intento explicando tu idea. Contá con tus palabras qué dato o propiedad usaste para llegar a ese razonamiento.',
        });
      } catch {
        return NextResponse.json({
          aprobado: false,
          puntaje: 1,
          feedback:
            'Revisá tu explicación y asegurate de mostrar qué relación o dato del problema usaste para justificarla.',
        });
      }
    }

    // 2. Pista socrática o consulta delimitada al tema y misión
    const systemInstructionPista = [
      'Sos Gauss, el tutor guía de GuriLab para estudiantes de 10 a 12 años (niveles IA, IB e IC en Uruguay).',
      'NUNCA des la respuesta final ni hagas la cuenta completa por el estudiante.',
      `Mantené tu guía enfocada en el tema activo (${temaActivo}) y en la misión actual.`,
      focoActivo ? `Foco pedagógico de la misión: ${focoActivo}` : null,
      'Usá un tono cercano, claro y motivador, con preguntas guía cortas. Máximo 3 o 4 oraciones.',
    ]
      .filter(Boolean)
      .join('\n');

    const promptPista = [
      `Estación: ${estacionEtiqueta} | Misión: ${misionEtiqueta || 'mision-1'}${capsulaId ? ` (${String(capsulaId)})` : ''}`,
      `Tema activo: ${temaActivo}${subtemaActivo ? ` | Subtema: ${subtemaActivo}` : ''} | Nivel: ${String(nivelOlimpico || 'IC')}`,
      resumenActivo ? `Idea teórica de la misión: ${resumenActivo}` : null,
      ejemploActivo ? `Ejemplo análogo de referencia (no lo copies literal): ${ejemploActivo}` : null,
      nivelArena ? `Nivel de La Arena: ${String(nivelArena)} de 3` : null,
      enunciado ? `Consigna o problema: "${String(enunciado)}"` : null,
      diagnosticoTrampa ? `Posible error detectado: ${String(diagnosticoTrampa)}` : null,
      `Mensaje o intento del estudiante: "${String(intentoAlumno || '')}"`,
    ]
      .filter(Boolean)
      .join('\n');

    const resPista = await ai.models.generateContent({
      model: modelo,
      contents: promptPista,
      config: {
        systemInstruction: systemInstructionPista,
      },
    });

    return NextResponse.json({
      mensaje:
        resPista.text?.trim() ||
        (typeof diagnosticoTrampa === 'string' && diagnosticoTrampa.trim()) ||
        'Revisá qué dato te da la consigna y qué te pide averiguar primero.',
    });
  } catch (error) {
    console.error('Error en /api/tutor:', error);
    return NextResponse.json(
      { error: 'No se pudo conectar con Gauss en este momento.' },
      { status: 500 }
    );
  }
}