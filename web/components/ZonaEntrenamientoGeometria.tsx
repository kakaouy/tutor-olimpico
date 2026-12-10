'use client';

import React, { useState } from 'react';
import { EjercicioRepositorio } from '@/lib/bancoDocenteStorage';

interface ZonaEntrenamientoGeometriaProps {
  nombreJugador: string;
  ejerciciosDocente?: EjercicioRepositorio[];
  onVolverInicio: () => void;
  onIrAventura: () => void;
}

interface ConceptoBase {
  id: string;
  titulo: string;
  subtitulo: string;
  regla: string;
  ejemplo: string;
  renderEsquema: () => React.ReactNode;
}

function EsquemaAngulosTriangulo() {
  return (
    <svg
      viewBox="0 0 320 175"
      className="w-full max-w-[340px] h-auto rounded-xl bg-[#0d071c] border border-purple-800/80"
      role="img"
      aria-label="Esquema de triángulo isósceles con ángulo superior de 40 grados y ángulos basales de 70 grados"
    >
      <polygon
        points="160,22 68,142 252,142"
        fill="rgba(56,189,248,0.14)"
        stroke="#38BDF8"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <line x1="108" y1="78" x2="120" y2="85" stroke="#FACC15" strokeWidth="2" />
      <line x1="212" y1="78" x2="200" y2="85" stroke="#FACC15" strokeWidth="2" />
      <path
        d="M 146,40 A 22,22 0 0,0 174,40"
        fill="none"
        stroke="#FACC15"
        strokeWidth="2"
      />
      <path
        d="M 94,142 A 26,26 0 0,0 82,123"
        fill="none"
        stroke="#34D399"
        strokeWidth="2"
      />
      <path
        d="M 226,142 A 26,26 0 0,1 238,123"
        fill="none"
        stroke="#34D399"
        strokeWidth="2"
      />
      <text x="160" y="16" textAnchor="middle" fill="#FDE047" fontSize="11" fontWeight="bold">
        40°
      </text>
      <text x="108" y="158" textAnchor="middle" fill="#6EE7B7" fontSize="11" fontWeight="bold">
        70°
      </text>
      <text x="212" y="158" textAnchor="middle" fill="#6EE7B7" fontSize="11" fontWeight="bold">
        70°
      </text>
      <text x="268" y="88" fill="#94A3B8" fontSize="10">
        180° total
      </text>
    </svg>
  );
}

function EsquemaPerimetroEscalonado() {
  return (
    <svg
      viewBox="0 0 320 175"
      className="w-full max-w-[340px] h-auto rounded-xl bg-[#0d071c] border border-purple-800/80"
      role="img"
      aria-label="Esquema de figura escalonada con lados horizontales y verticales marcados"
    >
      <polygon
        points="65,35 175,35 175,85 245,85 245,142 65,142"
        fill="rgba(52,211,153,0.14)"
        stroke="#34D399"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <line
        x1="175"
        y1="35"
        x2="245"
        y2="35"
        stroke="#64748B"
        strokeWidth="1.5"
        strokeDasharray="4 3"
      />
      <line
        x1="245"
        y1="35"
        x2="245"
        y2="85"
        stroke="#64748B"
        strokeWidth="1.5"
        strokeDasharray="4 3"
      />
      <text x="120" y="25" textAnchor="middle" fill="#FDE047" fontSize="10.5" fontWeight="bold">
        tramo 1
      </text>
      <text x="210" y="76" textAnchor="middle" fill="#67E8F9" fontSize="10.5" fontWeight="bold">
        escalón
      </text>
      <text x="268" y="116" fill="#67E8F9" fontSize="10.5" fontWeight="bold">
        alto
      </text>
      <text x="155" y="158" textAnchor="middle" fill="#FDE047" fontSize="10.5" fontWeight="bold">
        base total
      </text>
    </svg>
  );
}

function EsquemaAreaDescomposicion() {
  return (
    <svg
      viewBox="0 0 320 175"
      className="w-full max-w-[340px] h-auto rounded-xl bg-[#0d071c] border border-purple-800/80"
      role="img"
      aria-label="Esquema de rectángulo con un triángulo recortado en una esquina"
    >
      <rect
        x="65"
        y="32"
        width="190"
        height="112"
        fill="rgba(167,139,250,0.16)"
        stroke="#A78BFA"
        strokeWidth="2.2"
      />
      <polygon
        points="185,32 255,32 255,95"
        fill="rgba(248,113,113,0.25)"
        stroke="#F87171"
        strokeWidth="2"
        strokeDasharray="4 2"
      />
      <line
        x1="185"
        y1="32"
        x2="185"
        y2="144"
        stroke="#38BDF8"
        strokeWidth="1.5"
        strokeDasharray="4 3"
      />
      <text x="122" y="92" textAnchor="middle" fill="#E9D5FF" fontSize="11" fontWeight="bold">
        Parte A
      </text>
      <text x="224" y="56" textAnchor="middle" fill="#FCA5A5" fontSize="10" fontWeight="bold">
        Recorte
      </text>
      <text x="220" y="124" textAnchor="middle" fill="#7DD3FC" fontSize="10.5" fontWeight="bold">
        Parte B
      </text>
    </svg>
  );
}

function EsquemaCirculosSectores() {
  return (
    <svg
      viewBox="0 0 320 175"
      className="w-full max-w-[340px] h-auto rounded-xl bg-[#0d071c] border border-purple-800/80"
      role="img"
      aria-label="Esquema de círculo con centro, radio y semicircunferencia marcada"
    >
      <circle
        cx="135"
        cy="90"
        r="54"
        fill="rgba(232,121,249,0.14)"
        stroke="#E879F9"
        strokeWidth="2.4"
      />
      <path
        d="M 81,90 A 54,54 0 0,1 189,90 Z"
        fill="rgba(56,189,248,0.24)"
        stroke="#38BDF8"
        strokeWidth="2"
      />
      <line x1="135" y1="90" x2="189" y2="90" stroke="#FACC15" strokeWidth="2.2" />
      <circle cx="135" cy="90" r="3.5" fill="#FACC15" />
      <text x="162" y="106" textAnchor="middle" fill="#FDE047" fontSize="11" fontWeight="bold">
        r
      </text>
      <text x="135" y="64" textAnchor="middle" fill="#7DD3FC" fontSize="10" fontWeight="bold">
        mitad (180°)
      </text>
      <text x="246" y="88" textAnchor="middle" fill="#F0ABFC" fontSize="10.5" fontWeight="bold">
        diámetro = 2r
      </text>
    </svg>
  );
}

function EsquemaSimetriaGiros() {
  return (
    <svg
      viewBox="0 0 320 175"
      className="w-full max-w-[340px] h-auto rounded-xl bg-[#0d071c] border border-purple-800/80"
      role="img"
      aria-label="Esquema de simetría axial con eje vertical central y figuras reflejadas"
    >
      <line
        x1="160"
        y1="18"
        x2="160"
        y2="158"
        stroke="#FACC15"
        strokeWidth="2"
        strokeDasharray="5 4"
      />
      <text x="160" y="13" textAnchor="middle" fill="#FDE047" fontSize="10" fontWeight="bold">
        eje de simetría
      </text>
      <polygon
        points="72,62 128,45 112,126 72,112"
        fill="rgba(56,189,248,0.2)"
        stroke="#38BDF8"
        strokeWidth="2.2"
      />
      <polygon
        points="248,62 192,45 208,126 248,112"
        fill="rgba(52,211,153,0.2)"
        stroke="#34D399"
        strokeWidth="2.2"
      />
      <line
        x1="112"
        y1="86"
        x2="208"
        y2="86"
        stroke="#94A3B8"
        strokeWidth="1.2"
        strokeDasharray="3 3"
      />
    </svg>
  );
}

const CONCEPTOS_GEOMETRIA: ConceptoBase[] = [
  {
    id: 'angulos',
    titulo: 'Ángulos en Triángulos',
    subtitulo: 'Suma interior y triángulos isósceles',
    regla:
      'La suma de los tres ángulos interiores de cualquier triángulo en el plano es siempre 180°. Si dos lados son iguales, los ángulos opuestos a ellos también son iguales.',
    ejemplo:
      'Si el ángulo superior de un triángulo isósceles mide 40°, quedan 140° para repartir en partes iguales entre los dos ángulos de la base: 70° cada uno.',
    renderEsquema: () => <EsquemaAngulosTriangulo />,
  },
  {
    id: 'perimetros',
    titulo: 'Perímetros Escalonados',
    subtitulo: 'Seguir el contorno sin olvidar tramos',
    regla:
      'El perímetro es la longitud total del borde exterior de una figura. En figuras escalonadas o con recortes, conviene sumar lado por lado o proyectar los segmentos horizontales y verticales.',
    ejemplo:
      'Si un rectángulo de 8 cm × 5 cm tiene perímetro 26 cm, hacer un recorte escalonado en una esquina puede modificar o conservar el borde según cómo entre y salga cada tramo.',
    renderEsquema: () => <EsquemaPerimetroEscalonado />,
  },
  {
    id: 'areas',
    titulo: 'Áreas por Descomposición',
    subtitulo: 'Cortar o completar figuras conocidas',
    regla:
      'Cuando una figura compuesta no tiene una fórmula directa, podés dividirla en rectángulos o triángulos conocidos, o calcular el área total y restar lo que falta.',
    ejemplo:
      'Un rectángulo grande menos un triángulo en una esquina se resuelve restando el área del triángulo al área total del rectángulo.',
    renderEsquema: () => <EsquemaAreaDescomposicion />,
  },
  {
    id: 'circulos',
    titulo: 'Círculos y Semicírculos',
    subtitulo: 'Radio, diámetro y fracciones del círculo',
    regla:
      'El diámetro es el doble del radio (d = 2r). Cuando trabajás con un semicírculo o un sector, recordá que el borde exterior incluye tanto el arco curvo como los segmentos rectos que cierran la figura.',
    ejemplo:
      'Si el radio de un círculo mide 6 cm, su diámetro es 12 cm y la media vuelta de su borde equivale a la mitad de la circunferencia completa.',
    renderEsquema: () => <EsquemaCirculosSectores />,
  },
  {
    id: 'simetria',
    titulo: 'Simetría y Giros',
    subtitulo: 'Espejos, distancias iguales y rotaciones',
    regla:
      'En una simetría axial, cada punto de la figura reflejada está a la misma distancia perpendicular del eje que su punto correspondiente, conservando longitudes, áreas y ángulos.',
    ejemplo:
      'Si un vértice está a 3 cm a la izquierda del eje de simetría, su imagen reflejada queda a 3 cm a la derecha del mismo eje.',
    renderEsquema: () => <EsquemaSimetriaGiros />,
  },
];

export default function ZonaEntrenamientoGeometria({
  nombreJugador,
  ejerciciosDocente = [],
  onVolverInicio,
  onIrAventura,
}: ZonaEntrenamientoGeometriaProps) {
  const [conceptoActivoId, setConceptoActivoId] = useState<string>(CONCEPTOS_GEOMETRIA[0].id);
  const [respuestasAlumno, setRespuestasAlumno] = useState<Record<string, string>>({});
  const [pistasMostradas, setPistasMostradas] = useState<Record<string, number>>({});
  const [solucionesAbiertas, setSolucionesAbiertas] = useState<Record<string, boolean>>({});
  const [feedbackEjercicios, setFeedbackEjercicios] = useState<
    Record<string, { ok: boolean; texto: string }>
  >({});

  const conceptoActivo =
    CONCEPTOS_GEOMETRIA.find((c) => c.id === conceptoActivoId) || CONCEPTOS_GEOMETRIA[0];

  const verificarEjercicioDocente = (ej: EjercicioRepositorio) => {
    const raw = (respuestasAlumno[ej.id] || '').trim().replace(',', '.');
    if (!raw) {
      setFeedbackEjercicios((prev) => ({
        ...prev,
        [ej.id]: {
          ok: false,
          texto: 'Escribí un valor antes de comprobar.',
        },
      }));
      return;
    }

    const esperada = ej.respuesta.trim().replace(',', '.');
    const numAlumno = Number(raw);
    const numEsperada = Number(esperada);

    const esCorrecta =
      !Number.isNaN(numAlumno) && !Number.isNaN(numEsperada)
        ? Math.abs(numAlumno - numEsperada) < 0.05
        : raw.toLowerCase() === esperada.toLowerCase();

    setFeedbackEjercicios((prev) => ({
      ...prev,
      [ej.id]: esCorrecta
        ? {
            ok: true,
            texto: `¡Muy bien, ${nombreJugador}! ${ej.respuesta} ${ej.unidad || ''} es correcto.`,
          }
        : {
            ok: false,
            texto:
              'Todavía no coincide. Revisá el enunciado o pedí una pista para encararlo paso a paso.',
          },
    }));
  };

  const revelarSiguientePista = (ej: EjercicioRepositorio) => {
    if (!ej.pistas || ej.pistas.length === 0) return;
    setPistasMostradas((prev) => {
      const actual = prev[ej.id] || 0;
      return {
        ...prev,
        [ej.id]: Math.min(actual + 1, ej.pistas.length),
      };
    });
  };

  const toggleSolucion = (id: string) => {
    setSolucionesAbiertas((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-4 py-5 space-y-6 pb-24">
      <div className="panel-arcade p-4 sm:p-5 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div>
          <span className="font-arcade text-[9px] text-cyan-300">
            PLANETA POLÍGONO • TEORÍA Y ENTRENAMIENTO GUIADO
          </span>
          <h2 className="text-xl sm:text-2xl font-bold text-white mt-1">
            Zona de Entrenamiento de {nombreJugador}
          </h2>
          <p className="text-xs sm:text-sm text-slate-200 mt-0.5">
            Repasá las ideas clave y practicá con los ejercicios asignados a entrenamiento en tu
            clase antes de ir al mapa de misiones.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onVolverInicio}
            className="btn-arcade px-3.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-cyan-300 font-arcade text-[8px] border border-cyan-500/40"
          >
            ◀ ESTACIONES
          </button>
          <button
            type="button"
            onClick={onIrAventura}
            className="btn-arcade px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 font-arcade text-[9px] border-2 border-amber-200"
          >
            🗺️ IR AL MAPA DE MISIONES ▶
          </button>
        </div>
      </div>

      <section className="panel-arcade p-4 sm:p-6 space-y-4 border-2 border-cyan-400/50">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-arcade text-[9px] text-cyan-300">
              🎯 PRÁCTICA DE ENTRENAMIENTO ({ejerciciosDocente.length})
            </span>
            <h3 className="text-lg sm:text-xl font-bold text-white mt-0.5">
              Ejercicios asignados a entrenamiento
            </h3>
          </div>
        </div>

        {ejerciciosDocente.length === 0 ? (
          <div className="p-5 rounded-2xl bg-slate-950/85 border border-dashed border-purple-800 text-xs sm:text-sm text-slate-300">
            Todavía no hay ejercicios asignados a <strong>Entrenamiento</strong> en esta clase.
            Desde el <strong>Panel Docente</strong> podés sumar material del repositorio global o
            crear uno nuevo y asignarlo a Entrenamiento cuando lo decidas.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ejerciciosDocente.map((ej) => {
              const cantPistas = pistasMostradas[ej.id] || 0;
              const fb = feedbackEjercicios[ej.id];
              const verSolucion = Boolean(solucionesAbiertas[ej.id]);

              return (
                <div
                  key={ej.id}
                  className="p-4 sm:p-5 rounded-2xl bg-slate-950/95 border-2 border-purple-800/80 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="px-2.5 py-1 rounded-lg bg-indigo-950 text-indigo-200 border border-indigo-500/40 text-xs font-bold">
                        {ej.tema}
                      </span>
                      {ej.unidad && (
                        <span className="font-arcade text-[8px] text-amber-300">
                          UNIDAD: {ej.unidad}
                        </span>
                      )}
                    </div>

                    <h4 className="text-base sm:text-lg font-bold text-white">{ej.titulo}</h4>
                    <p className="text-xs sm:text-sm text-slate-100 leading-relaxed">
                      {ej.enunciado}
                    </p>

                    {ej.svgCode && (
                      <div
                        className="p-3 rounded-xl bg-[#140c28] border border-purple-900 flex items-center justify-center overflow-x-auto"
                        dangerouslySetInnerHTML={{ __html: ej.svgCode }}
                      />
                    )}

                    {cantPistas > 0 && ej.pistas.length > 0 && (
                      <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-400/40 space-y-1.5">
                        <div className="font-arcade text-[8px] text-amber-300">PISTAS</div>
                        {ej.pistas.slice(0, cantPistas).map((p, idx) => (
                          <p key={idx} className="text-xs text-amber-100">
                            - {p}
                          </p>
                        ))}
                      </div>
                    )}

                    {verSolucion && (
                      <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/40 space-y-2 text-xs">
                        <div className="text-emerald-200">
                          <strong className="text-emerald-300">Solución explicada:</strong>{' '}
                          {ej.solucionExplicada}
                        </div>
                        {ej.solucionAlternativa && (
                          <div className="text-purple-100 pt-1.5 border-t border-emerald-500/20">
                            <strong className="text-purple-300">Solución alternativa:</strong>{' '}
                            {ej.solucionAlternativa}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2.5 pt-2 border-t border-purple-900/80">
                    <div className="flex flex-wrap gap-2">
                      <input
                        type="text"
                        value={respuestasAlumno[ej.id] || ''}
                        onChange={(e) =>
                          setRespuestasAlumno((prev) => ({
                            ...prev,
                            [ej.id]: e.target.value,
                          }))
                        }
                        onKeyDown={(e) => e.key === 'Enter' && verificarEjercicioDocente(ej)}
                        placeholder={`Tu respuesta${ej.unidad ? ` (${ej.unidad})` : ''}...`}
                        className="flex-1 min-w-[140px] px-3.5 py-2 rounded-xl bg-[#140c28] border-2 border-purple-700 focus:border-amber-400 focus:outline-none text-white text-sm font-bold"
                      />
                      <button
                        type="button"
                        onClick={() => verificarEjercicioDocente(ej)}
                        className="btn-arcade px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-arcade text-[9px]"
                      >
                        PROBAR
                      </button>
                      {ej.pistas.length > 0 && (
                        <button
                          type="button"
                          onClick={() => revelarSiguientePista(ej)}
                          className="btn-arcade px-3 py-2 rounded-xl bg-purple-900 hover:bg-purple-800 text-amber-300 font-arcade text-[8px] border border-amber-400/40"
                        >
                          PISTA ({cantPistas}/{ej.pistas.length})
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => toggleSolucion(ej.id)}
                        className="px-2.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-cyan-300 text-[11px] font-bold border border-cyan-500/30"
                      >
                        {verSolucion ? 'Ocultar solución' : 'Ver solución'}
                      </button>
                    </div>

                    {fb && (
                      <div
                        className={`p-3 rounded-xl text-xs font-semibold border ${
                          fb.ok
                            ? 'bg-emerald-950/85 border-emerald-400 text-emerald-200'
                            : 'bg-rose-950/85 border-rose-400 text-rose-200'
                        }`}
                      >
                        {fb.texto}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="panel-arcade p-4 sm:p-6 space-y-4">
        <div className="font-arcade text-[9px] text-amber-300">
          📘 REPASO DE CONCEPTOS
        </div>

        <div className="flex flex-wrap gap-2">
          {CONCEPTOS_GEOMETRIA.map((c) => {
            const activo = c.id === conceptoActivo.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setConceptoActivoId(c.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border-2 transition-all ${
                  activo
                    ? 'bg-purple-900 border-amber-400 text-white'
                    : 'bg-slate-950 border-purple-900 text-slate-300 hover:border-purple-600'
                }`}
              >
                {c.titulo}
              </button>
            );
          })}
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-slate-950/90 border border-purple-800 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          <div className="lg:col-span-7 space-y-2.5">
            <div className="font-arcade text-[8px] text-cyan-300">{conceptoActivo.subtitulo}</div>
            <h3 className="text-lg font-bold text-white">{conceptoActivo.titulo}</h3>
            <p className="text-sm text-slate-100 leading-relaxed">{conceptoActivo.regla}</p>
            <div className="p-3 rounded-xl bg-[#140c28] border border-purple-900 text-xs sm:text-sm text-amber-200">
              <strong>Ejemplo:</strong> {conceptoActivo.ejemplo}
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col items-center justify-center">
            {conceptoActivo.renderEsquema()}
          </div>
        </div>
      </section>
    </main>
  );
}