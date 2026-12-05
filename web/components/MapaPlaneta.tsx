'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Compass, Lock, Play, Sparkles, Star } from 'lucide-react';
import { PersonajeAvatar, AvatarId } from './PersonajesSVG';

export interface IslaResumen {
  id: string;
  orden: number;
  titulo: string;
  subtitulo: string;
  disponible: boolean;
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

export default function MapaPlaneta({ islas }: { islas: IslaResumen[] }) {
  const [avatarSeleccionado, setAvatarSeleccionado] = useState<AvatarId>('explorador-2');

  useEffect(() => {
    const guardado = localStorage.getItem('tutor_olimpico_avatar') as AvatarId | null;
    if (guardado && AVATARES.some((a) => a.id === guardado)) {
      setAvatarSeleccionado(guardado);
    }
  }, []);

  const elegirAvatar = (id: AvatarId) => {
    setAvatarSeleccionado(id);
    localStorage.setItem('tutor_olimpico_avatar', id);
  };

  const avatarActual = AVATARES.find((a) => a.id === avatarSeleccionado) || AVATARES[0];
  const cantidadActivas = islas.filter((i) => i.disponible).length;

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      {/* Cabecera del Módulo + Selector de Personaje */}
      <div className="rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-sky-950/60 p-6 shadow-2xl sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-300">
              <Compass className="h-3.5 w-3.5" />
              Módulo 1 · Planeta Geometría
            </span>
            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Archipiélago de las Formas
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-slate-300">
              Elegí a tu explorador y conquistá cada isla resolviendo sus misterios geométricos
              junto a Gauss.
            </p>
          </div>

          {/* Tarjetas de selección de personajes en SVG */}
          <div className="rounded-2xl border border-slate-800 bg-slate-950/80 p-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Tu Explorador Activo: <span className="text-sky-300">{avatarActual.nombre}</span>
            </p>
            <div className="grid grid-cols-3 gap-3">
              {AVATARES.map((av) => {
                const activo = av.id === avatarSeleccionado;
                return (
                  <button
                    key={av.id}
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

      {/* Mapa de Islas del Módulo */}
      <div className="relative space-y-4">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-lg font-bold text-slate-200">Ruta de Expedición</h2>
          <span className="flex items-center gap-1 text-xs text-amber-300">
            <Star className="h-3.5 w-3.5 fill-amber-300" /> {cantidadActivas} de {islas.length}{' '}
            islas activas
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {islas.map((isla) => (
            <div
              key={isla.id}
              className={`relative flex flex-col justify-between rounded-2xl border p-5 transition ${
                isla.disponible
                  ? 'border-sky-500/40 bg-slate-900 shadow-lg hover:border-amber-400/60'
                  : 'border-slate-800/80 bg-slate-900/40 opacity-70'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-md bg-slate-800 px-2.5 py-1 font-mono text-xs font-bold text-sky-300">
                    {isla.id}
                  </span>
                  {isla.disponible ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
                      <Sparkles className="h-3.5 w-3.5" /> Disponible
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                      <Lock className="h-3.5 w-3.5" /> Próximamente
                    </span>
                  )}
                </div>

                <h3 className="mt-3 text-lg font-bold text-white">{isla.titulo}</h3>
                <p className="mt-1 text-sm text-slate-400">{isla.subtitulo}</p>
              </div>

              <div className="mt-5 pt-3">
                {isla.disponible ? (
                  <Link
                    href={`/isla/${isla.id}`}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-amber-300"
                  >
                    <Play className="h-4 w-4 fill-slate-950" />
                    Explorar Isla
                  </Link>
                ) : (
                  <div className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-2.5 text-xs font-semibold text-slate-500">
                    <Lock className="h-3.5 w-3.5" /> Completá las islas anteriores
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}