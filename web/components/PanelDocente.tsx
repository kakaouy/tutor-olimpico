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

export type RolDocenteSesion = 'docente' | 'super_admin';
export interface SesionDocenteActiva {
  id: string;
  username: string;
  nombre_docente: string;
  institucion?: string | null;
  rol: RolDocenteSesion;
}

interface PermisosEjercicio {
  puede_editar?: boolean;
  puede_compartir_comunidad?: boolean;
  puede_clonar?: boolean;
  es_propio?: boolean;
  es_base_oficial?: boolean;
}

interface EjercicioExtendido extends EjercicioRepositorio {
  subtema?: string;
  nivelOlimpiada?: string;
  dificultad?: string;
  tipoOrigen?: 'base_oficial' | 'comunidad' | string;
  esPublico?: boolean;
  docenteId?: string | null;
  permisos?: PermisosEjercicio;
}

interface PanelDocenteProps {
  onCerrar: () => void;
  docenteActual?: SesionDocenteActiva | null;
  onLoginDocente?: (sesion: SesionDocenteActiva | null) => void;
  ejerciciosExternos?: EjercicioRepositorio[];
  onChangeEjerciciosExternos?: React.Dispatch<React.SetStateAction<EjercicioRepositorio[]>>;
}

type PestanaDocente = 'repositorio' | 'crear' | 'clases';
type SeccionArbol = 'TODOS' | 'BASE_OFICIAL' | 'COMUNIDAD' | 'MIS_EJERCICIOS';

const ESTRUCTURA_TEMAS: Record<string, string[]> = {
  'Ángulos y triángulos': [
    'Suma de ángulos interiores',
    'Triángulos isósceles y equiláteros',
    'Lados divididos y proporciones',
    'Ángulos exteriores y paralelas',
  ],
  'Perímetros y áreas': [
    'Cuadrados y rectángulos',
    'Áreas sombreadas',
    'Descomposición y recorte',
    'Relación base-altura',
  ],
  'Figuras compuestas': [
    'Combinación de polígonos',
    'Regiones con semicírculos o arcos',
    'Completar o restar figuras',
  ],
  'Círculos y sectores': [
    'Longitud y perímetro circular',
    'Sectores y semicírculos',
    'Tangencias y radios',
  ],
  'Simetría y transformaciones': [
    'Simetría axial y central',
    'Giros y rotaciones',
    'Traslaciones y teselados',
  ],
  'Cuerpos 3D y volumen': [
    'Prismas y cubos',
    'Desarrollos planos',
    'Volumen y capacidad',
  ],
};

const NIVELES_FILTRO = ['TODOS', 'IA', 'IB', 'IC', 'II', 'III'];
const NIVELES_CREACION = ['IA', 'IB', 'IC', 'II', 'III'];

function normalizarLista(items: EjercicioRepositorio[]): EjercicioExtendido[] {
  return items.map((item) => ({ ...(item as EjercicioExtendido) }));
}

export default function PanelDocente({
  onCerrar,
  docenteActual,
  onLoginDocente,
  ejerciciosExternos,
  onChangeEjerciciosExternos,
}: PanelDocenteProps) {
  const [pestana, setPestana] = useState<PestanaDocente>('repositorio');

  // Login docente / super-admin
  const [usuarioInput, setUsuarioInput] = useState<string>(docenteActual?.username || '');
  const [claveInput, setClaveInput] = useState<string>('');
  const [errorLogin, setErrorLogin] = useState<string | null>(null);
  const [cargandoLogin, setCargandoLogin] = useState<boolean>(false);

  const esSuperAdmin = docenteActual?.rol === 'super_admin';
  const docenteId = docenteActual?.id || null;

  const handleSubmitLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorLogin(null);
    const userTrim = usuarioInput.trim();
    if (!userTrim) {
      setErrorLogin('Ingresá tu usuario docente.');
      return;
    }

    setCargandoLogin(true);
    try {
      const res = await fetch('/api/docente', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accion: 'login',
          username: userTrim,
          password: claveInput,
        }),
      });
      const data = await res.json();
      if (res.ok && data.docente) {
        onLoginDocente?.({
          id: String(data.docente.id || userTrim),
          username: String(data.docente.username || userTrim),
          nombre_docente: String(data.docente.nombre_docente || userTrim),
          institucion: data.docente.institucion ?? null,
          rol: data.docente.rol === 'super_admin' ? 'super_admin' : 'docente',
        });
        setClaveInput('');
        return;
      }
    } catch {
      // Fallback local si /api/docente no responde
    } finally {
      setCargandoLogin(false);
    }

    // Respaldo local para CeciliaP en modo super_admin o docente demo
    const esCecilia = userTrim.toLowerCase() === 'ceciliap';
    onLoginDocente?.({
      id: esCecilia ? 'super-admin-ceciliap' : `doc-${Date.now()}`,
      username: userTrim,
      nombre_docente: esCecilia ? 'CeciliaP' : userTrim,
      institucion: 'guriLAB',
      rol: esCecilia ? 'super_admin' : 'docente',
    });
    setClaveInput('');
  };

  const [repositorioInterno, setRepositorioInterno] = useState<EjercicioRepositorio[]>(() =>
    cargarRepositorioGlobal()
  );
  const [cargandoRepo, setCargandoRepo] = useState<boolean>(false);

  const repositorio: EjercicioExtendido[] = useMemo(
    () => normalizarLista(ejerciciosExternos ?? repositorioInterno),
    [ejerciciosExternos, repositorioInterno]
  );

  const setRepositorio = (
    updater:
      | EjercicioExtendido[]
      | ((prev: EjercicioExtendido[]) => EjercicioExtendido[])
  ) => {
    if (onChangeEjerciciosExternos) {
      onChangeEjerciciosExternos((prev) => {
        const prevExt = normalizarLista(prev);
        return typeof updater === 'function' ? updater(prevExt) : updater;
      });
    } else {
      setRepositorioInterno((prev) => {
        const prevExt = normalizarLista(prev);
        const next = typeof updater === 'function' ? updater(prevExt) : updater;
        guardarRepositorioGlobal(next);
        return next;
      });
    }
  };

  const refrescarRepositorioDesdeApi = async () => {
    if (!docenteId) return;
    setCargandoRepo(true);
    try {
      const res = await fetch('/api/docente', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accion: 'listar_repositorio',
          docente_id: docenteId,
        }),
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.ejercicios)) {
        const normalizados: EjercicioExtendido[] = data.ejercicios.map(
          (row: Record<string, unknown>) => {
            const formasAlt = Array.isArray(row.formas_alternativas)
              ? (row.formas_alternativas as Array<{ razonamiento?: string }>)
              : [];
            return {
              id: String(row.id || `repo-${Date.now()}`),
              tema: String(row.tema || 'Perímetros y áreas'),
              subtema: typeof row.subtema === 'string' ? row.subtema : '',
              nivelOlimpiada: String(row.nivel_olimpiada || 'IC'),
              dificultad: String(row.dificultad_declarada || 'Media'),
              titulo: String(row.titulo || ''),
              enunciado: String(row.enunciado || ''),
              respuesta:
                row.valor_numerico !== null && row.valor_numerico !== undefined
                  ? String(row.valor_numerico)
                  : String(row.solucion_principal || ''),
              unidad: typeof row.unidad === 'string' && row.unidad ? row.unidad : undefined,
              solucionExplicada: String(row.solucion_principal || ''),
              solucionAlternativa: formasAlt[0]?.razonamiento || undefined,
              pistas: [row.pista_1, row.pista_2].filter(
                (p): p is string => typeof p === 'string' && p.trim().length > 0
              ),
              svgCode:
                typeof row.recurso_descripcion === 'string' && row.recurso_descripcion
                  ? row.recurso_descripcion
                  : undefined,
              esBase: row.tipo_origen === 'base_oficial',
              tipoOrigen:
                typeof row.tipo_origen === 'string'
                  ? row.tipo_origen
                  : row.docente_id
                  ? 'comunidad'
                  : 'base_oficial',
              esPublico: row.es_publico !== undefined ? Boolean(row.es_publico) : true,
              docenteId: typeof row.docente_id === 'string' ? row.docente_id : null,
              autorDocente:
                typeof row.autor_docente === 'string' && row.autor_docente
                  ? row.autor_docente
                  : row.tipo_origen === 'base_oficial'
                  ? 'guriLAB Base Oficial'
                  : 'Docente guriLAB',
              creadoEn:
                typeof row.created_at === 'string'
                  ? new Date(row.created_at).toLocaleDateString()
                  : new Date().toLocaleDateString(),
              permisos: (row.permisos as PermisosEjercicio) || undefined,
            };
          }
        );
        setRepositorio(normalizados);
      }
    } catch {
      // Mantiene respaldo local si no hay conexión
    } finally {
      setCargandoRepo(false);
    }
  };

  useEffect(() => {
    if (!onChangeEjerciciosExternos) {
      guardarRepositorioGlobal(repositorioInterno);
    }
  }, [repositorioInterno, onChangeEjerciciosExternos]);

  useEffect(() => {
    if (docenteActual?.nombre_docente) {
      setDocenteAutor(docenteActual.nombre_docente);
    }
    if (docenteId) {
      void refrescarRepositorioDesdeApi();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [docenteId, docenteActual?.nombre_docente]);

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

  const [seccionArbol, setSeccionArbol] = useState<SeccionArbol>('TODOS');
  const [temaArbol, setTemaArbol] = useState<string>('TODOS');
  const [subtemaArbol, setSubtemaArbol] = useState<string>('TODOS');
  const [nivelFiltro, setNivelFiltro] = useState<string>('TODOS');
  const [busquedaRepo, setBusquedaRepo] = useState<string>('');

  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [clonandoDesdeId, setClonandoDesdeId] = useState<string | null>(null);
  const [docenteAutor, setDocenteAutor] = useState<string>(
    docenteActual?.nombre_docente || 'Docente guriLAB'
  );
  const [origenCreacion, setOrigenCreacion] = useState<'base_oficial' | 'comunidad'>(
    'comunidad'
  );
  const [compartirComunidad, setCompartirComunidad] = useState<boolean>(false);
  const [nivelCreacion, setNivelCreacion] = useState<string>('IC');
  const [dificultadCreacion, setDificultadCreacion] = useState<string>('Media');
  const [temaSeleccionado, setTemaSeleccionado] = useState<string>(
    Object.keys(ESTRUCTURA_TEMAS)[0]
  );
  const [temaNuevo, setTemaNuevo] = useState<string>('');
  const [subtemaSeleccionado, setSubtemaSeleccionado] = useState<string>(
    ESTRUCTURA_TEMAS[Object.keys(ESTRUCTURA_TEMAS)[0]][0]
  );
  const [subtemaNuevo, setSubtemaNuevo] = useState<string>('');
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

  const [modoPorEjercicio, setModoPorEjercicio] = useState<
    Record<string, ModoAsignacionClase>
  >({});
  const [islaPorEjercicio, setIslaPorEjercicio] = useState<Record<string, number>>({});

  const [nuevaClaseNombre, setNuevaClaseNombre] = useState<string>('');
  const [nuevaClaseCodigo, setNuevaClaseCodigo] = useState<string>('');
  const [nuevoAlumnoNombre, setNuevoAlumnoNombre] = useState<string>('');

  const mapaTemasYSubtemas = useMemo(() => {
    const map: Record<string, Set<string>> = {};
    Object.entries(ESTRUCTURA_TEMAS).forEach(([t, subs]) => {
      map[t] = new Set(subs);
    });
    repositorio.forEach((ej: EjercicioExtendido) => {
      if (!ej.tema) return;
      if (!map[ej.tema]) map[ej.tema] = new Set();
      const subActual = ej.subtema;
      if (subActual) {
        map[ej.tema].add(subActual);
      }
    });
    return map;
  }, [repositorio]);

  const temasDisponibles = useMemo(
    () => Object.keys(mapaTemasYSubtemas),
    [mapaTemasYSubtemas]
  );

  const subtemasDelTemaForm = useMemo(() => {
    const set = mapaTemasYSubtemas[temaSeleccionado] || new Set<string>();
    return Array.from(set);
  }, [mapaTemasYSubtemas, temaSeleccionado]);

  const temaFinal = (temaNuevo.trim() || temaSeleccionado).trim();
  const subtemaFinal = (subtemaNuevo.trim() || subtemaSeleccionado || '').trim();

  const existentesEnTemaYNivel = useMemo(() => {
    return repositorio.filter(
      (ej: EjercicioExtendido) =>
        ej.tema === temaFinal &&
        (!nivelCreacion || (ej.nivelOlimpiada || 'IC') === nivelCreacion)
    );
  }, [repositorio, temaFinal, nivelCreacion]);

  const clasificarOrigenEjercicio = (
    ej: EjercicioExtendido
  ): 'BASE_OFICIAL' | 'COMUNIDAD' | 'MIS_EJERCICIOS' => {
    const esPropio = Boolean(docenteId && ej.docenteId && ej.docenteId === docenteId);
    if (esPropio && ej.tipoOrigen !== 'base_oficial') return 'MIS_EJERCICIOS';
    if (ej.esBase || ej.tipoOrigen === 'base_oficial') return 'BASE_OFICIAL';
    return 'COMUNIDAD';
  };

  const puedeEditarEjercicio = (ej: EjercicioExtendido): boolean => {
    if (ej.permisos?.puede_editar !== undefined) return Boolean(ej.permisos.puede_editar);
    const esBase = Boolean(ej.esBase || ej.tipoOrigen === 'base_oficial');
    const esPropio = Boolean(docenteId && ej.docenteId && ej.docenteId === docenteId);
    if (esSuperAdmin) return true;
    return !esBase && esPropio;
  };

  const puedeAlternarComunidad = (ej: EjercicioExtendido): boolean => {
    const esBase = Boolean(ej.esBase || ej.tipoOrigen === 'base_oficial');
    const esPropio = Boolean(docenteId && ej.docenteId && ej.docenteId === docenteId);
    return !esBase && (esPropio || esSuperAdmin);
  };

  const abrirFormularioNuevoDesdeCarpeta = () => {
    setEditandoId(null);
    setClonandoDesdeId(null);
    setTitulo('');
    setEnunciado('');
    setRespuesta('');
    setUnidad('');
    setSolucionExplicada('');
    setSolucionAlternativa('');
    setPista1('');
    setPista2('');
    setSvgCode('');
    setTemaNuevo('');
    setSubtemaNuevo('');

    if (temaArbol !== 'TODOS') {
      setTemaSeleccionado(temaArbol);
      const subs = Array.from(mapaTemasYSubtemas[temaArbol] || []);
      setSubtemaSeleccionado(subtemaArbol !== 'TODOS' ? subtemaArbol : subs[0] || '');
    }
    if (nivelFiltro !== 'TODOS') {
      setNivelCreacion(nivelFiltro);
    }
    if (seccionArbol === 'BASE_OFICIAL' && esSuperAdmin) {
      setOrigenCreacion('base_oficial');
      setCompartirComunidad(true);
    } else {
      setOrigenCreacion('comunidad');
      setCompartirComunidad(seccionArbol === 'COMUNIDAD');
    }
    setPestana('crear');
  };

  const cargarEjercicioEnFormulario = (ej: EjercicioExtendido, comoClon: boolean) => {
    setEditandoId(comoClon ? null : ej.id);
    setClonandoDesdeId(comoClon ? ej.id : null);

    if (temasDisponibles.includes(ej.tema)) {
      setTemaSeleccionado(ej.tema);
      setTemaNuevo('');
    } else {
      setTemaNuevo(ej.tema);
    }

    if (ej.subtema) {
      setSubtemaSeleccionado(ej.subtema);
      setSubtemaNuevo('');
    } else {
      setSubtemaSeleccionado('');
      setSubtemaNuevo('');
    }

    setNivelCreacion(ej.nivelOlimpiada || 'IC');
    setDificultadCreacion(ej.dificultad || 'Media');
    setTitulo(comoClon ? `${ej.titulo} (Adaptación)` : ej.titulo);
    setEnunciado(ej.enunciado);
    setRespuesta(ej.respuesta);
    setUnidad(ej.unidad || '');
    setSolucionExplicada(ej.solucionExplicada || '');
    setSolucionAlternativa(ej.solucionAlternativa || '');
    setPista1(ej.pistas?.[0] || '');
    setPista2(ej.pistas?.[1] || '');
    setSvgCode(ej.svgCode || '');

    if (comoClon) {
      setOrigenCreacion('comunidad');
      setCompartirComunidad(false);
    } else {
      setOrigenCreacion(
        ej.esBase || ej.tipoOrigen === 'base_oficial' ? 'base_oficial' : 'comunidad'
      );
      setCompartirComunidad(Boolean(ej.esPublico));
    }

    setPestana('crear');
  };

  const handleGuardarEjercicio = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!temaFinal || !titulo.trim() || !enunciado.trim() || !respuesta.trim()) {
      setMensajeEstado(
        'Completá al menos el tema, el título, el enunciado y la respuesta.'
      );
      return;
    }

    const origenEfectivo: 'base_oficial' | 'comunidad' =
      esSuperAdmin && origenCreacion === 'base_oficial' ? 'base_oficial' : 'comunidad';
    const publicoEfectivo = origenEfectivo === 'base_oficial' ? true : compartirComunidad;

    if (docenteId) {
      try {
        const esEdicion = Boolean(editandoId && !clonandoDesdeId);
        const accionApi = esEdicion ? 'editar_ejercicio_repo' : 'crear_ejercicio_repo';
        const res = await fetch('/api/docente', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            accion: accionApi,
            id: esEdicion ? editandoId : clonandoDesdeId || undefined,
            guardar_como_copia: Boolean(clonandoDesdeId),
            clonado_de_id: clonandoDesdeId || undefined,
            docente_id: docenteId,
            autor_docente:
              docenteAutor.trim() || docenteActual?.nombre_docente || 'Docente guriLAB',
            tipo_origen: origenEfectivo,
            es_publico: publicoEfectivo,
            tema: temaFinal,
            subtema: subtemaFinal || null,
            nivel_olimpiada: nivelCreacion,
            dificultad_declarada: dificultadCreacion,
            titulo: titulo.trim(),
            enunciado: enunciado.trim(),
            solucion_principal:
              solucionExplicada.trim() ||
              `Respuesta: ${respuesta.trim()}${unidad.trim() ? ` ${unidad.trim()}` : ''}`,
            valor_numerico: !Number.isNaN(Number(respuesta.trim()))
              ? Number(respuesta.trim())
              : null,
            unidad: unidad.trim() || '',
            formas_alternativas_texto: solucionAlternativa.trim() || undefined,
            pista_1: pista1.trim() || null,
            pista_2: pista2.trim() || null,
            recurso_tipo: svgCode.trim() ? 'esquema_svg' : 'sin_recurso',
            recurso_descripcion: svgCode.trim() || null,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setMensajeEstado(data.error || 'No se pudo guardar el ejercicio.');
          return;
        }
        await refrescarRepositorioDesdeApi();
        setMensajeEstado(
          clonandoDesdeId
            ? `Clonaste "${titulo.trim()}" en Mis Ejercicios.`
            : esEdicion
            ? `Ejercicio "${titulo.trim()}" actualizado.`
            : `Ejercicio "${titulo.trim()}" guardado en ${temaFinal}${
                subtemaFinal ? ` › ${subtemaFinal}` : ''
              }.`
        );
      } catch {
        setMensajeEstado('Error de conexión al guardar en el repositorio.');
        return;
      }
    } else {
      const nuevoEjercicio: EjercicioExtendido = {
        id: editandoId && !clonandoDesdeId ? editandoId : `doc-${Date.now()}`,
        tema: temaFinal,
        subtema: subtemaFinal || undefined,
        nivelOlimpiada: nivelCreacion,
        dificultad: dificultadCreacion,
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
        esBase: origenEfectivo === 'base_oficial',
        tipoOrigen: origenEfectivo,
        esPublico: publicoEfectivo,
        autorDocente: docenteAutor.trim() || 'Docente guriLAB',
        creadoEn: new Date().toLocaleDateString(),
      };

      setRepositorio((prev) => {
        if (editandoId && !clonandoDesdeId) {
          return prev.map((item) => (item.id === editandoId ? nuevoEjercicio : item));
        }
        return [nuevoEjercicio, ...prev];
      });
      setMensajeEstado(`Ejercicio "${nuevoEjercicio.titulo}" guardado en el repositorio.`);
    }

    setEditandoId(null);
    setClonandoDesdeId(null);
    setTitulo('');
    setEnunciado('');
    setRespuesta('');
    setUnidad('');
    setSolucionExplicada('');
    setSolucionAlternativa('');
    setPista1('');
    setPista2('');
    setTemaNuevo('');
    setSubtemaNuevo('');
    setPestana('repositorio');
  };

  const handleAlternarComunidad = async (ej: EjercicioExtendido) => {
    const siguienteEstado = !Boolean(ej.esPublico);
    if (docenteId) {
      try {
        const res = await fetch('/api/docente', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            accion: 'alternar_publico_repo',
            id: ej.id,
            docente_id: docenteId,
            es_publico: siguienteEstado,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setMensajeEstado(data.error || 'No se pudo cambiar la visibilidad.');
          return;
        }
        await refrescarRepositorioDesdeApi();
      } catch {
        setMensajeEstado('Error de conexión al cambiar visibilidad.');
        return;
      }
    } else {
      setRepositorio((prev) =>
        prev.map((item) =>
          item.id === ej.id ? { ...item, esPublico: siguienteEstado } : item
        )
      );
    }

    setMensajeEstado(
      siguienteEstado
        ? `"${ej.titulo}" ahora está compartido con la Comunidad Docente.`
        : `"${ej.titulo}" pasó a modo privado (solo para tu clase).`
    );
  };

  const agregarEjercicioAClase = (
    ejercicioId: string,
    modoForzado?: ModoAsignacionClase
  ) => {
    if (!claseActiva) return;
    const modo = modoForzado || modoPorEjercicio[ejercicioId] || 'entrenamiento';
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

  const conteoSecciones = useMemo(() => {
    let baseOficial = 0;
    let comunidad = 0;
    let misEjercicios = 0;
    const porTema: Record<string, number> = {};

    repositorio.forEach((ej: EjercicioExtendido) => {
      const sec = clasificarOrigenEjercicio(ej);
      if (sec === 'BASE_OFICIAL') baseOficial += 1;
      else if (sec === 'MIS_EJERCICIOS') misEjercicios += 1;
      else if (ej.esPublico !== false) comunidad += 1;

      porTema[ej.tema] = (porTema[ej.tema] || 0) + 1;
    });

    return { baseOficial, comunidad, misEjercicios, porTema };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [repositorio, docenteId]);

  const repositorioFiltrado = useMemo(() => {
    return repositorio.filter((ej: EjercicioExtendido) => {
      const sec = clasificarOrigenEjercicio(ej);
      if (seccionArbol === 'BASE_OFICIAL' && sec !== 'BASE_OFICIAL') return false;
      if (seccionArbol === 'MIS_EJERCICIOS' && sec !== 'MIS_EJERCICIOS') return false;
      if (seccionArbol === 'COMUNIDAD') {
        const esCompartido =
          sec === 'COMUNIDAD' || (sec === 'MIS_EJERCICIOS' && Boolean(ej.esPublico));
        if (!esCompartido) return false;
      }

      const matchTema = temaArbol === 'TODOS' || ej.tema === temaArbol;
      const matchSubtema =
        subtemaArbol === 'TODOS' || (ej.subtema || '') === subtemaArbol;
      const matchNivel =
        nivelFiltro === 'TODOS' || (ej.nivelOlimpiada || 'IC') === nivelFiltro;

      const q = busquedaRepo.trim().toLowerCase();
      const matchTexto =
        !q ||
        ej.titulo.toLowerCase().includes(q) ||
        ej.enunciado.toLowerCase().includes(q) ||
        ej.tema.toLowerCase().includes(q) ||
        (ej.subtema || '').toLowerCase().includes(q) ||
        ej.autorDocente.toLowerCase().includes(q);

      return matchTema && matchSubtema && matchNivel && matchTexto;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    repositorio,
    seccionArbol,
    temaArbol,
    subtemaArbol,
    nivelFiltro,
    busquedaRepo,
    docenteId,
  ]);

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
          ejercicio: EjercicioExtendido;
        } => Boolean(item.ejercicio)
      );
  }, [claseActiva, repositorio]);

  const seccionesArbol: Array<{ id: SeccionArbol; label: string; count: number }> = [
    { id: 'TODOS', label: 'Todo el catálogo', count: repositorio.length },
    { id: 'BASE_OFICIAL', label: '★ Base Oficial guriLAB', count: conteoSecciones.baseOficial },
    { id: 'COMUNIDAD', label: '🌍 Comunidad Docente', count: conteoSecciones.comunidad },
    {
      id: 'MIS_EJERCICIOS',
      label: '📁 Mis Ejercicios (Clase / Privados)',
      count: conteoSecciones.misEjercicios,
    },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="panel-arcade max-w-6xl w-full p-5 sm:p-6 my-6 space-y-5 max-h-[92vh] overflow-y-auto chat-scroll">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-purple-800 pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-arcade text-[9px] text-amber-300">
                🎓 PANEL DOCENTE • REPOSITORIO Y GESTIÓN DE CLASES
              </span>
              {esSuperAdmin && (
                <span className="px-2 py-0.5 rounded bg-amber-400 text-slate-950 font-arcade text-[8px]">
                  ★ SUPER-ADMIN
                </span>
              )}
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white mt-1">
              Catálogo por tema, nivel y rol docente
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
              Explorá el material base, los aportes de la comunidad y tus ejercicios; creá
              problemas para tu clase o compartilos con la comunidad.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {docenteActual && (
              <button
                type="button"
                onClick={() => onLoginDocente?.(null)}
                className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-bold border border-purple-800"
              >
                Salir ({docenteActual.nombre_docente})
              </button>
            )}
            <button
              type="button"
              onClick={onCerrar}
              className="btn-arcade px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-300 font-arcade text-xs border-2 border-purple-700"
            >
              ✕ CERRAR
            </button>
          </div>
        </div>

        {!docenteActual && (
          <form
            onSubmit={(e) => void handleSubmitLogin(e)}
            className="p-4 rounded-2xl bg-slate-950/95 border-2 border-amber-400/50 flex flex-col sm:flex-row items-stretch sm:items-end gap-3"
          >
            <div className="flex-1">
              <label className="block text-xs font-bold text-amber-300 mb-1">
                Usuario docente / super-admin
              </label>
              <input
                type="text"
                value={usuarioInput}
                onChange={(e) => setUsuarioInput(e.target.value)}
                placeholder="Ej: CeciliaP"
                className="w-full px-3 py-2 rounded-xl bg-[#140c28] border border-purple-700 text-white text-xs"
              />
            </div>
            <div className="flex-1">
              <label className="block text-xs font-bold text-slate-300 mb-1">
                Contraseña (si aplica)
              </label>
              <input
                type="password"
                value={claveInput}
                onChange={(e) => setClaveInput(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3 py-2 rounded-xl bg-[#140c28] border border-purple-700 text-white text-xs"
              />
            </div>
            <button
              type="submit"
              disabled={cargandoLogin}
              className="btn-arcade px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-arcade text-[9px] disabled:opacity-50"
            >
              {cargandoLogin ? 'ENTRANDO...' : 'INGRESAR'}
            </button>
            {errorLogin && (
              <p className="text-xs text-rose-400 font-semibold">{errorLogin}</p>
            )}
          </form>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setPestana('repositorio')}
              className={`px-4 py-2.5 rounded-xl font-arcade text-[9px] border-2 transition-all ${
                pestana === 'repositorio'
                  ? 'bg-cyan-400 text-slate-950 border-cyan-200'
                  : 'bg-slate-950 text-slate-300 border-purple-800 hover:border-purple-500'
              }`}
            >
              📚 1. REPOSITORIO ({repositorio.length})
            </button>

            <button
              type="button"
              onClick={abrirFormularioNuevoDesdeCarpeta}
              className={`px-4 py-2.5 rounded-xl font-arcade text-[9px] border-2 transition-all ${
                pestana === 'crear'
                  ? 'bg-amber-400 text-slate-950 border-amber-200'
                  : 'bg-slate-950 text-slate-300 border-purple-800 hover:border-purple-500'
              }`}
            >
              ✏️ 2.{' '}
              {editandoId
                ? 'EDITAR EJERCICIO'
                : clonandoDesdeId
                ? 'CLONAR EJERCICIO'
                : 'CREAR EJERCICIO'}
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
              🏫 3. CLASES Y ORDEN ({clases.length})
            </button>
          </div>

          {docenteId && (
            <button
              type="button"
              onClick={() => void refrescarRepositorioDesdeApi()}
              className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-purple-700 text-xs font-bold"
            >
              {cargandoRepo ? 'Actualizando...' : '↻ Sincronizar'}
            </button>
          )}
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

        {pestana === 'repositorio' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <aside className="lg:col-span-4 bg-slate-950/90 border-2 border-purple-800/80 rounded-2xl p-4 space-y-4">
              <div className="space-y-1.5">
                <div className="font-arcade text-[9px] text-amber-300 mb-2">
                  CARPETAS POR ORIGEN
                </div>

                {seccionesArbol.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSeccionArbol(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold border transition-all ${
                      seccionArbol === item.id
                        ? 'bg-purple-900/90 text-white border-amber-400'
                        : 'bg-[#140c28] text-slate-300 border-purple-900 hover:border-purple-700'
                    }`}
                  >
                    <span className="truncate">{item.label}</span>
                    <span className="ml-2 px-2 py-0.5 rounded-md bg-slate-950 text-cyan-300 text-[11px]">
                      {item.count}
                    </span>
                  </button>
                ))}
              </div>

              <div className="pt-3 border-t border-purple-900 space-y-1.5">
                <div className="font-arcade text-[9px] text-cyan-300 mb-2">
                  TEMAS Y SUBTEMAS
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setTemaArbol('TODOS');
                    setSubtemaArbol('TODOS');
                  }}
                  className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-bold border ${
                    temaArbol === 'TODOS'
                      ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400'
                      : 'bg-[#140c28] text-slate-300 border-purple-900'
                  }`}
                >
                  <span>Todos los temas</span>
                  <span className="text-[11px] text-slate-400">{repositorio.length}</span>
                </button>

                {temasDisponibles.map((tema) => {
                  const activo = temaArbol === tema;
                  const subs = Array.from(mapaTemasYSubtemas[tema] || []);
                  return (
                    <div key={tema} className="space-y-1">
                      <button
                        type="button"
                        onClick={() => {
                          setTemaArbol(tema);
                          setSubtemaArbol('TODOS');
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold border text-left ${
                          activo
                            ? 'bg-indigo-900/80 text-white border-cyan-400'
                            : 'bg-[#140c28] text-slate-200 border-purple-900 hover:border-purple-700'
                        }`}
                      >
                        <span className="truncate">▸ {tema}</span>
                        <span className="ml-2 px-1.5 py-0.5 rounded bg-slate-950 text-amber-300 text-[10px]">
                          {conteoSecciones.porTema[tema] || 0}
                        </span>
                      </button>

                      {activo && subs.length > 0 && (
                        <div className="pl-4 space-y-1">
                          {subs.map((sub) => (
                            <button
                              key={sub}
                              type="button"
                              onClick={() =>
                                setSubtemaArbol((prev) => (prev === sub ? 'TODOS' : sub))
                              }
                              className={`w-full text-left px-2.5 py-1 rounded-lg text-[11px] border ${
                                subtemaArbol === sub
                                  ? 'bg-amber-400/20 text-amber-200 border-amber-400 font-bold'
                                  : 'bg-slate-950/70 text-slate-400 border-purple-950 hover:text-slate-200'
                              }`}
                            >
                              {`• ${sub}`}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </aside>

            <div className="lg:col-span-8 space-y-4">
              <div className="bg-slate-950/90 border-2 border-purple-800/80 rounded-2xl p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-bold text-cyan-300 mr-1">Nivel:</span>
                    {NIVELES_FILTRO.map((niv) => (
                      <button
                        key={niv}
                        type="button"
                        onClick={() => setNivelFiltro(niv)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold border ${
                          nivelFiltro === niv
                            ? 'bg-amber-400 text-slate-950 border-amber-200'
                            : 'bg-[#140c28] text-slate-300 border-purple-800'
                        }`}
                      >
                        {niv === 'TODOS' ? 'Todos' : `Nivel ${niv}`}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={abrirFormularioNuevoDesdeCarpeta}
                    className="btn-arcade px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-arcade text-[8px]"
                  >
                    + NUEVO AQUÍ
                  </button>
                </div>

                <input
                  type="text"
                  value={busquedaRepo}
                  onChange={(e) => setBusquedaRepo(e.target.value)}
                  placeholder="Buscar por título, enunciado, subtema o docente..."
                  className="w-full px-3 py-2 rounded-xl bg-[#140c28] border border-purple-700 text-white text-xs"
                />
              </div>

              {claseActiva && (
                <div className="p-3 rounded-xl bg-purple-950/60 border border-purple-700/70 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-slate-200">
                    Clase activa: <strong className="text-amber-300">{claseActiva.nombre}</strong> (
                    {claseActiva.codigoVinculacion})
                  </span>
                  <button
                    type="button"
                    onClick={() => setPestana('clases')}
                    className="text-cyan-300 hover:underline font-bold"
                  >
                    Ir a planilla de clase ▶
                  </button>
                </div>
              )}

              {repositorioFiltrado.length === 0 ? (
                <div className="p-8 rounded-2xl bg-slate-950/90 border border-dashed border-purple-800 text-center space-y-3">
                  <p className="text-xs sm:text-sm text-slate-300">
                    No hay ejercicios con este filtro todavía.
                  </p>
                  <button
                    type="button"
                    onClick={abrirFormularioNuevoDesdeCarpeta}
                    className="btn-arcade px-4 py-2 rounded-xl bg-amber-400 text-slate-950 font-arcade text-[9px]"
                  >
                    + CREAR EL PRIMER EJERCICIO AQUÍ
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {repositorioFiltrado.map((ej: EjercicioExtendido) => {
                    const sec = clasificarOrigenEjercicio(ej);
                    const editable = puedeEditarEjercicio(ej);
                    const toggleComunidad = puedeAlternarComunidad(ej);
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
                              {ej.subtema ? ` › ${ej.subtema}` : ''}
                            </span>

                            <span className="px-2 py-1 rounded-lg bg-slate-900 text-cyan-300 border border-cyan-500/30 text-[11px] font-bold">
                              Nivel {ej.nivelOlimpiada || 'IC'}
                            </span>

                            <span
                              className={`px-2.5 py-1 rounded-lg font-arcade text-[8px] border ${
                                sec === 'BASE_OFICIAL'
                                  ? 'bg-amber-950/70 text-amber-300 border-amber-400/50'
                                  : sec === 'MIS_EJERCICIOS'
                                  ? 'bg-emerald-950/70 text-emerald-300 border-emerald-400/50'
                                  : 'bg-cyan-950/70 text-cyan-300 border-cyan-400/40'
                              }`}
                            >
                              {sec === 'BASE_OFICIAL'
                                ? '★ BASE OFICIAL (SOLO LECTURA DOCENTE)'
                                : sec === 'MIS_EJERCICIOS'
                                ? ej.esPublico
                                  ? '📁 MÍO • EN COMUNIDAD'
                                  : '🔒 MÍO • SOLO MI CLASE'
                                : `🌍 COMUNIDAD • ${ej.autorDocente.toUpperCase()}`}
                            </span>

                            {yaEnClase && (
                              <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 text-[11px] font-bold">
                                ✓ En clase
                              </span>
                            )}
                          </div>

                          <span className="text-xs font-bold text-emerald-300">
                            Resp: {ej.respuesta} {ej.unidad || ''}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                          <div className="lg:col-span-7 space-y-2">
                            <h4 className="text-base sm:text-lg font-bold text-white">
                              {ej.titulo}
                            </h4>
                            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                              {ej.enunciado}
                            </p>

                            {ej.solucionExplicada && (
                              <div className="p-3 rounded-xl bg-emerald-950/35 border border-emerald-500/30 text-xs text-emerald-100">
                                <strong className="text-emerald-300">Solución explicada:</strong>{' '}
                                {ej.solucionExplicada}
                              </div>
                            )}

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

                        <div className="pt-3 border-t border-purple-900/80 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            {editable && (
                              <button
                                type="button"
                                onClick={() => cargarEjercicioEnFormulario(ej, false)}
                                className="px-3 py-1.5 rounded-xl bg-indigo-950 hover:bg-indigo-900 text-indigo-200 border border-indigo-400/40 text-xs font-bold"
                              >
                                ✏️ Editar
                              </button>
                            )}

                            {toggleComunidad && (
                              <button
                                type="button"
                                onClick={() => void handleAlternarComunidad(ej)}
                                className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                                  ej.esPublico
                                    ? 'bg-cyan-950/80 text-cyan-200 border-cyan-400/40'
                                    : 'bg-slate-900 text-slate-300 border-purple-700'
                                }`}
                              >
                                {ej.esPublico
                                  ? '🌍 Compartido (hacer privado)'
                                  : '🔒 Privado (compartir en comunidad)'}
                              </button>
                            )}

                            {!editable && (
                              <button
                                type="button"
                                onClick={() => cargarEjercicioEnFormulario(ej, true)}
                                className="px-3 py-1.5 rounded-xl bg-purple-950 hover:bg-purple-900 text-purple-200 border border-purple-500/40 text-xs font-bold"
                              >
                                📋 Clonar a Mis Ejercicios
                              </button>
                            )}
                          </div>

                          {claseActiva && (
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
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {pestana === 'crear' && (
          <form
            onSubmit={(e) => void handleGuardarEjercicio(e)}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
          >
            <div className="lg:col-span-6 bg-slate-950/90 border-2 border-purple-800/80 rounded-2xl p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-arcade text-[9px] text-amber-300">
                  {editandoId
                    ? 'EDITANDO EJERCICIO'
                    : clonandoDesdeId
                    ? 'CLONANDO PARA TU ESPACIO'
                    : 'NUEVO EJERCICIO POR TEMA Y NIVEL'}
                </span>
                <span className="text-[11px] px-2.5 py-1 rounded-lg bg-indigo-950 text-cyan-200 border border-indigo-500/40 font-bold">
                  Ya hay {existentesEnTemaYNivel.length} en {temaFinal} · {nivelCreacion}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-cyan-300 mb-1">
                    Nivel olímpico
                  </label>
                  <select
                    value={nivelCreacion}
                    onChange={(e) => setNivelCreacion(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#140c28] border border-purple-700 text-white text-xs"
                  >
                    {NIVELES_CREACION.map((n) => (
                      <option key={n} value={n}>
                        Nivel {n}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Dificultad
                  </label>
                  <select
                    value={dificultadCreacion}
                    onChange={(e) => setDificultadCreacion(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#140c28] border border-purple-700 text-white text-xs"
                  >
                    <option value="Baja">Baja</option>
                    <option value="Media">Media</option>
                    <option value="Alta">Alta</option>
                  </select>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#140c28] border border-purple-800 space-y-2">
                <div className="text-xs font-bold text-amber-300">Destino y visibilidad</div>

                {esSuperAdmin && !clonandoDesdeId && (
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setOrigenCreacion('base_oficial');
                        setCompartirComunidad(true);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                        origenCreacion === 'base_oficial'
                          ? 'bg-amber-400 text-slate-950 border-amber-200'
                          : 'bg-slate-950 text-slate-300 border-purple-800'
                      }`}
                    >
                      ★ Base Oficial guriLAB
                    </button>
                    <button
                      type="button"
                      onClick={() => setOrigenCreacion('comunidad')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                        origenCreacion === 'comunidad'
                          ? 'bg-cyan-400 text-slate-950 border-cyan-200'
                          : 'bg-slate-950 text-slate-300 border-purple-800'
                      }`}
                    >
                      👩‍🏫 Aporte docente
                    </button>
                  </div>
                )}

                {origenCreacion === 'comunidad' && (
                  <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={compartirComunidad}
                      onChange={(e) => setCompartirComunidad(e.target.checked)}
                      className="rounded border-purple-600"
                    />
                    <span>
                      Compartir también con la <strong>Comunidad Docente</strong> (si lo dejás
                      desmarcado, queda privado para tu clase y tu espacio).
                    </span>
                  </label>
                )}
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
                  <label className="block text-xs font-bold text-amber-300 mb-1">Tema</label>
                  <select
                    value={temaSeleccionado}
                    onChange={(e) => {
                      const nextTema = e.target.value;
                      setTemaSeleccionado(nextTema);
                      const subs = Array.from(mapaTemasYSubtemas[nextTema] || []);
                      setSubtemaSeleccionado(subs[0] || '');
                    }}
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    O tema nuevo
                  </label>
                  <input
                    type="text"
                    value={temaNuevo}
                    onChange={(e) => setTemaNuevo(e.target.value)}
                    placeholder="Opcional..."
                    className="w-full px-3 py-2 rounded-xl bg-[#140c28] border border-purple-800 text-white text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-cyan-300 mb-1">
                    Subtema / carpeta
                  </label>
                  <select
                    value={subtemaSeleccionado}
                    onChange={(e) => setSubtemaSeleccionado(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#140c28] border border-purple-700 text-white text-xs"
                  >
                    <option value="">Sin subtema específico</option>
                    {subtemasDelTemaForm.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  O subtema nuevo (opcional)
                </label>
                <input
                  type="text"
                  value={subtemaNuevo}
                  onChange={(e) => setSubtemaNuevo(e.target.value)}
                  placeholder="Ej: Semicírculo tangente a diagonal..."
                  className="w-full px-3 py-2 rounded-xl bg-[#140c28] border border-purple-800 text-white text-xs"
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
                  placeholder="Detallá el razonamiento principal..."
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
                {editandoId
                  ? '✓ GUARDAR CAMBIOS DEL EJERCICIO'
                  : clonandoDesdeId
                  ? '+ GUARDAR MI COPIA ADAPTADA'
                  : '+ GUARDAR EN REPOSITORIO'}
              </button>
            </div>
          </form>
        )}

        {pestana === 'clases' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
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

                <form
                  onSubmit={crearNuevaClase}
                  className="pt-2 border-t border-purple-900 space-y-2"
                >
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
                  Esta clase todavía no tiene ejercicios asignados. Andá a{' '}
                  <strong>Repositorio</strong> y sumá ejercicios para{' '}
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
                              {`• ${ejercicio.tema}`}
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