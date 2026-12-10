'use client';

import React, { useEffect, useMemo, useState } from 'react';
import EditorFigurasGeometria from './EditorFigurasGeometria';
import {
  cargarClasesDocente,
  cargarRepositorioGlobal,
  ClaseDocente,
  EjercicioRepositorio,
  guardarRepositorioGlobal,
} from '@/lib/bancoDocenteStorage';

interface PermisosEjercicio {
  puede_editar?: boolean;
  puede_compartir_comunidad?: boolean;
  puede_clonar?: boolean;
  es_propio?: boolean;
  es_base_oficial?: boolean;
}

export interface RespuestaItem {
  valor: string;
  unidad?: string;
}

export interface EjercicioSuperAdmin extends EjercicioRepositorio {
  subtema?: string;
  nivelOlimpiada?: string;
  dificultad?: string;
  tipoOrigen?: 'base_oficial' | 'comunidad' | string;
  esPublico?: boolean;
  docenteId?: string | null;
  permisos?: PermisosEjercicio;
  respuestas?: RespuestaItem[];
}

interface PanelSuperAdminProps {
  onCerrar: () => void;
  adminNombre?: string;
  adminId?: string | null;
  ejerciciosExternos?: EjercicioRepositorio[];
  onChangeEjerciciosExternos?: React.Dispatch<React.SetStateAction<EjercicioRepositorio[]>>;
  clasesExternas?: ClaseDocente[];
}

const DIRECTORIO_BASE: Record<string, string[]> = {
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

const NIVELES = ['IA', 'IB', 'IC', 'II', 'III'];

function normalizarEjercicios(items: EjercicioRepositorio[]): EjercicioSuperAdmin[] {
  return items.map((item) => ({ ...(item as EjercicioSuperAdmin) }));
}

export default function PanelSuperAdmin({
  onCerrar,
  adminNombre = 'CeciliaP',
  adminId = null,
  ejerciciosExternos,
  onChangeEjerciciosExternos,
  clasesExternas,
}: PanelSuperAdminProps) {
  const [ejerciciosInternos, setEjerciciosInternos] = useState<EjercicioRepositorio[]>(() =>
    cargarRepositorioGlobal()
  );
  const [clasesInternas] = useState<ClaseDocente[]>(() => cargarClasesDocente());

  const clases = clasesExternas ?? clasesInternas;

  const ejercicios: EjercicioSuperAdmin[] = useMemo(
    () => normalizarEjercicios(ejerciciosExternos ?? ejerciciosInternos),
    [ejerciciosExternos, ejerciciosInternos]
  );

  const setEjercicios = (
    updater:
      | EjercicioSuperAdmin[]
      | ((prev: EjercicioSuperAdmin[]) => EjercicioSuperAdmin[])
  ) => {
    if (onChangeEjerciciosExternos) {
      onChangeEjerciciosExternos((prev) => {
        const prevNorm = normalizarEjercicios(prev);
        return typeof updater === 'function' ? updater(prevNorm) : updater;
      });
    } else {
      setEjerciciosInternos((prev) => {
        const prevNorm = normalizarEjercicios(prev);
        const next = typeof updater === 'function' ? updater(prevNorm) : updater;
        guardarRepositorioGlobal(next);
        return next;
      });
    }
  };

  const cursosPorEjercicio = useMemo(() => {
    const mapa: Record<
      string,
      Array<{ claseId: string; claseNombre: string; modo: string; codigo: string }>
    > = {};
    clases.forEach((clase) => {
      clase.asignaciones.forEach((asig) => {
        if (!mapa[asig.ejercicioId]) mapa[asig.ejercicioId] = [];
        mapa[asig.ejercicioId].push({
          claseId: clase.id,
          claseNombre: clase.nombre,
          modo: asig.modo,
          codigo: clase.codigoVinculacion,
        });
      });
    });
    return mapa;
  }, [clases]);

  const arbolDirectorio = useMemo(() => {
    const tree: Record<string, Set<string>> = {};
    Object.entries(DIRECTORIO_BASE).forEach(([carpeta, subs]) => {
      tree[carpeta] = new Set(subs);
    });
    ejercicios.forEach((ej) => {
      const carpeta = ej.tema?.trim() || 'Sin carpeta';
      if (!tree[carpeta]) tree[carpeta] = new Set();
      if (ej.subtema?.trim()) {
        tree[carpeta].add(ej.subtema.trim());
      }
    });
    return tree;
  }, [ejercicios]);

  const carpetasDisponibles = useMemo(() => Object.keys(arbolDirectorio), [arbolDirectorio]);

  const [carpetaActiva, setCarpetaActiva] = useState<string>('TODAS');
  const [subcarpetaActiva, setSubcarpetaActiva] = useState<string>('TODAS');
  const [filtroNivel, setFiltroNivel] = useState<string>('TODOS');
  const [filtroCurso, setFiltroCurso] = useState<'TODOS' | 'ASIGNADOS' | 'SIN_ASIGNAR'>('TODOS');
  const [busqueda, setBusqueda] = useState<string>('');
  const [sincronizando, setSincronizando] = useState<boolean>(false);
  const [aviso, setAviso] = useState<string | null>(null);

  const [ejercicioEditandoId, setEjercicioEditandoId] = useState<string | null>(null);
  const [modoEditorAbierto, setModoEditorAbierto] = useState<boolean>(false);

  const [carpetaSel, setCarpetaSel] = useState<string>(
    carpetasDisponibles[0] || 'Perímetros y áreas'
  );
  const [carpetaNueva, setCarpetaNueva] = useState<string>('');
  const [subcarpetaSel, setSubcarpetaSel] = useState<string>('');
  const [subcarpetaNueva, setSubcarpetaNueva] = useState<string>('');
  const [nivelSel, setNivelSel] = useState<string>('IC');
  const [dificultadSel, setDificultadSel] = useState<string>('Media');
  const [origenSel, setOrigenSel] = useState<'base_oficial' | 'comunidad'>('base_oficial');
  const [publicoSel, setPublicoSel] = useState<boolean>(true);
  const [autorSel, setAutorSel] = useState<string>(adminNombre);

  const [titulo, setTitulo] = useState<string>('');
  const [enunciado, setEnunciado] = useState<string>('');
  const [respuesta, setRespuesta] = useState<string>('');
  const [unidad, setUnidad] = useState<string>('');
  const [respuestasExtra, setRespuestasExtra] = useState<RespuestaItem[]>([]);
  const [solucionExplicada, setSolucionExplicada] = useState<string>('');
  const [solucionAlternativa, setSolucionAlternativa] = useState<string>('');
  const [pista1, setPista1] = useState<string>('');
  const [pista2, setPista2] = useState<string>('');
  const [svgCode, setSvgCode] = useState<string>('');
  const [verCodigoSvg, setVerCodigoSvg] = useState<boolean>(false);

  const cargarDesdeServidor = async () => {
    setSincronizando(true);
    try {
      const res = await fetch('/api/docente', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accion: 'listar_repositorio',
          docente_id: adminId || undefined,
          rol: 'super_admin',
        }),
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.ejercicios)) {
        const mapped: EjercicioSuperAdmin[] = data.ejercicios.map(
          (row: Record<string, unknown>) => {
            const formasAlt = Array.isArray(row.formas_alternativas)
              ? (row.formas_alternativas as Array<{ razonamiento?: string }>)
              : [];
            return {
              id: String(row.id || `ej-${Date.now()}`),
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
                typeof row.tipo_origen === 'string' ? row.tipo_origen : 'base_oficial',
              esPublico: row.es_publico !== undefined ? Boolean(row.es_publico) : true,
              docenteId: typeof row.docente_id === 'string' ? row.docente_id : null,
              autorDocente:
                typeof row.autor_docente === 'string' && row.autor_docente
                  ? row.autor_docente
                  : adminNombre,
              creadoEn:
                typeof row.created_at === 'string'
                  ? new Date(row.created_at).toLocaleDateString()
                  : new Date().toLocaleDateString(),
              permisos: (row.permisos as PermisosEjercicio) || undefined,
            };
          }
        );
        setEjercicios(mapped);
        setAviso('Repositorio sincronizado.');
      } else if (!res.ok && data.error) {
        setAviso(String(data.error));
      }
    } catch {
      setAviso('Mostrando repositorio local (sin conexión al servidor).');
    } finally {
      setSincronizando(false);
    }
  };

  useEffect(() => {
    void cargarDesdeServidor();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const limpiarFormulario = (carpetaDefecto?: string, subcarpetaDefecto?: string) => {
    const cDef =
      carpetaDefecto || (carpetaActiva !== 'TODAS' ? carpetaActiva : 'Perímetros y áreas');
    const subs = Array.from(arbolDirectorio[cDef] || []);
    const sDef =
      subcarpetaDefecto !== undefined
        ? subcarpetaDefecto
        : subcarpetaActiva !== 'TODAS'
        ? subcarpetaActiva
        : subs[0] || '';

    setEjercicioEditandoId(null);
    setCarpetaSel(cDef);
    setCarpetaNueva('');
    setSubcarpetaSel(sDef);
    setSubcarpetaNueva('');
    setNivelSel(filtroNivel !== 'TODOS' ? filtroNivel : 'IC');
    setDificultadSel('Media');
    setOrigenSel('base_oficial');
    setPublicoSel(true);
    setAutorSel(adminNombre);
    setTitulo('');
    setEnunciado('');
    setRespuesta('');
    setUnidad('');
    setRespuestasExtra([]);
    setSolucionExplicada('');
    setSolucionAlternativa('');
    setPista1('');
    setPista2('');
    setSvgCode('');
    setModoEditorAbierto(true);
  };

  const abrirParaEditar = (ej: EjercicioSuperAdmin) => {
    setEjercicioEditandoId(ej.id);
    if (carpetasDisponibles.includes(ej.tema)) {
      setCarpetaSel(ej.tema);
      setCarpetaNueva('');
    } else {
      setCarpetaNueva(ej.tema);
    }
    setSubcarpetaSel(ej.subtema || '');
    setSubcarpetaNueva('');
    setNivelSel(ej.nivelOlimpiada || 'IC');
    setDificultadSel(ej.dificultad || 'Media');
    setOrigenSel(ej.tipoOrigen === 'comunidad' ? 'comunidad' : 'base_oficial');
    setPublicoSel(ej.esPublico !== false);
    setAutorSel(ej.autorDocente || adminNombre);
    setTitulo(ej.titulo);
    setEnunciado(ej.enunciado);
    setRespuesta(ej.respuesta);
    setUnidad(ej.unidad || '');
    setRespuestasExtra(Array.isArray(ej.respuestas) ? ej.respuestas.slice(1) : []);
    setSolucionExplicada(ej.solucionExplicada || '');
    setSolucionAlternativa(ej.solucionAlternativa || '');
    setPista1(ej.pistas?.[0] || '');
    setPista2(ej.pistas?.[1] || '');
    setSvgCode(ej.svgCode || '');
    setModoEditorAbierto(true);
  };

  const agregarRespuestaExtra = () => {
    setRespuestasExtra((prev) => [...prev, { valor: '', unidad: '' }]);
  };

  const actualizarRespuestaExtra = (
    idx: number,
    patch: Partial<RespuestaItem>
  ) => {
    setRespuestasExtra((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, ...patch } : item))
    );
  };

  const quitarRespuestaExtra = (idx: number) => {
    setRespuestasExtra((prev) => prev.filter((_, i) => i !== idx));
  };

  const carpetaFinal = (carpetaNueva.trim() || carpetaSel).trim();
  const subcarpetaFinal = (subcarpetaNueva.trim() || subcarpetaSel || '').trim();

  const handleGuardar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!carpetaFinal || !titulo.trim() || !enunciado.trim() || !respuesta.trim()) {
      setAviso('Completá carpeta/tema, título, enunciado y respuesta.');
      return;
    }

    const extrasLimpias: RespuestaItem[] = respuestasExtra
      .map((r) => ({
        valor: r.valor.trim(),
        unidad: r.unidad?.trim() || undefined,
      }))
      .filter((r) => r.valor.length > 0);

    const listaRespuestas: RespuestaItem[] = [
      { valor: respuesta.trim(), unidad: unidad.trim() || undefined },
      ...extrasLimpias,
    ];

    const respuestaResumen =
      listaRespuestas.length > 1
        ? listaRespuestas
            .map((r) => `${r.valor}${r.unidad ? ` ${r.unidad}` : ''}`)
            .join(' | ')
        : respuesta.trim();

    const esEdicion = Boolean(ejercicioEditandoId);
    const registro: EjercicioSuperAdmin = {
      id: ejercicioEditandoId || `sa-${Date.now()}`,
      tema: carpetaFinal,
      subtema: subcarpetaFinal || undefined,
      nivelOlimpiada: nivelSel,
      dificultad: dificultadSel,
      titulo: titulo.trim(),
      enunciado: enunciado.trim(),
      respuesta: respuestaResumen,
      unidad: listaRespuestas.length === 1 ? unidad.trim() || undefined : undefined,
      respuestas: listaRespuestas.length > 1 ? listaRespuestas : undefined,
      solucionExplicada: solucionExplicada.trim() || '',
      solucionAlternativa: solucionAlternativa.trim() || undefined,
      pistas: [pista1.trim(), pista2.trim()].filter(Boolean),
      svgCode: svgCode.trim() || undefined,
      esBase: origenSel === 'base_oficial',
      tipoOrigen: origenSel,
      esPublico: origenSel === 'base_oficial' ? true : publicoSel,
      autorDocente: autorSel.trim() || adminNombre,
      creadoEn: new Date().toLocaleDateString(),
    };

    try {
      const res = await fetch('/api/docente', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accion: esEdicion ? 'editar_ejercicio_repo' : 'crear_ejercicio_repo',
          id: esEdicion ? ejercicioEditandoId : undefined,
          docente_id: adminId || undefined,
          rol: 'super_admin',
          autor_docente: registro.autorDocente,
          tipo_origen: origenSel,
          es_publico: registro.esPublico,
          tema: carpetaFinal,
          subtema: subcarpetaFinal || null,
          nivel_olimpiada: nivelSel,
          dificultad_declarada: dificultadSel,
          titulo: registro.titulo,
          enunciado: registro.enunciado,
          solucion_principal:
            registro.solucionExplicada ||
            `Respuesta: ${registro.respuesta}${registro.unidad ? ` ${registro.unidad}` : ''}`,
          valor_numerico: !Number.isNaN(Number(respuesta.trim()))
            ? Number(respuesta.trim())
            : null,
          unidad: registro.unidad || '',
          respuestas_multiples: listaRespuestas,
          formas_alternativas_texto: registro.solucionAlternativa || undefined,
          pista_1: pista1.trim() || null,
          pista_2: pista2.trim() || null,
          recurso_tipo: svgCode.trim() ? 'esquema_svg' : 'sin_recurso',
          recurso_descripcion: svgCode.trim() || null,
        }),
      });
      const data = await res.json();
      if (res.ok && data.ejercicio?.id) {
        registro.id = String(data.ejercicio.id);
      } else if (!res.ok && data.error) {
        setAviso(String(data.error));
      }
    } catch {
      // Continúa con actualización local
    }

    setEjercicios((prev) => {
      if (esEdicion) {
        return prev.map((item) => (item.id === ejercicioEditandoId ? registro : item));
      }
      return [registro, ...prev];
    });

    setAviso(
      esEdicion
        ? `Guardado "${registro.titulo}" en ${carpetaFinal}${
            subcarpetaFinal ? ` / ${subcarpetaFinal}` : ''
          }.`
        : `Creado "${registro.titulo}" en ${carpetaFinal}${
            subcarpetaFinal ? ` / ${subcarpetaFinal}` : ''
          }.`
    );
    setModoEditorAbierto(false);
    setEjercicioEditandoId(null);
  };

  const ajustarEtiquetaRapida = (
    id: string,
    campo: 'nivelOlimpiada' | 'tema' | 'subtema',
    valor: string
  ) => {
    const actual = ejercicios.find((ej) => ej.id === id);
    if (!actual) return;

    const siguiente: EjercicioSuperAdmin =
      campo === 'tema'
        ? { ...actual, tema: valor, subtema: undefined }
        : { ...actual, [campo]: valor || undefined };

    setEjercicios((prev) => prev.map((ej) => (ej.id === id ? siguiente : ej)));
    setAviso(`Etiqueta actualizada en "${siguiente.titulo}".`);

    void fetch('/api/docente', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        accion: 'editar_ejercicio_repo',
        id: siguiente.id,
        docente_id: adminId || undefined,
        rol: 'super_admin',
        autor_docente: siguiente.autorDocente || adminNombre,
        tipo_origen: siguiente.tipoOrigen || 'base_oficial',
        es_publico: siguiente.esPublico !== false,
        tema: siguiente.tema,
        subtema: siguiente.subtema || null,
        nivel_olimpiada: siguiente.nivelOlimpiada || 'IC',
        dificultad_declarada: siguiente.dificultad || 'Media',
        titulo: siguiente.titulo,
        enunciado: siguiente.enunciado,
        solucion_principal: siguiente.solucionExplicada || '',
        valor_numerico: !Number.isNaN(Number(siguiente.respuesta))
          ? Number(siguiente.respuesta)
          : null,
        unidad: siguiente.unidad || '',
        formas_alternativas_texto: siguiente.solucionAlternativa || undefined,
        pista_1: siguiente.pistas?.[0] || null,
        pista_2: siguiente.pistas?.[1] || null,
        recurso_tipo: siguiente.svgCode ? 'esquema_svg' : 'sin_recurso',
        recurso_descripcion: siguiente.svgCode || null,
      }),
    }).catch(() => {
      // Mantiene cambio local si no hay red
    });
  };

  const ejerciciosFiltrados = useMemo(() => {
    return ejercicios.filter((ej) => {
      const carpetaEj = ej.tema?.trim() || 'Sin carpeta';
      if (carpetaActiva !== 'TODAS' && carpetaEj !== carpetaActiva) return false;
      if (subcarpetaActiva !== 'TODAS' && (ej.subtema || '') !== subcarpetaActiva) return false;
      if (filtroNivel !== 'TODOS' && (ej.nivelOlimpiada || 'IC') !== filtroNivel) return false;

      const asignaciones = cursosPorEjercicio[ej.id] || [];
      if (filtroCurso === 'ASIGNADOS' && asignaciones.length === 0) return false;
      if (filtroCurso === 'SIN_ASIGNAR' && asignaciones.length > 0) return false;

      const q = busqueda.trim().toLowerCase();
      if (!q) return true;
      const nombresCursos = asignaciones.map((a) => a.claseNombre.toLowerCase()).join(' ');
      return (
        ej.titulo.toLowerCase().includes(q) ||
        ej.enunciado.toLowerCase().includes(q) ||
        carpetaEj.toLowerCase().includes(q) ||
        (ej.subtema || '').toLowerCase().includes(q) ||
        nombresCursos.includes(q)
      );
    });
  }, [
    ejercicios,
    carpetaActiva,
    subcarpetaActiva,
    filtroNivel,
    filtroCurso,
    busqueda,
    cursosPorEjercicio,
  ]);

  const totalAsignados = useMemo(
    () => ejercicios.filter((ej) => (cursosPorEjercicio[ej.id] || []).length > 0).length,
    [ejercicios, cursosPorEjercicio]
  );

  return (
    <div className="fixed inset-0 z-50 bg-neutral-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="w-full max-w-6xl bg-neutral-900 text-neutral-100 border border-neutral-700 rounded-xl shadow-2xl max-h-[92vh] flex flex-col overflow-hidden">
        <div className="px-5 py-3.5 bg-neutral-950 border-b border-neutral-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="px-2 py-0.5 text-[11px] font-mono uppercase tracking-wider rounded bg-neutral-800 text-neutral-200 border border-neutral-700">
              Super-Admin · {adminNombre}
            </span>
            <h2 className="text-base sm:text-lg font-semibold text-white">
              Administración de Ejercicios, Directorios y Cursos
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void cargarDesdeServidor()}
              className="px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-xs text-neutral-200 border border-neutral-700"
            >
              {sincronizando ? 'Sincronizando...' : 'Actualizar'}
            </button>
            <button
              type="button"
              onClick={() => limpiarFormulario()}
              className="px-3.5 py-1.5 rounded-lg bg-white hover:bg-neutral-200 text-neutral-950 text-xs font-semibold"
            >
              + Nuevo ejercicio
            </button>
            <button
              type="button"
              onClick={onCerrar}
              className="px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-xs text-neutral-300 border border-neutral-700"
            >
              Cerrar
            </button>
          </div>
        </div>

        <div className="px-5 py-2 bg-neutral-900/90 border-b border-neutral-800 flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-400">
          <div className="flex flex-wrap items-center gap-4">
            <span>
              Total ejercicios: <strong className="text-neutral-200">{ejercicios.length}</strong>
            </span>
            <span>
              Cargados en cursos: <strong className="text-neutral-200">{totalAsignados}</strong>
            </span>
            <span>
              Sin curso:{' '}
              <strong className="text-neutral-200">{ejercicios.length - totalAsignados}</strong>
            </span>
            <span>
              Carpetas: <strong className="text-neutral-200">{carpetasDisponibles.length}</strong>
            </span>
          </div>
          {aviso && (
            <div className="flex items-center gap-2 text-neutral-200 bg-neutral-800 px-2.5 py-1 rounded border border-neutral-700">
              <span>{aviso}</span>
              <button
                type="button"
                onClick={() => setAviso(null)}
                className="text-neutral-400 hover:text-white"
              >
                ×
              </button>
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {modoEditorAbierto ? (
            <form onSubmit={(e) => void handleGuardar(e)} className="space-y-5">
              <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
                <h3 className="text-sm font-semibold text-white">
                  {ejercicioEditandoId
                    ? 'Editar ejercicio, etiquetas y figura'
                    : 'Subir nuevo ejercicio y figura'}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setModoEditorAbierto(false);
                    setEjercicioEditandoId(null);
                  }}
                  className="px-3 py-1 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-xs text-neutral-300 border border-neutral-700"
                >
                  ← Volver al directorio
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                <div className="lg:col-span-6 space-y-3.5 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-neutral-400 mb-1">Carpeta / Tema</label>
                      <select
                        value={carpetaSel}
                        onChange={(e) => {
                          const c = e.target.value;
                          setCarpetaSel(c);
                          const subs = Array.from(arbolDirectorio[c] || []);
                          setSubcarpetaSel(subs[0] || '');
                        }}
                        className="w-full px-3 py-2 rounded-lg bg-neutral-950 border border-neutral-700 text-white"
                      >
                        {carpetasDisponibles.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-neutral-400 mb-1">Nueva carpeta (opcional)</label>
                      <input
                        type="text"
                        value={carpetaNueva}
                        onChange={(e) => setCarpetaNueva(e.target.value)}
                        placeholder="Crear carpeta..."
                        className="w-full px-3 py-2 rounded-lg bg-neutral-950 border border-neutral-700 text-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-neutral-400 mb-1">Subcarpeta / Subtema</label>
                      <select
                        value={subcarpetaSel}
                        onChange={(e) => setSubcarpetaSel(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-neutral-950 border border-neutral-700 text-white"
                      >
                        <option value="">Sin subcarpeta</option>
                        {Array.from(arbolDirectorio[carpetaSel] || []).map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-neutral-400 mb-1">
                        Nueva subcarpeta (opcional)
                      </label>
                      <input
                        type="text"
                        value={subcarpetaNueva}
                        onChange={(e) => setSubcarpetaNueva(e.target.value)}
                        placeholder="Crear subcarpeta..."
                        className="w-full px-3 py-2 rounded-lg bg-neutral-950 border border-neutral-700 text-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-neutral-400 mb-1">Nivel</label>
                      <select
                        value={nivelSel}
                        onChange={(e) => setNivelSel(e.target.value)}
                        className="w-full px-2.5 py-2 rounded-lg bg-neutral-950 border border-neutral-700 text-white"
                      >
                        {NIVELES.map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-neutral-400 mb-1">Dificultad</label>
                      <select
                        value={dificultadSel}
                        onChange={(e) => setDificultadSel(e.target.value)}
                        className="w-full px-2.5 py-2 rounded-lg bg-neutral-950 border border-neutral-700 text-white"
                      >
                        <option value="Baja">Baja</option>
                        <option value="Media">Media</option>
                        <option value="Alta">Alta</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-neutral-400 mb-1">Origen</label>
                      <select
                        value={origenSel}
                        onChange={(e) =>
                          setOrigenSel(e.target.value as 'base_oficial' | 'comunidad')
                        }
                        className="w-full px-2.5 py-2 rounded-lg bg-neutral-950 border border-neutral-700 text-white"
                      >
                        <option value="base_oficial">Base oficial</option>
                        <option value="comunidad">Comunidad</option>
                      </select>
                    </div>

                    <div className="flex items-end pb-1.5">
                      <label className="flex items-center gap-2 text-neutral-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={origenSel === 'base_oficial' ? true : publicoSel}
                          disabled={origenSel === 'base_oficial'}
                          onChange={(e) => setPublicoSel(e.target.checked)}
                        />
                        <span>Visible</span>
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="block text-neutral-400 mb-1">Título</label>
                    <input
                      type="text"
                      value={titulo}
                      onChange={(e) => setTitulo(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-neutral-950 border border-neutral-700 text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-neutral-400 mb-1">Enunciado</label>
                    <textarea
                      rows={3}
                      value={enunciado}
                      onChange={(e) => setEnunciado(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-neutral-950 border border-neutral-700 text-white"
                    />
                  </div>

                  {/* Respuesta 1 + respuestas adicionales para preguntas múltiples */}
                  <div className="space-y-2">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-neutral-400 mb-1">Respuesta 1</label>
                        <input
                          type="text"
                          value={respuesta}
                          onChange={(e) => setRespuesta(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg bg-neutral-950 border border-neutral-700 text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-neutral-400 mb-1">Unidad</label>
                        <input
                          type="text"
                          value={unidad}
                          onChange={(e) => setUnidad(e.target.value)}
                          placeholder="cm, cm², °..."
                          className="w-full px-3 py-2 rounded-lg bg-neutral-950 border border-neutral-700 text-white"
                        />
                      </div>
                    </div>

                    {respuestasExtra.map((item, idx) => (
                      <div key={`resp-extra-${idx}`} className="grid grid-cols-12 gap-2 items-end">
                        <div className="col-span-6">
                          <label className="block text-neutral-400 mb-1">
                            Respuesta {idx + 2}
                          </label>
                          <input
                            type="text"
                            value={item.valor}
                            onChange={(e) =>
                              actualizarRespuestaExtra(idx, { valor: e.target.value })
                            }
                            placeholder={`Respuesta ${idx + 2}`}
                            className="w-full px-3 py-2 rounded-lg bg-neutral-950 border border-neutral-700 text-white"
                          />
                        </div>
                        <div className="col-span-4">
                          <label className="block text-neutral-400 mb-1">Unidad</label>
                          <input
                            type="text"
                            value={item.unidad || ''}
                            onChange={(e) =>
                              actualizarRespuestaExtra(idx, { unidad: e.target.value })
                            }
                            placeholder="cm, cm², °..."
                            className="w-full px-3 py-2 rounded-lg bg-neutral-950 border border-neutral-700 text-white"
                          />
                        </div>
                        <div className="col-span-2">
                          <button
                            type="button"
                            onClick={() => quitarRespuestaExtra(idx)}
                            className="w-full py-2 rounded-lg bg-neutral-800 hover:bg-rose-950 text-rose-300 border border-neutral-700 font-bold"
                            title="Quitar respuesta"
                          >
                            ×
                          </button>
                        </div>
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={agregarRespuestaExtra}
                      className="px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border border-neutral-700 text-[11px] font-medium"
                    >
                      + Agregar respuesta
                    </button>
                  </div>

                  <div>
                    <label className="block text-neutral-400 mb-1">Solución explicada</label>
                    <textarea
                      rows={2}
                      value={solucionExplicada}
                      onChange={(e) => setSolucionExplicada(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-neutral-950 border border-neutral-700 text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-neutral-400 mb-1">Solución alternativa</label>
                    <textarea
                      rows={2}
                      value={solucionAlternativa}
                      onChange={(e) => setSolucionAlternativa(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-neutral-950 border border-neutral-700 text-white"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={pista1}
                      onChange={(e) => setPista1(e.target.value)}
                      placeholder="Pista 1"
                      className="w-full px-3 py-2 rounded-lg bg-neutral-950 border border-neutral-700 text-white"
                    />
                    <input
                      type="text"
                      value={pista2}
                      onChange={(e) => setPista2(e.target.value)}
                      placeholder="Pista 2"
                      className="w-full px-3 py-2 rounded-lg bg-neutral-950 border border-neutral-700 text-white"
                    />
                  </div>
                </div>

                <div className="lg:col-span-6 space-y-3 text-xs min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-neutral-400 font-medium">
                      Imagen / esquema del ejercicio
                    </span>
                    <button
                      type="button"
                      onClick={() => setVerCodigoSvg((v) => !v)}
                      className="text-neutral-300 hover:text-white underline"
                    >
                      {verCodigoSvg ? 'Ocultar SVG' : 'Editar SVG directo'}
                    </button>
                  </div>

                  <div className="p-3 rounded-lg bg-neutral-950 border border-neutral-800 min-w-0">
                    <EditorFigurasGeometria
                      svgInicial={svgCode}
                      onChangeSvg={(nuevo) => setSvgCode(nuevo)}
                    />
                  </div>

                  {verCodigoSvg && (
                    <textarea
                      rows={4}
                      value={svgCode}
                      onChange={(e) => setSvgCode(e.target.value)}
                      placeholder="<svg ...>...</svg>"
                      className="w-full px-3 py-2 rounded-lg bg-neutral-950 border border-neutral-700 text-neutral-200 font-mono"
                    />
                  )}

                  <div className="pt-2 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setModoEditorAbierto(false);
                        setEjercicioEditandoId(null);
                      }}
                      className="px-4 py-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 border border-neutral-700"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-lg bg-white hover:bg-neutral-200 text-neutral-950 font-semibold"
                    >
                      {ejercicioEditandoId ? 'Guardar cambios' : 'Guardar ejercicio'}
                    </button>
                  </div>
                </div>
              </div>
            </form>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <aside className="lg:col-span-3 bg-neutral-950 border border-neutral-800 rounded-lg p-3 space-y-2 text-xs">
                <div className="px-2 py-1 text-[11px] font-mono uppercase text-neutral-400">
                  Directorios
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setCarpetaActiva('TODAS');
                    setSubcarpetaActiva('TODAS');
                  }}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded text-left ${
                    carpetaActiva === 'TODAS'
                      ? 'bg-neutral-800 text-white font-semibold'
                      : 'text-neutral-300 hover:bg-neutral-900'
                  }`}
                >
                  <span>Todas las carpetas</span>
                  <span className="text-neutral-400">{ejercicios.length}</span>
                </button>

                {carpetasDisponibles.map((carpeta) => {
                  const activa = carpetaActiva === carpeta;
                  const subs = Array.from(arbolDirectorio[carpeta] || []);
                  const totalCarpeta = ejercicios.filter((e) => e.tema === carpeta).length;

                  return (
                    <div key={carpeta} className="space-y-1">
                      <button
                        type="button"
                        onClick={() => {
                          setCarpetaActiva(carpeta);
                          setSubcarpetaActiva('TODAS');
                        }}
                        className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded text-left ${
                          activa
                            ? 'bg-neutral-800 text-white font-semibold'
                            : 'text-neutral-300 hover:bg-neutral-900'
                        }`}
                      >
                        <span className="truncate">📁 {carpeta}</span>
                        <span className="text-neutral-400 ml-2">{totalCarpeta}</span>
                      </button>

                      {activa && subs.length > 0 && (
                        <div className="pl-4 space-y-1">
                          {subs.map((sub) => {
                            const subActiva = subcarpetaActiva === sub;
                            const totalSub = ejercicios.filter(
                              (e) => e.tema === carpeta && (e.subtema || '') === sub
                            ).length;
                            return (
                              <button
                                key={sub}
                                type="button"
                                onClick={() =>
                                  setSubcarpetaActiva((prev) => (prev === sub ? 'TODAS' : sub))
                                }
                                className={`w-full flex items-center justify-between px-2 py-1 rounded text-left text-[11px] ${
                                  subActiva
                                    ? 'bg-neutral-700/80 text-white font-semibold'
                                    : 'text-neutral-400 hover:bg-neutral-900 hover:text-neutral-200'
                                }`}
                              >
                                <span className="truncate">↳ {sub}</span>
                                <span>{totalSub}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </aside>

              <div className="lg:col-span-9 space-y-3">
                <div className="bg-neutral-950 border border-neutral-800 rounded-lg p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <input
                    type="text"
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                    placeholder="Buscar por título, enunciado, subcarpeta o curso..."
                    className="flex-1 min-w-[200px] px-3 py-1.5 rounded-lg bg-neutral-900 border border-neutral-700 text-white"
                  />

                  <select
                    value={filtroNivel}
                    onChange={(e) => setFiltroNivel(e.target.value)}
                    className="px-2.5 py-1.5 rounded-lg bg-neutral-900 border border-neutral-700 text-neutral-200"
                  >
                    <option value="TODOS">Nivel: Todos</option>
                    {NIVELES.map((n) => (
                      <option key={n} value={n}>
                        Nivel {n}
                      </option>
                    ))}
                  </select>

                  <select
                    value={filtroCurso}
                    onChange={(e) =>
                      setFiltroCurso(
                        e.target.value as 'TODOS' | 'ASIGNADOS' | 'SIN_ASIGNAR'
                      )
                    }
                    className="px-2.5 py-1.5 rounded-lg bg-neutral-900 border border-neutral-700 text-neutral-200"
                  >
                    <option value="TODOS">Cursos: Todos</option>
                    <option value="ASIGNADOS">Cargados en algún curso</option>
                    <option value="SIN_ASIGNAR">Sin curso asignado</option>
                  </select>
                </div>

                {ejerciciosFiltrados.length === 0 ? (
                  <div className="p-8 rounded-lg bg-neutral-950 border border-neutral-800 text-center text-xs text-neutral-400 space-y-2">
                    <p>No hay ejercicios que coincidan con el filtro actual.</p>
                    <button
                      type="button"
                      onClick={() => limpiarFormulario()}
                      className="px-3.5 py-1.5 rounded-lg bg-white text-neutral-950 font-semibold"
                    >
                      + Subir ejercicio acá
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {ejerciciosFiltrados.map((ej) => {
                      const cursos = cursosPorEjercicio[ej.id] || [];
                      const subsDeCarpeta = Array.from(arbolDirectorio[ej.tema] || []);

                      return (
                        <div
                          key={ej.id}
                          className="p-3.5 rounded-lg bg-neutral-950 border border-neutral-800 space-y-2.5 text-xs"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="flex items-start gap-3 flex-1 min-w-[220px]">
                              {ej.svgCode && (
                                <div
                                  className="w-20 h-16 rounded border border-neutral-800 bg-neutral-900 p-1 flex items-center justify-center overflow-hidden flex-shrink-0 [&_svg]:w-full [&_svg]:h-full [&_svg]:object-contain"
                                  dangerouslySetInnerHTML={{ __html: ej.svgCode }}
                                />
                              )}
                              <div className="space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-semibold text-sm text-white">
                                    {ej.titulo}
                                  </span>
                                  <span className="text-neutral-500">·</span>
                                  <span className="text-neutral-300">
                                    Resp: <strong>{ej.respuesta}</strong> {ej.unidad || ''}
                                  </span>
                                </div>
                                <p className="text-neutral-400 leading-relaxed">{ej.enunciado}</p>
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => abrirParaEditar(ej)}
                                className="px-3 py-1 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-white border border-neutral-700 font-medium"
                              >
                                Editar / Imagen
                              </button>
                            </div>
                          </div>

                          <div className="pt-2 border-t border-neutral-800/80 flex flex-wrap items-center justify-between gap-3">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-neutral-400">Cursos:</span>
                              {cursos.length === 0 ? (
                                <span className="px-2 py-0.5 rounded bg-neutral-900 text-neutral-400 border border-neutral-800">
                                  No cargado en ningún curso
                                </span>
                              ) : (
                                cursos.map((c) => (
                                  <span
                                    key={`${ej.id}-${c.claseId}`}
                                    className="px-2 py-0.5 rounded bg-neutral-800 text-neutral-200 border border-neutral-700"
                                  >
                                    {c.claseNombre} ({c.modo})
                                  </span>
                                ))
                              )}
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              <select
                                value={ej.tema}
                                onChange={(e) =>
                                  ajustarEtiquetaRapida(ej.id, 'tema', e.target.value)
                                }
                                className="px-2 py-1 rounded bg-neutral-900 border border-neutral-700 text-neutral-200"
                                title="Carpeta / Tema"
                              >
                                {carpetasDisponibles.map((c) => (
                                  <option key={c} value={c}>
                                    {c}
                                  </option>
                                ))}
                              </select>

                              <select
                                value={ej.subtema || ''}
                                onChange={(e) =>
                                  ajustarEtiquetaRapida(ej.id, 'subtema', e.target.value)
                                }
                                className="px-2 py-1 rounded bg-neutral-900 border border-neutral-700 text-neutral-200"
                                title="Subcarpeta / Subtema"
                              >
                                <option value="">Sin subcarpeta</option>
                                {subsDeCarpeta.map((s) => (
                                  <option key={s} value={s}>
                                    {s}
                                  </option>
                                ))}
                              </select>

                              <select
                                value={ej.nivelOlimpiada || 'IC'}
                                onChange={(e) =>
                                  ajustarEtiquetaRapida(ej.id, 'nivelOlimpiada', e.target.value)
                                }
                                className="px-2 py-1 rounded bg-neutral-900 border border-neutral-700 text-neutral-200"
                                title="Nivel olímpico"
                              >
                                {NIVELES.map((n) => (
                                  <option key={n} value={n}>
                                    Nivel {n}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}