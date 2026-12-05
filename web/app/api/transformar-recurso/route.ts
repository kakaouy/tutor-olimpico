import { NextRequest, NextResponse } from 'next/server';

const TIPOS_PERMITIDOS = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
  'application/pdf',
]);

const MAX_BYTES = 4 * 1024 * 1024; // 4 MB

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const archivo = formData.get('archivo');
    const indicacionDocente = String(formData.get('indicacion') || '')
      .trim()
      .slice(0, 400);
    const enunciado = String(formData.get('enunciado') || '')
      .trim()
      .slice(0, 600);

    if (!archivo || !(archivo instanceof File)) {
      return NextResponse.json(
        { error: 'Adjuntá una imagen (PNG, JPG, WebP) o un archivo PDF.' },
        { status: 400 }
      );
    }

    if (!TIPOS_PERMITIDOS.has(archivo.type)) {
      return NextResponse.json(
        { error: 'Formato no soportado. Usá PNG, JPG, WebP o PDF.' },
        { status: 400 }
      );
    }

    if (archivo.size > MAX_BYTES) {
      return NextResponse.json(
        { error: 'El archivo supera el límite de 4 MB.' },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Falta configurar GEMINI_API_KEY en el servidor.' },
        { status: 500 }
      );
    }

    const arrayBuffer = await archivo.arrayBuffer();
    const base64Data = Buffer.from(arrayBuffer).toString('base64');

    const systemInstruction = [
      'Sos un vectorizador geométrico de guriLAB (Planeta Polígono).',
      'Tu ÚNICA tarea es observar la figura matemática/geométrica del archivo adjunto (imagen o PDF) y reconstruirla fielmente como un <svg> limpio con la estética visual de la aplicación.',
      'REGLAS ESTRICTAS:',
      '1. Devolvé ÚNICAMENTE el código <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 195">...</svg>. Sin markdown, sin bloques ``` ni texto adicional.',
      '2. Respetá con precisión las proporciones, tangencias, ángulos, posiciones relativas y elementos geométricos que ves en el archivo adjunto. No inventes ni agregues adornos ajenos al problema.',
      '3. Estética obligatoria guriLAB:',
      '   - Fondo oscuro redondeado: <rect x="2" y="2" width="356" height="191" rx="12" fill="#0f172a" stroke="#334155" stroke-width="1.5" />',
      '   - Trazos principales nítidos (stroke-width="2.2") en cian (#38bdf8), elementos secundarios/destacados en ámbar (#fbbf24), esmeralda (#34d399) o magenta (#f472b6).',
      '   - Rellenos suaves translúcidos (ej: rgba(56, 189, 248, 0.16) o rgba(251, 191, 36, 0.16)) cuando la figura original tenga regiones sombreadas.',
      '   - Líneas auxiliares o alturas con stroke-dasharray="5 4".',
      '   - Textos/vértices en sans-serif legible (#f8fafc o #38bdf8, font-size="12", font-weight="bold").',
      '4. Si el archivo es un PDF con varias páginas o texto alrededor, extraé y vectorizá ÚNICAMENTE el diagrama geométrico del ejercicio.',
      '5. Nunca incluyas etiquetas que revelen la solución final si no estaban como dato inicial.',
    ].join('\n');

    const textoUsuario = [
      enunciado ? `Contexto del enunciado: ${enunciado}` : '',
      indicacionDocente
        ? `Indicación del docente para adaptar el dibujo: ${indicacionDocente}`
        : 'Reconstruí el diagrama del archivo adjunto manteniendo exactamente su geometría y adaptándolo a la estética oscura de guriLAB.',
    ]
      .filter(Boolean)
      .join('\n');

    const res = await fetch(
      `[https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=$](https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=$){apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents: [
            {
              parts: [
                {
                  inlineData: {
                    mimeType: archivo.type,
                    data: base64Data,
                  },
                },
                { text: textoUsuario },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.1,
          },
        }),
      }
    );

    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const matchSvg = rawText.match(/<svg[\s\S]*<\/svg>/i);

    if (!matchSvg) {
      return NextResponse.json(
        { error: 'La IA no pudo extraer un diagrama SVG válido del archivo.' },
        { status: 422 }
      );
    }

    // Sanitización básica del SVG devuelto
    const svgLimpio = matchSvg[0]
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/\son\w+="[^"]*"/gi, '');

    return NextResponse.json({
      ok: true,
      svg: svgLimpio,
    });
  } catch (err) {
    console.error('Error en /api/transformar-recurso:', err);
    return NextResponse.json(
      { error: 'Error al transformar el archivo en recurso visual.' },
      { status: 500 }
    );
  }
}