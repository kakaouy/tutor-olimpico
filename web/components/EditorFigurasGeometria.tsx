'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';

export type TipoElementoGeo =
  | 'cuadrado'
  | 'rectangulo'
  | 'triangulo'
  | 'poligono'
  | 'poliedro'
  | 'circulo'
  | 'semicirculo'
  | 'recta'
  | 'flecha'
  | 'angulo'
  | 'vertice'
  | 'etiqueta'
  | 'tabla'
  | 'libre';

export type EstiloLineaGeo = 'entera' | 'punteada';
export type PuntaFlechaGeo = 'fin' | 'ambas';

export interface PuntoRelativo {
  x: number;
  y: number;
}

export interface ElementoGeo {
  id: string;
  tipo: TipoElementoGeo;
  x: number;
  y: number;
  ancho: number;
  alto: number;
  rotacion: number;
  escala: number;
  lados: number;
  fill: string;
  stroke: string;
  strokeWidth: number;
  estiloLinea: EstiloLineaGeo;
  puntaFlecha: PuntaFlechaGeo;
  opacidad: number;
  texto: string;
  colorTexto: string;
  anguloGrados: number;
  puntos?: PuntoRelativo[];
  cerrado?: boolean;
  celdas?: string[][];
}

interface EditorFigurasGeometriaProps {
  svgInicial?: string;
  onChangeSvg: (svg: string) => void;
}

type ModoArrastre =
  | 'mover'
  | 'rotar'
  | 'redimensionar'
  | 'escalar_grupo'
  | 'seleccion_caja'
  | null;

let contadorIdElementoGeo = 0;

function generarIdElementoGeo(): string {
  contadorIdElementoGeo += 1;
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `el-${crypto.randomUUID()}-${contadorIdElementoGeo}`;
  }
  return `el-${Date.now()}-${contadorIdElementoGeo}-${Math.random().toString(36).slice(2, 8)}`;
}

const PALETA_COLORES = [
  '#38BDF8', // Cian
  '#7DD3FC', // Celeste claro
  '#FACC15', // Ámbar
  '#FDE047', // Amarillo suave
  '#FB923C', // Naranja
  '#E879F9', // Fucsia
  '#F472B6', // Rosa
  '#34D399', // Esmeralda
  '#A3E635', // Lima
  '#F8796C', // Coral
  '#A78BFA', // Violeta
  '#818CF8', // Índigo
  '#F8FAFC', // Blanco
  'transparent',
];

function crearMatrizCeldas(filas: number, columnas: number, base?: string[][]): string[][] {
  const f = Math.max(1, Math.min(8, filas));
  const c = Math.max(1, Math.min(6, columnas));
  return Array.from({ length: f }, (_, r) =>
    Array.from({ length: c }, (__, col) => base?.[r]?.[col] ?? '')
  );
}

function crearElementoPorDefecto(tipo: TipoElementoGeo, index: number): ElementoGeo {
  const offset = (index % 5) * 18;
  const id = generarIdElementoGeo();

  switch (tipo) {
    case 'cuadrado':
      return {
        id,
        tipo,
        x: 150 + offset,
        y: 90 + offset,
        ancho: 90,
        alto: 90,
        rotacion: 0,
        escala: 1,
        lados: 4,
        fill: 'rgba(56,189,248,0.18)',
        stroke: '#38BDF8',
        strokeWidth: 2.5,
        estiloLinea: 'entera',
        puntaFlecha: 'fin',
        opacidad: 1,
        texto: '',
        colorTexto: '#F8FAFC',
        anguloGrados: 90,
      };
    case 'rectangulo':
      return {
        id,
        tipo,
        x: 130 + offset,
        y: 95 + offset,
        ancho: 130,
        alto: 80,
        rotacion: 0,
        escala: 1,
        lados: 4,
        fill: 'rgba(52,211,153,0.18)',
        stroke: '#34D399',
        strokeWidth: 2.5,
        estiloLinea: 'entera',
        puntaFlecha: 'fin',
        opacidad: 1,
        texto: '',
        colorTexto: '#F8FAFC',
        anguloGrados: 90,
      };
    case 'triangulo':
      return {
        id,
        tipo,
        x: 170 + offset,
        y: 85 + offset,
        ancho: 110,
        alto: 100,
        rotacion: 0,
        escala: 1,
        lados: 3,
        fill: 'rgba(250,204,21,0.16)',
        stroke: '#FACC15',
        strokeWidth: 2.5,
        estiloLinea: 'entera',
        puntaFlecha: 'fin',
        opacidad: 1,
        texto: '',
        colorTexto: '#F8FAFC',
        anguloGrados: 60,
      };
    case 'poligono':
      return {
        id,
        tipo,
        x: 180 + offset,
        y: 95 + offset,
        ancho: 96,
        alto: 96,
        rotacion: 0,
        escala: 1,
        lados: 6,
        fill: 'rgba(167,139,250,0.2)',
        stroke: '#A78BFA',
        strokeWidth: 2.5,
        estiloLinea: 'entera',
        puntaFlecha: 'fin',
        opacidad: 1,
        texto: '',
        colorTexto: '#F8FAFC',
        anguloGrados: 120,
      };
    case 'poliedro':
      return {
        id,
        tipo,
        x: 175 + offset,
        y: 95 + offset,
        ancho: 84,
        alto: 84,
        rotacion: 0,
        escala: 1,
        lados: 4,
        fill: 'rgba(56,189,248,0.2)',
        stroke: '#38BDF8',
        strokeWidth: 2.2,
        estiloLinea: 'entera',
        puntaFlecha: 'fin',
        opacidad: 1,
        texto: '',
        colorTexto: '#F8FAFC',
        anguloGrados: 90,
      };
    case 'circulo':
      return {
        id,
        tipo,
        x: 180 + offset,
        y: 110 + offset,
        ancho: 84,
        alto: 84,
        rotacion: 0,
        escala: 1,
        lados: 0,
        fill: 'rgba(232,121,249,0.16)',
        stroke: '#E879F9',
        strokeWidth: 2.5,
        estiloLinea: 'entera',
        puntaFlecha: 'fin',
        opacidad: 1,
        texto: '',
        colorTexto: '#F8FAFC',
        anguloGrados: 360,
      };
    case 'semicirculo':
      return {
        id,
        tipo,
        x: 160 + offset,
        y: 115 + offset,
        ancho: 100,
        alto: 55,
        rotacion: 0,
        escala: 1,
        lados: 0,
        fill: 'rgba(56,189,248,0.28)',
        stroke: '#38BDF8',
        strokeWidth: 2.5,
        estiloLinea: 'entera',
        puntaFlecha: 'fin',
        opacidad: 1,
        texto: '',
        colorTexto: '#F8FAFC',
        anguloGrados: 180,
      };
    case 'recta':
      return {
        id,
        tipo,
        x: 130 + offset,
        y: 125 + offset,
        ancho: 140,
        alto: 16,
        rotacion: 0,
        escala: 1,
        lados: 2,
        fill: 'transparent',
        stroke: '#FACC15',
        strokeWidth: 2.5,
        estiloLinea: 'entera',
        puntaFlecha: 'fin',
        opacidad: 1,
        texto: '',
        colorTexto: '#FDE047',
        anguloGrados: 0,
      };
    case 'flecha':
      return {
        id,
        tipo,
        x: 140 + offset,
        y: 125 + offset,
        ancho: 120,
        alto: 24,
        rotacion: 0,
        escala: 1,
        lados: 2,
        fill: '#38BDF8',
        stroke: '#38BDF8',
        strokeWidth: 2.5,
        estiloLinea: 'entera',
        puntaFlecha: 'fin',
        opacidad: 1,
        texto: '',
        colorTexto: '#E0F2FE',
        anguloGrados: 0,
      };
    case 'angulo':
      return {
        id,
        tipo,
        x: 190 + offset,
        y: 125 + offset,
        ancho: 52,
        alto: 52,
        rotacion: 0,
        escala: 1,
        lados: 2,
        fill: 'rgba(250,204,21,0.14)',
        stroke: '#FACC15',
        strokeWidth: 2,
        estiloLinea: 'entera',
        puntaFlecha: 'fin',
        opacidad: 1,
        texto: '40°',
        colorTexto: '#FDE047',
        anguloGrados: 40,
      };
    case 'vertice':
      return {
        id,
        tipo,
        x: 120 + offset,
        y: 80 + offset,
        ancho: 28,
        alto: 28,
        rotacion: 0,
        escala: 1,
        lados: 1,
        fill: '#140c28',
        stroke: '#FACC15',
        strokeWidth: 2,
        estiloLinea: 'entera',
        puntaFlecha: 'fin',
        opacidad: 1,
        texto: ['A', 'B', 'C', 'D', 'E', 'F'][index % 6],
        colorTexto: '#FDE047',
        anguloGrados: 0,
      };
    case 'tabla': {
      const inicial = [
        ['x', 'y'],
        ['', ''],
        ['', ''],
      ];
      return {
        id,
        tipo: 'tabla',
        x: 210 + offset,
        y: 125 + offset,
        ancho: 132,
        alto: 84,
        rotacion: 0,
        escala: 1,
        lados: 2,
        fill: 'rgba(20,12,40,0.92)',
        stroke: '#38BDF8',
        strokeWidth: 1.5,
        estiloLinea: 'entera',
        puntaFlecha: 'fin',
        opacidad: 1,
        texto: '',
        colorTexto: '#F8FAFC',
        anguloGrados: 0,
        celdas: inicial,
      };
    }
    case 'libre':
      return {
        id,
        tipo: 'libre',
        x: 210 + offset,
        y: 130 + offset,
        ancho: 90,
        alto: 70,
        rotacion: 0,
        escala: 1,
        lados: 3,
        fill: 'rgba(251,146,60,0.2)',
        stroke: '#FB923C',
        strokeWidth: 2.5,
        estiloLinea: 'entera',
        puntaFlecha: 'fin',
        opacidad: 1,
        texto: '',
        colorTexto: '#F8FAFC',
        anguloGrados: 0,
        puntos: [
          { x: 0, y: -35 },
          { x: 45, y: 35 },
          { x: -45, y: 35 },
        ],
        cerrado: true,
      };
    case 'etiqueta':
    default:
      return {
        id,
        tipo: 'etiqueta',
        x: 200 + offset,
        y: 75 + offset,
        ancho: 92,
        alto: 28,
        rotacion: 0,
        escala: 1,
        lados: 0,
        fill: 'transparent',
        stroke: 'transparent',
        strokeWidth: 0,
        estiloLinea: 'entera',
        puntaFlecha: 'fin',
        opacidad: 1,
        texto: '12 cm',
        colorTexto: '#67E8F9',
        anguloGrados: 0,
      };
  }
}

function normalizarElementoGeo(raw: Partial<ElementoGeo>, index: number): ElementoGeo {
  const base = crearElementoPorDefecto(raw.tipo || 'cuadrado', index);
  const puntosNorm = Array.isArray(raw.puntos)
    ? raw.puntos
        .filter((p) => p && typeof p.x === 'number' && typeof p.y === 'number')
        .map((p) => ({ x: Number(p.x), y: Number(p.y) }))
    : base.puntos;

  const celdasNorm =
    raw.tipo === 'tabla' || base.tipo === 'tabla'
      ? Array.isArray(raw.celdas) && raw.celdas.length > 0
        ? crearMatrizCeldas(
            raw.celdas.length,
            Math.max(1, ...raw.celdas.map((fila) => (Array.isArray(fila) ? fila.length : 1))),
            raw.celdas
          )
        : base.celdas
      : undefined;

  return {
    ...base,
    ...raw,
    id: typeof raw.id === 'string' && raw.id.trim() ? raw.id : generarIdElementoGeo(),
    x: typeof raw.x === 'number' && !Number.isNaN(raw.x) ? raw.x : base.x,
    y: typeof raw.y === 'number' && !Number.isNaN(raw.y) ? raw.y : base.y,
    ancho: typeof raw.ancho === 'number' && !Number.isNaN(raw.ancho) ? raw.ancho : base.ancho,
    alto: typeof raw.alto === 'number' && !Number.isNaN(raw.alto) ? raw.alto : base.alto,
    rotacion:
      typeof raw.rotacion === 'number' && !Number.isNaN(raw.rotacion) ? raw.rotacion : base.rotacion,
    escala: typeof raw.escala === 'number' && !Number.isNaN(raw.escala) ? raw.escala : base.escala,
    lados: typeof raw.lados === 'number' && !Number.isNaN(raw.lados) ? raw.lados : base.lados,
    fill: typeof raw.fill === 'string' ? raw.fill : base.fill,
    stroke: typeof raw.stroke === 'string' ? raw.stroke : base.stroke,
    strokeWidth:
      typeof raw.strokeWidth === 'number' && !Number.isNaN(raw.strokeWidth)
        ? raw.strokeWidth
        : base.strokeWidth,
    estiloLinea: raw.estiloLinea === 'punteada' ? 'punteada' : 'entera',
    puntaFlecha: raw.puntaFlecha === 'ambas' ? 'ambas' : 'fin',
    opacidad:
      typeof raw.opacidad === 'number' && !Number.isNaN(raw.opacidad) ? raw.opacidad : base.opacidad,
    texto: typeof raw.texto === 'string' ? raw.texto : base.texto,
    colorTexto: typeof raw.colorTexto === 'string' ? raw.colorTexto : base.colorTexto,
    anguloGrados:
      typeof raw.anguloGrados === 'number' && !Number.isNaN(raw.anguloGrados)
        ? raw.anguloGrados
        : base.anguloGrados,
    puntos: puntosNorm,
    cerrado: raw.cerrado !== undefined ? Boolean(raw.cerrado) : base.cerrado,
    celdas: celdasNorm,
  };
}

function construirElementoDesdePuntosAbsolutos(
  puntosAbs: { x: number; y: number }[],
  cerrado: boolean,
  stroke: string,
  fill: string,
  estiloLinea: EstiloLineaGeo,
  index: number
): ElementoGeo {
  const xs = puntosAbs.map((p) => p.x);
  const ys = puntosAbs.map((p) => p.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);

  const cx = Number(((minX + maxX) / 2).toFixed(1));
  const cy = Number(((minY + maxY) / 2).toFixed(1));
  const ancho = Math.max(24, Number((maxX - minX).toFixed(1)));
  const alto = Math.max(24, Number((maxY - minY).toFixed(1)));

  const puntosRel = puntosAbs.map((p) => ({
    x: Number((p.x - cx).toFixed(1)),
    y: Number((p.y - cy).toFixed(1)),
  }));

  const base = crearElementoPorDefecto('libre', index);
  const strokeFinal = stroke || '#FB923C';
  const fillFinal = cerrado
    ? fill || (strokeFinal === '#F8FAFC' ? 'rgba(248,250,252,0.2)' : `${strokeFinal}33`)
    : 'transparent';

  return {
    ...base,
    id: generarIdElementoGeo(),
    tipo: 'libre',
    x: cx,
    y: cy,
    ancho,
    alto,
    lados: puntosRel.length,
    stroke: strokeFinal,
    fill: fillFinal,
    estiloLinea,
    puntos: puntosRel,
    cerrado,
  };
}

function decodificarAtributoXml(str: string): string {
  return str
    .replace(/&quot;/g, '"')
    .replace(/&#34;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

function sanearFragmentoSvg(fragmento: string): string {
  if (!fragmento) return '';
  let limpio = fragmento
    .replace(/<(script|foreignObject|iframe|object|embed|style)[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<(script|foreignObject|iframe|object|embed|style)[^>]*\/?>/gi, '')
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|xlink:href)\s*=\s*(?:"\s*javascript:[^"]*"|'\s*javascript:[^']*')/gi, '');

  if (typeof DOMParser !== 'undefined') {
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${limpio}</svg>`, 'image/svg+xml');
      if (!doc.querySelector('parsererror') && doc.documentElement) {
        const prohibidos = ['script', 'foreignobject', 'iframe', 'object', 'embed'];
        doc.documentElement.querySelectorAll('*').forEach((node) => {
          const tag = node.tagName.toLowerCase();
          if (prohibidos.includes(tag)) {
            node.remove();
            return;
          }
          Array.from(node.attributes).forEach((attr) => {
            const nombre = attr.name.toLowerCase();
            const valor = attr.value.trim().toLowerCase();
            if (nombre.startsWith('on') || valor.startsWith('javascript:')) {
              node.removeAttribute(attr.name);
            }
          });
        });
        limpio = Array.from(doc.documentElement.childNodes)
          .map((n) => new XMLSerializer().serializeToString(n))
          .join('');
      }
    } catch {
      // Mantiene el saneamiento basado en expresiones regulares si XMLSerializer no está disponible
    }
  }

  return limpio;
}

function parsearTransformBasico(transformStr: string): {
  x?: number;
  y?: number;
  rotacion?: number;
  escala?: number;
} {
  const out: { x?: number; y?: number; rotacion?: number; escala?: number } = {};
  const tMatch = transformStr.match(/translate\(\s*([-\d.]+)(?:[,\s]+([-\d.]+))?\s*\)/i);
  if (tMatch) {
    out.x = Number(tMatch[1]);
    if (tMatch[2] !== undefined) out.y = Number(tMatch[2]);
  }
  const rMatch = transformStr.match(/rotate\(\s*([-\d.]+)/i);
  if (rMatch) out.rotacion = Number(rMatch[1]);
  const sMatch = transformStr.match(/scale\(\s*([-\d.]+)/i);
  if (sMatch) out.escala = Number(sMatch[1]);
  return out;
}

function extraerElementosDesdeSvgLegacy(svgStr: string): ElementoGeo[] {
  if (typeof DOMParser === 'undefined') return [];
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(svgStr, 'image/svg+xml');
    if (doc.querySelector('parsererror')) return [];
    const svgEl = doc.querySelector('svg');
    if (!svgEl) return [];

    const resultado: ElementoGeo[] = [];

    const grupos = Array.from(svgEl.children).filter(
      (n) => n.tagName.toLowerCase() === 'g'
    );

    if (grupos.length > 0) {
      for (const g of grupos) {
        const tf = parsearTransformBasico(g.getAttribute('transform') || '');
        const opAttr = Number(g.getAttribute('opacity') ?? '1');
        const rect = g.querySelector('rect');
        const circle = g.querySelector('circle');
        const polygon = g.querySelector('polygon');
        const polyline = g.querySelector('polyline');
        const line = g.querySelector('line');
        const text = g.querySelector('text');

        if (rect) {
          const w = Number(rect.getAttribute('width') || 80);
          const h = Number(rect.getAttribute('height') || 80);
          const stroke = rect.getAttribute('stroke') || '#38BDF8';
          const fill = rect.getAttribute('fill') || 'transparent';
          const sw = Number(rect.getAttribute('stroke-width') || 2);
          const dashed = Boolean(rect.getAttribute('stroke-dasharray'));
          const tipo: TipoElementoGeo =
            Math.abs(w - h) < 2 ? 'cuadrado' : 'rectangulo';
          resultado.push(
            normalizarElementoGeo(
              {
                tipo,
                x: tf.x ?? 210,
                y: tf.y ?? 130,
                ancho: Math.max(20, w),
                alto: Math.max(16, h),
                rotacion: tf.rotacion ?? 0,
                escala: tf.escala ?? 1,
                stroke,
                fill,
                strokeWidth: sw,
                estiloLinea: dashed ? 'punteada' : 'entera',
                opacidad: Number.isNaN(opAttr) ? 1 : opAttr,
                texto: text?.textContent?.trim() || '',
                colorTexto: text?.getAttribute('fill') || '#F8FAFC',
              },
              resultado.length
            )
          );
        } else if (circle) {
          const r = Number(circle.getAttribute('r') || 36);
          const stroke = circle.getAttribute('stroke') || '#E879F9';
          const fill = circle.getAttribute('fill') || 'transparent';
          const sw = Number(circle.getAttribute('stroke-width') || 2);
          const dashed = Boolean(circle.getAttribute('stroke-dasharray'));
          resultado.push(
            normalizarElementoGeo(
              {
                tipo: 'circulo',
                x: tf.x ?? 210,
                y: tf.y ?? 130,
                ancho: Math.max(24, r * 2),
                alto: Math.max(24, r * 2),
                rotacion: tf.rotacion ?? 0,
                escala: tf.escala ?? 1,
                stroke,
                fill,
                strokeWidth: sw,
                estiloLinea: dashed ? 'punteada' : 'entera',
                opacidad: Number.isNaN(opAttr) ? 1 : opAttr,
                texto: text?.textContent?.trim() || '',
                colorTexto: text?.getAttribute('fill') || '#F8FAFC',
              },
              resultado.length
            )
          );
        } else if (polygon || polyline) {
          const fuente = polygon || polyline!;
          const rawPts = (fuente.getAttribute('points') || '')
            .trim()
            .split(/[\s]+/)
            .map((pair) => {
              const [px, py] = pair.split(',').map(Number);
              return Number.isFinite(px) && Number.isFinite(py) ? { x: px, y: py } : null;
            })
            .filter((p): p is { x: number; y: number } => p !== null);

          if (rawPts.length >= 2) {
            const xs = rawPts.map((p) => p.x);
            const ys = rawPts.map((p) => p.y);
            const minX = Math.min(...xs);
            const maxX = Math.max(...xs);
            const minY = Math.min(...ys);
            const maxY = Math.max(...ys);
            const cxLocal = (minX + maxX) / 2;
            const cyLocal = (minY + maxY) / 2;
            const stroke = fuente.getAttribute('stroke') || '#FACC15';
            const fill = polygon
              ? fuente.getAttribute('fill') || 'rgba(250,204,21,0.16)'
              : 'transparent';
            const sw = Number(fuente.getAttribute('stroke-width') || 2);
            const dashed = Boolean(fuente.getAttribute('stroke-dasharray'));

            resultado.push(
              normalizarElementoGeo(
                {
                  tipo: 'libre',
                  x: (tf.x ?? 0) + cxLocal,
                  y: (tf.y ?? 0) + cyLocal,
                  ancho: Math.max(24, maxX - minX),
                  alto: Math.max(24, maxY - minY),
                  rotacion: tf.rotacion ?? 0,
                  escala: tf.escala ?? 1,
                  lados: rawPts.length,
                  stroke,
                  fill,
                  strokeWidth: sw,
                  estiloLinea: dashed ? 'punteada' : 'entera',
                  opacidad: Number.isNaN(opAttr) ? 1 : opAttr,
                  puntos: rawPts.map((p) => ({
                    x: Number((p.x - cxLocal).toFixed(1)),
                    y: Number((p.y - cyLocal).toFixed(1)),
                  })),
                  cerrado: Boolean(polygon) && rawPts.length >= 3,
                },
                resultado.length
              )
            );
          }
        } else if (line) {
          const x1 = Number(line.getAttribute('x1') || -60);
          const y1 = Number(line.getAttribute('y1') || 0);
          const x2 = Number(line.getAttribute('x2') || 60);
          const y2 = Number(line.getAttribute('y2') || 0);
          const len = Math.max(24, Math.hypot(x2 - x1, y2 - y1));
          const angLocal = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
          const stroke = line.getAttribute('stroke') || '#FACC15';
          const sw = Number(line.getAttribute('stroke-width') || 2);
          const dashed = Boolean(line.getAttribute('stroke-dasharray'));
          resultado.push(
            normalizarElementoGeo(
              {
                tipo: 'recta',
                x: (tf.x ?? 210) + (x1 + x2) / 2,
                y: (tf.y ?? 130) + (y1 + y2) / 2,
                ancho: len,
                alto: 16,
                rotacion: Math.round((tf.rotacion ?? 0) + angLocal),
                escala: tf.escala ?? 1,
                stroke,
                fill: 'transparent',
                strokeWidth: sw,
                estiloLinea: dashed ? 'punteada' : 'entera',
                opacidad: Number.isNaN(opAttr) ? 1 : opAttr,
              },
              resultado.length
            )
          );
        } else if (text && text.textContent?.trim()) {
          const tx = Number(text.getAttribute('x') || 0);
          const ty = Number(text.getAttribute('y') || 0);
          resultado.push(
            normalizarElementoGeo(
              {
                tipo: 'etiqueta',
                x: (tf.x ?? 210) + tx,
                y: (tf.y ?? 130) + ty,
                rotacion: tf.rotacion ?? 0,
                escala: tf.escala ?? 1,
                texto: text.textContent.trim(),
                colorTexto: text.getAttribute('fill') || '#67E8F9',
                opacidad: Number.isNaN(opAttr) ? 1 : opAttr,
              },
              resultado.length
            )
          );
        }
      }
      if (resultado.length > 0) return resultado;
    }

    for (const node of Array.from(svgEl.children)) {
      const tag = node.tagName.toLowerCase();
      if (tag === 'rect') {
        const x = Number(node.getAttribute('x') || 0);
        const y = Number(node.getAttribute('y') || 0);
        const w = Number(node.getAttribute('width') || 0);
        const h = Number(node.getAttribute('height') || 0);
        if (w >= 410 && h >= 250 && x <= 2 && y <= 2) continue;
        resultado.push(
          normalizarElementoGeo(
            {
              tipo: Math.abs(w - h) < 2 ? 'cuadrado' : 'rectangulo',
              x: x + w / 2,
              y: y + h / 2,
              ancho: Math.max(20, w),
              alto: Math.max(16, h),
              stroke: node.getAttribute('stroke') || '#38BDF8',
              fill: node.getAttribute('fill') || 'transparent',
              strokeWidth: Number(node.getAttribute('stroke-width') || 2),
            },
            resultado.length
          )
        );
      } else if (tag === 'circle') {
        const cx = Number(node.getAttribute('cx') || 210);
        const cy = Number(node.getAttribute('cy') || 130);
        const r = Number(node.getAttribute('r') || 36);
        resultado.push(
          normalizarElementoGeo(
            {
              tipo: 'circulo',
              x: cx,
              y: cy,
              ancho: Math.max(24, r * 2),
              alto: Math.max(24, r * 2),
              stroke: node.getAttribute('stroke') || '#E879F9',
              fill: node.getAttribute('fill') || 'transparent',
              strokeWidth: Number(node.getAttribute('stroke-width') || 2),
            },
            resultado.length
          )
        );
      } else if (tag === 'text' && node.textContent?.trim()) {
        resultado.push(
          normalizarElementoGeo(
            {
              tipo: 'etiqueta',
              x: Number(node.getAttribute('x') || 210),
              y: Number(node.getAttribute('y') || 130),
              texto: node.textContent.trim(),
              colorTexto: node.getAttribute('fill') || '#67E8F9',
            },
            resultado.length
          )
        );
      }
    }

    return resultado;
  } catch {
    return [];
  }
}

function extraerImagenBaseDesdeSvg(svgStr: string): string | null {
  const limpio = svgStr.trim();
  if (!limpio) return null;
  const attrMatch =
    limpio.match(/data-gurilab-imagen-base="([\s\S]*?)"(?=\s|>)/) ||
    limpio.match(/data-gurilab-imagen-base='([\s\S]*?)'(?=\s|>)/);
  if (attrMatch?.[1]) {
    return decodificarAtributoXml(attrMatch[1]);
  }
  const imgMatch =
    limpio.match(/<image[^>]*\b(?:href|xlink:href)="([^"]+)"/i) ||
    limpio.match(/<image[^>]*\b(?:href|xlink:href)='([^']+)'/i);
  return imgMatch?.[1] ? decodificarAtributoXml(imgMatch[1]) : null;
}

function extraerElementosDesdeSvgInicial(svgStr: string): ElementoGeo[] {
  const limpio = svgStr.trim();
  if (!limpio) return [];

  const matchDoble = limpio.match(/data-gurilab-elementos="([\s\S]*?)"(?=\s|>)/);
  const matchSimple = limpio.match(/data-gurilab-elementos='([\s\S]*?)'(?=\s|>)/);
  const rawAttr = matchDoble?.[1] ?? matchSimple?.[1];

  if (rawAttr) {
    try {
      const jsonStr = decodificarAtributoXml(rawAttr);
      const parsed = JSON.parse(jsonStr);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((item, idx) => normalizarElementoGeo(item, idx));
      }
    } catch {
      // Si el JSON no se puede parsear, intenta reconstruir desde el SVG
    }
  }

  return extraerElementosDesdeSvgLegacy(limpio);
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function poligonoRegularPuntos(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  lados: number
): string {
  const n = Math.max(3, lados);
  const pts: string[] = [];
  for (let i = 0; i < n; i++) {
    const ang = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    const px = cx + rx * Math.cos(ang);
    const py = cy + ry * Math.sin(ang);
    pts.push(`${px.toFixed(1)},${py.toFixed(1)}`);
  }
  return pts.join(' ');
}

function obtenerCajaBase(el: ElementoGeo) {
  if (el.tipo === 'libre' && Array.isArray(el.puntos) && el.puntos.length > 0) {
    let maxAbsX = 16;
    let maxAbsY = 14;
    for (const p of el.puntos) {
      maxAbsX = Math.max(maxAbsX, Math.abs(p.x));
      maxAbsY = Math.max(maxAbsY, Math.abs(p.y));
    }
    return {
      halfW: maxAbsX + 8,
      halfH: maxAbsY + 8,
    };
  }
  if (el.tipo === 'poliedro') {
    const w = Math.max(30, el.ancho * 0.75);
    const h = Math.max(30, el.alto * 0.75);
    const d = Math.max(12, w * 0.35);
    return {
      halfW: w / 2 + d + 8,
      halfH: h / 2 + d * 0.6 + 8,
    };
  }
  const baseW = Math.max(36, el.ancho);
  const baseH = Math.max(32, el.alto);
  return {
    halfW: baseW / 2 + 8,
    halfH: baseH / 2 + 8,
  };
}

function obtenerCajaMundoElemento(el: ElementoGeo) {
  const { halfW, halfH } = obtenerCajaBase(el);
  const esc = el.escala || 1;
  const rad = ((el.rotacion || 0) * Math.PI) / 180;
  const cos = Math.abs(Math.cos(rad));
  const sin = Math.abs(Math.sin(rad));
  const hw = (halfW * cos + halfH * sin) * esc;
  const hh = (halfW * sin + halfH * cos) * esc;
  return {
    minX: el.x - hw,
    maxX: el.x + hw,
    minY: el.y - hh,
    maxY: el.y + hh,
    cx: el.x,
    cy: el.y,
  };
}

export function renderElementoSvgString(el: ElementoGeo, seleccionado = false): string {
  const transform = `translate(${el.x.toFixed(1)}, ${el.y.toFixed(1)}) rotate(${el.rotacion}) scale(${el.escala})`;
  const stroke = el.stroke || '#38BDF8';
  const fill = el.fill || 'transparent';
  const sw = el.strokeWidth || 2;
  const op = el.opacidad ?? 1;
  const dashAttr = el.estiloLinea === 'punteada' ? ` stroke-dasharray="7 5"` : '';

  let cuerpo = '';
  if (el.tipo === 'cuadrado') {
    const s = Math.max(20, el.ancho);
    cuerpo = `<rect x="${(-s / 2).toFixed(1)}" y="${(-s / 2).toFixed(1)}" width="${s.toFixed(1)}" height="${s.toFixed(1)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${dashAttr}/>`;
  } else if (el.tipo === 'rectangulo') {
    const w = Math.max(20, el.ancho);
    const h = Math.max(16, el.alto);
    cuerpo = `<rect x="${(-w / 2).toFixed(1)}" y="${(-h / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${dashAttr}/>`;
  } else if (el.tipo === 'triangulo') {
    const w = Math.max(24, el.ancho);
    const h = Math.max(24, el.alto);
    const pts = `0,${(-h / 2).toFixed(1)} ${(-w / 2).toFixed(1)},${(h / 2).toFixed(1)} ${(w / 2).toFixed(1)},${(h / 2).toFixed(1)}`;
    cuerpo = `<polygon points="${pts}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${dashAttr}/>`;
  } else if (el.tipo === 'poligono') {
    const pts = poligonoRegularPuntos(0, 0, el.ancho / 2, el.alto / 2, el.lados || 5);
    cuerpo = `<polygon points="${pts}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${dashAttr}/>`;
  } else if (el.tipo === 'poliedro') {
    const w = Math.max(30, el.ancho * 0.75);
    const h = Math.max(30, el.alto * 0.75);
    const d = Math.max(12, w * 0.35);
    cuerpo = `
      <polygon points="${(-w / 2 + d).toFixed(1)},${(-h / 2 - d * 0.6).toFixed(1)} ${(w / 2 + d).toFixed(1)},${(-h / 2 - d * 0.6).toFixed(1)} ${(w / 2 + d).toFixed(1)},${(h / 2 - d * 0.6).toFixed(1)} ${(w / 2).toFixed(1)},${(h / 2).toFixed(1)} ${(-w / 2).toFixed(1)},${(h / 2).toFixed(1)} ${(-w / 2).toFixed(1)},${(-h / 2).toFixed(1)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${dashAttr}/>
      <rect x="${(-w / 2).toFixed(1)}" y="${(-h / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${dashAttr}/>
      <line x1="${(-w / 2).toFixed(1)}" y1="${(-h / 2).toFixed(1)}" x2="${(-w / 2 + d).toFixed(1)}" y2="${(-h / 2 - d * 0.6).toFixed(1)}" stroke="${stroke}" stroke-width="${sw * 0.85}"${dashAttr}/>
      <line x1="${(w / 2).toFixed(1)}" y1="${(-h / 2).toFixed(1)}" x2="${(w / 2 + d).toFixed(1)}" y2="${(-h / 2 - d * 0.6).toFixed(1)}" stroke="${stroke}" stroke-width="${sw * 0.85}"${dashAttr}/>
      <line x1="${(w / 2).toFixed(1)}" y1="${(h / 2).toFixed(1)}" x2="${(w / 2 + d).toFixed(1)}" y2="${(h / 2 - d * 0.6).toFixed(1)}" stroke="${stroke}" stroke-width="${sw * 0.85}"${dashAttr}/>
    `;
  } else if (el.tipo === 'circulo') {
    const r = Math.max(14, el.ancho / 2);
    cuerpo = `<circle cx="0" cy="0" r="${r.toFixed(1)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${dashAttr}/>`;
  } else if (el.tipo === 'semicirculo') {
    const r = Math.max(16, el.ancho / 2);
    cuerpo = `<path d="M ${(-r).toFixed(1)},0 A ${r.toFixed(1)},${r.toFixed(1)} 0 0,1 ${r.toFixed(1)},0 Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${dashAttr}/>`;
  } else if (el.tipo === 'recta') {
    const len = Math.max(24, el.ancho);
    cuerpo = `<line x1="${(-len / 2).toFixed(1)}" y1="0" x2="${(len / 2).toFixed(1)}" y2="0" stroke="${stroke}" stroke-width="${Math.max(1.5, sw)}" stroke-linecap="round"${dashAttr}/>`;
  } else if (el.tipo === 'flecha') {
    const len = Math.max(32, el.ancho);
    const halfLen = len / 2;
    const headLen = Math.min(16, Math.max(8, len * 0.16));
    const headHalf = Math.min(9, Math.max(5, headLen * 0.65));
    const xEndLine = halfLen - headLen;
    const xStartLine = el.puntaFlecha === 'ambas' ? -halfLen + headLen : -halfLen;
    const cabezaFin = `${halfLen.toFixed(1)},0 ${xEndLine.toFixed(1)},${(-headHalf).toFixed(1)} ${xEndLine.toFixed(1)},${headHalf.toFixed(1)}`;
    const cabezaInicio =
      el.puntaFlecha === 'ambas'
        ? `<polygon points="${(-halfLen).toFixed(1)},0 ${(-xEndLine).toFixed(1)},${(-headHalf).toFixed(1)} ${(-xEndLine).toFixed(1)},${headHalf.toFixed(1)}" fill="${stroke}"/>`
        : '';

    cuerpo = `
      <line x1="${xStartLine.toFixed(1)}" y1="0" x2="${xEndLine.toFixed(1)}" y2="0" stroke="${stroke}" stroke-width="${Math.max(1.8, sw)}" stroke-linecap="round"${dashAttr}/>
      <polygon points="${cabezaFin}" fill="${stroke}"/>
      ${cabezaInicio}
      ${
        el.texto
          ? `<text x="0" y="-8" text-anchor="middle" fill="${el.colorTexto || '#E0F2FE'}" font-size="11" font-weight="bold">${escapeXml(el.texto)}</text>`
          : ''
      }
    `;
  } else if (el.tipo === 'angulo') {
    const r = Math.max(16, el.ancho * 0.65);
    const rad = ((el.anguloGrados || 45) * Math.PI) / 180;
    const x2 = r * Math.cos(rad);
    const y2 = -r * Math.sin(rad);
    const arcR = r * 0.55;
    const ax = arcR * Math.cos(rad);
    const ay = -arcR * Math.sin(rad);
    const largeArc = (el.anguloGrados || 45) > 180 ? 1 : 0;
    cuerpo = `
      <line x1="0" y1="0" x2="${r.toFixed(1)}" y2="0" stroke="${stroke}" stroke-width="${sw}"${dashAttr}/>
      <line x1="0" y1="0" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${stroke}" stroke-width="${sw}"${dashAttr}/>
      <path d="M ${arcR.toFixed(1)},0 A ${arcR.toFixed(1)},${arcR.toFixed(1)} 0 ${largeArc},0 ${ax.toFixed(1)},${ay.toFixed(1)}" fill="${fill}" stroke="${stroke}" stroke-width="${Math.max(1.5, sw * 0.8)}"${dashAttr}/>
      ${
        el.texto
          ? `<text x="${(arcR + 10).toFixed(1)}" y="-6" fill="${el.colorTexto || '#FDE047'}" font-size="11" font-weight="bold">${escapeXml(el.texto)}</text>`
          : ''
      }
    `;
  } else if (el.tipo === 'vertice') {
    cuerpo = `
      <circle cx="0" cy="0" r="10" fill="${fill || '#140c28'}" stroke="${stroke}" stroke-width="${Math.max(1.5, sw)}"${dashAttr}/>
      <text x="0" y="4" text-anchor="middle" fill="${el.colorTexto || '#FDE047'}" font-size="11" font-weight="bold">${escapeXml(el.texto || 'A')}</text>
    `;
  } else if (el.tipo === 'tabla') {
    const matriz =
      Array.isArray(el.celdas) && el.celdas.length > 0
        ? el.celdas
        : [
            ['x', 'y'],
            ['', ''],
          ];
    const filasCount = matriz.length;
    const colsCount = Math.max(1, ...matriz.map((f) => f.length));
    const w = Math.max(54, el.ancho);
    const h = Math.max(36, el.alto);
    const cellH = h / filasCount;
    const borderStyle =
      el.estiloLinea === 'punteada' ? `1px dashed ${stroke}` : `1px solid ${stroke}`;
    const bgTabla = fill && fill !== 'transparent' ? fill : 'rgba(20,12,40,0.92)';

    const filasHtml = matriz
      .map((fila, rIdx) => {
        const colsHtml = Array.from({ length: colsCount }, (__, cIdx) => {
          const val = fila[cIdx] ?? '';
          return `<td style="border:${borderStyle};padding:2px 4px;text-align:center;vertical-align:middle;width:${(100 / colsCount).toFixed(2)}%;height:${cellH.toFixed(1)}px;color:${escapeXml(el.colorTexto || '#F8FAFC')};font-size:11px;font-weight:${rIdx === 0 ? '700' : '500'};line-height:1.15;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;">${escapeXml(val)}</td>`;
        }).join('');
        return `<tr>${colsHtml}</tr>`;
      })
      .join('');

    cuerpo = `
      <foreignObject x="${(-w / 2).toFixed(1)}" y="${(-h / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}">
        <div xmlns="http://www.w3.org/1999/xhtml" style="width:100%;height:100%;box-sizing:border-box;background:${bgTabla};border:${borderStyle};border-radius:4px;overflow:hidden;pointer-events:none;">
          <table style="width:100%;height:100%;border-collapse:collapse;table-layout:fixed;pointer-events:none;">
            <tbody>${filasHtml}</tbody>
          </table>
        </div>
      </foreignObject>
    `;
  } else if (el.tipo === 'libre') {
    const ptsArr = Array.isArray(el.puntos) && el.puntos.length > 0 ? el.puntos : [{ x: 0, y: 0 }];
    const ptsStr = ptsArr.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    if (el.cerrado !== false && ptsArr.length >= 3) {
      cuerpo = `<polygon points="${ptsStr}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"${dashAttr}/>`;
    } else {
      cuerpo = `<polyline points="${ptsStr}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"${dashAttr}/>`;
    }
  } else if (el.tipo === 'etiqueta') {
    cuerpo = `<text x="0" y="4" text-anchor="middle" fill="${el.colorTexto || '#67E8F9'}" font-size="12" font-weight="bold">${escapeXml(el.texto || 'Etiqueta')}</text>`;
  }

  if (
    el.tipo !== 'angulo' &&
    el.tipo !== 'vertice' &&
    el.tipo !== 'etiqueta' &&
    el.tipo !== 'flecha' &&
    el.tipo !== 'tabla' &&
    el.texto
  ) {
    cuerpo += `<text x="0" y="4" text-anchor="middle" fill="${el.colorTexto || '#F8FAFC'}" font-size="11" font-weight="bold">${escapeXml(el.texto)}</text>`;
  }

  let seleccionMarco = '';
  if (seleccionado) {
    const { halfW, halfH } = obtenerCajaBase(el);
    const rotHandleY = -halfH - 28;
    const scaleHandleX = halfW + 10;
    const scaleHandleY = halfH + 10;
    seleccionMarco = `
      <rect x="${(-halfW).toFixed(1)}" y="${(-halfH).toFixed(1)}" width="${(halfW * 2).toFixed(1)}" height="${(halfH * 2).toFixed(1)}" fill="none" stroke="#FACC15" stroke-width="1.5" stroke-dasharray="4 3" rx="4"/>
      <line x1="0" y1="${(-halfH).toFixed(1)}" x2="0" y2="${rotHandleY.toFixed(1)}" stroke="#FACC15" stroke-width="1.5" stroke-dasharray="2 2"/>
      <circle cx="0" cy="${rotHandleY.toFixed(1)}" r="6" fill="#FACC15" stroke="#0d071c" stroke-width="1.5"/>
      <rect x="${(scaleHandleX - 5.5).toFixed(1)}" y="${(scaleHandleY - 5.5).toFixed(1)}" width="11" height="11" rx="2" fill="#38BDF8" stroke="#0d071c" stroke-width="1.5"/>
    `;
  }

  return `<g transform="${transform}" opacity="${op}">${cuerpo}${seleccionMarco}</g>`;
}

export function construirSvgDesdeElementos(elementos: ElementoGeo[]): string {
  const contenido = elementos.map((el) => renderElementoSvgString(el, false)).join('\n  ');
  const serialized = escapeXml(JSON.stringify(elementos));
  return `<svg viewBox="0 0 420 260" xmlns="http://www.w3.org/2000/svg" data-gurilab-elementos="${serialized}">
  <rect width="420" height="260" rx="12" fill="#0d071c"/>
  ${contenido}
</svg>`;
}

function construirSvgConImagenDirecta(imageUrl: string): string {
  const imgEscapada = escapeXml(imageUrl);
  return `<svg viewBox="0 0 420 260" xmlns="http://www.w3.org/2000/svg" data-gurilab-imagen-base="${imgEscapada}">
  <rect width="420" height="260" rx="12" fill="#0d071c"/>
  <image href="${imgEscapada}" x="16" y="12" width="388" height="236" preserveAspectRatio="xMidYMid meet"/>
</svg>`;
}

export default function EditorFigurasGeometria({
  svgInicial,
  onChangeSvg,
}: EditorFigurasGeometriaProps) {
  const elementosIniciales = useMemo(
    () => (svgInicial?.trim() ? extraerElementosDesdeSvgInicial(svgInicial) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  const imagenInicial = useMemo(
    () => (svgInicial?.trim() ? extraerImagenBaseDesdeSvg(svgInicial) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const [elementos, setElementos] = useState<ElementoGeo[]>(elementosIniciales);
  const [seleccionadosIds, setSeleccionadosIds] = useState<string[]>(() =>
    elementosIniciales.length > 0 ? [elementosIniciales[elementosIniciales.length - 1].id] : []
  );
  const [svgExternoOverride, setSvgExternoOverride] = useState<string | null>(() => {
    const limpio = svgInicial?.trim() || '';
    if (!limpio) return null;
    if (elementosIniciales.length > 0) return null;
    return imagenInicial ? limpio : limpio;
  });

  // Modo dibujo libre punto a punto
  const [dibujandoLibre, setDibujandoLibre] = useState<boolean>(false);
  const [puntosLibresActuales, setPuntosLibresActuales] = useState<{ x: number; y: number }[]>([]);
  const [cursorLibre, setCursorLibre] = useState<{ x: number; y: number } | null>(null);
  const [colorTrazoLibre, setColorTrazoLibre] = useState<string>('#FB923C');
  const [colorRellenoLibre, setColorRellenoLibre] = useState<string>('rgba(251,146,60,0.2)');
  const [estiloLineaLibre, setEstiloLineaLibre] = useState<EstiloLineaGeo>('entera');

  const [arrastrandoId, setArrastrandoId] = useState<string | null>(null);
  const [modoArrastre, setModoArrastre] = useState<ModoArrastre>(null);
  const [offsetDrag, setOffsetDrag] = useState<{ dx: number; dy: number }>({ dx: 0, dy: 0 });
  const [inicioGrupoDrag, setInicioGrupoDrag] = useState<{
    origenX: number;
    origenY: number;
    centroX: number;
    centroY: number;
    distInicial: number;
    instantanea: ElementoGeo[];
  } | null>(null);
  const [cajaSeleccion, setCajaSeleccion] = useState<{
    x1: number;
    y1: number;
    x2: number;
    y2: number;
  } | null>(null);

  const [imagenUrl, setImagenUrl] = useState<string | null>(imagenInicial);
  const [mostrarBaseImagen, setMostrarBaseImagen] = useState<boolean>(true);
  const [opacidadBase, setOpacidadBase] = useState<number>(0.45);
  const [copiadoSvg, setCopiadoSvg] = useState<boolean>(false);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const ultimoSvgInicialRef = useRef<string>(svgInicial?.trim() || '');
  const elementosRef = useRef<ElementoGeo[]>(elementosIniciales);

  useEffect(() => {
    elementosRef.current = elementos;
  }, [elementos]);

  useEffect(() => {
    const limpio = svgInicial?.trim() || '';
    if (limpio === ultimoSvgInicialRef.current) return;
    ultimoSvgInicialRef.current = limpio;

    if (!limpio) {
      setElementos([]);
      setSeleccionadosIds([]);
      setSvgExternoOverride(null);
      setImagenUrl(null);
      return;
    }

    const extraidos = extraerElementosDesdeSvgInicial(limpio);
    const imgDetectada = extraerImagenBaseDesdeSvg(limpio);
    if (imgDetectada) {
      setImagenUrl(imgDetectada);
      setMostrarBaseImagen(true);
    }

    if (extraidos.length > 0) {
      setElementos(extraidos);
      setSeleccionadosIds([extraidos[extraidos.length - 1].id]);
      setSvgExternoOverride(null);
    } else {
      setElementos([]);
      setSeleccionadosIds([]);
      setSvgExternoOverride(limpio);
    }
  }, [svgInicial]);

  const seleccionadosSet = useMemo(() => new Set(seleccionadosIds), [seleccionadosIds]);

  const seleccionado = useMemo(() => {
    if (seleccionadosIds.length === 0) return null;
    const ultimoId = seleccionadosIds[seleccionadosIds.length - 1];
    return elementos.find((e) => e.id === ultimoId) || elementos[elementos.length - 1] || null;
  }, [elementos, seleccionadosIds]);

  const elementosSeleccionados = useMemo(
    () => elementos.filter((e) => seleccionadosSet.has(e.id)),
    [elementos, seleccionadosSet]
  );

  const boundsGrupo = useMemo(() => {
    if (elementosSeleccionados.length < 2) return null;
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const el of elementosSeleccionados) {
      const b = obtenerCajaMundoElemento(el);
      minX = Math.min(minX, b.minX);
      minY = Math.min(minY, b.minY);
      maxX = Math.max(maxX, b.maxX);
      maxY = Math.max(maxY, b.maxY);
    }
    if (!Number.isFinite(minX)) return null;
    return {
      minX,
      minY,
      maxX,
      maxY,
      cx: (minX + maxX) / 2,
      cy: (minY + maxY) / 2,
      ancho: Math.max(20, maxX - minX),
      alto: Math.max(20, maxY - minY),
    };
  }, [elementosSeleccionados]);

  const emitirSvg = (lista: ElementoGeo[]) => {
    const svgGenerado = lista.length > 0 ? construirSvgDesdeElementos(lista) : '';
    ultimoSvgInicialRef.current = svgGenerado.trim();
    setSvgExternoOverride(null);
    onChangeSvg(svgGenerado);
  };

  const sincronizarElementos = (next: ElementoGeo[]) => {
    setElementos(next);
    emitirSvg(next);
  };

  const normalizarGrados = (grados: number) => {
    let val = Math.round(grados);
    while (val > 180) val -= 360;
    while (val < -180) val += 360;
    return val;
  };

  const activarModoLibre = () => {
    setSvgExternoOverride(null);
    setDibujandoLibre((prev) => {
      const next = !prev;
      setPuntosLibresActuales([]);
      setCursorLibre(null);
      return next;
    });
  };

  const finalizarFiguraLibre = (cerrar: boolean) => {
    if (puntosLibresActuales.length < 2) {
      setDibujandoLibre(false);
      setPuntosLibresActuales([]);
      setCursorLibre(null);
      return;
    }
    const debeCerrar = cerrar && puntosLibresActuales.length >= 3;
    const nuevo = construirElementoDesdePuntosAbsolutos(
      puntosLibresActuales,
      debeCerrar,
      colorTrazoLibre,
      colorRellenoLibre,
      estiloLineaLibre,
      elementos.length
    );
    const next = [...elementos, nuevo];
    setDibujandoLibre(false);
    setPuntosLibresActuales([]);
    setCursorLibre(null);
    setSeleccionadosIds([nuevo.id]);
    sincronizarElementos(next);
  };

  const agregarElemento = (tipo: TipoElementoGeo) => {
    setDibujandoLibre(false);
    setPuntosLibresActuales([]);
    const nuevo = crearElementoPorDefecto(tipo, elementos.length);
    const next = [...elementos, nuevo];
    setSeleccionadosIds([nuevo.id]);
    sincronizarElementos(next);
  };

  const actualizarSeleccionado = (patch: Partial<ElementoGeo>) => {
    if (!seleccionado) return;
    const next = elementos.map((el) =>
      el.id === seleccionado.id ? { ...el, ...patch } : el
    );
    sincronizarElementos(next);
  };

  const cambiarDimensionesTabla = (nuevasFilas: number, nuevasCols: number) => {
    if (!seleccionado || seleccionado.tipo !== 'tabla') return;
    const f = Math.max(1, Math.min(8, nuevasFilas));
    const c = Math.max(1, Math.min(6, nuevasCols));
    const celdasActualizadas = crearMatrizCeldas(f, c, seleccionado.celdas);
    actualizarSeleccionado({
      celdas: celdasActualizadas,
      alto: Math.max(36, f * 26),
      ancho: Math.max(54, c * 56),
    });
  };

  const actualizarCeldaTabla = (filaIdx: number, colIdx: number, valor: string) => {
    if (!seleccionado || seleccionado.tipo !== 'tabla') return;
    const baseCeldas =
      Array.isArray(seleccionado.celdas) && seleccionado.celdas.length > 0
        ? seleccionado.celdas
        : crearMatrizCeldas(2, 2);
    const nextCeldas = baseCeldas.map((fila, r) =>
      r === filaIdx ? fila.map((cel, c) => (c === colIdx ? valor : cel)) : [...fila]
    );
    actualizarSeleccionado({ celdas: nextCeldas });
  };

  const duplicarSeleccion = () => {
    if (elementosSeleccionados.length === 0) return;
    const nuevos: ElementoGeo[] = elementosSeleccionados.map((el, idx) => ({
      ...el,
      id: generarIdElementoGeo(),
      x: Number(Math.min(404, el.x + 18 + idx * 4).toFixed(1)),
      y: Number(Math.min(244, el.y + 18 + idx * 4).toFixed(1)),
      celdas: el.celdas ? el.celdas.map((r) => [...r]) : undefined,
      puntos: el.puntos ? el.puntos.map((p) => ({ ...p })) : undefined,
    }));
    const next = [...elementos, ...nuevos];
    setSeleccionadosIds(nuevos.map((n) => n.id));
    sincronizarElementos(next);
  };

  const escalarSeleccionGrupo = (factor: number) => {
    if (!boundsGrupo || elementosSeleccionados.length < 2) return;
    const { cx, cy } = boundsGrupo;
    const next = elementos.map((el) => {
      if (!seleccionadosSet.has(el.id)) return el;
      const nx = cx + (el.x - cx) * factor;
      const ny = cy + (el.y - cy) * factor;
      const nuevaEsc = Math.max(0.25, Math.min(3.5, (el.escala || 1) * factor));
      return {
        ...el,
        x: Number(Math.max(12, Math.min(408, nx)).toFixed(1)),
        y: Number(Math.max(12, Math.min(248, ny)).toFixed(1)),
        escala: Number(nuevaEsc.toFixed(2)),
      };
    });
    sincronizarElementos(next);
  };

  const moverCapaSeleccionado = (direccion: 'arriba' | 'abajo') => {
    if (!seleccionado) return;
    const idx = elementos.findIndex((e) => e.id === seleccionado.id);
    if (idx === -1) return;
    const targetIdx = direccion === 'arriba' ? idx + 1 : idx - 1;
    if (targetIdx < 0 || targetIdx >= elementos.length) return;
    const next = [...elementos];
    const [item] = next.splice(idx, 1);
    next.splice(targetIdx, 0, item);
    sincronizarElementos(next);
  };

  const eliminarSeleccion = () => {
    if (seleccionadosIds.length === 0) return;
    const next = elementos.filter((el) => !seleccionadosSet.has(el.id));
    setSeleccionadosIds(next.length > 0 ? [next[next.length - 1].id] : []);
    sincronizarElementos(next);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (dibujandoLibre) {
        if (e.key === 'Escape') {
          e.preventDefault();
          setDibujandoLibre(false);
          setPuntosLibresActuales([]);
          setCursorLibre(null);
        } else if (e.key === 'Enter' && puntosLibresActuales.length >= 2) {
          e.preventDefault();
          finalizarFiguraLibre(true);
        }
        return;
      }

      if (seleccionadosIds.length === 0 || svgExternoOverride) return;

      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        eliminarSeleccion();
      } else if (
        e.key === 'ArrowLeft' ||
        e.key === 'ArrowRight' ||
        e.key === 'ArrowUp' ||
        e.key === 'ArrowDown'
      ) {
        e.preventDefault();
        const paso = e.shiftKey ? 10 : 1;
        const dx = e.key === 'ArrowLeft' ? -paso : e.key === 'ArrowRight' ? paso : 0;
        const dy = e.key === 'ArrowUp' ? -paso : e.key === 'ArrowDown' ? paso : 0;
        const next = elementos.map((el) =>
          seleccionadosSet.has(el.id)
            ? {
                ...el,
                x: Number(Math.max(12, Math.min(408, el.x + dx)).toFixed(1)),
                y: Number(Math.max(12, Math.min(248, el.y + dy)).toFixed(1)),
              }
            : el
        );
        sincronizarElementos(next);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    seleccionadosIds,
    seleccionadosSet,
    svgExternoOverride,
    elementos,
    dibujandoLibre,
    puntosLibresActuales,
  ]);

  const limpiarLienzo = () => {
    setElementos([]);
    setSeleccionadosIds([]);
    setDibujandoLibre(false);
    setPuntosLibresActuales([]);
    setCursorLibre(null);
    setSvgExternoOverride(null);
    setImagenUrl(null);
    ultimoSvgInicialRef.current = '';
    if (fileInputRef.current) fileInputRef.current.value = '';
    onChangeSvg('');
  };

  const quitarImagenBase = () => {
    setImagenUrl(null);
    setMostrarBaseImagen(true);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (elementos.length > 0) {
      setSvgExternoOverride(null);
      onChangeSvg(construirSvgDesdeElementos(elementos));
    } else if (svgExternoOverride?.includes('<image')) {
      setSvgExternoOverride(null);
      ultimoSvgInicialRef.current = '';
      onChangeSvg('');
    }
  };

  const usarImagenDirectaEnEjercicio = () => {
    if (!imagenUrl) return;
    const svgImg = construirSvgConImagenDirecta(imagenUrl);
    ultimoSvgInicialRef.current = svgImg.trim();
    setSvgExternoOverride(svgImg);
    setSeleccionadosIds([]);
    onChangeSvg(svgImg);
  };

  const obtenerCoordenadasSvg = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: 210, y: 130 };
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return { x: 210, y: 130 };
    const x = ((clientX - rect.left) / rect.width) * 420;
    const y = ((clientY - rect.top) / rect.height) * 260;
    return { x, y };
  };

  const iniciarInteraccionElemento = (
    e: React.PointerEvent,
    el: ElementoGeo,
    modo: Exclude<ModoArrastre, 'seleccion_caja' | 'escalar_grupo' | null>
  ) => {
    if (dibujandoLibre) return;
    e.stopPropagation();
    setSvgExternoOverride(null);
    const pt = obtenerCoordenadasSvg(e.clientX, e.clientY);

    let idsActivos = seleccionadosIds;
    if (e.shiftKey && modo === 'mover') {
      if (seleccionadosSet.has(el.id)) {
        idsActivos = seleccionadosIds.filter((id) => id !== el.id);
        setSeleccionadosIds(idsActivos);
        return;
      } else {
        idsActivos = [...seleccionadosIds, el.id];
        setSeleccionadosIds(idsActivos);
      }
    } else {
      idsActivos = seleccionadosSet.has(el.id) ? seleccionadosIds : [el.id];
      setSeleccionadosIds(idsActivos);
    }

    setArrastrandoId(el.id);
    setModoArrastre(modo);

    if (modo === 'mover') {
      setOffsetDrag({ dx: pt.x - el.x, dy: pt.y - el.y });
      setInicioGrupoDrag({
        origenX: pt.x,
        origenY: pt.y,
        centroX: el.x,
        centroY: el.y,
        distInicial: 50,
        instantanea: elementos.map((item) => ({ ...item })),
      });
    } else if (modo === 'redimensionar') {
      const dist = Math.max(10, Math.hypot(pt.x - el.x, pt.y - el.y));
      setInicioGrupoDrag({
        origenX: pt.x,
        origenY: pt.y,
        centroX: el.x,
        centroY: el.y,
        distInicial: dist,
        instantanea: elementos.map((item) => ({ ...item })),
      });
    }

    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
  };

  const iniciarEscalarGrupo = (e: React.PointerEvent) => {
    if (!boundsGrupo || elementosSeleccionados.length < 2) return;
    e.stopPropagation();
    const pt = obtenerCoordenadasSvg(e.clientX, e.clientY);
    const dist = Math.max(12, Math.hypot(pt.x - boundsGrupo.cx, pt.y - boundsGrupo.cy));
    setArrastrandoId('__grupo__');
    setModoArrastre('escalar_grupo');
    setInicioGrupoDrag({
      origenX: pt.x,
      origenY: pt.y,
      centroX: boundsGrupo.cx,
      centroY: boundsGrupo.cy,
      distInicial: dist,
      instantanea: elementos.map((item) => ({ ...item })),
    });
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
  };

  const handlePointerDownFondoLienzo = (e: React.PointerEvent<SVGSVGElement>) => {
    const pt = obtenerCoordenadasSvg(e.clientX, e.clientY);

    if (dibujandoLibre) {
      e.stopPropagation();
      if (puntosLibresActuales.length >= 3) {
        const primero = puntosLibresActuales[0];
        const distAlPrimero = Math.hypot(pt.x - primero.x, pt.y - primero.y);
        if (distAlPrimero <= 14) {
          finalizarFiguraLibre(true);
          return;
        }
      }
      setPuntosLibresActuales((prev) => [
        ...prev,
        { x: Number(pt.x.toFixed(1)), y: Number(pt.y.toFixed(1)) },
      ]);
      return;
    }

    if (svgExternoOverride) return;
    setArrastrandoId('__caja__');
    setModoArrastre('seleccion_caja');
    setCajaSeleccion({ x1: pt.x, y1: pt.y, x2: pt.x, y2: pt.y });
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
  };

  const handlePointerMoveCanvas = (e: React.PointerEvent<SVGSVGElement>) => {
    const pt = obtenerCoordenadasSvg(e.clientX, e.clientY);

    if (dibujandoLibre) {
      setCursorLibre({ x: Number(pt.x.toFixed(1)), y: Number(pt.y.toFixed(1)) });
      return;
    }

    if (!arrastrandoId || !modoArrastre) return;

    if (modoArrastre === 'seleccion_caja' && cajaSeleccion) {
      setCajaSeleccion((prev) => (prev ? { ...prev, x2: pt.x, y2: pt.y } : null));
      return;
    }

    if (modoArrastre === 'escalar_grupo' && inicioGrupoDrag) {
      const distActual = Math.max(
        12,
        Math.hypot(pt.x - inicioGrupoDrag.centroX, pt.y - inicioGrupoDrag.centroY)
      );
      const factor = Math.max(
        0.25,
        Math.min(3.5, distActual / Math.max(12, inicioGrupoDrag.distInicial))
      );
      const { centroX: cx, centroY: cy, instantanea } = inicioGrupoDrag;
      const next = instantanea.map((el) => {
        if (!seleccionadosSet.has(el.id)) return el;
        const nx = cx + (el.x - cx) * factor;
        const ny = cy + (el.y - cy) * factor;
        const nuevaEsc = Math.max(0.25, Math.min(3.5, (el.escala || 1) * factor));
        return {
          ...el,
          x: Number(Math.max(12, Math.min(408, nx)).toFixed(1)),
          y: Number(Math.max(12, Math.min(248, ny)).toFixed(1)),
          escala: Number(nuevaEsc.toFixed(2)),
        };
      });
      setElementos(next);
      return;
    }

    const moverEnGrupo =
      modoArrastre === 'mover' && seleccionadosIds.length > 1 && inicioGrupoDrag;

    const deltaX = inicioGrupoDrag ? pt.x - inicioGrupoDrag.origenX : 0;
    const deltaY = inicioGrupoDrag ? pt.y - inicioGrupoDrag.origenY : 0;

    const baseList = moverEnGrupo ? inicioGrupoDrag.instantanea : elementos;

    const next = baseList.map((el) => {
      if (moverEnGrupo) {
        if (!seleccionadosSet.has(el.id)) return el;
        return {
          ...el,
          x: Number(Math.max(12, Math.min(408, el.x + deltaX)).toFixed(1)),
          y: Number(Math.max(12, Math.min(248, el.y + deltaY)).toFixed(1)),
        };
      }

      if (el.id !== arrastrandoId) return el;

      if (modoArrastre === 'mover') {
        const nx = Math.max(12, Math.min(408, pt.x - offsetDrag.dx));
        const ny = Math.max(12, Math.min(248, pt.y - offsetDrag.dy));
        return {
          ...el,
          x: Number(nx.toFixed(1)),
          y: Number(ny.toFixed(1)),
        };
      }

      if (modoArrastre === 'rotar') {
        const rad = Math.atan2(pt.y - el.y, pt.x - el.x);
        let grados = (rad * 180) / Math.PI + 90;
        if (e.shiftKey) {
          grados = Math.round(grados / 15) * 15;
        }
        return {
          ...el,
          rotacion: normalizarGrados(grados),
        };
      }

      if (modoArrastre === 'redimensionar') {
        const distActual = Math.max(10, Math.hypot(pt.x - el.x, pt.y - el.y));
        const distIni = inicioGrupoDrag?.distInicial || 50;
        const escIni = el.escala || 1;
        const factor = distActual / Math.max(10, distIni);
        const nuevaEscala = Math.max(0.3, Math.min(3.5, escIni * factor));
        return {
          ...el,
          escala: Number(nuevaEscala.toFixed(2)),
        };
      }

      return el;
    });

    setElementos(next);
  };

  const handlePointerUpCanvas = (e: React.PointerEvent<SVGSVGElement>) => {
    e.stopPropagation();

    const huboTransformacion =
      modoArrastre === 'mover' ||
      modoArrastre === 'rotar' ||
      modoArrastre === 'redimensionar' ||
      modoArrastre === 'escalar_grupo';

    if (modoArrastre === 'seleccion_caja' && cajaSeleccion) {
      const minX = Math.min(cajaSeleccion.x1, cajaSeleccion.x2);
      const maxX = Math.max(cajaSeleccion.x1, cajaSeleccion.x2);
      const minY = Math.min(cajaSeleccion.y1, cajaSeleccion.y2);
      const maxY = Math.max(cajaSeleccion.y1, cajaSeleccion.y2);
      const anchoCaja = maxX - minX;
      const altoCaja = maxY - minY;

      if (anchoCaja > 6 || altoCaja > 6) {
        const matched = elementos
          .filter((el) => {
            const b = obtenerCajaMundoElemento(el);
            return b.maxX >= minX && b.minX <= maxX && b.maxY >= minY && b.minY <= maxY;
          })
          .map((el) => el.id);
        if (matched.length > 0) {
          setSeleccionadosIds(
            e.shiftKey ? Array.from(new Set([...seleccionadosIds, ...matched])) : matched
          );
        }
      }
      setCajaSeleccion(null);
    }

    setArrastrandoId(null);
    setModoArrastre(null);
    setInicioGrupoDrag(null);

    if (huboTransformacion) {
      emitirSvg(elementosRef.current);
    }
  };

  const handleArchivoImagen = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      setImagenUrl(dataUrl);
      setMostrarBaseImagen(true);
      setSvgExternoOverride(null);
    };
    reader.readAsDataURL(file);
  };

  const copiarSvg = async () => {
    if (!svgFinal) return;
    try {
      await navigator.clipboard.writeText(svgFinal);
      setCopiadoSvg(true);
      setTimeout(() => setCopiadoSvg(false), 1800);
    } catch {
      // Ignorar si el navegador bloquea el portapapeles
    }
  };

  const svgFinal =
    svgExternoOverride ?? (elementos.length > 0 ? construirSvgDesdeElementos(elementos) : '');

  const cercaDelPrimerPunto =
    dibujandoLibre &&
    puntosLibresActuales.length >= 3 &&
    cursorLibre !== null &&
    Math.hypot(
      cursorLibre.x - puntosLibresActuales[0].x,
      cursorLibre.y - puntosLibresActuales[0].y
    ) <= 14;

  const celdasSeleccionadas =
    seleccionado?.tipo === 'tabla'
      ? Array.isArray(seleccionado.celdas) && seleccionado.celdas.length > 0
        ? seleccionado.celdas
        : crearMatrizCeldas(2, 2)
      : [];
  const filasTablaSel = celdasSeleccionadas.length;
  const colsTablaSel =
    filasTablaSel > 0 ? Math.max(1, ...celdasSeleccionadas.map((r) => r.length)) : 2;

  return (
    <div className="p-3.5 sm:p-4 rounded-2xl bg-[#140c28] border border-purple-700/80 space-y-4 min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-arcade text-[8px] text-cyan-300">
          🎨 MÓDULO EDITOR DE FORMAS Y FIGURAS GEOMÉTRICAS
        </span>
        <div className="flex flex-wrap items-center gap-2">
          {elementos.length > 0 && !svgExternoOverride && !dibujandoLibre && (
            <select
              value={seleccionado?.id || ''}
              onChange={(e) => {
                if (e.target.value) setSeleccionadosIds([e.target.value]);
              }}
              aria-label="Seleccionar elemento del lienzo"
              className="px-2 py-1 rounded bg-slate-950 text-cyan-200 border border-purple-700 text-[11px] font-semibold"
            >
              {elementos.map((el, idx) => (
                <option key={el.id} value={el.id}>
                  {idx + 1}. {el.tipo} {el.texto ? `(${el.texto})` : ''}
                </option>
              ))}
            </select>
          )}
          {elementosSeleccionados.length > 0 && !svgExternoOverride && !dibujandoLibre && (
            <>
              <span className="px-2 py-0.5 rounded bg-amber-400/15 text-amber-300 border border-amber-400/40 text-[10px] font-bold">
                {elementosSeleccionados.length} sel.
              </span>
              <button
                type="button"
                onClick={duplicarSeleccion}
                className="px-2.5 py-1 rounded bg-purple-950 hover:bg-purple-900 text-purple-200 border border-purple-500/40 text-[11px] font-bold"
              >
                ⧉ Duplicar
                {elementosSeleccionados.length > 1 ? ` (${elementosSeleccionados.length})` : ''}
              </button>
              {elementosSeleccionados.length === 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => moverCapaSeleccionado('abajo')}
                    className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 text-[11px] font-bold"
                    title="Enviar atrás"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    onClick={() => moverCapaSeleccionado('arriba')}
                    className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 text-[11px] font-bold"
                    title="Traer al frente"
                  >
                    ↑
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={eliminarSeleccion}
                className="px-2.5 py-1 rounded bg-rose-950 hover:bg-rose-900 text-rose-200 border border-rose-500/40 text-[11px] font-bold"
              >
                🗑 Borrar
                {elementosSeleccionados.length > 1 ? ` (${elementosSeleccionados.length})` : ''}
              </button>
            </>
          )}
          {(elementos.length > 0 || svgExternoOverride || imagenUrl || dibujandoLibre) && (
            <button
              type="button"
              onClick={limpiarLienzo}
              className="px-2.5 py-1 rounded bg-slate-950 hover:bg-slate-900 text-amber-300 border border-amber-400/40 text-[11px] font-bold"
            >
              Limpiar lienzo
            </button>
          )}
        </div>
      </div>

      {/* Botonera de formas, flechas, tablitas, figura libre, ángulos, vértices y etiquetas */}
      <div className="flex flex-wrap gap-1.5">
        {(
          [
            ['cuadrado', '□ Cuadrado'],
            ['rectangulo', '▭ Rectángulo'],
            ['triangulo', '△ Triángulo'],
            ['poligono', '⬡ Polígono'],
            ['poliedro', '🧊 Poliedro'],
            ['circulo', '○ Círculo'],
            ['semicirculo', '◠ Semicírculo'],
            ['recta', '— Recta'],
            ['flecha', '→ Flecha'],
            ['angulo', '∠ Ángulo'],
            ['vertice', 'A Vértice'],
            ['etiqueta', 'T Etiqueta'],
            ['tabla', '⊞ Tabla'],
          ] as [TipoElementoGeo, string][]
        ).map(([tipo, label]) => (
          <button
            key={tipo}
            type="button"
            onClick={() => agregarElemento(tipo)}
            className="px-2.5 py-1.5 rounded-lg bg-slate-950 hover:bg-purple-900 text-white text-[11px] font-bold border border-purple-800 hover:border-cyan-400 transition-colors"
          >
            + {label}
          </button>
        ))}
        <button
          type="button"
          onClick={activarModoLibre}
          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-colors ${
            dibujandoLibre
              ? 'bg-amber-400 text-slate-950 border-amber-300'
              : 'bg-slate-950 hover:bg-purple-900 text-orange-300 border-orange-500/50 hover:border-orange-400'
          }`}
        >
          {dibujandoLibre ? '✎ Dibujando puntos (clic en 1.º para cerrar)' : '+ ✎ Figura libre'}
        </button>
      </div>

      {/* Barra de controles cuando está activo el modo Figura libre */}
      {dibujandoLibre && !svgExternoOverride && (
        <div className="p-2.5 rounded-xl bg-orange-950/35 border border-orange-400/50 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="text-orange-200">
            <strong>Figura libre:</strong> hacé clic para marcar puntos ({puntosLibresActuales.length}{' '}
            {puntosLibresActuales.length === 1 ? 'punto' : 'puntos'}).
            {puntosLibresActuales.length >= 3
              ? ' Tocá el punto verde inicial para cerrar.'
              : ' Marcá al menos 3 puntos para cerrar.'}
          </div>
          <div className="flex items-center gap-1.5">
            {puntosLibresActuales.length >= 3 && (
              <button
                type="button"
                onClick={() => finalizarFiguraLibre(true)}
                className="px-2.5 py-1 rounded bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold"
              >
                ✓ Cerrar figura
              </button>
            )}
            {puntosLibresActuales.length >= 2 && (
              <button
                type="button"
                onClick={() => finalizarFiguraLibre(false)}
                className="px-2.5 py-1 rounded bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold"
              >
                ↝ Línea abierta
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setDibujandoLibre(false);
                setPuntosLibresActuales([]);
                setCursorLibre(null);
              }}
              className="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 font-bold"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* Lienzo interactivo */}
      <div className="rounded-xl overflow-hidden border-2 border-purple-800 bg-[#0d071c]">
        {svgExternoOverride ? (
          <div className="p-3 space-y-2">
            <div className="flex items-center justify-between text-[11px] text-amber-300">
              <span>📌 Esquema listo para asociar al ejercicio</span>
              <button
                type="button"
                onClick={() => {
                  setSvgExternoOverride(null);
                  onChangeSvg(
                    elementos.length > 0 ? construirSvgDesdeElementos(elementos) : ''
                  );
                }}
                className="text-cyan-300 hover:underline font-bold"
              >
                Volver a editar formas
              </button>
            </div>
            <div
              className="w-full max-h-[260px] flex items-center justify-center overflow-hidden"
              dangerouslySetInnerHTML={{ __html: sanearFragmentoSvg(svgExternoOverride) }}
            />
          </div>
        ) : (
          <svg
            ref={svgRef}
            viewBox="0 0 420 260"
            onPointerDown={handlePointerDownFondoLienzo}
            onPointerMove={handlePointerMoveCanvas}
            onPointerUp={handlePointerUpCanvas}
            className={`w-full h-auto max-h-[270px] select-none touch-none ${
              dibujandoLibre ? 'cursor-crosshair' : 'cursor-default'
            }`}
          >
            <rect width="420" height="260" rx="12" fill="#0d071c" />
            <g stroke="rgba(148,163,184,0.12)" strokeWidth="1">
              <line x1="0" y1="65" x2="420" y2="65" />
              <line x1="0" y1="130" x2="420" y2="130" />
              <line x1="0" y1="195" x2="420" y2="195" />
              <line x1="105" y1="0" x2="105" y2="260" />
              <line x1="210" y1="0" x2="210" y2="260" />
              <line x1="315" y1="0" x2="315" y2="260" />
            </g>

            {imagenUrl && mostrarBaseImagen && (
              <image
                href={imagenUrl}
                x="16"
                y="12"
                width="388"
                height="236"
                opacity={opacidadBase}
                preserveAspectRatio="xMidYMid meet"
                pointerEvents="none"
              />
            )}

            {elementos.length === 0 && !imagenUrl && !dibujandoLibre && (
              <text
                x="210"
                y="134"
                textAnchor="middle"
                fill="#64748B"
                fontSize="12"
              >
                Lienzo vacío — agregá formas, flechas, tablas, dibujá libre o arrastrá para seleccionar
              </text>
            )}

            {elementos.map((el) => {
              const esSeleccionado = seleccionadosSet.has(el.id);
              const mostrarMarcoIndividual = esSeleccionado && elementosSeleccionados.length === 1;
              const { halfW, halfH } = obtenerCajaBase(el);
              const rotHandleY = -halfH - 28;
              const scaleHandleX = halfW + 10;
              const scaleHandleY = halfH + 10;
              const cuerpoInterno = sanearFragmentoSvg(
                renderElementoSvgString(
                  { ...el, x: 0, y: 0, rotacion: 0, escala: 1 },
                  false
                ).replace(/^<g[^>]*>|<\/g>$/g, '')
              );

              return (
                <g key={el.id}>
                  <g
                    transform={`translate(${el.x.toFixed(1)}, ${el.y.toFixed(1)}) rotate(${el.rotacion}) scale(${el.escala})`}
                    opacity={el.opacidad ?? 1}
                    onPointerDown={(e) => iniciarInteraccionElemento(e, el, 'mover')}
                    className={dibujandoLibre ? 'cursor-crosshair' : 'cursor-move'}
                  >
                    <g dangerouslySetInnerHTML={{ __html: cuerpoInterno }} />
                    <rect
                      x={(-halfW).toFixed(1)}
                      y={(-halfH).toFixed(1)}
                      width={(halfW * 2).toFixed(1)}
                      height={(halfH * 2).toFixed(1)}
                      fill="rgba(255,255,255,0.001)"
                      stroke="none"
                    />
                  </g>

                  {esSeleccionado && elementosSeleccionados.length > 1 && (
                    <rect
                      x={(el.x - halfW * (el.escala || 1)).toFixed(1)}
                      y={(el.y - halfH * (el.escala || 1)).toFixed(1)}
                      width={(halfW * 2 * (el.escala || 1)).toFixed(1)}
                      height={(halfH * 2 * (el.escala || 1)).toFixed(1)}
                      fill="none"
                      stroke="#38BDF8"
                      strokeWidth="1.2"
                      strokeDasharray="3 2"
                      rx="3"
                      pointerEvents="none"
                    />
                  )}

                  {mostrarMarcoIndividual && (
                    <g
                      transform={`translate(${el.x.toFixed(1)}, ${el.y.toFixed(1)}) rotate(${el.rotacion}) scale(${el.escala})`}
                    >
                      <rect
                        x={(-halfW).toFixed(1)}
                        y={(-halfH).toFixed(1)}
                        width={(halfW * 2).toFixed(1)}
                        height={(halfH * 2).toFixed(1)}
                        fill="none"
                        stroke="#FACC15"
                        strokeWidth="1.5"
                        strokeDasharray="4 3"
                        rx="4"
                        pointerEvents="none"
                      />

                      <line
                        x1="0"
                        y1={(-halfH).toFixed(1)}
                        x2="0"
                        y2={rotHandleY.toFixed(1)}
                        stroke="#FACC15"
                        strokeWidth="1.5"
                        strokeDasharray="2 2"
                        pointerEvents="none"
                      />
                      <circle
                        cx="0"
                        cy={rotHandleY.toFixed(1)}
                        r="11"
                        fill="transparent"
                        className="cursor-grab active:cursor-grabbing"
                        onPointerDown={(e) => iniciarInteraccionElemento(e, el, 'rotar')}
                      />
                      <circle
                        cx="0"
                        cy={rotHandleY.toFixed(1)}
                        r="6"
                        fill="#FACC15"
                        stroke="#0d071c"
                        strokeWidth="1.5"
                        pointerEvents="none"
                      >
                        <title>Arrastrá para girar (Shift = cada 15°)</title>
                      </circle>

                      <rect
                        x={(scaleHandleX - 10).toFixed(1)}
                        y={(scaleHandleY - 10).toFixed(1)}
                        width="20"
                        height="20"
                        fill="transparent"
                        className="cursor-nwse-resize"
                        onPointerDown={(e) => iniciarInteraccionElemento(e, el, 'redimensionar')}
                      />
                      <rect
                        x={(scaleHandleX - 5.5).toFixed(1)}
                        y={(scaleHandleY - 5.5).toFixed(1)}
                        width="11"
                        height="11"
                        rx="2"
                        fill="#38BDF8"
                        stroke="#0d071c"
                        strokeWidth="1.5"
                        pointerEvents="none"
                      >
                        <title>Arrastrá para agrandar o achicar</title>
                      </rect>
                    </g>
                  )}
                </g>
              );
            })}

            {/* Marco y tirador de escala grupal para selección múltiple */}
            {boundsGrupo && !dibujandoLibre && (
              <g>
                <rect
                  x={boundsGrupo.minX.toFixed(1)}
                  y={boundsGrupo.minY.toFixed(1)}
                  width={boundsGrupo.ancho.toFixed(1)}
                  height={boundsGrupo.alto.toFixed(1)}
                  fill="none"
                  stroke="#FACC15"
                  strokeWidth="1.6"
                  strokeDasharray="5 3"
                  rx="5"
                  pointerEvents="none"
                />
                <rect
                  x={(boundsGrupo.maxX - 1).toFixed(1)}
                  y={(boundsGrupo.maxY - 1).toFixed(1)}
                  width="20"
                  height="20"
                  fill="transparent"
                  className="cursor-nwse-resize"
                  onPointerDown={iniciarEscalarGrupo}
                />
                <rect
                  x={(boundsGrupo.maxX + 3).toFixed(1)}
                  y={(boundsGrupo.maxY + 3).toFixed(1)}
                  width="12"
                  height="12"
                  rx="2"
                  fill="#38BDF8"
                  stroke="#0d071c"
                  strokeWidth="1.5"
                  pointerEvents="none"
                >
                  <title>Arrastrá para escalar todo el grupo</title>
                </rect>
              </g>
            )}

            {/* Rectángulo de selección múltiple por arrastre */}
            {cajaSeleccion && modoArrastre === 'seleccion_caja' && (
              <rect
                x={Math.min(cajaSeleccion.x1, cajaSeleccion.x2).toFixed(1)}
                y={Math.min(cajaSeleccion.y1, cajaSeleccion.y2).toFixed(1)}
                width={Math.abs(cajaSeleccion.x2 - cajaSeleccion.x1).toFixed(1)}
                height={Math.abs(cajaSeleccion.y2 - cajaSeleccion.y1).toFixed(1)}
                fill="rgba(56,189,248,0.14)"
                stroke="#38BDF8"
                strokeWidth="1.2"
                strokeDasharray="4 2"
                pointerEvents="none"
              />
            )}

            {/* Previsualización de figura libre en construcción */}
            {dibujandoLibre && puntosLibresActuales.length > 0 && (
              <g pointerEvents="none">
                <polyline
                  points={puntosLibresActuales
                    .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
                    .join(' ')}
                  fill="none"
                  stroke={colorTrazoLibre}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray={estiloLineaLibre === 'punteada' ? '7 5' : undefined}
                />
                {cursorLibre && (
                  <line
                    x1={puntosLibresActuales[puntosLibresActuales.length - 1].x.toFixed(1)}
                    y1={puntosLibresActuales[puntosLibresActuales.length - 1].y.toFixed(1)}
                    x2={
                      cercaDelPrimerPunto
                        ? puntosLibresActuales[0].x.toFixed(1)
                        : cursorLibre.x.toFixed(1)
                    }
                    y2={
                      cercaDelPrimerPunto
                        ? puntosLibresActuales[0].y.toFixed(1)
                        : cursorLibre.y.toFixed(1)
                    }
                    stroke={cercaDelPrimerPunto ? '#34D399' : '#FACC15'}
                    strokeWidth="1.8"
                    strokeDasharray="4 3"
                  />
                )}
                {puntosLibresActuales.map((p, idx) => {
                  const esPrimero = idx === 0;
                  const puedeCerrar = esPrimero && puntosLibresActuales.length >= 3;
                  return (
                    <g key={`pt-libre-${idx}`}>
                      {puedeCerrar && (
                        <circle
                          cx={p.x.toFixed(1)}
                          cy={p.y.toFixed(1)}
                          r={cercaDelPrimerPunto ? 11 : 8}
                          fill="rgba(52,211,153,0.22)"
                          stroke="#34D399"
                          strokeWidth="1.5"
                        />
                      )}
                      <circle
                        cx={p.x.toFixed(1)}
                        cy={p.y.toFixed(1)}
                        r={esPrimero ? 5.5 : 4}
                        fill={puedeCerrar ? '#34D399' : esPrimero ? '#FACC15' : '#F8FAFC'}
                        stroke="#0d071c"
                        strokeWidth="1.5"
                      />
                    </g>
                  );
                })}
              </g>
            )}
          </svg>
        )}
      </div>

      {/* Controles rápidos cuando hay selección múltiple (2 o más objetos) */}
      {elementosSeleccionados.length > 1 && !svgExternoOverride && !dibujandoLibre && (
        <div className="p-3 rounded-xl bg-slate-950 border border-cyan-500/50 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="text-cyan-200 font-semibold">
            Grupo de {elementosSeleccionados.length} objetos seleccionado (arrastrá para mover,
            esquina celeste para escalar, o Shift+clic para sumar/quitar)
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => escalarSeleccionGrupo(0.85)}
              className="px-2.5 py-1 rounded bg-[#140c28] hover:bg-purple-950 text-cyan-300 border border-purple-700 font-bold"
            >
              − Achicar grupo
            </button>
            <button
              type="button"
              onClick={() => escalarSeleccionGrupo(1.15)}
              className="px-2.5 py-1 rounded bg-[#140c28] hover:bg-purple-950 text-cyan-300 border border-purple-700 font-bold"
            >
              + Agrandar grupo
            </button>
            <button
              type="button"
              onClick={duplicarSeleccion}
              className="px-2.5 py-1 rounded bg-purple-900 hover:bg-purple-800 text-white font-bold"
            >
              ⧉ Duplicar grupo
            </button>
          </div>
        </div>
      )}

      {/* Propiedades del elemento seleccionado */}
      {seleccionado && !svgExternoOverride && !dibujandoLibre && (
        <div className="p-3 rounded-xl bg-slate-950 border border-purple-800 space-y-3 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-arcade text-[8px] text-amber-300">
              EDITANDO: {seleccionado.tipo.toUpperCase()} • MANIJA AMARILLA = GIRAR • CELESTE = TAMAÑO
            </span>
            <button
              type="button"
              onClick={eliminarSeleccion}
              className="px-2.5 py-1 rounded bg-rose-950 text-rose-300 border border-rose-500/40 text-[11px] font-bold"
            >
              Eliminar figura
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
            <div className="min-w-0">
              <label className="block text-[10px] text-slate-400 mb-1">Posición X</label>
              <input
                type="number"
                value={Math.round(seleccionado.x)}
                onChange={(e) => actualizarSeleccionado({ x: Number(e.target.value) || 0 })}
                className="w-full min-w-0 px-2 py-1 rounded bg-[#140c28] border border-purple-800 text-white"
              />
            </div>
            <div className="min-w-0">
              <label className="block text-[10px] text-slate-400 mb-1">Posición Y</label>
              <input
                type="number"
                value={Math.round(seleccionado.y)}
                onChange={(e) => actualizarSeleccionado({ y: Number(e.target.value) || 0 })}
                className="w-full min-w-0 px-2 py-1 rounded bg-[#140c28] border border-purple-800 text-white"
              />
            </div>

            <div className="min-w-0">
              <label className="block text-[10px] text-amber-300 mb-1">Girar (grados)</label>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  min={-360}
                  max={360}
                  step={1}
                  value={seleccionado.rotacion}
                  onChange={(e) =>
                    actualizarSeleccionado({
                      rotacion: normalizarGrados(Number(e.target.value) || 0),
                    })
                  }
                  className="w-16 min-w-0 px-1.5 py-1 rounded bg-[#140c28] border border-purple-800 text-amber-300 font-bold text-xs"
                />
                <span className="text-[11px] text-slate-400">°</span>
              </div>
              <input
                type="range"
                min={-180}
                max={180}
                value={seleccionado.rotacion}
                onChange={(e) => actualizarSeleccionado({ rotacion: Number(e.target.value) })}
                className="w-full min-w-0 mt-1.5 accent-amber-400 block"
              />
            </div>

            <div className="min-w-0">
              <label className="block text-[10px] text-cyan-300 mb-1">
                Escala ({seleccionado.escala.toFixed(2)}×)
              </label>
              <input
                type="number"
                min={0.3}
                max={3.5}
                step={0.05}
                value={seleccionado.escala}
                onChange={(e) =>
                  actualizarSeleccionado({
                    escala: Math.max(0.3, Math.min(3.5, Number(e.target.value) || 1)),
                  })
                }
                className="w-full min-w-0 px-2 py-1 rounded bg-[#140c28] border border-purple-800 text-cyan-300 font-bold text-xs"
              />
              <input
                type="range"
                min={0.3}
                max={3.5}
                step={0.05}
                value={seleccionado.escala}
                onChange={(e) => actualizarSeleccionado({ escala: Number(e.target.value) })}
                className="w-full min-w-0 mt-1.5 accent-cyan-400 block"
              />
            </div>
          </div>

          {/* Estilo de línea (entera / punteada) y tipo de flecha */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
            <div className="min-w-0">
              <label className="block text-[10px] text-slate-400 mb-1">Estilo de línea</label>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => actualizarSeleccionado({ estiloLinea: 'entera' })}
                  className={`flex-1 px-2 py-1 rounded text-[11px] font-bold border ${
                    seleccionado.estiloLinea !== 'punteada'
                      ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400'
                      : 'bg-[#140c28] text-slate-400 border-purple-900'
                  }`}
                >
                  — Entera
                </button>
                <button
                  type="button"
                  onClick={() => actualizarSeleccionado({ estiloLinea: 'punteada' })}
                  className={`flex-1 px-2 py-1 rounded text-[11px] font-bold border ${
                    seleccionado.estiloLinea === 'punteada'
                      ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400'
                      : 'bg-[#140c28] text-slate-400 border-purple-900'
                  }`}
                >
                  ··· Punteada
                </button>
              </div>
            </div>

            {seleccionado.tipo === 'flecha' && (
              <div className="min-w-0">
                <label className="block text-[10px] text-slate-400 mb-1">Puntas de flecha</label>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => actualizarSeleccionado({ puntaFlecha: 'fin' })}
                    className={`flex-1 px-2 py-1 rounded text-[11px] font-bold border ${
                      seleccionado.puntaFlecha !== 'ambas'
                        ? 'bg-amber-400/20 text-amber-300 border-amber-400'
                        : 'bg-[#140c28] text-slate-400 border-purple-900'
                    }`}
                  >
                    → Una punta
                  </button>
                  <button
                    type="button"
                    onClick={() => actualizarSeleccionado({ puntaFlecha: 'ambas' })}
                    className={`flex-1 px-2 py-1 rounded text-[11px] font-bold border ${
                      seleccionado.puntaFlecha === 'ambas'
                        ? 'bg-amber-400/20 text-amber-300 border-amber-400'
                        : 'bg-[#140c28] text-slate-400 border-purple-900'
                    }`}
                  >
                    ↔ Doble
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Editor de celdas cuando el elemento seleccionado es una Tabla */}
          {seleccionado.tipo === 'tabla' && (
            <div className="p-2.5 rounded-xl bg-[#140c28] border border-cyan-500/40 space-y-2.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-cyan-300">
                  ⊞ Contenido de la tabla (números o palabras)
                </span>
                <div className="flex items-center gap-2 text-[11px]">
                  <label className="flex items-center gap-1 text-slate-300">
                    <span>Filas:</span>
                    <input
                      type="number"
                      min={1}
                      max={8}
                      value={filasTablaSel}
                      onChange={(e) =>
                        cambiarDimensionesTabla(Number(e.target.value) || 1, colsTablaSel)
                      }
                      className="w-12 px-1.5 py-0.5 rounded bg-slate-950 border border-purple-800 text-white text-center"
                    />
                  </label>
                  <label className="flex items-center gap-1 text-slate-300">
                    <span>Cols:</span>
                    <input
                      type="number"
                      min={1}
                      max={6}
                      value={colsTablaSel}
                      onChange={(e) =>
                        cambiarDimensionesTabla(filasTablaSel, Number(e.target.value) || 1)
                      }
                      className="w-12 px-1.5 py-0.5 rounded bg-slate-950 border border-purple-800 text-white text-center"
                    />
                  </label>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <tbody>
                    {celdasSeleccionadas.map((fila, rIdx) => (
                      <tr key={`fila-edit-${rIdx}`}>
                        {Array.from({ length: colsTablaSel }, (__, cIdx) => (
                          <td key={`cel-edit-${rIdx}-${cIdx}`} className="p-1">
                            <input
                              type="text"
                              value={fila[cIdx] ?? ''}
                              onChange={(e) => actualizarCeldaTabla(rIdx, cIdx, e.target.value)}
                              placeholder={rIdx === 0 ? `Enc. ${cIdx + 1}` : '...'}
                              className={`w-full min-w-[54px] px-1.5 py-1 rounded bg-slate-950 border text-white text-xs text-center ${
                                rIdx === 0
                                  ? 'border-cyan-500/50 font-bold text-cyan-200'
                                  : 'border-purple-800'
                              }`}
                            />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <div className="min-w-0">
              <label className="block text-[10px] text-slate-400 mb-1">Ancho / Largo</label>
              <input
                type="number"
                value={Math.round(seleccionado.ancho)}
                onChange={(e) =>
                  actualizarSeleccionado({ ancho: Math.max(12, Number(e.target.value) || 20) })
                }
                className="w-full min-w-0 px-2 py-1 rounded bg-[#140c28] border border-purple-800 text-white"
              />
            </div>
            <div className="min-w-0">
              <label className="block text-[10px] text-slate-400 mb-1">Alto</label>
              <input
                type="number"
                value={Math.round(seleccionado.alto)}
                onChange={(e) =>
                  actualizarSeleccionado({ alto: Math.max(12, Number(e.target.value) || 20) })
                }
                className="w-full min-w-0 px-2 py-1 rounded bg-[#140c28] border border-purple-800 text-white"
              />
            </div>
            {seleccionado.tipo === 'poligono' && (
              <div className="min-w-0">
                <label className="block text-[10px] text-slate-400 mb-1">Lados del polígono</label>
                <input
                  type="number"
                  min={3}
                  max={12}
                  value={seleccionado.lados}
                  onChange={(e) =>
                    actualizarSeleccionado({ lados: Math.max(3, Number(e.target.value) || 5) })
                  }
                  className="w-full min-w-0 px-2 py-1 rounded bg-[#140c28] border border-purple-800 text-white"
                />
              </div>
            )}
            {seleccionado.tipo === 'angulo' && (
              <div className="min-w-0">
                <label className="block text-[10px] text-slate-400 mb-1">Abertura ángulo (°)</label>
                <input
                  type="number"
                  min={10}
                  max={270}
                  value={seleccionado.anguloGrados}
                  onChange={(e) =>
                    actualizarSeleccionado({
                      anguloGrados: Math.max(10, Number(e.target.value) || 45),
                    })
                  }
                  className="w-full min-w-0 px-2 py-1 rounded bg-[#140c28] border border-purple-800 text-white"
                />
              </div>
            )}
            {seleccionado.tipo !== 'tabla' && (
              <div className="sm:col-span-2 min-w-0">
                <label className="block text-[10px] text-slate-400 mb-1">
                  Letra de vértice / Etiqueta / Ángulo
                </label>
                <input
                  type="text"
                  value={seleccionado.texto}
                  onChange={(e) => actualizarSeleccionado({ texto: e.target.value })}
                  placeholder="Ej: A, B, C, 60°, 12 cm..."
                  className="w-full min-w-0 px-2.5 py-1 rounded bg-[#140c28] border border-purple-800 text-white"
                />
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-purple-900/70">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] text-slate-400">Trazo:</span>
              {PALETA_COLORES.filter((c) => c !== 'transparent').map((color) => (
                <button
                  key={`stroke-${color}`}
                  type="button"
                  onClick={() => actualizarSeleccionado({ stroke: color })}
                  style={{ backgroundColor: color }}
                  className={`w-5 h-5 rounded-full border ${
                    seleccionado.stroke === color ? 'border-white scale-110' : 'border-slate-700'
                  }`}
                  title={`Color de trazo ${color}`}
                />
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] text-slate-400">Pintar relleno:</span>
              {PALETA_COLORES.map((color) => {
                const fillVal =
                  color === 'transparent'
                    ? 'transparent'
                    : color === '#F8FAFC'
                    ? 'rgba(248,250,252,0.22)'
                    : `${color}33`;
                return (
                  <button
                    key={`fill-${color}`}
                    type="button"
                    onClick={() => actualizarSeleccionado({ fill: fillVal })}
                    style={{
                      backgroundColor: color === 'transparent' ? '#0f172a' : color,
                    }}
                    className="w-5 h-5 rounded border border-slate-500 text-[9px] text-white flex items-center justify-center"
                    title={color === 'transparent' ? 'Sin relleno' : `Pintar con ${color}`}
                  >
                    {color === 'transparent' ? '×' : ''}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Colores y estilo de línea para figura libre mientras se está trazando */}
      {dibujandoLibre && !svgExternoOverride && (
        <div className="p-3 rounded-xl bg-slate-950 border border-purple-800 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] text-slate-400">Trazo libre:</span>
            {PALETA_COLORES.filter((c) => c !== 'transparent').map((color) => (
              <button
                key={`libre-stroke-${color}`}
                type="button"
                onClick={() => setColorTrazoLibre(color)}
                style={{ backgroundColor: color }}
                className={`w-5 h-5 rounded-full border ${
                  colorTrazoLibre === color ? 'border-white scale-110' : 'border-slate-700'
                }`}
              />
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] text-slate-400">Línea:</span>
            <button
              type="button"
              onClick={() => setEstiloLineaLibre('entera')}
              className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                estiloLineaLibre === 'entera'
                  ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400'
                  : 'bg-[#140c28] text-slate-400 border-purple-900'
              }`}
            >
              — Entera
            </button>
            <button
              type="button"
              onClick={() => setEstiloLineaLibre('punteada')}
              className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                estiloLineaLibre === 'punteada'
                  ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400'
                  : 'bg-[#140c28] text-slate-400 border-purple-900'
              }`}
            >
              ··· Punteada
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] text-slate-400">Relleno al cerrar:</span>
            {PALETA_COLORES.map((color) => {
              const fillVal =
                color === 'transparent'
                  ? 'transparent'
                  : color === '#F8FAFC'
                  ? 'rgba(248,250,252,0.22)'
                  : `${color}33`;
              return (
                <button
                  key={`libre-fill-${color}`}
                  type="button"
                  onClick={() => setColorRellenoLibre(fillVal)}
                  style={{
                    backgroundColor: color === 'transparent' ? '#0f172a' : color,
                  }}
                  className={`w-5 h-5 rounded border text-[9px] text-white flex items-center justify-center ${
                    colorRellenoLibre === fillVal ? 'border-white scale-110' : 'border-slate-500'
                  }`}
                >
                  {color === 'transparent' ? '×' : ''}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Subir imagen: usar directa o como base para dibujar arriba y luego quitarla */}
      <div className="p-3 rounded-xl bg-slate-950/90 border border-cyan-500/40 space-y-2.5">
        <div className="font-arcade text-[8px] text-cyan-300">
          🖼️ IMAGEN DE REFERENCIA / BASE PARA DIBUJAR ARRIBA
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleArchivoImagen}
            className="text-xs text-slate-300 file:mr-2 file:px-3 file:py-1.5 file:rounded-lg file:border-0 file:bg-purple-900 file:text-amber-300 file:font-bold"
          />

          {imagenUrl && (
            <>
              <button
                type="button"
                onClick={() => setMostrarBaseImagen((v) => !v)}
                className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-cyan-300 text-[11px] font-bold border border-cyan-500/40"
              >
                {mostrarBaseImagen ? 'Ocultar base' : 'Mostrar base'}
              </button>
              <button
                type="button"
                onClick={usarImagenDirectaEnEjercicio}
                className="px-2.5 py-1.5 rounded-lg bg-purple-900 hover:bg-purple-800 text-white text-[11px] font-bold border border-purple-600"
              >
                Usar imagen directa
              </button>
              <button
                type="button"
                onClick={quitarImagenBase}
                className="px-2.5 py-1.5 rounded-lg bg-rose-950 hover:bg-rose-900 text-rose-200 text-[11px] font-bold border border-rose-500/40"
              >
                Quitar imagen
              </button>
            </>
          )}
        </div>

        {imagenUrl && (
          <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-300">
            <img
              src={imagenUrl}
              alt="Base de referencia"
              className="w-16 h-12 object-cover rounded border border-purple-700"
            />
            <label className="flex items-center gap-2 text-[11px]">
              <span>Transparencia base ({Math.round(opacidadBase * 100)}%):</span>
              <input
                type="range"
                min={0.15}
                max={0.9}
                step={0.05}
                value={opacidadBase}
                onChange={(e) => setOpacidadBase(Number(e.target.value))}
                className="accent-cyan-400"
              />
            </label>
          </div>
        )}

        <details className="text-[11px] text-slate-400">
          <summary className="cursor-pointer hover:text-cyan-300">
            Ver / copiar código SVG generado
          </summary>
          <div className="mt-1.5 space-y-1.5">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => void copiarSvg()}
                disabled={!svgFinal}
                className="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-cyan-500/40 text-[10px] font-bold disabled:opacity-40"
              >
                {copiadoSvg ? '✓ Copiado' : 'Copiar SVG'}
              </button>
            </div>
            <textarea
              readOnly
              rows={3}
              value={svgFinal}
              className="w-full px-2.5 py-1.5 rounded bg-[#0d071c] border border-purple-900 text-slate-300 font-mono text-[10px]"
            />
          </div>
        </details>
      </div>
    </div>
  );
}