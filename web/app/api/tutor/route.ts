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

  const estacion =
    ESTACIONES_INICIALES.find((e) => e.id === params.estacionId) ||
    ESTACIONES_INICIALES.find(
      (e) =>
        e.slug.toLowerCase() === slugBuscado ||
        e.temaRepositorio.toLowerCase() === (params.tema || '').toString().trim().toLowerCase()
    );

  const mision =
    estacion?.misiones.find((m) => m.id === params.misionId) ||
    ESTACIONES_INICIALES.flatMap((e) => e.misiones).find(
      (m) => m.id === params.misionId
    );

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

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Falta configurar GEMINI_API_KEY en el servidor.' },
        { status: 500 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });
    const body = await req.json();

    const {
      modo = 'pista',
      nivelOlimpico,
      capsulaId,
      tema,
      temaSlug,
      subtema,
      estacionId,
      misionId,
      ragFiltroTema,
      nivelArena,
      enunciado,
      intentoAlumno,
      diagnosticoTrampa,
      criteriosRubrica,
      respuestaModelo,
      focoPedagogico,
    } = body;

    const { estacion, mision, temaActivo } = resolverContextoCurricular({
      estacionId,
      misionId,
      temaSlug,
      ragFiltroTema,
      tema,
    });

    const subtemaActivo = (subtema || mision?.subtema || '').toString().trim();
    const focoActivo = (
      focoPedagogico ||
      mision?.contextoGauss.focoPedagogico ||
      ''
    )
      .toString()
      .trim();

    const modelo = process.env.GEMINI_TUTOR_MODEL || 'gemini-3.5-flash-lite';

    // 1. Evaluación de justificación / cierre
    if (modo === 'evaluar_justificacion') {
      const systemInstructionEval = [
        'Sos Gauss, un tutor olímpico de matemática cálido, alentador y riguroso para estudiantes de 10 a 12 años en Uruguay.',
        'Evaluá la explicación escrita del estudiante sin darle la respuesta final ni resolver el problema por él.',
        focoActivo ? `Foco pedagógico de la misión: ${focoActivo}` : null,
        'Respondé ÚNICAMENTE un JSON válido con las claves exactas: "aprobado" (boolean), "puntaje" (número de 1 a 3) y "feedback" (string breve de máximo 3 oraciones).',
      ]
        .filter(Boolean)
        .join('\n');

      const promptEval = [
        `Estación: ${estacion?.nombre || estacionId || 'Estación Olímpica'}${mision ? ` | Misión: ${mision.titulo}` : ''}`,
        `Tema: ${temaActivo}${subtemaActivo ? ` | Subtema: ${subtemaActivo}` : ''} | Nivel: ${nivelOlimpico || 'IC'}`,
        mision?.resumenTeorico ? `Marco teórico de referencia: ${mision.resumenTeorico}` : null,
        `Consigna: "${enunciado || ''}"`,
        `Criterios clave esperados: ${JSON.stringify(criteriosRubrica ?? [])}`,
        `Respuesta modelo de referencia: "${respuestaModelo ?? ''}"`,
        `Explicación del estudiante: "${intentoAlumno ?? ''}"`,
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
        const parsed = JSON.parse(resEval.text || '{}') as Partial<EvaluacionJustificacion>;
        return NextResponse.json({
          aprobado: Boolean(parsed.aprobado),
          puntaje:
            typeof parsed.puntaje === 'number' && parsed.puntaje >= 1 && parsed.puntaje <= 3
              ? parsed.puntaje
              : 1,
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
      `Estación: ${estacion?.nombre || estacionId || 'est-geometria'} | Misión: ${mision?.titulo || misionId || 'mision-1'}${capsulaId ? ` (${capsulaId})` : ''}`,
      `Tema activo: ${temaActivo}${subtemaActivo ? ` | Subtema: ${subtemaActivo}` : ''} | Nivel: ${nivelOlimpico || 'IC'}`,
      mision?.resumenTeorico ? `Idea teórica de la misión: ${mision.resumenTeorico}` : null,
      mision?.ejemploGuia ? `Ejemplo análogo de referencia (no lo copies literal): ${mision.ejemploGuia}` : null,
      nivelArena ? `Nivel de La Arena: ${nivelArena} de 3` : null,
      enunciado ? `Consigna o problema: "${enunciado}"` : null,
      diagnosticoTrampa ? `Posible error detectado: ${diagnosticoTrampa}` : null,
      `Mensaje o intento del estudiante: "${intentoAlumno || ''}"`,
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
        diagnosticoTrampa ||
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