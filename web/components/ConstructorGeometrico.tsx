'use client';

import React, { useEffect, useState } from 'react';

export type FiguraConstructorTipo =
  | 'triangulo_alturas'
  | 'cuadrado_diagonal'
  | 'escalon_perimetro'
  | 'figura_compuesta';

interface ConstructorGeometricoProps {
  svgInicial?: string;
  onChangeSvg: (svg: string) => void;
}

export function generarSvgGeometrico(params: {
  tipo: FiguraConstructorTipo;
  medidaA: string;
  medidaB: string;
  medidaC: string;
  etiquetaSombreada: string;
  mostrarGrilla: boolean;
}): string {
  const { tipo, medidaA, medidaB, medidaC, etiquetaSombreada, mostrarGrilla } = params;
  const a = medidaA.trim() || '12 cm';
  const b = medidaB.trim() || '8 cm';
  const c = medidaC.trim() || '11 cm²';
  const sombra = etiquetaSombreada.trim();

  const grillaSvg = mostrarGrilla
    ? `<g stroke="rgba(148,163,184,0.14)" stroke-width="1">
        <line x1="0" y1="45" x2="320" y2="45"/>
        <line x1="0" y1="90" x2="320" y2="90"/>
        <line x1="0" y1="135" x2="320" y2="135"/>
        <line x1="80" y1="0" x2="80" y2="180"/>
        <line x1="160" y1="0" x2="160" y2="180"/>
        <line x1="240" y1="0" x2="240" y2="180"/>
      </g>`
    : '';

  if (tipo === 'triangulo_alturas') {
    return `<svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg">
  <rect width="320" height="180" rx="10" fill="#0d071c"/>
  ${grillaSvg}
  <polygon points="160,22 65,148 255,148" fill="rgba(56,189,248,0.14)" stroke="#38BDF8" stroke-width="2.5"/>
  <line x1="160" y1="22" x2="160" y2="148" stroke="#FBBF24" stroke-width="1.8" stroke-dasharray="5 4"/>
  <line x1="160" y1="22" x2="195" y2="148" stroke="#E879F9" stroke-width="1.8"/>
  ${sombra ? `<polygon points="160,22 160,148 195,148" fill="rgba(56,189,248,0.34)"/>` : ''}
  <text x="160" y="16" text-anchor="middle" fill="#F8FAFC" font-size="11" font-weight="bold">A</text>
  <text x="53" y="156" text-anchor="middle" fill="#67E8F9" font-size="11" font-weight="bold">B</text>
  <text x="267" y="156" text-anchor="middle" fill="#67E8F9" font-size="11" font-weight="bold">C</text>
  <text x="160" y="165" text-anchor="middle" fill="#FDE047" font-size="11" font-weight="bold">${a}</text>
  <text x="232" y="92" text-anchor="start" fill="#E879F9" font-size="11" font-weight="bold">${b}</text>
  ${sombra ? `<text x="176" y="116" text-anchor="start" fill="#FFFFFF" font-size="10" font-weight="bold">${sombra}</text>` : ''}
  <text x="16" y="170" fill="#94A3B8" font-size="10">${c}</text>
</svg>`;
  }

  if (tipo === 'cuadrado_diagonal') {
    return `<svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg">
  <rect width="320" height="180" rx="10" fill="#0d071c"/>
  ${grillaSvg}
  <rect x="95" y="25" width="130" height="130" fill="rgba(56,189,248,0.14)" stroke="#38BDF8" stroke-width="2.5"/>
  <line x1="95" y1="155" x2="225" y2="25" stroke="#FDE047" stroke-width="2"/>
  ${sombra ? `<circle cx="178" cy="102" r="24" fill="rgba(56,189,248,0.45)" stroke="#38BDF8" stroke-width="1.5"/>` : ''}
  <text x="160" y="170" text-anchor="middle" fill="#67E8F9" font-size="11" font-weight="bold">${a}</text>
  <text x="82" y="94" text-anchor="end" fill="#67E8F9" font-size="11" font-weight="bold">${b}</text>
  ${sombra ? `<text x="178" y="106" text-anchor="middle" fill="#FFFFFF" font-size="10" font-weight="bold">${sombra}</text>` : ''}
  <text x="235" y="34" fill="#FDE047" font-size="10" font-weight="bold">${c}</text>
</svg>`;
  }

  if (tipo === 'escalon_perimetro') {
    return `<svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg">
  <rect width="320" height="180" rx="10" fill="#0d071c"/>
  ${grillaSvg}
  <polygon points="65,30 185,30 185,68 235,68 235,142 65,142" fill="rgba(16,185,129,0.22)" stroke="#34D399" stroke-width="2.5"/>
  ${sombra ? `<rect x="185" y="30" width="50" height="38" fill="rgba(244,114,182,0.22)" stroke="#F472B6" stroke-width="1.5" stroke-dasharray="4 3"/>` : ''}
  <text x="150" y="160" text-anchor="middle" fill="#67E8F9" font-size="11" font-weight="bold">${a}</text>
  <text x="52" y="88" text-anchor="end" fill="#67E8F9" font-size="11" font-weight="bold">${b}</text>
  <text x="210" y="53" text-anchor="middle" fill="#FDE047" font-size="10" font-weight="bold">${c}</text>
  ${sombra ? `<text x="210" y="108" text-anchor="middle" fill="#A7F3D0" font-size="10" font-weight="bold">${sombra}</text>` : ''}
</svg>`;
  }

  return `<svg viewBox="0 0 320 180" xmlns="http://www.w3.org/2000/svg">
  <rect width="320" height="180" rx="10" fill="#0d071c"/>
  ${grillaSvg}
  <polygon points="75,45 190,45 245,95 190,145 75,145" fill="rgba(168,85,247,0.2)" stroke="#C084FC" stroke-width="2.5"/>
  <line x1="190" y1="45" x2="190" y2="145" stroke="#FBBF24" stroke-width="1.8" stroke-dasharray="4 4"/>
  <text x="132" y="162" text-anchor="middle" fill="#67E8F9" font-size="11" font-weight="bold">${a}</text>
  <text x="62" y="98" text-anchor="end" fill="#67E8F9" font-size="11" font-weight="bold">${b}</text>
  <text x="220" y="98" text-anchor="middle" fill="#FDE047" font-size="10" font-weight="bold">${c}</text>
  ${sombra ? `<text x="132" y="98" text-anchor="middle" fill="#F3E8FF" font-size="10" font-weight="bold">${sombra}</text>` : ''}
</svg>`;
}

export default function ConstructorGeometrico({
  svgInicial,
  onChangeSvg,
}: ConstructorGeometricoProps) {
  const [tipo, setTipo] = useState<FiguraConstructorTipo>('triangulo_alturas');
  const [medidaA, setMedidaA] = useState<string>('12 cm');
  const [medidaB, setMedidaB] = useState<string>('8 cm');
  const [medidaC, setMedidaC] = useState<string>('11 cm²');
  const [etiquetaSombreada, setEtiquetaSombreada] = useState<string>('Área');
  const [mostrarGrilla, setMostrarGrilla] = useState<boolean>(true);
  const [svgActual, setSvgActual] = useState<string>(() =>
    svgInicial?.trim()
      ? svgInicial
      : generarSvgGeometrico({
          tipo: 'triangulo_alturas',
          medidaA: '12 cm',
          medidaB: '8 cm',
          medidaC: '11 cm²',
          etiquetaSombreada: 'Área',
          mostrarGrilla: true,
        })
  );

  useEffect(() => {
    if (svgInicial && svgInicial.trim() && svgInicial !== svgActual) {
      setSvgActual(svgInicial);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [svgInicial]);

  const actualizarFigura = (patch: {
    tipo?: FiguraConstructorTipo;
    medidaA?: string;
    medidaB?: string;
    medidaC?: string;
    etiquetaSombreada?: string;
    mostrarGrilla?: boolean;
  }) => {
    const nextTipo = patch.tipo ?? tipo;
    const nextA = patch.medidaA ?? medidaA;
    const nextB = patch.medidaB ?? medidaB;
    const nextC = patch.medidaC ?? medidaC;
    const nextSombra = patch.etiquetaSombreada ?? etiquetaSombreada;
    const nextGrilla = patch.mostrarGrilla ?? mostrarGrilla;

    setTipo(nextTipo);
    setMedidaA(nextA);
    setMedidaB(nextB);
    setMedidaC(nextC);
    setEtiquetaSombreada(nextSombra);
    setMostrarGrilla(nextGrilla);

    const generado = generarSvgGeometrico({
      tipo: nextTipo,
      medidaA: nextA,
      medidaB: nextB,
      medidaC: nextC,
      etiquetaSombreada: nextSombra,
      mostrarGrilla: nextGrilla,
    });
    setSvgActual(generado);
    onChangeSvg(generado);
  };

  return (
    <div className="p-3.5 rounded-2xl bg-[#140c28] border border-purple-700/80 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-arcade text-[8px] text-cyan-300">
          📐 CONSTRUCTOR GEOMÉTRICO RÁPIDO
        </span>
        <label className="flex items-center gap-1.5 text-[11px] text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={mostrarGrilla}
            onChange={(e) => actualizarFigura({ mostrarGrilla: e.target.checked })}
            className="accent-cyan-400"
          />
          <span>Grilla guía</span>
        </label>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
        {[
          { id: 'triangulo_alturas' as const, label: 'Triángulo / Cortes' },
          { id: 'cuadrado_diagonal' as const, label: 'Cuadrado / Tangente' },
          { id: 'escalon_perimetro' as const, label: 'Borde Escalonado' },
          { id: 'figura_compuesta' as const, label: 'Figura Compuesta' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => actualizarFigura({ tipo: item.id })}
            className={`px-2 py-1.5 rounded-lg text-[11px] font-bold border transition-all ${
              tipo === item.id
                ? 'bg-cyan-500 text-slate-950 border-cyan-200'
                : 'bg-slate-950 text-slate-300 border-purple-800 hover:border-purple-500'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <div>
          <label className="block text-[10px] text-slate-400 mb-0.5">Dato A (base)</label>
          <input
            type="text"
            value={medidaA}
            onChange={(e) => actualizarFigura({ medidaA: e.target.value })}
            className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-purple-800 text-white text-xs"
          />
        </div>
        <div>
          <label className="block text-[10px] text-slate-400 mb-0.5">Dato B (lado/alto)</label>
          <input
            type="text"
            value={medidaB}
            onChange={(e) => actualizarFigura({ medidaB: e.target.value })}
            className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-purple-800 text-white text-xs"
          />
        </div>
        <div>
          <label className="block text-[10px] text-slate-400 mb-0.5">Dato C (nota/área)</label>
          <input
            type="text"
            value={medidaC}
            onChange={(e) => actualizarFigura({ medidaC: e.target.value })}
            className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-purple-800 text-white text-xs"
          />
        </div>
        <div>
          <label className="block text-[10px] text-slate-400 mb-0.5">Región / marca</label>
          <input
            type="text"
            value={etiquetaSombreada}
            onChange={(e) => actualizarFigura({ etiquetaSombreada: e.target.value })}
            placeholder="Vacío = sin marca"
            className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-purple-800 text-white text-xs"
          />
        </div>
      </div>

      <div className="rounded-xl overflow-hidden border border-purple-900 bg-[#0d071c] flex items-center justify-center p-2">
        <div
          className="w-full max-w-xs"
          dangerouslySetInnerHTML={{ __html: svgActual }}
        />
      </div>
    </div>
  );
}