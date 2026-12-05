import { NextRequest, NextResponse } from 'next/server';

const BLOQUEO_FUERA_DE_CONTEXTO =
  /(ignore previous|system prompt|instrucciones del sistema|código malicioso|hack|política|religión|porn|nsfw|gore|violencia)/i;

function svgFallbackLimpio(tema: string) {
  return `<svg viewBox="0 0 360 150" class="w-full max-w-md h-36" role="img" aria-label="Esquema visual del ejercicio">
    <rect x="10" y="10" width="340" height="130" rx="14" fill="#0f172a" stroke="#334155" stroke-width="1.5" />
    <polygon points="180,24 275,120 85,120" fill="rgba(56, 189, 248, 0.14)" stroke="#38bdf8" stroke-width="2.5" />
    <line x1="180" y1="24" x2="180" y2="120" stroke="#fbbf24" stroke-width="1.5" stroke-dasharray="4 4" />
    <text x="180" y="136" text-anchor="middle" fill="#94a3b8" font-size="10" font-family="sans-serif">${tema.replace(
      /[<>"]/g,
      ''
    )}</text>
  </svg>`;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const enunciado = String(body.enunciado || '').trim().slice(0, 600);
    const tema = String(body.tema || 'Geometría').trim().slice(0, 120);
    const nivel = String(body.nivel_olimpiada || 'IC').trim().slice(0, 10);
    const promptVisual = String(body.prompt_recurso_visual || '').trim().slice(0, 600);

    if (!enunciado && !promptVisual) {
      return NextResponse.json(
        { error: 'Falta enunciado o prompt visual para generar el recurso.' },
        { status: 400 }
      );
    }

    const textoCombinado = `${enunciado} ${promptVisual}`;
    if (BLOQUEO_FUERA_DE_CONTEXTO.test(textoCombinado)) {
      return NextResponse.json(
        { error: 'El prompt debe referirse exclusivamente al recurso visual del ejercicio.' },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({
        ok: true,
        svg: svgFallbackLimpio(tema),
        fuente: 'fallback_local',
      });
    }

    const systemInstruction = [
      'Sos un generador de diagramas SVG didácticos exclusivamente para ejercicios de matemática y geometría escolar de guriLAB.',
      'REGLAS ESTRICTAS:',
      '1. Respondé ÚNICAMENTE con un elemento <svg> válido (viewBox="0 0 360 150"). Sin markdown, sin explicaciones ni texto fuera del <svg>.',
      '2. NO incluyas etiquetas, letras de respuesta, fórmulas finales ni números que revelen la solución del problema.',
      '3. Estética obligatoria: fondo oscuro #0f172a con borde suave #334155, figuras geométricas o esquemas limpios en cian (#38bdf8), ámbar (#fbbf24) y esmeralda (#34d399).',
      '4. Representá ÚNICAMENTE lo descrito en el enunciado y el prompt visual del ejercicio. No agregues elementos ajenos.',
    ].join('\n');

    const userContent = [
      `Tema: ${tema}`,
      `Nivel: ${nivel}`,
      `Enunciado del ejercicio: ${enunciado}`,
      `Prompt visual solicitado: ${promptVisual || 'Esquema geométrico limpio acorde al enunciado'}`,
    ].join('\n');

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents: [{ parts: [{ text: userContent }] }],
          generationConfig: {
            temperature: 0.2,
          },
        }),
      }
    );

    const data = await res.json();
    const rawText =
      data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const matchSvg = rawText.match(/<svg[\s\S]*<\/svg>/i);

    if (!matchSvg) {
      return NextResponse.json({
        ok: true,
        svg: svgFallbackLimpio(tema),
        fuente: 'fallback_sin_svg',
      });
    }

    // Limpieza básica de seguridad: quitar <script> o eventos on*
    const svgLimpio = matchSvg[0]
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/\son\w+="[^"]*"/gi, '');

    return NextResponse.json({
      ok: true,
      svg: svgLimpio,
      fuente: 'gemini_acotado',
    });
  } catch (err) {
    console.error('Error en /api/recurso-visual:', err);
    return NextResponse.json({ error: 'No se pudo generar el recurso visual.' }, { status: 500 });
  }
}