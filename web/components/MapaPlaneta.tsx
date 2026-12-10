'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Compass, Layers, Lock, Play, Sparkles, Star } from 'lucide-react';
import { PersonajeAvatar, AvatarId } from './PersonajesSVG';
import {
  cargarCatalogoEstaciones,
  EstacionModulo,
  NivelOlimpiadaEscolar,
} from '@/lib/bancoDocenteStorage';

export interface IslaResumen {
  id: string;
  orden: number;
  titulo: string;
  subtitulo: string;
  disponible: boolean;
  esOlimpica?: boolean;
}

interface MapaPlanetaProps {
  islas?: IslaResumen[];
  estaciones?: EstacionModulo[];
  nivelActivo?: NivelOlimpiadaEscolar | 'TODOS';
  onSeleccionarEstacion?: (estacion: EstacionModulo, misionId?: string) => void;
}

const AVATARES: { id: AvatarId; nombre: string; rol: string }[] = [
  {
    id: 'explorador-1',
    nombre: 'Mateo',
    rol: 'Estratega Visual',
  },
  {
    id: 'explorador-2',
    nombre: 'Sofía',
    rol: 'Detective de Patrones',
  },
  {
    id: 'robot-gauss',
    nombre: 'B-01 (Gauss)',
    rol: 'Analista Lógico',
  },
];

const AVATAR_STORAGE_KEY = 'tutor_olimpico_avatar';

function esAvatarValido(valor: string | null): valor is AvatarId {
  return Boolean(valor && AVATARES.some((a) => a.id === valor));
}

function adaptarIslasAEstaciones(islas: IslaResumen[]): EstacionModulo[] {
  return [...islas]
    .sort((a, b) => a.orden - b.orden)
    .map((isla) => ({
      id: isla.id,
      slug: isla.id,
      nombre: isla.titulo,
      temaRepositorio: isla.titulo,
      subtemas: [],
      niveles: ['IA', 'IB', 'IC'],
      orden: isla.orden,
      activa: isla.disponible,
      esOlimpica: isla.esOlimpica,
      misiones: [
        {
          id: `${isla.id}-m1`,
          estacionId: isla.id,
          temaSlug: isla.id,
          titulo: isla.subtitulo || 'Misión principal',
          niveles: ['IA', 'IB', 'IC'],
          orden: 1,
          resumenTeorico: isla.subtitulo || '',
          ejemploGuia: '',
          contextoGauss: {
            temaSlug: isla.id,
            temaNombre: isla.titulo,
            niveles: ['IA', 'IB', 'IC'],
            focoPedagogico: `Guiar dentro de ${isla.titulo}.`,
            ragFiltroTema: isla.id,
          },
        },
      ],
    }));
}

export default function MapaPlaneta({
  islas,
  estaciones: estacionesProp,
  nivelActivo = 'TODOS',
  onSeleccionarEstacion,
}: MapaPlanetaProps) {
  const [avatarSeleccionado, setAvatarSeleccionado] = useState<AvatarId>('explorador-2');
  const [catalogoLocal] = useState<EstacionModulo[]>(() => cargarCatalogoEstaciones());

  useEffect(() => {
    const guardado = window.localStorage.getItem(AVATAR_STORAGE_KEY);
    if (esAvatarValido(guardado)) {
      // Sincroniza el avatar guardado al montar en cliente
      const timer = window.setTimeout(() => setAvatarSeleccionado(guardado), 0);
      return () => window.clearTimeout(timer);
    }
  }, []);

  const elegirAvatar = (id: AvatarId) => {
    setAvatarSeleccionado(id);
    window.localStorage.setItem(AVATAR_STORAGE_KEY, id);
  };

  const estacionesVisibles = useMemo(() => {
    const base =
      estacionesProp && estacionesProp.length > 0
        ? estacionesProp
        : catalogoLocal.length > 0
        ? catalogoLocal
        : islas && islas.length > 0
        ? adaptarIslasAEstaciones(islas)
        : [];

    return [...base]
      .sort((a, b) => a.orden - b.orden)
      .filter((est) => {
        if (nivelActivo === 'TODOS') return true;
        return est.niveles.includes(nivelActivo);
      });
  }, [estacionesProp, catalogoLocal, islas, nivelActivo]);

  const avatarActual =
    AVATARES.find((a) => a.id === avatarSeleccionado) || AVATARES[0];
  const cantidadActivas = estacionesVisibles.filter((e) => e.activa).length;

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      {/* Cabecera del Módulo + Selector de Personaje */}
      <div className="rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-sky-950/60 p-6 shadow-2xl sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-300">
              <Compass className="h-3.5 w-3.5" />
              GuriLab · Mate-Galaxia (Niveles IA · IB · IC)
            </span>
            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Mapa de Estaciones y Misiones
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-slate-300">
              Elegí a tu explorador y recorré cada estación temática y sus misiones con teoría,
              entrenamiento y consultas guiadas con Gauss.
            </p>
          </div>

          {/* Tarjetas de selección de personajes en SVG */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Tu Explorador Activo:{' '}
              <span className="text-sky-300">{avatarActual.nombre}</span>
            </p>
            <div className="grid grid-cols-3 gap-3">
              {AVATARES.map((av) => {
                const activo = av.id === avatarSeleccionado;
                return (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => elegirAvatar(av.id)}
                    className={`group flex flex-col items-center rounded-xl border p-2.5 text-center transition ${
                      activo
                        ? 'border-amber-400 bg-amber-400/15 shadow-md shadow-amber-500/10'
                        : 'border-slate-800 bg-slate-900/70 hover:border-slate-700'
                    }`}
                  >
                    <div className="transition-transform group-hover:scale-105">
                      <PersonajeAvatar id={av.id} className="h-16 w-16" />
                    </div>
                    <span className="mt-2 text-xs font-bold text-white">{av.nombre}</span>
                    <span className="text-[10px] text-slate-400">{av.rol}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Ruta de Estaciones y Misiones */}
      <div className="relative space-y-4">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-lg font-bold text-slate-200">Ruta de Estaciones</h2>
          <span className="flex items-center gap-1 text-xs text-amber-300">
            <Star className="h-3.5 w-3.5 fill-amber-300" /> {cantidadActivas} de{' '}
            {estacionesVisibles.length} estaciones activas
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {estacionesVisibles.map((estacion) => {
            const misionesOrdenadas = [...estacion.misiones].sort(
              (a, b) => a.orden - b.orden
            );
            const primeraMision = misionesOrdenadas[0];

            return (
              <div
                key={estacion.id}
                className={`relative flex flex-col justify-between rounded-2xl border p-5 transition ${
                  estacion.activa
                    ? estacion.esOlimpica
                      ? 'border-amber-400/60 bg-slate-900 shadow-lg hover:border-amber-300'
                      : 'border-sky-500/40 bg-slate-900 shadow-lg hover:border-amber-400/60'
                    : 'border-slate-800/80 bg-slate-900/40 opacity-70'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-slate-800 px-2.5 py-1 font-mono text-xs font-bold text-sky-300">
                      {estacion.temaRepositorio}
                    </span>
                    {estacion.activa ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
                        <Sparkles className="h-3.5 w-3.5" /> Activa
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                        <Lock className="h-3.5 w-3.5" /> Próximamente
                      </span>
                    )}
                  </div>

                  <h3 className="mt-3 text-lg font-bold text-white">{estacion.nombre}</h3>

                  <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400">
                    <span className="inline-flex items-center gap-1 rounded border border-slate-800 bg-slate-950 px-2 py-0.5 text-cyan-300">
                      <Layers className="h-3 w-3" /> {misionesOrdenadas.length} misiones
                    </span>
                    <span className="rounded border border-slate-800 bg-slate-950 px-2 py-0.5 text-amber-200">
                      {estacion.niveles.join(' · ')}
                    </span>
                  </div>

                  {misionesOrdenadas.length > 0 && (
                    <ul className="mt-3 space-y-1.5 border-t border-slate-800/80 pt-3 text-xs text-slate-300">
                      {misionesOrdenadas.map((m) =>
                        estacion.activa && onSeleccionarEstacion ? (
                          <li key={m.id}>
                            <button
                              type="button"
                              onClick={() => onSeleccionarEstacion(estacion, m.id)}
                              className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1 text-left transition hover:bg-slate-800/80 hover:text-amber-300"
                            >
                              <span className="truncate">
                                {m.orden}. {m.titulo}
                              </span>
                              <span className="shrink-0 text-[10px] text-sky-400">
                                Abrir →
                              </span>
                            </button>
                          </li>
                        ) : (
                          <li key={m.id} className="truncate px-2 py-0.5 text-slate-400">
                            {m.orden}. {m.titulo}
                          </li>
                        )
                      )}
                    </ul>
                  )}
                </div>

                <div className="mt-5 pt-3">
                  {estacion.activa ? (
                    onSeleccionarEstacion ? (
                      <button
                        type="button"
                        onClick={() => onSeleccionarEstacion(estacion, primeraMision?.id)}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-amber-300"
                      >
                        <Play className="h-4 w-4 fill-slate-950" />
                        Entrar a la Estación
                      </button>
                    ) : (
                      <Link
                        href={`/isla/${estacion.id}`}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-amber-300"
                      >
                        <Play className="h-4 w-4 fill-slate-950" />
                        Entrar a la Estación
                      </Link>
                    )
                  ) : (
                    <div className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-2.5 text-xs font-semibold text-slate-500">
                      <Lock className="h-3.5 w-3.5" /> Estación en preparación
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}