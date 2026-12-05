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
  },
  {
    id: 'perimetros',
    titulo: 'Perímetros Escalonados',
    subtitulo: 'Seguir el contorno sin olvidar tramos',
    regla:
      'El perímetro es la longitud total del borde exterior de una figura. En figuras escalonadas o con recortes, conviene sumar lado por lado o proyectar los segmentos horizontales y verticales.',
    ejemplo:
      'Si un rectángulo de 8 cm × 5 cm tiene perímetro 26 cm, hacer un recorte escalonado en una esquina puede modificar o conservar el borde según cómo entre y salga cada tramo.',
  },
  {
    id: 'areas',
    titulo: 'Áreas por Descomposición',
    subtitulo: 'Cortar o completar figuras conocidas',
    regla:
      'Cuando una figura compuesta no tiene una fórmula directa, podés dividirla en rectángulos o triángulos conocidos, o calcular el área total y restar lo que falta.',
    ejemplo:
      'Un rectángulo grande menos un triángulo en una esquina se resuelve restando el área del triángulo al área total del rectángulo.',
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
            ◀ MATE-GALAXIA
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
                            • {p}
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
          📘 REPASO VISUAL DE CONCEPTOS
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

        <div className="p-4 sm:p-5 rounded-2xl bg-slate-950/90 border border-purple-800 space-y-2.5">
          <div className="font-arcade text-[8px] text-cyan-300">{conceptoActivo.subtitulo}</div>
          <h3 className="text-lg font-bold text-white">{conceptoActivo.titulo}</h3>
          <p className="text-sm text-slate-100 leading-relaxed">{conceptoActivo.regla}</p>
          <div className="p-3 rounded-xl bg-[#140c28] border border-purple-900 text-xs sm:text-sm text-amber-200">
            <strong>Ejemplo:</strong> {conceptoActivo.ejemplo}
          </div>
        </div>
      </section>
    </main>
  );
}