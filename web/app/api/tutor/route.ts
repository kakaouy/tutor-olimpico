import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY!,
});

interface EvaluacionJustificacion {
  aprobado: boolean;
  puntaje: number;
  feedback: string;
}

export async function POST(req: NextRequest) {
  try {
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
    } = body;

    const temaActivo = (tema || ragFiltroTema || temaSlug || 'Geometría').toString().trim();
    const modelo = process.env.GEMINI_TUTOR_MODEL || 'gemini-2.5-flash';

    // 1. Evaluación de justificación / cierre
    if (modo === 'evaluar_justificacion') {
      const systemInstructionEval = [
        'Sos Gauss, un tutor olímpico de matemática cálido, alentador y riguroso para estudiantes de 10 a 12 años en Uruguay.',
        'Evaluá la explicación escrita del estudiante sin darle la respuesta final ni resolver el problema por él.',
        'Respondé ÚNICAMENTE un JSON válido con las claves exactas: "aprobado" (boolean), "puntaje" (número de 1 a 3) y "feedback" (string breve de máximo 3 oraciones).',
      ].join('\n');

      const promptEval = [
        `Tema: ${temaActivo}${subtema ? ` | Subtema: ${subtema}` : ''} | Nivel: ${nivelOlimpico || 'IC'}`,
        `Consigna: "${enunciado || ''}"`,
        `Criterios clave esperados: ${JSON.stringify(criteriosRubrica ?? [])}`,
        `Respuesta modelo de referencia: "${respuestaModelo ?? ''}"`,
        `Explicación del estudiante: "${intentoAlumno ?? ''}"`,
      ].join('\n');

      const resEval = await ai.models.generateContent({
        model: modelo,
        contents: promptEval,
        config: {
          systemInstruction: systemInstructionEval,
          responseMimeType: 'application/json',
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

    // 2. Pista socrática o consulta delimitada al tema
    const systemInstructionPista = [
      'Sos Gauss, el tutor guía de GuriLab para estudiantes de 10 a 12 años (niveles IA, IB e IC en Uruguay).',
      'NUNCA des la respuesta final ni hagas la cuenta completa por el estudiante.',
      `Mantené tu guía enfocada en el tema activo (${temaActivo}) y en el problema actual.`,
      'Usá un tono cercano, claro y motivador, con preguntas guía cortas. Máximo 3 o 4 oraciones.',
    ].join('\n');

    const promptPista = [
      `Estación: ${estacionId || 'est-geometria'} | Misión: ${misionId || 'mision-1'} (${capsulaId || 'GEO-01-A'})`,
      `Tema activo: ${temaActivo}${subtema ? ` | Subtema: ${subtema}` : ''} | Nivel: ${nivelOlimpico || 'IC'}`,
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