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
  | 'angulo'
  | 'etiqueta'
  | 'vertice';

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
  opacidad: number;
  texto: string;
  colorTexto: string;
  anguloGrados: number;
}

interface EditorFigurasGeometriaProps {
  svgInicial?: string;
  onChangeSvg: (svg: string) => void;
}

type ModoArrastre = 'mover' | 'rotar' | 'redimensionar' | null;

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
  '#FACC15', // Ámbar
  '#E879F9', // Fucsia
  '#34D399', // Esmeralda
  '#F8796C', // Coral
  '#A78BFA', // Violeta
  '#F8FAFC', // Blanco
  'transparent',
];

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
        opacidad: 1,
        texto: '',
        colorTexto: '#FDE047',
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
        opacidad: 1,
        texto: ['A', 'B', 'C', 'D', 'E', 'F'][index % 6],
        colorTexto: '#FDE047',
        anguloGrados: 0,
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
        opacidad: 1,
        texto: '12 cm',
        colorTexto: '#67E8F9',
        anguloGrados: 0,
      };
  }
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
  const baseW = Math.max(36, el.ancho);
  const baseH = Math.max(32, el.alto);
  return {
    halfW: baseW / 2 + 8,
    halfH: baseH / 2 + 8,
  };
}

export function renderElementoSvgString(el: ElementoGeo, seleccionado = false): string {
  const transform = `translate(${el.x.toFixed(1)}, ${el.y.toFixed(1)}) rotate(${el.rotacion}) scale(${el.escala})`;
  const stroke = el.stroke || '#38BDF8';
  const fill = el.fill || 'transparent';
  const sw = el.strokeWidth || 2;
  const op = el.opacidad ?? 1;

  let cuerpo = '';
  if (el.tipo === 'cuadrado') {
    const s = Math.max(20, el.ancho);
    cuerpo = `<rect x="${(-s / 2).toFixed(1)}" y="${(-s / 2).toFixed(1)}" width="${s.toFixed(1)}" height="${s.toFixed(1)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  } else if (el.tipo === 'rectangulo') {
    const w = Math.max(20, el.ancho);
    const h = Math.max(16, el.alto);
    cuerpo = `<rect x="${(-w / 2).toFixed(1)}" y="${(-h / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  } else if (el.tipo === 'triangulo') {
    const w = Math.max(24, el.ancho);
    const h = Math.max(24, el.alto);
    const pts = `0,${(-h / 2).toFixed(1)} ${(-w / 2).toFixed(1)},${(h / 2).toFixed(1)} ${(w / 2).toFixed(1)},${(h / 2).toFixed(1)}`;
    cuerpo = `<polygon points="${pts}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  } else if (el.tipo === 'poligono') {
    const pts = poligonoRegularPuntos(0, 0, el.ancho / 2, el.alto / 2, el.lados || 5);
    cuerpo = `<polygon points="${pts}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  } else if (el.tipo === 'poliedro') {
    const w = Math.max(30, el.ancho * 0.75);
    const h = Math.max(30, el.alto * 0.75);
    const d = Math.max(12, w * 0.35);
    cuerpo = `
      <polygon points="${(-w / 2 + d).toFixed(1)},${(-h / 2 - d * 0.6).toFixed(1)} ${(w / 2 + d).toFixed(1)},${(-h / 2 - d * 0.6).toFixed(1)} ${(w / 2 + d).toFixed(1)},${(h / 2 - d * 0.6).toFixed(1)} ${(w / 2).toFixed(1)},${(h / 2).toFixed(1)} ${(-w / 2).toFixed(1)},${(h / 2).toFixed(1)} ${(-w / 2).toFixed(1)},${(-h / 2).toFixed(1)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>
      <rect x="${(-w / 2).toFixed(1)}" y="${(-h / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>
      <line x1="${(-w / 2).toFixed(1)}" y1="${(-h / 2).toFixed(1)}" x2="${(-w / 2 + d).toFixed(1)}" y2="${(-h / 2 - d * 0.6).toFixed(1)}" stroke="${stroke}" stroke-width="${sw * 0.85}"/>
      <line x1="${(w / 2).toFixed(1)}" y1="${(-h / 2).toFixed(1)}" x2="${(w / 2 + d).toFixed(1)}" y2="${(-h / 2 - d * 0.6).toFixed(1)}" stroke="${stroke}" stroke-width="${sw * 0.85}"/>
      <line x1="${(w / 2).toFixed(1)}" y1="${(h / 2).toFixed(1)}" x2="${(w / 2 + d).toFixed(1)}" y2="${(h / 2 - d * 0.6).toFixed(1)}" stroke="${stroke}" stroke-width="${sw * 0.85}"/>
    `;
  } else if (el.tipo === 'circulo') {
    const r = Math.max(14, el.ancho / 2);
    cuerpo = `<circle cx="0" cy="0" r="${r.toFixed(1)}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  } else if (el.tipo === 'semicirculo') {
    const r = Math.max(16, el.ancho / 2);
    cuerpo = `<path d="M ${(-r).toFixed(1)},0 A ${r.toFixed(1)},${r.toFixed(1)} 0 0,1 ${r.toFixed(1)},0 Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  } else if (el.tipo === 'recta') {
    const len = Math.max(24, el.ancho);
    cuerpo = `<line x1="${(-len / 2).toFixed(1)}" y1="0" x2="${(len / 2).toFixed(1)}" y2="0" stroke="${stroke}" stroke-width="${Math.max(1.5, sw)}"/>`;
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
      <line x1="0" y1="0" x2="${r.toFixed(1)}" y2="0" stroke="${stroke}" stroke-width="${sw}"/>
      <line x1="0" y1="0" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${stroke}" stroke-width="${sw}"/>
      <path d="M ${arcR.toFixed(1)},0 A ${arcR.toFixed(1)},${arcR.toFixed(1)} 0 ${largeArc},0 ${ax.toFixed(1)},${ay.toFixed(1)}" fill="${fill}" stroke="${stroke}" stroke-width="${Math.max(1.5, sw * 0.8)}"/>
      ${
        el.texto
          ? `<text x="${(arcR + 10).toFixed(1)}" y="-6" fill="${el.colorTexto || '#FDE047'}" font-size="11" font-weight="bold">${escapeXml(el.texto)}</text>`
          : ''
      }
    `;
  } else if (el.tipo === 'vertice') {
    cuerpo = `
      <circle cx="0" cy="0" r="10" fill="${fill || '#140c28'}" stroke="${stroke}" stroke-width="${Math.max(1.5, sw)}"/>
      <text x="0" y="4" text-anchor="middle" fill="${el.colorTexto || '#FDE047'}" font-size="11" font-weight="bold">${escapeXml(el.texto || 'A')}</text>
    `;
  } else if (el.tipo === 'etiqueta') {
    cuerpo = `<text x="0" y="4" text-anchor="middle" fill="${el.colorTexto || '#67E8F9'}" font-size="12" font-weight="bold">${escapeXml(el.texto || 'Etiqueta')}</text>`;
  }

  if (el.tipo !== 'angulo' && el.tipo !== 'vertice' && el.tipo !== 'etiqueta' && el.texto) {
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
  return `<svg viewBox="0 0 420 260" xmlns="http://www.w3.org/2000/svg">
  <rect width="420" height="260" rx="12" fill="#0d071c"/>
  ${contenido}
</svg>`;
}

function construirSvgConImagenDirecta(imageUrl: string): string {
  return `<svg viewBox="0 0 420 260" xmlns="http://www.w3.org/2000/svg">
  <rect width="420" height="260" rx="12" fill="#0d071c"/>
  <image href="${imageUrl}" x="16" y="12" width="388" height="236" preserveAspectRatio="xMidYMid meet"/>
</svg>`;
}

export default function EditorFigurasGeometria({
  svgInicial,
  onChangeSvg,
}: EditorFigurasGeometriaProps) {
  const [elementos, setElementos] = useState<ElementoGeo[]>([]);
  const [seleccionadoId, setSeleccionadoId] = useState<string | null>(null);
  const [svgExternoOverride, setSvgExternoOverride] = useState<string | null>(
    svgInicial?.trim() ? svgInicial : null
  );

  const [arrastrandoId, setArrastrandoId] = useState<string | null>(null);
  const [modoArrastre, setModoArrastre] = useState<ModoArrastre>(null);
  const [offsetDrag, setOffsetDrag] = useState<{ dx: number; dy: number }>({ dx: 0, dy: 0 });
  const [inicioResize, setInicioResize] = useState<{
    distInicial: number;
    escalaInicial: number;
  }>({ distInicial: 50, escalaInicial: 1 });
  const seMovioDuranteDragRef = useRef<boolean>(false);

  const [imagenUrl, setImagenUrl] = useState<string | null>(null);
  const [mostrarBaseImagen, setMostrarBaseImagen] = useState<boolean>(true);
  const [opacidadBase, setOpacidadBase] = useState<number>(0.45);
  const [copiadoSvg, setCopiadoSvg] = useState<boolean>(false);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const limpio = svgInicial?.trim() || '';
    if (limpio && elementos.length === 0) {
      setSvgExternoOverride(limpio);
    } else if (!limpio && elementos.length === 0) {
      setSvgExternoOverride(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [svgInicial]);

  const seleccionado = useMemo(
    () => elementos.find((e) => e.id === seleccionadoId) || null,
    [elementos, seleccionadoId]
  );

  const sincronizarElementos = (next: ElementoGeo[]) => {
    setElementos(next);
    setSvgExternoOverride(null);
    onChangeSvg(next.length > 0 ? construirSvgDesdeElementos(next) : '');
  };

  const normalizarGrados = (grados: number) => {
    let val = Math.round(grados);
    while (val > 180) val -= 360;
    while (val < -180) val += 360;
    return val;
  };

  const agregarElemento = (tipo: TipoElementoGeo) => {
    const nuevo = crearElementoPorDefecto(tipo, elementos.length);
    const next = [...elementos, nuevo];
    setSeleccionadoId(nuevo.id);
    sincronizarElementos(next);
  };

  const actualizarSeleccionado = (patch: Partial<ElementoGeo>) => {
    if (!seleccionadoId) return;
    const next = elementos.map((el) =>
      el.id === seleccionadoId ? { ...el, ...patch } : el
    );
    sincronizarElementos(next);
  };

  const duplicarSeleccionado = () => {
    if (!seleccionado) return;
    const clon: ElementoGeo = {
      ...seleccionado,
      id: generarIdElementoGeo(),
      x: Math.min(400, seleccionado.x + 18),
      y: Math.min(240, seleccionado.y + 18),
    };
    const next = [...elementos, clon];
    setSeleccionadoId(clon.id);
    sincronizarElementos(next);
  };

  const moverCapaSeleccionado = (direccion: 'arriba' | 'abajo') => {
    if (!seleccionadoId) return;
    const idx = elementos.findIndex((e) => e.id === seleccionadoId);
    if (idx === -1) return;
    const targetIdx = direccion === 'arriba' ? idx + 1 : idx - 1;
    if (targetIdx < 0 || targetIdx >= elementos.length) return;
    const next = [...elementos];
    const [item] = next.splice(idx, 1);
    next.splice(targetIdx, 0, item);
    sincronizarElementos(next);
  };

  const eliminarSeleccionado = () => {
    if (!seleccionadoId) return;
    const next = elementos.filter((el) => el.id !== seleccionadoId);
    setSeleccionadoId(next[next.length - 1]?.id || null);
    sincronizarElementos(next);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!seleccionadoId || svgExternoOverride) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        eliminarSeleccionado();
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
          el.id === seleccionadoId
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
  }, [seleccionadoId, svgExternoOverride, elementos]);

  const limpiarLienzo = () => {
    setElementos([]);
    setSeleccionadoId(null);
    setSvgExternoOverride(null);
    setImagenUrl(null);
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
      onChangeSvg('');
    }
  };

  const usarImagenDirectaEnEjercicio = () => {
    if (!imagenUrl) return;
    const svgImg = construirSvgConImagenDirecta(imagenUrl);
    setSvgExternoOverride(svgImg);
    setSeleccionadoId(null);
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
    modo: Exclude<ModoArrastre, null>
  ) => {
    e.stopPropagation();
    setSvgExternoOverride(null);
    setSeleccionadoId(el.id);
    seMovioDuranteDragRef.current = false;
    const pt = obtenerCoordenadasSvg(e.clientX, e.clientY);

    setArrastrandoId(el.id);
    setModoArrastre(modo);

    if (modo === 'mover') {
      setOffsetDrag({ dx: pt.x - el.x, dy: pt.y - el.y });
    } else if (modo === 'redimensionar') {
      const dist = Math.max(10, Math.hypot(pt.x - el.x, pt.y - el.y));
      setInicioResize({
        distInicial: dist,
        escalaInicial: el.escala || 1,
      });
    }

    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
  };

  const handlePointerMoveCanvas = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!arrastrandoId || !modoArrastre) return;
    seMovioDuranteDragRef.current = true;
    const pt = obtenerCoordenadasSvg(e.clientX, e.clientY);

    const next = elementos.map((el) => {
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
        const factor = distActual / Math.max(10, inicioResize.distInicial);
        const nuevaEscala = Math.max(0.3, Math.min(3.5, inicioResize.escalaInicial * factor));
        return {
          ...el,
          escala: Number(nuevaEscala.toFixed(2)),
        };
      }

      return el;
    });

    sincronizarElementos(next);
  };

  const handlePointerUpCanvas = (e: React.PointerEvent<SVGSVGElement>) => {
    e.stopPropagation();
    if (arrastrandoId) {
      setSeleccionadoId(arrastrandoId);
    }
    setArrastrandoId(null);
    setModoArrastre(null);
  };

  const handleClickLienzoFondo = () => {
    if (seMovioDuranteDragRef.current) {
      seMovioDuranteDragRef.current = false;
      return;
    }
    setSeleccionadoId(null);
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

  return (
    <div className="p-3.5 sm:p-4 rounded-2xl bg-[#140c28] border border-purple-700/80 space-y-4 min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-arcade text-[8px] text-cyan-300">
          🎨 MÓDULO EDITOR DE FORMAS Y FIGURAS GEOMÉTRICAS
        </span>
        <div className="flex flex-wrap items-center gap-2">
          {seleccionado && !svgExternoOverride && (
            <>
              <button
                type="button"
                onClick={duplicarSeleccionado}
                className="px-2.5 py-1 rounded bg-purple-950 hover:bg-purple-900 text-purple-200 border border-purple-500/40 text-[11px] font-bold"
              >
                ⧉ Duplicar
              </button>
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
              <button
                type="button"
                onClick={eliminarSeleccionado}
                className="px-2.5 py-1 rounded bg-rose-950 hover:bg-rose-900 text-rose-200 border border-rose-500/40 text-[11px] font-bold"
              >
                🗑 Borrar seleccionado
              </button>
            </>
          )}
          {(elementos.length > 0 || svgExternoOverride || imagenUrl) && (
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

      {/* Botonera de formas, ángulos, vértices y etiquetas */}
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
            ['angulo', '∠ Ángulo'],
            ['vertice', 'A Vértice'],
            ['etiqueta', 'T Etiqueta'],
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
      </div>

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
              dangerouslySetInnerHTML={{ __html: svgExternoOverride }}
            />
          </div>
        ) : (
          <svg
            ref={svgRef}
            viewBox="0 0 420 260"
            onPointerMove={handlePointerMoveCanvas}
            onPointerUp={handlePointerUpCanvas}
            onClick={handleClickLienzoFondo}
            className="w-full h-auto max-h-[270px] select-none touch-none"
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

            {elementos.length === 0 && !imagenUrl && (
              <text
                x="210"
                y="134"
                textAnchor="middle"
                fill="#64748B"
                fontSize="12"
              >
                Lienzo vacío — agregá formas arriba o subí una imagen como base
              </text>
            )}

            {elementos.map((el) => {
              const esSeleccionado = el.id === seleccionadoId;
              const { halfW, halfH } = obtenerCajaBase(el);
              const rotHandleY = -halfH - 28;
              const scaleHandleX = halfW + 10;
              const scaleHandleY = halfH + 10;

              return (
                <g key={el.id}>
                  <g
                    transform={`translate(${el.x.toFixed(1)}, ${el.y.toFixed(1)}) rotate(${el.rotacion}) scale(${el.escala})`}
                    opacity={el.opacidad ?? 1}
                    onPointerDown={(e) => iniciarInteraccionElemento(e, el, 'mover')}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSeleccionadoId(el.id);
                    }}
                    className="cursor-move"
                  >
                    <rect
                      x={(-halfW).toFixed(1)}
                      y={(-halfH).toFixed(1)}
                      width={(halfW * 2).toFixed(1)}
                      height={(halfH * 2).toFixed(1)}
                      fill="rgba(255,255,255,0.001)"
                      stroke="none"
                    />
                    <g
                      dangerouslySetInnerHTML={{
                        __html: renderElementoSvgString(
                          { ...el, x: 0, y: 0, rotacion: 0, escala: 1 },
                          false
                        ).replace(/^<g[^>]*>|<\/g>$/g, ''),
                      }}
                    />
                  </g>

                  {esSeleccionado && (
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
                        onClick={(e) => e.stopPropagation()}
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
                        onClick={(e) => e.stopPropagation()}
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
          </svg>
        )}
      </div>

      {/* Propiedades del elemento seleccionado */}
      {seleccionado && !svgExternoOverride && (
        <div className="p-3 rounded-xl bg-slate-950 border border-purple-800 space-y-3 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-arcade text-[8px] text-amber-300">
              EDITANDO: {seleccionado.tipo.toUpperCase()} • MANIJA AMARILLA = GIRAR • CELESTE = TAMAÑO
            </span>
            <button
              type="button"
              onClick={eliminarSeleccionado}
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

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <div className="min-w-0">
              <label className="block text-[10px] text-slate-400 mb-1">Ancho / Radio</label>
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
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-purple-900/70">
            <div className="flex items-center gap-1.5">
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

            <div className="flex items-center gap-1.5">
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