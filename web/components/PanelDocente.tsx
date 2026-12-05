'use client';

import React, { useEffect, useMemo, useState } from 'react';
import EditorFigurasGeometria from './EditorFigurasGeometria';
import { ISLAS_POLIGONO } from '@/lib/planetaPoligonoData';
import {
  cargarClasesDocente,
  cargarRepositorioGlobal,
  ClaseDocente,
  EjercicioRepositorio,
  guardarClasesDocente,
  guardarRepositorioGlobal,
  ModoAsignacionClase,
} from '@/lib/bancoDocenteStorage';

interface PanelDocenteProps {
  onCerrar: () => void;
  /** Props opcionales si el padre también pasa repositorio externo */
  ejerciciosExternos?: EjercicioRepositorio[];
  onChangeEjerciciosExternos?: React.Dispatch<React.SetStateAction<EjercicioRepositorio[]>>;
}

type PestanaDocente = 'crear' | 'repositorio' | 'clases';

const TEMAS_BASE = [
  'Ángulos y triángulos',
  'Perímetros y áreas',
  'Figuras compuestas',
  'Círculos y sectores',
  'Simetría y transformaciones',
  'Cuerpos 3D y volumen',
];

export default function PanelDocente({
  onCerrar,
  ejerciciosExternos,
  onChangeEjerciciosExternos,
}: PanelDocenteProps) {
  const [pestana, setPestana] = useState<PestanaDocente>('crear');

  // Repositorio compartido entre todos los docentes
  const [repositorioInterno, setRepositorioInterno] = useState<EjercicioRepositorio[]>(() =>
    cargarRepositorioGlobal()
  );

  const repositorio = ejerciciosExternos ?? repositorioInterno;

  const setRepositorio = (
    updater:
      | EjercicioRepositorio[]
      | ((prev: EjercicioRepositorio[]) => EjercicioRepositorio[])
  ) => {
    if (onChangeEjerciciosExternos) {
      onChangeEjerciciosExternos(updater as React.SetStateAction<EjercicioRepositorio[]>);
    } else {
      setRepositorioInterno((prev) => {
        const next =
          typeof updater === 'function'
            ? (updater as (p: EjercicioRepositorio[]) => EjercicioRepositorio[])(prev)
            : updater;
        guardarRepositorioGlobal(next);
        return next;
      });
    }
  };

  useEffect(() => {
    if (!onChangeEjerciciosExternos) {
      guardarRepositorioGlobal(repositorioInterno);
    }
  }, [repositorioInterno, onChangeEjerciciosExternos]);

  // Clases y alumnos gestionados por docentes
  const [clases, setClases] = useState<ClaseDocente[]>(() => cargarClasesDocente());
  const [claseActivaId, setClaseActivaId] = useState<string>(() => {
    const iniciales = cargarClasesDocente();
    return iniciales[0]?.id || 'clase-demo-6a';
  });

  useEffect(() => {
    guardarClasesDocente(clases);
  }, [clases]);

  const claseActiva = useMemo(
    () => clases.find((c) => c.id === claseActivaId) || clases[0],
    [clases, claseActivaId]
  );

  // Formulario de creación de ejercicio por tema (sin misión obligatoria)
  const [docenteAutor, setDocenteAutor] = useState<string>('Docente guriLAB');
  const [temaSeleccionado, setTemaSeleccionado] = useState<string>(TEMAS_BASE[0]);
  const [temaNuevo, setTemaNuevo] = useState<string>('');
  const [titulo, setTitulo] = useState<string>('');
  const [enunciado, setEnunciado] = useState<string>('');
  const [respuesta, setRespuesta] = useState<string>('');
  const [unidad, setUnidad] = useState<string>('');
  const [solucionExplicada, setSolucionExplicada] = useState<string>('');
  const [solucionAlternativa, setSolucionAlternativa] = useState<string>('');
  const [pista1, setPista1] = useState<string>('');
  const [pista2, setPista2] = useState<string>('');
  const [svgCode, setSvgCode] = useState<string>('');
  const [mostrarEditorSvgManual, setMostrarEditorSvgManual] = useState<boolean>(false);
  const [mensajeEstado, setMensajeEstado] = useState<string | null>(null);

  // Filtros del repositorio global
  const [filtroTemaRepo, setFiltroTemaRepo] = useState<string>('TODOS');
  const [filtroOrigenRepo, setFiltroOrigenRepo] = useState<'TODOS' | 'BASE' | 'DOCENTES'>('TODOS');
  const [busquedaRepo, setBusquedaRepo] = useState<string>('');

  // Selección rápida al asignar un ejercicio del repositorio a la clase activa
  const [modoPorEjercicio, setModoPorEjercicio] = useState<
    Record<string, ModoAsignacionClase>
  >({});
  const [islaPorEjercicio, setIslaPorEjercicio] = useState<Record<string, number>>({});

  // Nueva clase y vinculación de alumnos
  const [nuevaClaseNombre, setNuevaClaseNombre] = useState<string>('');
  const [nuevaClaseCodigo, setNuevaClaseCodigo] = useState<string>('');
  const [nuevoAlumnoNombre, setNuevoAlumnoNombre] = useState<string>('');

  const temasDisponibles = useMemo(() => {
    const set = new Set<string>([
      ...TEMAS_BASE,
      ...repositorio.map((e) => e.tema).filter(Boolean),
    ]);
    return Array.from(set);
  }, [repositorio]);

  const temaFinal = (temaNuevo.trim() || temaSeleccionado).trim();

  const handleGuardarEnRepositorio = (e: React.FormEvent) => {
    e.preventDefault();
    if (!temaFinal || !titulo.trim() || !enunciado.trim() || !respuesta.trim()) {
      setMensajeEstado(
        'Completá al menos el tema, el título, el enunciado y la respuesta.'
      );
      return;
    }

    const nuevoEjercicio: EjercicioRepositorio = {
      id: `doc-${Date.now()}`,
      tema: temaFinal,
      titulo: titulo.trim(),
      enunciado: enunciado.trim(),
      respuesta: respuesta.trim(),
      unidad: unidad.trim() || undefined,
      solucionExplicada:
        solucionExplicada.trim() ||
        'Explicación pendiente de redactar por el docente.',
      solucionAlternativa: solucionAlternativa.trim() || undefined,
      pistas: [pista1.trim(), pista2.trim()].filter(Boolean),
      svgCode: svgCode.trim() || undefined,
      esBase: false,
      autorDocente: docenteAutor.trim() || 'Docente guriLAB',
      creadoEn: new Date().toLocaleDateString(),
    };

    setRepositorio((prev) => [nuevoEjercicio, ...prev]);

    setTitulo('');
    setEnunciado('');
    setRespuesta('');
    setUnidad('');
    setSolucionExplicada('');
    setSolucionAlternativa('');
    setPista1('');
    setPista2('');
    setTemaNuevo('');
    setMensajeEstado(
      `Ejercicio "${nuevoEjercicio.titulo}" agregado al Repositorio Global en el tema "${temaFinal}" (sin misión asignada).`
    );
    setPestana('repositorio');
  };

  const agregarEjercicioAClase = (
    ejercicioId: string,
    modoForzado?: ModoAsignacionClase
  ) => {
    if (!claseActiva) return;
    const modo =
      modoForzado || modoPorEjercicio[ejercicioId] || 'entrenamiento';
    const islaId =
      modo === 'olimpiada'
        ? islaPorEjercicio[ejercicioId] || ISLAS_POLIGONO[0]?.id || 1
        : undefined;

    setClases((prev) =>
      prev.map((c) => {
        if (c.id !== claseActiva.id) return c;
        const existenteIdx = c.asignaciones.findIndex(
          (a) => a.ejercicioId === ejercicioId
        );
        if (existenteIdx >= 0) {
          const copia = [...c.asignaciones];
          copia[existenteIdx] = {
            ...copia[existenteIdx],
            modo,
            islaId,
          };
          return { ...c, asignaciones: copia };
        }
        const nextOrden =
          c.asignaciones.reduce((max, item) => Math.max(max, item.orden), 0) + 1;
        return {
          ...c,
          asignaciones: [
            ...c.asignaciones,
            {
              ejercicioId,
              modo,
              islaId,
              orden: nextOrden,
            },
          ],
        };
      })
    );

    const ejTitulo =
      repositorio.find((r) => r.id === ejercicioId)?.titulo || 'Ejercicio';
    setMensajeEstado(
      `"${ejTitulo}" sumado a "${claseActiva.nombre}" como ${
        modo === 'entrenamiento' ? 'ENTRENAMIENTO' : 'OLIMPÍADA'
      }.`
    );
  };

  const cambiarModoAsignacion = (
    ejercicioId: string,
    nuevoModo: ModoAsignacionClase
  ) => {
    if (!claseActiva) return;
    setClases((prev) =>
      prev.map((c) => {
        if (c.id !== claseActiva.id) return c;
        return {
          ...c,
          asignaciones: c.asignaciones.map((a) =>
            a.ejercicioId === ejercicioId
              ? {
                  ...a,
                  modo: nuevoModo,
                  islaId:
                    nuevoModo === 'olimpiada'
                      ? a.islaId || ISLAS_POLIGONO[0]?.id || 1
                      : undefined,
                }
              : a
          ),
        };
      })
    );
  };

  const moverAsignacion = (ejercicioId: string, direccion: -1 | 1) => {
    if (!claseActiva) return;
    setClases((prev) =>
      prev.map((c) => {
        if (c.id !== claseActiva.id) return c;
        const ordenadas = [...c.asignaciones].sort((a, b) => a.orden - b.orden);
        const idx = ordenadas.findIndex((a) => a.ejercicioId === ejercicioId);
        const targetIdx = idx + direccion;
        if (idx < 0 || targetIdx < 0 || targetIdx >= ordenadas.length) return c;

        const temp = ordenadas[idx];
        ordenadas[idx] = ordenadas[targetIdx];
        ordenadas[targetIdx] = temp;

        const renumeradas = ordenadas.map((item, i) => ({
          ...item,
          orden: i + 1,
        }));

        return { ...c, asignaciones: renumeradas };
      })
    );
  };

  const quitarAsignacionDeClase = (ejercicioId: string) => {
    if (!claseActiva) return;
    setClases((prev) =>
      prev.map((c) => {
        if (c.id !== claseActiva.id) return c;
        const restantes = c.asignaciones
          .filter((a) => a.ejercicioId !== ejercicioId)
          .sort((a, b) => a.orden - b.orden)
          .map((item, i) => ({ ...item, orden: i + 1 }));
        return { ...c, asignaciones: restantes };
      })
    );
  };

  const crearNuevaClase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nuevaClaseNombre.trim()) return;
    const codigoLimpio =
      nuevaClaseCodigo.trim().toUpperCase() ||
      `GURI-${Math.floor(100 + Math.random() * 900)}`;

    const nueva: ClaseDocente = {
      id: `clase-${Date.now()}`,
      nombre: nuevaClaseNombre.trim(),
      codigoVinculacion: codigoLimpio,
      docenteNombre: docenteAutor.trim() || 'Docente guriLAB',
      alumnosVinculados: [],
      asignaciones: [],
    };

    setClases((prev) => [...prev, nueva]);
    setClaseActivaId(nueva.id);
    setNuevaClaseNombre('');
    setNuevaClaseCodigo('');
    setMensajeEstado(
      `Clase "${nueva.nombre}" creada con código de vinculación ${nueva.codigoVinculacion}.`
    );
  };

  const vincularAlumnoAClase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!claseActiva || !nuevoAlumnoNombre.trim()) return;
    const nombreAlumno = nuevoAlumnoNombre.trim();

    setClases((prev) =>
      prev.map((c) => {
        if (c.id !== claseActiva.id) return c;
        if (
          c.alumnosVinculados.some(
            (al) => al.toLowerCase() === nombreAlumno.toLowerCase()
          )
        ) {
          return c;
        }
        return {
          ...c,
          alumnosVinculados: [...c.alumnosVinculados, nombreAlumno],
        };
      })
    );
    setNuevoAlumnoNombre('');
    setMensajeEstado(`Alumno "${nombreAlumno}" vinculado a "${claseActiva.nombre}".`);
  };

  const desvincularAlumno = (nombreAlumno: string) => {
    if (!claseActiva) return;
    setClases((prev) =>
      prev.map((c) => {
        if (c.id !== claseActiva.id) return c;
        return {
          ...c,
          alumnosVinculados: c.alumnosVinculados.filter((al) => al !== nombreAlumno),
        };
      })
    );
  };

  const repositorioFiltrado = useMemo(() => {
    return repositorio.filter((ej) => {
      const matchTema = filtroTemaRepo === 'TODOS' || ej.tema === filtroTemaRepo;
      const matchOrigen =
        filtroOrigenRepo === 'TODOS' ||
        (filtroOrigenRepo === 'BASE' && ej.esBase) ||
        (filtroOrigenRepo === 'DOCENTES' && !ej.esBase);
      const q = busquedaRepo.trim().toLowerCase();
      const matchTexto =
        !q ||
        ej.titulo.toLowerCase().includes(q) ||
        ej.enunciado.toLowerCase().includes(q) ||
        ej.tema.toLowerCase().includes(q) ||
        ej.autorDocente.toLowerCase().includes(q);
      return matchTema && matchOrigen && matchTexto;
    });
  }, [repositorio, filtroTemaRepo, filtroOrigenRepo, busquedaRepo]);

  const asignacionesOrdenadas = useMemo(() => {
    if (!claseActiva) return [];
    return [...claseActiva.asignaciones]
      .sort((a, b) => a.orden - b.orden)
      .map((asig) => ({
        asig,
        ejercicio: repositorio.find((r) => r.id === asig.ejercicioId),
      }))
      .filter(
        (item): item is {
          asig: (typeof claseActiva.asignaciones)[number];
          ejercicio: EjercicioRepositorio;
        } => Boolean(item.ejercicio)
      );
  }, [claseActiva, repositorio]);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="panel-arcade max-w-6xl w-full p-5 sm:p-6 my-6 space-y-6 max-h-[92vh] overflow-y-auto chat-scroll">
        {/* Encabezado */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-purple-800 pb-4">
          <div>
            <span className="font-arcade text-[9px] text-amber-300">
              🎓 PANEL DOCENTE • REPOSITORIO COMPARTIDO Y GESTIÓN DE CLASES
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-white mt-1">
              Material por tema, repositorio común y clases con alumnos
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
              Creá ejercicios con esquema, solución explicada y solución alternativa; compartilos en el
              repositorio de todos los docentes y asignalos/ordenalos en cada clase para{' '}
              <strong>Entrenamiento</strong> u <strong>Olimpíada</strong>.
            </p>
          </div>

          <button
            type="button"
            onClick={onCerrar}
            className="btn-arcade px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-300 font-arcade text-xs border-2 border-purple-700"
          >
            ✕ CERRAR
          </button>
        </div>

        {/* Navegación de pestañas */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setPestana('crear')}
            className={`px-4 py-2.5 rounded-xl font-arcade text-[9px] border-2 transition-all ${
              pestana === 'crear'
                ? 'bg-amber-400 text-slate-950 border-amber-200'
                : 'bg-slate-950 text-slate-300 border-purple-800 hover:border-purple-500'
            }`}
          >
            ✏️ 1. CREAR EJERCICIO (DIBUJO + SOLUCIONES)
          </button>

          <button
            type="button"
            onClick={() => setPestana('repositorio')}
            className={`px-4 py-2.5 rounded-xl font-arcade text-[9px] border-2 transition-all ${
              pestana === 'repositorio'
                ? 'bg-cyan-400 text-slate-950 border-cyan-200'
                : 'bg-slate-950 text-slate-300 border-purple-800 hover:border-purple-500'
            }`}
          >
            🌐 2. REPOSITORIO DOCENTE ({repositorio.length})
          </button>

          <button
            type="button"
            onClick={() => setPestana('clases')}
            className={`px-4 py-2.5 rounded-xl font-arcade text-[9px] border-2 transition-all ${
              pestana === 'clases'
                ? 'bg-emerald-400 text-slate-950 border-emerald-200'
                : 'bg-slate-950 text-slate-300 border-purple-800 hover:border-purple-500'
            }`}
          >
            🏫 3. CLASES, ALUMNOS Y ORDEN ({clases.length})
          </button>
        </div>

        {mensajeEstado && (
          <div className="p-3.5 rounded-2xl bg-emerald-950/85 border border-emerald-400/50 text-xs sm:text-sm text-emerald-200 flex items-center justify-between gap-3">
            <span>{mensajeEstado}</span>
            <button
              type="button"
              onClick={() => setMensajeEstado(null)}
              className="text-emerald-300 hover:text-white font-bold"
            >
              ✕
            </button>
          </div>
        )}

        {/* PESTAÑA 1: CREAR EJERCICIO POR TEMA CON EDITOR DE FIGURAS, EXPLICACIÓN Y ALTERNATIVA */}
        {pestana === 'crear' && (
          <form
            onSubmit={handleGuardarEnRepositorio}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
          >
            <div className="lg:col-span-6 bg-slate-950/90 border-2 border-purple-800/80 rounded-2xl p-4 sm:p-5 space-y-4">
              <div className="font-arcade text-[9px] text-amber-300">
                DATOS DEL PROBLEMA (SIN MISIÓN OBLIGATORIA)
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-cyan-300 mb-1">
                    Docente autor
                  </label>
                  <input
                    type="text"
                    value={docenteAutor}
                    onChange={(e) => setDocenteAutor(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#140c28] border border-purple-800 text-white text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-amber-300 mb-1">
                    Tema del repositorio
                  </label>
                  <select
                    value={temaSeleccionado}
                    onChange={(e) => setTemaSeleccionado(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#140c28] border border-purple-700 text-white text-xs"
                  >
                    {temasDisponibles.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  O crear tema nuevo (opcional)
                </label>
                <input
                  type="text"
                  value={temaNuevo}
                  onChange={(e) => setTemaNuevo(e.target.value)}
                  placeholder="Ej: Área sombreada con triángulos..."
                  className="w-full px-3.5 py-2 rounded-xl bg-[#140c28] border border-purple-800 text-white text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-amber-300 mb-1">
                  Título del ejercicio
                </label>
                <input
                  type="text"
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  placeholder="Ej: Triángulo con lados divididos"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#140c28] border-2 border-purple-700 text-white text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-amber-300 mb-1">
                  Enunciado
                </label>
                <textarea
                  rows={3}
                  value={enunciado}
                  onChange={(e) => setEnunciado(e.target.value)}
                  placeholder="Escribí el enunciado completo del problema..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#140c28] border-2 border-purple-700 text-white text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-cyan-300 mb-1">
                    Respuesta esperada
                  </label>
                  <input
                    type="text"
                    value={respuesta}
                    onChange={(e) => setRespuesta(e.target.value)}
                    placeholder="Ej: 44"
                    className="w-full px-3 py-2 rounded-xl bg-[#140c28] border-2 border-purple-700 text-white text-sm font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Unidad (opcional)
                  </label>
                  <input
                    type="text"
                    value={unidad}
                    onChange={(e) => setUnidad(e.target.value)}
                    placeholder="Ej: cm², cm, °"
                    className="w-full px-3 py-2 rounded-xl bg-[#140c28] border border-purple-800 text-white text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-emerald-300 mb-1">
                  Explicación de la solución (paso a paso)
                </label>
                <textarea
                  rows={3}
                  value={solucionExplicada}
                  onChange={(e) => setSolucionExplicada(e.target.value)}
                  placeholder="Detallá el razonamiento principal para docentes y guías..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#140c28] border border-emerald-500/40 text-white text-xs sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-purple-300 mb-1">
                  Solución alternativa (otro camino o estrategia)
                </label>
                <textarea
                  rows={2}
                  value={solucionAlternativa}
                  onChange={(e) => setSolucionAlternativa(e.target.value)}
                  placeholder="Ej: Resolver por simetría, complemento o proporción de áreas..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#140c28] border border-purple-500/40 text-white text-xs sm:text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={pista1}
                  onChange={(e) => setPista1(e.target.value)}
                  placeholder="Pista 1 para Gauss..."
                  className="w-full px-3 py-2 rounded-xl bg-[#140c28] border border-purple-800 text-white text-xs"
                />
                <input
                  type="text"
                  value={pista2}
                  onChange={(e) => setPista2(e.target.value)}
                  placeholder="Pista 2 para Gauss..."
                  className="w-full px-3 py-2 rounded-xl bg-[#140c28] border border-purple-800 text-white text-xs"
                />
              </div>
            </div>

            <div className="lg:col-span-6 bg-slate-950/90 border-2 border-purple-800/80 rounded-2xl p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-arcade text-[9px] text-cyan-300">
                  DIBUJO / ESQUEMA ASOCIADO AL EJERCICIO
                </span>
                <button
                  type="button"
                  onClick={() => setMostrarEditorSvgManual((v) => !v)}
                  className="text-[11px] text-amber-300 hover:underline font-bold"
                >
                  {mostrarEditorSvgManual ? 'Ocultar código SVG' : 'Editar / pegar código SVG'}
                </button>
              </div>

              <EditorFigurasGeometria
                svgInicial={svgCode}
                onChangeSvg={(nuevoSvg) => setSvgCode(nuevoSvg)}
              />

              {mostrarEditorSvgManual && (
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1">
                    Código SVG directo
                  </label>
                  <textarea
                    rows={4}
                    value={svgCode}
                    onChange={(e) => setSvgCode(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#140c28] border border-purple-800 text-slate-200 font-mono text-xs"
                  />
                </div>
              )}

              <button
                type="submit"
                className="btn-arcade w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 font-arcade text-[10px] border-2 border-amber-200"
              >
                + PUBLICAR EN REPOSITORIO COMPARTIDO
              </button>
            </div>
          </form>
        )}

        {/* PESTAÑA 2: REPOSITORIO GLOBAL PARA TODOS LOS DOCENTES */}
        {pestana === 'repositorio' && (
          <div className="space-y-4">
            <div className="bg-slate-950/90 border-2 border-purple-800/80 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-cyan-300 mb-1">
                  Buscar palabra o autor
                </label>
                <input
                  type="text"
                  value={busquedaRepo}
                  onChange={(e) => setBusquedaRepo(e.target.value)}
                  placeholder="Ej: isósceles, perímetro, docente..."
                  className="w-full px-3 py-2 rounded-xl bg-[#140c28] border border-purple-700 text-white text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-cyan-300 mb-1">
                  Filtrar por tema
                </label>
                <select
                  value={filtroTemaRepo}
                  onChange={(e) => setFiltroTemaRepo(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#140c28] border border-purple-700 text-white text-xs"
                >
                  <option value="TODOS">Todos los temas</option>
                  {temasDisponibles.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-cyan-300 mb-1">
                  Origen del material
                </label>
                <select
                  value={filtroOrigenRepo}
                  onChange={(e) =>
                    setFiltroOrigenRepo(e.target.value as 'TODOS' | 'BASE' | 'DOCENTES')
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#140c28] border border-purple-700 text-white text-xs"
                >
                  <option value="TODOS">Base + Aportes de docentes</option>
                  <option value="BASE">Solo material base</option>
                  <option value="DOCENTES">Solo aportes de docentes</option>
                </select>
              </div>
            </div>

            {claseActiva && (
              <div className="p-3 rounded-xl bg-purple-950/60 border border-purple-700/70 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-slate-200">
                  Clase activa para asignar:{' '}
                  <strong className="text-amber-300">{claseActiva.nombre}</strong> (
                  {claseActiva.codigoVinculacion})
                </span>
                <button
                  type="button"
                  onClick={() => setPestana('clases')}
                  className="text-cyan-300 hover:underline font-bold"
                >
                  Ver y ordenar asignaciones de la clase ▶
                </button>
              </div>
            )}

            <div className="space-y-4">
              {repositorioFiltrado.map((ej) => {
                const modoSel = modoPorEjercicio[ej.id] || 'entrenamiento';
                const islaSel = islaPorEjercicio[ej.id] || ISLAS_POLIGONO[0]?.id || 1;
                const yaEnClase = claseActiva?.asignaciones.some(
                  (a) => a.ejercicioId === ej.id
                );

                return (
                  <div
                    key={ej.id}
                    className="p-4 sm:p-5 rounded-2xl bg-slate-950/95 border-2 border-purple-800/80 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-1 rounded-lg bg-indigo-950 text-indigo-200 border border-indigo-500/40 text-xs font-bold">
                          {ej.tema}
                        </span>
                        <span
                          className={`px-2.5 py-1 rounded-lg font-arcade text-[8px] border ${
                            ej.esBase
                              ? 'bg-slate-900 text-amber-300 border-amber-400/40'
                              : 'bg-cyan-950 text-cyan-300 border-cyan-400/40'
                          }`}
                        >
                          {ej.esBase ? '★ MATERIAL BASE' : `👩‍🏫 ${ej.autorDocente.toUpperCase()}`}
                        </span>
                        {yaEnClase && (
                          <span className="px-2.5 py-1 rounded-lg bg-emerald-950 text-emerald-300 border border-emerald-400/40 font-arcade text-[8px]">
                            ✓ EN CLASE ACTIVA
                          </span>
                        )}
                      </div>

                      <span className="text-xs font-bold text-emerald-300">
                        Resp: {ej.respuesta} {ej.unidad || ''}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                      <div className="lg:col-span-7 space-y-2">
                        <h4 className="text-base sm:text-lg font-bold text-white">{ej.titulo}</h4>
                        <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                          {ej.enunciado}
                        </p>

                        <div className="p-3 rounded-xl bg-emerald-950/35 border border-emerald-500/30 text-xs text-emerald-100">
                          <strong className="text-emerald-300">Solución explicada:</strong>{' '}
                          {ej.solucionExplicada}
                        </div>

                        {ej.solucionAlternativa && (
                          <div className="p-3 rounded-xl bg-purple-950/45 border border-purple-500/30 text-xs text-purple-100">
                            <strong className="text-purple-300">Solución alternativa:</strong>{' '}
                            {ej.solucionAlternativa}
                          </div>
                        )}
                      </div>

                      {ej.svgCode && (
                        <div className="lg:col-span-5 rounded-xl bg-[#0d071c] border border-purple-900 p-2 flex items-center justify-center">
                          <div
                            className="w-full max-w-xs"
                            dangerouslySetInnerHTML={{ __html: ej.svgCode }}
                          />
                        </div>
                      )}
                    </div>

                    {claseActiva && (
                      <div className="pt-3 border-t border-purple-900/80 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            value={modoSel}
                            onChange={(e) =>
                              setModoPorEjercicio((prev) => ({
                                ...prev,
                                [ej.id]: e.target.value as ModoAsignacionClase,
                              }))
                            }
                            className="px-2.5 py-1.5 rounded-xl bg-[#140c28] border border-purple-700 text-white text-xs"
                          >
                            <option value="entrenamiento">🎯 Entrenamiento</option>
                            <option value="olimpiada">🏆 Olimpíada</option>
                          </select>

                          {modoSel === 'olimpiada' && (
                            <select
                              value={islaSel}
                              onChange={(e) =>
                                setIslaPorEjercicio((prev) => ({
                                  ...prev,
                                  [ej.id]: Number(e.target.value),
                                }))
                              }
                              className="px-2.5 py-1.5 rounded-xl bg-[#140c28] border border-purple-700 text-white text-xs"
                            >
                              {ISLAS_POLIGONO.map((isla) => (
                                <option key={isla.id} value={isla.id}>
                                  Isla 0{isla.id}: {isla.nombre}
                                </option>
                              ))}
                            </select>
                          )}

                          <button
                            type="button"
                            onClick={() => agregarEjercicioAClase(ej.id, modoSel)}
                            className="btn-arcade px-3.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-arcade text-[8px]"
                          >
                            + SUMAR A &ldquo;{claseActiva.nombre.toUpperCase()}&rdquo;
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* PESTAÑA 3: CLASES, VINCULACIÓN DE ALUMNOS Y ORDEN DE EJERCICIOS */}
        {pestana === 'clases' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Columna izquierda: crear clase, elegir clase y vincular alumnos */}
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-slate-950/90 border-2 border-purple-800/80 rounded-2xl p-4 space-y-3">
                <div className="font-arcade text-[9px] text-emerald-300">
                  SELECCIONAR O CREAR CLASE
                </div>

                <div className="flex flex-wrap gap-2">
                  {clases.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setClaseActivaId(c.id)}
                      className={`px-3 py-2 rounded-xl text-xs font-bold border ${
                        c.id === claseActiva?.id
                          ? 'bg-emerald-500 text-slate-950 border-emerald-200'
                          : 'bg-[#140c28] text-slate-300 border-purple-800'
                      }`}
                    >
                      {c.nombre} ({c.codigoVinculacion})
                    </button>
                  ))}
                </div>

                <form onSubmit={crearNuevaClase} className="pt-2 border-t border-purple-900 space-y-2">
                  <input
                    type="text"
                    value={nuevaClaseNombre}
                    onChange={(e) => setNuevaClaseNombre(e.target.value)}
                    placeholder="Nombre de nueva clase (ej: 6.º B - Malvín)"
                    className="w-full px-3 py-2 rounded-xl bg-[#140c28] border border-purple-800 text-white text-xs"
                  />
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={nuevaClaseCodigo}
                      onChange={(e) => setNuevaClaseCodigo(e.target.value)}
                      placeholder="Código (ej: GURI-6B)"
                      className="flex-1 px-3 py-2 rounded-xl bg-[#140c28] border border-purple-800 text-white text-xs"
                    />
                    <button
                      type="submit"
                      className="btn-arcade px-3.5 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-arcade text-[8px]"
                    >
                      + CREAR CLASE
                    </button>
                  </div>
                </form>
              </div>

              {claseActiva && (
                <div className="bg-slate-950/90 border-2 border-purple-800/80 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-arcade text-[9px] text-cyan-300">
                      ALUMNOS VINCULADOS ({claseActiva.alumnosVinculados.length})
                    </span>
                    <span className="px-2.5 py-1 rounded bg-purple-950 text-amber-300 font-arcade text-[8px]">
                      CÓDIGO: {claseActiva.codigoVinculacion}
                    </span>
                  </div>

                  <form onSubmit={vincularAlumnoAClase} className="flex gap-2">
                    <input
                      type="text"
                      value={nuevoAlumnoNombre}
                      onChange={(e) => setNuevoAlumnoNombre(e.target.value)}
                      placeholder="Nombre o usuario del alumno..."
                      className="flex-1 px-3 py-2 rounded-xl bg-[#140c28] border border-purple-800 text-white text-xs"
                    />
                    <button
                      type="submit"
                      className="btn-arcade px-3 py-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-arcade text-[8px]"
                    >
                      VINCULAR
                    </button>
                  </form>

                  <div className="flex flex-wrap gap-2 pt-1">
                    {claseActiva.alumnosVinculados.length === 0 ? (
                      <p className="text-xs text-slate-400">
                        Todavía no hay alumnos vinculados a esta clase.
                      </p>
                    ) : (
                      claseActiva.alumnosVinculados.map((al) => (
                        <span
                          key={al}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#140c28] border border-purple-700 text-xs text-white font-semibold"
                        >
                          <span>👤 {al}</span>
                          <button
                            type="button"
                            onClick={() => desvincularAlumno(al)}
                            className="text-rose-400 hover:text-rose-200 text-xs"
                            title="Quitar alumno"
                          >
                            ×
                          </button>
                        </span>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Columna derecha: ejercicios asignados a la clase (entrenamiento / olimpiada) y reordenamiento */}
            <div className="lg:col-span-7 bg-slate-950/90 border-2 border-purple-800/80 rounded-2xl p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-arcade text-[9px] text-amber-300">
                    PLANILLA DE EJERCICIOS DE LA CLASE ({asignacionesOrdenadas.length})
                  </span>
                  <h3 className="text-lg font-bold text-white mt-0.5">
                    {claseActiva?.nombre || 'Sin clase'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setPestana('repositorio')}
                  className="btn-arcade px-3 py-2 rounded-xl bg-purple-900 hover:bg-purple-800 text-cyan-300 font-arcade text-[8px] border border-cyan-400/40"
                >
                  + SUMAR DESDE REPOSITORIO
                </button>
              </div>

              {asignacionesOrdenadas.length === 0 ? (
                <div className="p-8 rounded-2xl border border-dashed border-purple-800 text-center text-xs sm:text-sm text-slate-400">
                  Esta clase todavía no tiene ejercicios asignados. Andá a la pestaña{' '}
                  <strong>Repositorio Docente</strong> y sumá ejercicios para{' '}
                  <strong>Entrenamiento</strong> u <strong>Olimpíada</strong>.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {asignacionesOrdenadas.map(({ asig, ejercicio }, index) => (
                    <div
                      key={asig.ejercicioId}
                      className="p-3.5 rounded-2xl bg-[#140c28] border border-purple-800 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="flex items-start gap-3">
                        <span className="w-7 h-7 rounded-lg bg-slate-950 border border-amber-400/50 flex items-center justify-center font-arcade text-[9px] text-amber-300 flex-shrink-0">
                          {index + 1}
                        </span>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-white text-sm">
                              {ejercicio.titulo}
                            </span>
                            <span className="text-[11px] text-cyan-300 font-semibold">
                              • {ejercicio.tema}
                            </span>
                          </div>
                          <p className="text-xs text-slate-300 line-clamp-1 mt-0.5">
                            {ejercicio.enunciado}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          value={asig.modo}
                          onChange={(e) =>
                            cambiarModoAsignacion(
                              asig.ejercicioId,
                              e.target.value as ModoAsignacionClase
                            )
                          }
                          className="px-2.5 py-1.5 rounded-xl bg-slate-950 border border-purple-700 text-white text-xs font-bold"
                        >
                          <option value="entrenamiento">🎯 Entrenamiento</option>
                          <option value="olimpiada">🏆 Olimpíada</option>
                        </select>

                        <button
                          type="button"
                          onClick={() => moverAsignacion(asig.ejercicioId, -1)}
                          disabled={index === 0}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-purple-800 text-amber-300 text-xs disabled:opacity-30"
                          title="Subir orden"
                        >
                          ▲
                        </button>

                        <button
                          type="button"
                          onClick={() => moverAsignacion(asig.ejercicioId, 1)}
                          disabled={index === asignacionesOrdenadas.length - 1}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-purple-800 text-amber-300 text-xs disabled:opacity-30"
                          title="Bajar orden"
                        >
                          ▼
                        </button>

                        <button
                          type="button"
                          onClick={() => quitarAsignacionDeClase(asig.ejercicioId)}
                          className="px-2.5 py-1.5 rounded-lg bg-rose-950/70 border border-rose-500/40 text-rose-300 text-xs font-bold"
                          title="Quitar de esta clase"
                        >
                          Quitar
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}