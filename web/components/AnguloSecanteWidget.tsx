'use client';

import React, { useState } from 'react';

interface Props {
  anguloInicial?: number;
  descubrimientoClave: string;
  consignas: string[];
}

export default function AnguloSecanteWidget({
  anguloInicial = 42,
  descubrimientoClave,
  consignas,
}: Props) {
  const [alfa, setAlfa] = useState<number>(anguloInicial);
  const [mostrarDesglose, setMostrarDesglose] = useState(false);

  const beta = 180 - alfa;
  const cx = 220;
  const cy = 150;
  const r = 115;

  const rad = (alfa * Math.PI) / 180;
  const x1 = cx + r * Math.cos(rad);
  const y1 = cy - r * Math.sin(rad);
  const x2 = cx - r * Math.cos(rad);
  const y2 = cy + r * Math.sin(rad);

  const arcR = 42;
  const ax = cx + arcR * Math.cos(rad);
  const ay = cy - arcR * Math.sin(rad);

  const gx = cx - arcR * Math.cos(rad);
  const gy = cy + arcR * Math.sin(rad);

  return (
    <div className="rounded-2xl border border-slate-700 bg-slate-900/90 p-5 text-slate-100 shadow-lg">
      <div className="mb-4 flex flex-col gap-4 lg:flex-row lg:items-center">
        {/* Lienzo SVG interactivo */}
        <div className="flex-1 rounded-xl border border-slate-800 bg-slate-950 p-3">
          <svg viewBox="0 0 440 300" className="mx-auto w-full max-w-md select-none">
            <line
              x1={cx - r - 25}
              y1={cy}
              x2={cx + r + 25}
              y2={cy}
              stroke="#38bdf8"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <text x={cx + r + 8} y={cy - 8} fill="#7dd3fc" fontSize="11">
              Horizonte
            </text>

            <line
              x1={x2}
              y1={y2}
              x2={x1}
              y2={y1}
              stroke="#facc15"
              strokeWidth="3.5"
              strokeLinecap="round"
            />

            <path
              d={`M ${cx + arcR} ${cy} A ${arcR} ${arcR} 0 0 0 ${ax} ${ay} L ${cx} ${cy} Z`}
              fill="rgba(250, 204, 21, 0.28)"
              stroke="#facc15"
              strokeWidth="1.5"
            />

            <path
              d={`M ${cx - arcR} ${cy} A ${arcR} ${arcR} 0 0 0 ${gx} ${gy} L ${cx} ${cy} Z`}
              fill="rgba(250, 204, 21, 0.28)"
              stroke="#facc15"
              strokeWidth="1.5"
            />

            <path
              d={`M ${ax} ${ay} A ${arcR} ${arcR} 0 0 0 ${cx - arcR} ${cy} L ${cx} ${cy} Z`}
              fill="rgba(56, 189, 248, 0.22)"
              stroke="#38bdf8"
              strokeWidth="1.5"
            />

            <circle cx={cx} cy={cy} r="5" fill="#f8fafc" />

            <text x={cx + 52} y={cy - 14} fill="#fde047" fontSize="14" fontWeight="bold">
              α = {alfa}°
            </text>
            <text x={cx - 95} y={cy - 14} fill="#7dd3fc" fontSize="14" fontWeight="bold">
              β = {beta}°
            </text>
            <text x={cx - 95} y={cy + 26} fill="#fde047" fontSize="14" fontWeight="bold">
              γ = {alfa}°
            </text>
            <text x={cx + 46} y={cy + 26} fill="#94a3b8" fontSize="13">
              δ = {beta}°
            </text>
          </svg>
        </div>

        {/* Controles y consignas de exploración */}
        <div className="flex-1 space-y-4">
          <div className="rounded-xl border border-slate-800 bg-slate-800/60 p-4">
            <label className="mb-2 flex items-center justify-between text-sm font-medium text-amber-300">
              <span>Inclinar haz del faro (ángulo α)</span>
              <span className="rounded bg-amber-500/20 px-2 py-0.5 font-mono text-base font-bold">
                {alfa}°
              </span>
            </label>
            <input
              type="range"
              min={15}
              max={165}
              value={alfa}
              onChange={(e) => setAlfa(Number(e.target.value))}
              className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-700 accent-amber-400"
            />
            <div className="mt-3 grid grid-cols-2 gap-2 text-center text-xs">
              <div className="rounded-lg bg-slate-900 p-2">
                <span className="block text-slate-400">Suma horizonte (α + β)</span>
                <span className="font-mono text-sm font-bold text-sky-400">
                  {alfa}° + {beta}° = {alfa + beta}°
                </span>
              </div>
              <div className="rounded-lg bg-slate-900 p-2">
                <span className="block text-slate-400">Opuestos (α y γ)</span>
                <span className="font-mono text-sm font-bold text-amber-300">
                  {alfa}° = {alfa}°
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-2 text-sm text-slate-300">
            <p className="font-semibold text-sky-300">Misiones de observación:</p>
            <ul className="list-disc space-y-1.5 pl-5">
              {consignas.map((c, idx) => (
                <li key={idx}>{c}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-800 pt-3">
        {!mostrarDesglose ? (
          <button
            onClick={() => setMostrarDesglose(true)}
            className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-500"
          >
            Ya exploré los ángulos: ver conclusión clave
          </button>
        ) : (
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/40 p-3.5 text-sm text-emerald-200">
            <strong className="block text-emerald-300">Descubrimiento desbloqueado:</strong>
            {descubrimientoClave}
          </div>
        )}
      </div>
    </div>
  );
}