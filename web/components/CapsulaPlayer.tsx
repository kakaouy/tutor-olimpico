'use client';

import React, { useState, useEffect } from 'react';
import { Compass, Sparkles, BookOpen, Swords, Award, Send, HelpCircle, CheckCircle2 } from 'lucide-react';
import { CapsulaContenido } from '@/lib/supabase';
import AnguloSecanteWidget from './AnguloSecanteWidget';
import { PersonajeAvatar, AvatarId } from './PersonajesSVG';

const ETAPAS = [
  { id: 1, nombre: '1. Gancho', icon: Compass },
  { id: 2, nombre: '2. Taller', icon: Sparkles },
  { id: 3, nombre: '3. Cartas', icon: BookOpen },
  { id: 4, nombre: '4. Arena', icon: Swords },
  { id: 5, nombre: '5. Cierre', icon: Award },
];

const NOMBRES_AVATAR: Record<AvatarId, string> = {
  'explorador-1': 'Mateo',
  'explorador-2': 'Sofía',
  'robot-gauss': 'B-01 (Gauss)',
};

export default function CapsulaPlayer({ capsula }: { capsula: CapsulaContenido }) {
  const [etapa, setEtapa] = useState<number>(1);
  const [avatarActivo, setAvatarActivo] = useState<AvatarId>('explorador-2');

  const [nivelIdx, setNivelIdx] = useState<number>(0);
  const [respuestaInput, setRespuestaInput] = useState<string>('');
  const [resueltos, setResueltos] = useState<number[]>([]);
  const [feedbackTutor, setFeedbackTutor] = useState<string | null>(null);
  const [cargandoTutor, setCargandoTutor] = useState<boolean>(false);

  const [justificacion, setJustificacion] = useState<string>('');
  const [resultadoCierre, setResultadoCierre] = useState<{
    aprobado: boolean;
    puntaje: number;
    feedback: string;
  } | null>(null);

  useEffect(() => {
    const guardado = localStorage.getItem('tutor_olimpico_avatar') as AvatarId | null;
    if (guardado && guardado in NOMBRES_AVATAR) {
      setAvatarActivo(guardado);
    }
  }, []);

  const problemaActual = capsula.arena_problemas[nivelIdx];

  const consultarGauss = async (intentoTexto: string, diagnosticoTrampa?: string) => {
    setCargandoTutor(true);
    try {
      const res = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          modo: 'pista',
          capsulaId: capsula.id,
          nivelArena: problemaActual.nivel,
          enunciado: problemaActual.enunciado,
          intentoAlumno: intentoTexto,
          diagnosticoTrampa,
        }),
      });
      const data = await res.json();
      setFeedbackTutor(data.mensaje || data.error);
    } catch {
      setFeedbackTutor('Gauss está calibrando el telescopio. Intentá de nuevo en un segundo.');
    } finally {
      setCargandoTutor(false);
    }
  };

  const verificarRespuesta = async (e: React.FormEvent) => {
    e.preventDefault();
    const valorNum = Number(respuestaInput.trim());
    if (Number.isNaN(valorNum) || respuestaInput.trim() === '') return;

    if (valorNum === problemaActual.respuesta_correcta) {
      setFeedbackTutor(
        `¡Exacto, ${NOMBRES_AVATAR[avatarActivo]}! ${valorNum}° es correcto. Dominaste el nivel ${problemaActual.nivel}.`
      );
      if (!resueltos.includes(problemaActual.nivel)) {
        setResueltos([...resueltos, problemaActual.nivel]);
      }
      return;
    }

    const trampa = problemaActual.trampas_comunes.find((t) => t.valor === valorNum);
    await consultarGauss(
      `Respondí ${valorNum} grados`,
      trampa ? trampa.diagnostico : undefined
    );
  };

  const evaluarJustificacionFinal = async () => {
    if (!justificacion.trim()) return;
    setCargandoTutor(true);
    try {
      const res = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          modo: 'evaluar_justificacion',
          capsulaId: capsula.id,
          enunciado: capsula.cierre_justificacion.consigna_final,
          intentoAlumno: justificacion,
          criteriosRubrica: capsula.cierre_justificacion.criterios_rubrica,
          respuestaModelo: capsula.cierre_justificacion.respuesta_modelo,
        }),
      });
      const data = await res.json();
      setResultadoCierre(data);
    } catch {
      setResultadoCierre({
        aprobado: false,
        puntaje: 0,
        feedback: 'Hubo un problema al enviar tu explicación. Probá nuevamente.',
      });
    } finally {
      setCargandoTutor(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-sky-500/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-sky-300">
                Planeta {capsula.planeta} · {capsula.id} · {capsula.pedagogia.grado_referencia}
              </span>
              <span className="text-xs text-slate-400">
                Problemas resueltos: {resueltos.length}/{capsula.arena_problemas.length}
              </span>
            </div>
            <h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl">{capsula.titulo}</h1>
            <p className="mt-1 text-sm text-slate-300">{capsula.subtitulo}</p>
          </div>

          {/* Tarjeta del Explorador Activo */}
          <div className="flex items-center gap-3 self-start rounded-2xl border border-slate-800 bg-slate-950/70 px-3.5 py-2.5 sm:self-auto">
            <PersonajeAvatar id={avatarActivo} className="h-12 w-12 shrink-0" />
            <div>
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Explorador
              </span>
              <span className="text-sm font-bold text-amber-300">
                {NOMBRES_AVATAR[avatarActivo]}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-5 gap-2">
          {ETAPAS.map((st) => {
            const Icon = st.icon;
            const activo = etapa === st.id;
            return (
              <button
                key={st.id}
                onClick={() => setEtapa(st.id)}
                className={`flex flex-col items-center justify-center gap-1 rounded-xl border p-2.5 text-xs font-medium transition sm:flex-row sm:gap-2 ${
                  activo
                    ? 'border-amber-400 bg-amber-400/15 text-amber-300'
                    : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{st.nombre}</span>
              </button>
            );
          })}
        </div>
      </div>

      {etapa === 1 && (
        <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <div className="text-xs font-semibold uppercase tracking-wider text-amber-400">
            Escena: {capsula.gancho.escena}
          </div>
          <p className="leading-relaxed text-slate-200">{capsula.gancho.narrativa}</p>
          <div className="rounded-xl border border-amber-500/30 bg-amber-950/30 p-4 text-amber-200">
            <strong className="block text-amber-300">Desafío inicial:</strong>
            {capsula.gancho.pregunta_detonante}
          </div>
          <div className="flex justify-end pt-2">
            <button
              onClick={() => setEtapa(2)}
              className="rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-amber-300"
            >
              Ir al Taller de Exploración →
            </button>
          </div>
        </div>
      )}

      {etapa === 2 && (
        <div className="space-y-4">
          <AnguloSecanteWidget
            anguloInicial={capsula.taller_exploracion.parametros_iniciales.angulo_alfa}
            descubrimientoClave={capsula.taller_exploracion.descubrimiento_clave}
            consignas={capsula.taller_exploracion.consignas}
          />
          <div className="flex justify-between">
            <button
              onClick={() => setEtapa(1)}
              className="rounded-xl border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800"
            >
              ← Volver al Gancho
            </button>
            <button
              onClick={() => setEtapa(3)}
              className="rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-amber-300"
            >
              Desbloquear Cartas Heurísticas →
            </button>
          </div>
        </div>
      )}

      {etapa === 3 && (
        <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-lg font-bold text-white">
            Mazo de Estrategias de la Isla (Guardalas para la Arena)
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            {capsula.cartas_heuristicas.map((carta) => (
              <div
                key={carta.id}
                className="flex flex-col justify-between rounded-xl border border-sky-500/30 bg-gradient-to-b from-slate-800 to-slate-950 p-4 shadow"
              >
                <div>
                  <span className="inline-block rounded bg-sky-500/20 px-2 py-0.5 text-xs font-bold text-sky-300">
                    {carta.personaje}
                  </span>
                  <h3 className="mt-2 font-bold text-amber-300">{carta.titulo}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    {carta.descripcion}
                  </p>
                </div>
                <div className="mt-4 border-t border-slate-800 pt-2 text-[11px] font-mono text-slate-500">
                  {carta.id}
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-between pt-2">
            <button
              onClick={() => setEtapa(2)}
              className="rounded-xl border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800"
            >
              ← Volver al Taller
            </button>
            <button
              onClick={() => setEtapa(4)}
              className="rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-amber-300"
            >
              Entrar a la Arena de Problemas →
            </button>
          </div>
        </div>
      )}

      {etapa === 4 && (
        <div className="space-y-5 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <div className="flex flex-wrap gap-2">
            {capsula.arena_problemas.map((p, idx) => {
              const completado = resueltos.includes(p.nivel);
              return (
                <button
                  key={p.nivel}
                  onClick={() => {
                    setNivelIdx(idx);
                    setRespuestaInput('');
                    setFeedbackTutor(null);
                  }}
                  className={`flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-semibold transition ${
                    nivelIdx === idx
                      ? 'border-amber-400 bg-amber-400/15 text-amber-300'
                      : 'border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  {completado && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
                  <span>Nivel {p.nivel}</span>
                </button>
              );
            })}
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950 p-5">
            <h3 className="text-lg font-bold text-amber-300">
              Nivel {problemaActual.nivel}: {problemaActual.titulo}
            </h3>
            <p className="mt-2 text-base leading-relaxed text-slate-200">
              {problemaActual.enunciado}
            </p>

            <form onSubmit={verificarRespuesta} className="mt-4 flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={respuestaInput}
                  onChange={(e) => setRespuestaInput(e.target.value)}
                  placeholder="Tu respuesta..."
                  className="w-40 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-white focus:border-amber-400 focus:outline-none"
                />
                <span className="text-sm text-slate-400">{problemaActual.unidad}</span>
              </div>
              <button
                type="submit"
                disabled={cargandoTutor}
                className="flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-bold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                <span>Comprobar</span>
              </button>
              <button
                type="button"
                disabled={cargandoTutor}
                onClick={() =>
                  consultarGauss('No sé por dónde empezar, dame una primera pista.')
                }
                className="flex items-center gap-1.5 rounded-xl border border-sky-500/40 bg-sky-500/10 px-4 py-2 text-sm font-semibold text-sky-300 transition hover:bg-sky-500/20 disabled:opacity-50"
              >
                <HelpCircle className="h-4 w-4" />
                <span>Pedir pista a Gauss</span>
              </button>
            </form>
          </div>

          {cargandoTutor && (
            <div className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-800/50 p-4 text-sm text-slate-300">
              <PersonajeAvatar id="robot-gauss" className="h-11 w-11 shrink-0 animate-pulse" />
              <span>Gauss está analizando tu razonamiento...</span>
            </div>
          )}

          {feedbackTutor && !cargandoTutor && (
            <div className="flex items-start gap-3.5 rounded-xl border border-sky-500/40 bg-sky-950/40 p-4 text-sm leading-relaxed text-sky-100">
              <PersonajeAvatar id="robot-gauss" className="h-12 w-12 shrink-0" />
              <div>
                <strong className="mb-1 block text-sky-300">Gauss dice:</strong>
                {feedbackTutor}
              </div>
            </div>
          )}

          <div className="flex justify-between pt-2">
            <button
              onClick={() => setEtapa(3)}
              className="rounded-xl border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800"
            >
              ← Revisar Cartas
            </button>
            <button
              onClick={() => setEtapa(5)}
              className="rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-amber-300"
            >
              Ir al Cierre y Justificación →
            </button>
          </div>
        </div>
      )}

      {etapa === 5 && (
        <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-lg font-bold text-amber-300">
            Prueba Final del Faro: Razonamiento Olímpico
          </h2>
          <p className="leading-relaxed text-slate-200">
            {capsula.cierre_justificacion.consigna_final}
          </p>
          <textarea
            rows={4}
            value={justificacion}
            onChange={(e) => setJustificacion(e.target.value)}
            placeholder="Escribí acá tu explicación con tus propias palabras..."
            className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3.5 text-sm text-white focus:border-amber-400 focus:outline-none"
          />
          <div className="flex justify-between">
            <button
              onClick={() => setEtapa(4)}
              className="rounded-xl border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800"
            >
              ← Volver a la Arena
            </button>
            <button
              onClick={evaluarJustificacionFinal}
              disabled={cargandoTutor || !justificacion.trim()}
              className="rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-amber-300 disabled:opacity-50"
            >
              {cargandoTutor ? 'Gauss está leyendo...' : 'Enviar explicación a Gauss'}
            </button>
          </div>

          {resultadoCierre && (
            <div
              className={`mt-4 flex items-start gap-3.5 rounded-xl border p-4 text-sm ${
                resultadoCierre.aprobado
                  ? 'border-emerald-500/40 bg-emerald-950/40 text-emerald-100'
                  : 'border-amber-500/40 bg-amber-950/40 text-amber-100'
              }`}
            >
              <PersonajeAvatar id="robot-gauss" className="h-12 w-12 shrink-0" />
              <div className="flex-1">
                <div className="mb-1 flex items-center justify-between font-bold">
                  <span>
                    {resultadoCierre.aprobado
                      ? `¡Isla conquistada, ${NOMBRES_AVATAR[avatarActivo]}! Estrellas obtenidas:`
                      : '¡Muy buen intento! Casi lo tenés:'}
                  </span>
                  <span>{'★'.repeat(resultadoCierre.puntaje || 1)}</span>
                </div>
                <p className="leading-relaxed">{resultadoCierre.feedback}</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}