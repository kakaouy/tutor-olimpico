'use client';

import React, { useEffect, useState } from 'react';
import type { EjercicioSuperAdmin } from './PanelSuperAdmin';
import {
  construirPayloadTutorDesdeEjercicio,
  evaluarJustificacionGauss,
  pedirPistaGauss,
  registrarIntentoEnSupabase,
  RespuestaEvaluacionTutor,
} from '@/lib/tutorCliente';

interface ItemHistorialTutor {
  id: string;
  rol: 'alumno' | 'gauss';
  texto: string;
}

export interface DatosIntentoRegistrado {
  ejercicioId: string;
  respuestaFinal?: string;
  justificacion: string;
  aprobado: boolean;
  puntaje: number;
  pistasUsadas: number;
  guardadoEnServidor: boolean;
}

interface TutorEjercicioPanelProps {
  ejercicio: EjercicioSuperAdmin;
  perfilId?: string | null;
  onRegistrarIntento?: (datos: DatosIntentoRegistrado) => void;
}

function sanearSvg(svg: string): string {
  return svg
    .replace(/<(script|foreignObject|iframe|object|embed|style)[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<(script|foreignObject|iframe|object|embed|style)[^>]*\/?>/gi, '')
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|xlink:href)\s*=\s*(?:"\s*javascript:[^"]*"|'\s*javascript:[^']*')/gi, '');
}

export default function TutorEjercicioPanel({
  ejercicio,
  perfilId = null,
  onRegistrarIntento,
}: TutorEjercicioPanelProps) {
  const [respuestaFinal, setRespuestaFinal] = useState('');
  const [intento, setIntento] = useState('');
  const [historial, setHistorial] = useState<ItemHistorialTutor[]>([]);
  const [indicePista, setIndicePista] = useState(0);
  const [evaluacion, setEvaluacion] = useState<RespuestaEvaluacionTutor | null>(null);
  const [mostrarSolucion, setMostrarSolucion] = useState(false);
  const [estadoPersistencia, setEstadoPersistencia] = useState<string | null>(null);
  const [cargandoPista, setCargandoPista] = useState(false);
  const [evaluando, setEvaluando] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setRespuestaFinal('');
    setIntento('');
    setHistorial([]);
    setIndicePista(0);
    setEvaluacion(null);
    setMostrarSolucion(false);
    setEstadoPersistencia(null);
    setErrorMsg(null);
  }, [ejercicio.id]);

  const handlePedirPista = async () => {
    setErrorMsg(null);
    setCargandoPista(true);

    const textoAlumno =
      intento.trim() ||
      (respuestaFinal.trim()
        ? `Probé con la respuesta "${respuestaFinal.trim()}", pero quiero una pista para razonarlo mejor.`
        : 'Todavía estoy analizando cómo empezar este problema.');

    try {
      const payload = construirPayloadTutorDesdeEjercicio({
        ejercicio,
        modo: 'pista',
        intentoAlumno: textoAlumno,
        indicePistaLocal: indicePista,
      });
      const mensaje = await pedirPistaGauss(payload);

      setHistorial((prev) => [
        ...prev,
        { id: `al-${Date.now()}-a`, rol: 'alumno', texto: textoAlumno },
        { id: `ga-${Date.now()}-g`, rol: 'gauss', texto: mensaje },
      ]);
      setIndicePista((prev) => prev + 1);
    } catch {
      const listaPistas = ejercicio.pistas?.filter(Boolean) || [];
      const fallback =
        listaPistas[indicePista % (listaPistas.length || 1)] ||
        'Identificá primero qué datos tenés y qué te pide calcular la consigna.';

      setHistorial((prev) => [
        ...prev,
        { id: `al-${Date.now()}-a`, rol: 'alumno', texto: textoAlumno },
        { id: `ga-${Date.now()}-g`, rol: 'gauss', texto: fallback },
      ]);
      setIndicePista((prev) => prev + 1);
    } finally {
      setCargandoPista(false);
    }
  };

  const handleEvaluarJustificacion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!intento.trim()) {
      setErrorMsg('Escribí tu razonamiento o explicación antes de enviarla a Gauss.');
      return;
    }

    setErrorMsg(null);
    setEstadoPersistencia(null);
    setEvaluando(true);

    const textoExplicacion = respuestaFinal.trim()
      ? `Respuesta propuesta: ${respuestaFinal.trim()}${
          ejercicio.unidad ? ` ${ejercicio.unidad}` : ''
        }. Explicación: ${intento.trim()}`
      : intento.trim();

    try {
      const payload = construirPayloadTutorDesdeEjercicio({
        ejercicio,
        modo: 'evaluar_justificacion',
        intentoAlumno: textoExplicacion,
      });
      const resultado = await evaluarJustificacionGauss(payload);
      setEvaluacion(resultado);
      if (resultado.aprobado) {
        setMostrarSolucion(true);
      }

      const respGuardado = await registrarIntentoEnSupabase({
        ejercicioId: ejercicio.id,
        titulo: ejercicio.titulo,
        tema: ejercicio.tema,
        perfilId,
        respuestaFinal: respuestaFinal.trim() || undefined,
        justificacion: intento.trim(),
        aprobado: resultado.aprobado,
        puntaje: resultado.puntaje,
        pistasUsadas: indicePista,
      });

      setEstadoPersistencia(
        respGuardado.ok
          ? 'Intento guardado en el historial.'
          : respGuardado.error || 'No se pudo guardar en el servidor.'
      );

      onRegistrarIntento?.({
        ejercicioId: ejercicio.id,
        respuestaFinal: respuestaFinal.trim() || undefined,
        justificacion: intento.trim(),
        aprobado: resultado.aprobado,
        puntaje: resultado.puntaje,
        pistasUsadas: indicePista,
        guardadoEnServidor: respGuardado.ok,
      });
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'No se pudo evaluar la explicación.'
      );
    } finally {
      setEvaluando(false);
    }
  };

  return (
    <section className="rounded-xl border border-neutral-800 bg-neutral-950 p-4 text-xs text-neutral-200 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-800 pb-2.5">
        <div>
          <span className="text-[11px] font-mono uppercase text-neutral-400">
            {ejercicio.tema}
            {ejercicio.subtema ? ` · ${ejercicio.subtema}` : ''}
          </span>
          <h3 className="text-sm font-semibold text-white">{ejercicio.titulo}</h3>
        </div>
        <div className="flex items-center gap-2">
          {ejercicio.dificultad && (
            <span className="px-2 py-0.5 rounded bg-neutral-900 border border-neutral-800 text-[11px] text-neutral-400">
              {ejercicio.dificultad}
            </span>
          )}
          <span className="px-2 py-0.5 rounded bg-neutral-900 border border-neutral-700 text-[11px] text-neutral-300">
            Nivel {ejercicio.nivelOlimpiada || 'IC'}
          </span>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-start">
        {ejercicio.svgCode && (
          <div
            className="w-full sm:w-44 h-32 rounded-lg border border-neutral-800 bg-neutral-900 p-2 flex items-center justify-center overflow-hidden shrink-0 [&_svg]:w-full [&_svg]:h-full [&_svg]:object-contain"
            dangerouslySetInnerHTML={{ __html: sanearSvg(ejercicio.svgCode) }}
          />
        )}
        <p className="text-neutral-300 leading-relaxed flex-1">{ejercicio.enunciado}</p>
      </div>

      <form onSubmit={(e) => void handleEvaluarJustificacion(e)} className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-1">
            <label className="block text-neutral-400 mb-1">
              Tu respuesta {ejercicio.unidad ? `(${ejercicio.unidad})` : '(opcional)'}
            </label>
            <input
              type="text"
              value={respuestaFinal}
              onChange={(e) => setRespuestaFinal(e.target.value)}
              placeholder="Ej. 24"
              className="w-full rounded-lg bg-neutral-900 border border-neutral-700 px-3 py-2 text-white"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-neutral-400 mb-1">
              Tu razonamiento o explicación (Gauss no te dará la respuesta final)
            </label>
            <textarea
              rows={3}
              value={intento}
              onChange={(e) => setIntento(e.target.value)}
              placeholder="Contá qué pasos pensaste o qué propiedad usaste..."
              className="w-full rounded-lg bg-neutral-900 border border-neutral-700 px-3 py-2 text-white"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={cargandoPista}
              onClick={() => void handlePedirPista()}
              className="px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-white border border-neutral-700 font-medium disabled:opacity-50"
            >
              {cargandoPista ? 'Gauss pensando...' : 'Pedir pista a Gauss'}
            </button>

            <button
              type="submit"
              disabled={evaluando}
              className="px-3.5 py-1.5 rounded-lg bg-white hover:bg-neutral-200 text-neutral-950 font-semibold disabled:opacity-50"
            >
              {evaluando ? 'Evaluando...' : 'Evaluar explicación'}
            </button>
          </div>

          {(ejercicio.solucionExplicada || ejercicio.respuesta) && (
            <button
              type="button"
              onClick={() => setMostrarSolucion((v) => !v)}
              className="px-2.5 py-1 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-neutral-300 border border-neutral-800 text-[11px]"
            >
              {mostrarSolucion ? 'Ocultar resolución' : 'Ver resolución de referencia'}
            </button>
          )}
        </div>
      </form>

      {errorMsg && (
        <div className="rounded-lg bg-rose-950/60 border border-rose-800/70 px-3 py-2 text-rose-200">
          {errorMsg}
        </div>
      )}

      {historial.length > 0 && (
        <div className="rounded-lg bg-neutral-900/90 border border-neutral-800 p-3 space-y-2 max-h-56 overflow-y-auto">
          <div className="text-[11px] font-mono uppercase text-neutral-400">
            Guía con Gauss ({indicePista} {indicePista === 1 ? 'pista' : 'pistas'})
          </div>
          {historial.map((item) => (
            <div
              key={item.id}
              className={`rounded-lg px-3 py-2 leading-relaxed ${
                item.rol === 'gauss'
                  ? 'bg-neutral-800/90 text-neutral-100 border border-neutral-700/70'
                  : 'bg-neutral-950 text-neutral-300 border border-neutral-800'
              }`}
            >
              <span className="font-mono text-[10px] uppercase text-neutral-400 block mb-0.5">
                {item.rol === 'gauss' ? 'Gauss' : 'Vos'}
              </span>
              {item.texto}
            </div>
          ))}
        </div>
      )}

      {evaluacion && (
        <div className="rounded-lg bg-neutral-900 border border-neutral-700 p-3 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold text-white">
              {evaluacion.aprobado ? 'Explicación aprobada' : 'A reforzar'}
            </span>
            <span className="px-2 py-0.5 rounded bg-neutral-800 border border-neutral-700 text-[11px] text-neutral-200">
              Puntaje: {evaluacion.puntaje} / 3
            </span>
          </div>
          <p className="text-neutral-300 leading-relaxed">{evaluacion.feedback}</p>
          {estadoPersistencia && (
            <div className="text-[11px] text-neutral-400 pt-1">{estadoPersistencia}</div>
          )}
        </div>
      )}

      {mostrarSolucion && (
        <div className="rounded-lg bg-neutral-900/70 border border-neutral-800 p-3 space-y-1.5">
          <div className="text-[11px] font-mono uppercase text-neutral-400">
            Resolución de referencia
          </div>
          <div className="text-white font-medium">
            Respuesta: {ejercicio.respuesta} {ejercicio.unidad || ''}
          </div>
          {ejercicio.solucionExplicada && (
            <p className="text-neutral-300 leading-relaxed">{ejercicio.solucionExplicada}</p>
          )}
          {ejercicio.solucionAlternativa && (
            <p className="text-neutral-400 leading-relaxed">
              Alternativa: {ejercicio.solucionAlternativa}
            </p>
          )}
        </div>
      )}
    </section>
  );
}