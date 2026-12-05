import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { createClient } from '@supabase/supabase-js';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY!,
  vertexai: false,
});

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      modo,
      capsulaId,
      nivelArena,
      enunciado,
      intentoAlumno,
      diagnosticoTrampa,
      criteriosRubrica,
      respuestaModelo,
    } = body;

    const queryTexto =
      modo === 'pista'
        ? `${enunciado} intento del estudiante:${intentoAlumno}`
        : `${enunciado} justificacion:${intentoAlumno}`;

    // 1. Recuperar contexto RAG desde Supabase (con fallback seguro si falla el embedding)
    let contextoRag = '';
    try {
      const embRes = await ai.models.embedContent({
        model: 'gemini-embedding-001',
        contents: queryTexto,
        config: { outputDimensionality: 768 },
      });

      const queryEmbedding = embRes.embeddings?.[0]?.values;

      if (queryEmbedding) {
        const { data: docs } = await supabase.rpc('match_documentos_rag', {
          query_embedding: queryEmbedding,
          match_threshold: 0.45,
          match_count: 4,
          filter_capsula_id: capsulaId,
        });

        if (docs && docs.length > 0) {
          contextoRag = docs.map((d: { contenido: string }) => `- ${d.contenido}`).join('\n'); } } } catch (ragErr) { console.warn('Aviso RAG (usando contexto directo de cápsula):', ragErr); const { data: docsFallback } = await supabase .from('documentos_rag') .select('contenido') .eq('capsula_id', capsulaId) .limit(6);  if (docsFallback && docsFallback.length > 0) { contextoRag = docsFallback.map((d) => `- ${d.contenido}`).join('\n');
      }
    }

    // 2. Evaluación de cierre (Etapa 5)
    if (modo === 'evaluar_justificacion') {
      const promptEval = `Sos Gauss, un tutor olímpico de matemática cálido, alentador y riguroso para estudiantes de 10 a 12 años en Uruguay.
Evaluá la explicación escrita del estudiante para esta consigna final:
Consigna: "${enunciado}"
Criterios clave esperados: ${JSON.stringify(criteriosRubrica)}
Respuesta modelo de referencia: "${respuestaModelo}"
Explicación del estudiante: "${intentoAlumno}"

Respondé ÚNICAMENTE un JSON válido con esta estructura exacta (sin bloques markdown):
{
  "aprobado": true o false,
  "puntaje": número del 1 al 3,
  "feedback": "Devolución breve (máximo 3 oraciones), cercana, felicitando lo que razonó bien y, si falta precisión deductiva, invitándolo a mejorar un detalle concreto sin darle la respuesta servida."
}`;

      const resEval = await ai.models.generateContent({
        model: 'gemini-3.5-flash-lite',
        contents: promptEval,
        config: { responseMimeType: 'application/json' },
      });

      const parsed = JSON.parse(resEval.text || '{}');
      return NextResponse.json(parsed);
    }

    // 3. Pista socrática en Arena (Etapa 4)
    const promptPista = `Sos Gauss, el tutor guía de "Tutor Olímpico" para niños de 10 a 12 años (5° y 6° de Primaria en Uruguay).
El estudiante está resolviendo el Nivel ${nivelArena}: "${enunciado}".
Escribió o preguntó: "${intentoAlumno}".
${diagnosticoTrampa ? `Diagnóstico de error detectado: ${diagnosticoTrampa}` : ''}

Material pedagógico recuperado de la isla:
${contextoRag}

Reglas estrictas:
1. NUNCA reveles el número de la respuesta final ni hagas la cuenta completa por el estudiante.
2. Usá un tono cercano, claro y motivador (sin infantilizar, tratándolo como un joven explorador matemático).
3. Si cayó en una trampa (ej. usar 90° o 360° en vez de 180°, o quedarse a mitad de camino), hacéselo notar con una pregunta guía corta.
4. Máximo 3 oraciones.`;

    const resPista = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: promptPista,
    });

    return NextResponse.json({ mensaje: resPista.text });
  } catch (error) {
    console.error('Error en /api/tutor:', error);
    return NextResponse.json(
      { error: 'No se pudo conectar con Gauss en este momento.' },
      { status: 500 }
    );
  }
}