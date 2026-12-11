'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import EditorFigurasGeometria from '@/components/EditorFigurasGeometria';
import {
  cargarCatalogoEstaciones,
  cargarClasesDocente,
  cargarRepositorioGlobal,
  ClaseDocente,
  EjercicioRepositorio,
  EstacionModulo,
  ESTACIONES_INICIALES,
  guardarClasesDocente,
  guardarRepositorioGlobal,
} from '@/lib/bancoDocenteStorage';

export type RolDocenteSesion = 'docente' | 'super_admin';

export interface SesionDocenteActiva {
  id: string;
  username: string;
  nombre_docente: string;
  email_docente?: string | null;
  institucion?: string | null;
  rol: RolDocenteSesion;
}

export interface PanelDocenteProps {
  onCerrar: () => void;
  onAbrirSuperAdmin?: () => void;
  docenteActual?: SesionDocenteActiva | null;
  onLoginDocente?: (sesion: SesionDocenteActiva | null) => void;
  ejerciciosExternos?: EjercicioRepositorio[];
  onChangeEjerciciosExternos?: React.Dispatch<React.SetStateAction<EjercicioRepositorio[]>>;
}

interface ClaseApi {
  id: string;
  nombre_clase: string;
  institucion: string;
  nivel_olimpiada?: string;
  codigo_vinculo?: string;
  tema_guiado?: string | null;
  isla_guiada_id?: number | null;
  estacion_id?: string | null;
  mision_id?: string | null;
}

interface AlumnoApi {
  id: string;
  username: string;
  apodo_juego?: string | null;
  nombre_nino?: string | null;
  edad?: number | null;
  grado_escolar?: string | null;
  nivel_olimpiada?: string | null;
  escuela_colegio?: string | null;
  departamento_ciudad?: string | null;
  clase_id?: string | null;
  ultima_conexion?: string | null;
}

interface IntentoApi {
  id: string;
  perfil_id: string;
  tema?: string | null;
  pregunta_titulo?: string | null;
  respuesta_enviada?: string | null;
  es_correcta?: boolean;
  trampa_activada?: string | null;
  tiempo_respuesta_segundos?: number | null;
  created_at?: string;
}

interface FeedbackApi {
  id: string;
  perfil_id: string;
  tema?: string | null;
  percepcion_dificultad?: string | null;
  comentario?: string | null;
  created_at?: string;
}

const KEY_SESION_DOCENTE = 'gurilab_sesion_docente';

function sanearSvgPreview(svg: string): string {
  return svg
    .replace(/<(script|foreignObject|iframe|object|embed|style)[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<(script|foreignObject|iframe|object|embed|style)[^>]*\/?>/gi, '')
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|xlink:href)\s*=\s*(?:"\s*javascript:[^"]*"|'\s*javascript:[^']*')/gi, '');
}

export default function PanelDocente({
  onCerrar,
  onAbrirSuperAdmin,
  docenteActual = null,
  onLoginDocente,
  ejerciciosExternos,
  onChangeEjerciciosExternos,
}: PanelDocenteProps) {
  const [sesionLocal, setSesionLocal] = useState<SesionDocenteActiva | null>(
    docenteActual ?? null
  );

  // Catálogo modular de estaciones y misiones
  const [estaciones, setEstaciones] = useState<EstacionModulo[]>(ESTACIONES_INICIALES);

  // Clases y repositorio local compartidos
  const [clasesLocales, setClasesLocales] = useState<ClaseDocente[]>([]);
  const [repoInterno, setRepoInterno] = useState<EjercicioRepositorio[]>([]);

  // Hidratación segura en el cliente
  useEffect(() => {
    const estacionesCargadas = cargarCatalogoEstaciones();
    setEstaciones(estacionesCargadas);
    setClasesLocales(cargarClasesDocente());
    if (!ejerciciosExternos) {
      setRepoInterno(cargarRepositorioGlobal());
    }
    if (!docenteActual) {
      try {
        const saved = window.localStorage.getItem(KEY_SESION_DOCENTE);
        if (saved) {
          setSesionLocal(JSON.parse(saved) as SesionDocenteActiva);
        }
      } catch {
        // ignorar error de storage
      }
    }
  }, [docenteActual, ejerciciosExternos]);

  const sesion = docenteActual ?? sesionLocal;

  const actualizarSesion = useCallback(
    (next: SesionDocenteActiva | null) => {
      setSesionLocal(next);
      try {
        if (next) {
          window.localStorage.setItem(KEY_SESION_DOCENTE, JSON.stringify(next));
        } else {
          window.localStorage.removeItem(KEY_SESION_DOCENTE);
        }
      } catch {
        // ignorar error de storage
      }
      onLoginDocente?.(next);
    },
    [onLoginDocente]
  );

  const estacionesActivas = useMemo(
    () => [...estaciones].sort((a, b) => a.orden - b.orden),
    [estaciones]
  );

  // Formulario login / registro docente
  const [modoAuth, setModoAuth] = useState<'login' | 'registro'>('login');
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [nombreDocenteInput, setNombreDocenteInput] = useState('');
  const [emailDocenteInput, setEmailDocenteInput] = useState('');
  const [institucionDocenteInput, setInstitucionDocenteInput] = useState('');
  const [cargandoAuth, setCargandoAuth] = useState(false);
  const [errorAuth, setErrorAuth] = useState<string | null>(null);

  // Pestañas del panel
  const [pestana, setPestana] = useState<'clases' | 'alumnos' | 'repositorio'>('clases');
  const [mensajeEstado, setMensajeEstado] = useState<string | null>(null);
  const [cargandoDatos, setCargandoDatos] = useState(false);

  // Datos desde /api/docente
  const [clasesApi, setClasesApi] = useState<ClaseApi[]>([]);
  const [alumnosApi, setAlumnosApi] = useState<AlumnoApi[]>([]);
  const [intentosApi, setIntentosApi] = useState<IntentoApi[]>([]);
  const [feedbacksApi, setFeedbacksApi] = useState<FeedbackApi[]>([]);

  const repositorio = ejerciciosExternos ?? repoInterno;

  const setRepositorio = useCallback(
    (
      updater:
        | EjercicioRepositorio[]
        | ((prev: EjercicioRepositorio[]) => EjercicioRepositorio[])
    ) => {
      if (onChangeEjerciciosExternos) {
        onChangeEjerciciosExternos((prev) => {
          const next = typeof updater === 'function' ? updater(prev) : updater;
          guardarRepositorioGlobal(next);
          return next;
        });
      } else {
        setRepoInterno((prev) => {
          const next = typeof updater === 'function' ? updater(prev) : updater;
          guardarRepositorioGlobal(next);
          return next;
        });
      }
    },
    [onChangeEjerciciosExternos]
  );

  // Crear clase
  const [nombreClase, setNombreClase] = useState('');
  const [institucionClase, setInstitucionClase] = useState('');
  const [nivelClase, setNivelClase] = useState('IC');
  const [estacionClaseId, setEstacionClaseId] = useState<string>(
    estacionesActivas[0]?.id || ''
  );
  const [misionClaseId, setMisionClaseId] = useState<string>(
    estacionesActivas[0]?.misiones[0]?.id || ''
  );
  const [temaGuiado, setTemaGuiado] = useState('');
  const [islaGuiadaId, setIslaGuiadaId] = useState<string>('1');

  useEffect(() => {
    if (!estacionClaseId && estacionesActivas[0]) {
      setEstacionClaseId(estacionesActivas[0].id);
      setMisionClaseId(estacionesActivas[0].misiones[0]?.id || '');
    }
  }, [estacionClaseId, estacionesActivas]);

  const misionesDeEstacionClase = useMemo(() => {
    const est = estacionesActivas.find((e) => e.id === estacionClaseId);
    return est ? [...est.misiones].sort((a, b) => a.orden - b.orden) : [];
  }, [estacionesActivas, estacionClaseId]);

  // Vincular explorador
  const [usernameNinoVincular, setUsernameNinoVincular] = useState('');
  const [claseVincularId, setClaseVincularId] = useState('');

  // Crear ejercicio en repositorio (alineado a Estación + Misión)
  const [estacionEjId, setEstacionEjId] = useState<string>(
    estacionesActivas[0]?.id || ''
  );
  const [misionEjId, setMisionEjId] = useState<string>(
    estacionesActivas[0]?.misiones[0]?.id || ''
  );
  const [tituloEj, setTituloEj] = useState('');
  const [temaEj, setTemaEj] = useState(
    estacionesActivas[0]?.temaRepositorio || 'Geometría'
  );
  const [subtemaEj, setSubtemaEj] = useState<string>(
    estacionesActivas[0]?.misiones[0]?.subtema || ''
  );
  const [enunciadoEj, setEnunciadoEj] = useState('');
  const [respuestaEj, setRespuestaEj] = useState('');
  const [unidadEj, setUnidadEj] = useState('');
  const [solucionEj, setSolucionEj] = useState('');
  const [pista1Ej, setPista1Ej] = useState('');
  const [pista2Ej, setPista2Ej] = useState('');
  const [svgEj, setSvgEj] = useState('');
  const [publicoEj, setPublicoEj] = useState(true);

  useEffect(() => {
    if (!estacionEjId && estacionesActivas[0]) {
      const primera = estacionesActivas[0];
      setEstacionEjId(primera.id);
      setTemaEj(primera.temaRepositorio);
      const m0 = [...primera.misiones].sort((a, b) => a.orden - b.orden)[0];
      setMisionEjId(m0?.id || '');
      setSubtemaEj(m0?.subtema || primera.subtemas[0] || '');
    }
  }, [estacionEjId, estacionesActivas]);

  const misionesDeEstacionEj = useMemo(() => {
    const est = estacionesActivas.find((e) => e.id === estacionEjId);
    return est ? [...est.misiones].sort((a, b) => a.orden - b.orden) : [];
  }, [estacionesActivas, estacionEjId]);

  const handleSeleccionarEstacionEj = (nuevaEstId: string) => {
    setEstacionEjId(nuevaEstId);
    const est = estacionesActivas.find((e) => e.id === nuevaEstId);
    if (est) {
      setTemaEj(est.temaRepositorio);
      const primeraMision = [...est.misiones].sort((a, b) => a.orden - b.orden)[0];
      setMisionEjId(primeraMision?.id || '');
      setSubtemaEj(primeraMision?.subtema || est.subtemas[0] || '');
    }
  };

  const handleSeleccionarMisionEj = (nuevaMisionId: string) => {
    setMisionEjId(nuevaMisionId);
    const mision = misionesDeEstacionEj.find((m) => m.id === nuevaMisionId);
    if (mision?.subtema) {
      setSubtemaEj(mision.subtema);
    }
  };

  const cargarDashboard = useCallback(async (docenteId: string) => {
    setCargandoDatos(true);
    try {
      const res = await fetch('/api/docente', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accion: 'dashboard_docente',
          docente_id: docenteId,
        }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setClasesApi(Array.isArray(data.clases) ? data.clases : []);
        setAlumnosApi(Array.isArray(data.alumnos) ? data.alumnos : []);
        setIntentosApi(Array.isArray(data.intentos) ? data.intentos : []);
        setFeedbacksApi(Array.isArray(data.feedbacks) ? data.feedbacks : []);
      }
    } catch {
      // mantiene datos locales si no hay red
    } finally {
      setCargandoDatos(false);
    }
  }, []);

  useEffect(() => {
    if (sesion?.id) {
      void cargarDashboard(sesion.id);
    }
  }, [sesion?.id, cargarDashboard]);

  const handleSubmitAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorAuth(null);
    setCargandoAuth(true);

    try {
      const payload =
        modoAuth === 'login'
          ? {
              accion: 'login_docente',
              username: usernameInput.trim().toLowerCase(),
              password: passwordInput,
            }
          : {
              accion: 'registro_docente',
              username: usernameInput.trim().toLowerCase(),
              password: passwordInput,
              nombre_docente: nombreDocenteInput.trim(),
              email_docente: emailDocenteInput.trim() || undefined,
              institucion: institucionDocenteInput.trim() || undefined,
            };

      const res = await fetch('/api/docente', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok || !data.docente) {
        setErrorAuth(data.error || 'No se pudo iniciar sesión.');
        return;
      }

      const sesionValidada: SesionDocenteActiva = {
        id: String(data.docente.id),
        username: String(data.docente.username),
        nombre_docente: String(data.docente.nombre_docente || data.docente.username),
        email_docente: data.docente.email_docente ?? null,
        institucion: data.docente.institucion ?? null,
        rol: data.docente.rol === 'super_admin' ? 'super_admin' : 'docente',
      };

      actualizarSesion(sesionValidada);
      setPasswordInput('');
      setMensajeEstado(
        sesionValidada.rol === 'super_admin'
          ? `Sesión iniciada como Super-Admin (${sesionValidada.nombre_docente}).`
          : `¡Bienvenido/a, ${sesionValidada.nombre_docente}!`
      );
      await cargarDashboard(sesionValidada.id);
    } catch {
      setErrorAuth('Error de conexión con /api/docente.');
    } finally {
      setCargandoAuth(false);
    }
  };

  const handleCerrarSesion = () => {
    actualizarSesion(null);
    setClasesApi([]);
    setAlumnosApi([]);
    setIntentosApi([]);
    setFeedbacksApi([]);
    setMensajeEstado(null);
  };

  const handleCrearClase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sesion?.id || !nombreClase.trim() || !institucionClase.trim()) {
      setMensajeEstado('Completá el nombre de la clase y la institución.');
      return;
    }

    const estElegida = estacionesActivas.find((est) => est.id === estacionClaseId);
    const temaFinal = temaGuiado.trim() || estElegida?.temaRepositorio || null;

    try {
      const res = await fetch('/api/docente', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accion: 'crear_clase',
          docente_id: sesion.id,
          nombre_clase: nombreClase.trim(),
          institucion: institucionClase.trim(),
          nivel_olimpiada: nivelClase,
          tema_guiado: temaFinal,
          estacion_id: estElegida?.id || null,
          mision_id: misionClaseId || null,
          isla_guiada_id: islaGuiadaId ? Number(islaGuiadaId) : null,
        }),
      });
      const data = await res.json();
      if (res.ok && data.clase) {
        setClasesApi((prev) => [data.clase, ...prev]);
        const nuevaLocal: ClaseDocente = {
          id: String(data.clase.id),
          nombre: String(data.clase.nombre_clase),
          codigoVinculacion: String(data.clase.codigo_vinculo || 'GURI-CLASE'),
          docenteNombre: sesion.nombre_docente,
          alumnosVinculados: [],
          asignaciones: [],
        };
        const nextLocales = [nuevaLocal, ...clasesLocales];
        setClasesLocales(nextLocales);
        guardarClasesDocente(nextLocales);
        setNombreClase('');
        setTemaGuiado('');
        setMensajeEstado(`Clase "${data.clase.nombre_clase}" creada.`);
      } else {
        setMensajeEstado(data.error || 'No se pudo crear la clase.');
      }
    } catch {
      setMensajeEstado('Error de red al crear la clase.');
    }
  };

  const handleVincularNino = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sesion?.id || !usernameNinoVincular.trim()) return;

    try {
      const res = await fetch('/api/docente', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accion: 'vincular_nino',
          docente_id: sesion.id,
          username: usernameNinoVincular.trim().toLowerCase(),
          clase_id: claseVincularId || null,
        }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setUsernameNinoVincular('');
        setMensajeEstado(`Explorador @${data.nino?.username} vinculado.`);
        await cargarDashboard(sesion.id);
      } else {
        setMensajeEstado(data.error || 'No se encontró el explorador.');
      }
    } catch {
      setMensajeEstado('Error de red al vincular explorador.');
    }
  };

  const handleCrearEjercicioRepo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tituloEj.trim() || !enunciadoEj.trim() || !respuestaEj.trim()) {
      setMensajeEstado('Completá título, enunciado y respuesta.');
      return;
    }

    const estElegida = estacionesActivas.find((est) => est.id === estacionEjId);
    const misionElegida = misionesDeEstacionEj.find((m) => m.id === misionEjId);
    const temaFinal = (temaEj.trim() || estElegida?.temaRepositorio || 'Geometría').trim();
    const subtemaFinal = (subtemaEj || misionElegida?.subtema || '').trim() || undefined;

    const solucionFinal =
      solucionEj.trim() ||
      `Respuesta: ${respuestaEj.trim()}${unidadEj.trim() ? ` ${unidadEj.trim()}` : ''}`;

    const pistasLista = [pista1Ej.trim(), pista2Ej.trim()].filter(Boolean);
    const svgLimpio = svgEj.trim() || undefined;

    const ejLocal: EjercicioRepositorio = {
      id: `ej-${Date.now()}`,
      tema: temaFinal,
      subtema: subtemaFinal,
      estacionId: estElegida?.id,
      misionId: misionElegida?.id,
      titulo: tituloEj.trim(),
      enunciado: enunciadoEj.trim(),
      respuesta: respuestaEj.trim(),
      unidad: unidadEj.trim() || undefined,
      solucionExplicada: solucionFinal,
      pistas: pistasLista,
      svgCode: svgLimpio,
      esBase: false,
      autorDocente: sesion?.nombre_docente || 'Docente',
      creadoEn: new Date().toLocaleDateString(),
    };

    let guardadoEnServidor = false;
    let mensajeErrorServidor = '';

    try {
      const res = await fetch('/api/docente', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accion: 'crear_ejercicio_repo',
          docente_id: sesion?.id || undefined,
          rol: sesion?.rol || 'docente',
          tema: ejLocal.tema,
          subtema: ejLocal.subtema || null,
          estacion_id: ejLocal.estacionId || null,
          mision_id: ejLocal.misionId || null,
          titulo: ejLocal.titulo,
          enunciado: ejLocal.enunciado,
          solucion_principal: solucionFinal,
          valor_numerico: !Number.isNaN(Number(ejLocal.respuesta))
            ? Number(ejLocal.respuesta)
            : null,
          unidad: ejLocal.unidad || '',
          pista_1: pista1Ej.trim() || null,
          pista_2: pista2Ej.trim() || null,
          recurso_tipo: svgLimpio ? 'esquema_svg' : 'sin_recurso',
          recurso_descripcion: svgLimpio || null,
          es_publico: publicoEj,
          autor_docente: sesion?.nombre_docente || 'Docente',
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        guardadoEnServidor = true;
        if (data?.ejercicio?.id) {
          ejLocal.id = String(data.ejercicio.id);
        }
      } else {
        mensajeErrorServidor =
          typeof data?.error === 'string' && data.error
            ? data.error
            : `Error del servidor (${res.status})`;
      }
    } catch (err) {
      mensajeErrorServidor =
        err instanceof Error ? err.message : 'Error de red al guardar en el servidor';
    }

    setRepositorio((prev) => [ejLocal, ...prev]);
    setTituloEj('');
    setEnunciadoEj('');
    setRespuestaEj('');
    setUnidadEj('');
    setSolucionEj('');
    setPista1Ej('');
    setPista2Ej('');
    setSvgEj('');

    if (guardadoEnServidor) {
      setMensajeEstado(
        `Ejercicio "${ejLocal.titulo}" guardado en ${estElegida?.nombre || temaFinal}.`
      );
    } else {
      setMensajeEstado(
        `Guardado solo localmente (${mensajeErrorServidor}). No se confirmó en el servidor.`
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="w-full max-w-6xl bg-[#140c28] text-slate-100 border-2 border-amber-400/60 rounded-2xl shadow-2xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Cabecera */}
        <div className="px-5 py-4 bg-slate-950 border-b border-purple-800/80 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-arcade text-[9px] text-amber-300">
              GURILAB • ESPACIO DOCENTE Y COORDINACIÓN
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-white mt-0.5">
              {sesion
                ? `${sesion.nombre_docente} (@${sesion.username})`
                : 'Ingresar al Panel Docente'}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {sesion?.rol === 'super_admin' && onAbrirSuperAdmin && (
              <button
                type="button"
                onClick={onAbrirSuperAdmin}
                className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-arcade text-[9px] font-bold shadow"
              >
                🛠️ SUPER-ADMIN
              </button>
            )}

            {sesion && (
              <button
                type="button"
                onClick={handleCerrarSesion}
                className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-rose-950 text-rose-300 text-xs font-bold border border-rose-500/40"
              >
                Salir
              </button>
            )}

            <button
              type="button"
              onClick={onCerrar}
              className="w-9 h-9 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-300 font-arcade text-xs border border-purple-700"
            >
              ✕
            </button>
          </div>
        </div>

        {mensajeEstado && (
          <div className="px-5 py-2.5 bg-emerald-950/70 border-b border-emerald-500/40 flex items-center justify-between text-xs text-emerald-200">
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

        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {!sesion ? (
            <div className="max-w-md mx-auto bg-slate-950/90 border-2 border-purple-800 rounded-2xl p-6 space-y-4">
              <div className="flex gap-2 bg-[#140c28] p-1 rounded-xl border border-purple-900">
                <button
                  type="button"
                  onClick={() => {
                    setModoAuth('login');
                    setErrorAuth(null);
                  }}
                  className={`flex-1 py-2 rounded-lg text-xs font-bold ${
                    modoAuth === 'login'
                      ? 'bg-amber-400 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Iniciar sesión
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setModoAuth('registro');
                    setErrorAuth(null);
                  }}
                  className={`flex-1 py-2 rounded-lg text-xs font-bold ${
                    modoAuth === 'registro'
                      ? 'bg-amber-400 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Crear cuenta docente
                </button>
              </div>

              <form onSubmit={(e) => void handleSubmitAuth(e)} className="space-y-3 text-xs">
                <div>
                  <label className="block text-slate-300 mb-1 font-semibold">
                    Usuario docente
                  </label>
                  <input
                    type="text"
                    required
                    value={usernameInput}
                    onChange={(e) => setUsernameInput(e.target.value)}
                    placeholder="ej. ceciliap"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#140c28] border border-purple-700 text-white focus:border-amber-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 mb-1 font-semibold">Contraseña</label>
                  <input
                    type="password"
                    required
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#140c28] border border-purple-700 text-white focus:border-amber-400 focus:outline-none"
                  />
                </div>

                {modoAuth === 'registro' && (
                  <>
                    <div>
                      <label className="block text-slate-300 mb-1 font-semibold">
                        Nombre completo
                      </label>
                      <input
                        type="text"
                        required
                        value={nombreDocenteInput}
                        onChange={(e) => setNombreDocenteInput(e.target.value)}
                        placeholder="Nombre del docente"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#140c28] border border-purple-700 text-white focus:border-amber-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-300 mb-1 font-semibold">
                        Institución / Colegio
                      </label>
                      <input
                        type="text"
                        value={institucionDocenteInput}
                        onChange={(e) => setInstitucionDocenteInput(e.target.value)}
                        placeholder="Opcional"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#140c28] border border-purple-700 text-white focus:border-amber-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-300 mb-1 font-semibold">Email</label>
                      <input
                        type="email"
                        value={emailDocenteInput}
                        onChange={(e) => setEmailDocenteInput(e.target.value)}
                        placeholder="Opcional"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#140c28] border border-purple-700 text-white focus:border-amber-400 focus:outline-none"
                      />
                    </div>
                  </>
                )}

                {errorAuth && (
                  <div className="p-3 rounded-xl bg-rose-950/80 border border-rose-500/60 text-rose-200">
                    {errorAuth}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={cargandoAuth}
                  className="w-full py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-arcade text-[10px] font-bold disabled:opacity-50"
                >
                  {cargandoAuth
                    ? 'VERIFICANDO...'
                    : modoAuth === 'login'
                    ? 'ENTRAR AL PANEL ▶'
                    : 'REGISTRAR DOCENTE ▶'}
                </button>
              </form>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Pestañas */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setPestana('clases')}
                    className={`px-4 py-2 rounded-xl text-xs font-bold ${
                      pestana === 'clases'
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-slate-950 text-slate-300 border border-purple-800'
                    }`}
                  >
                    🏫 Clases y Grupos ({clasesApi.length || clasesLocales.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setPestana('alumnos')}
                    className={`px-4 py-2 rounded-xl text-xs font-bold ${
                      pestana === 'alumnos'
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-slate-950 text-slate-300 border border-purple-800'
                    }`}
                  >
                    🧑‍🚀 Exploradores ({alumnosApi.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setPestana('repositorio')}
                    className={`px-4 py-2 rounded-xl text-xs font-bold ${
                      pestana === 'repositorio'
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-slate-950 text-slate-300 border border-purple-800'
                    }`}
                  >
                    📚 Banco de Ejercicios ({repositorio.length})
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => void cargarDashboard(sesion.id)}
                  className="px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-900 text-cyan-300 text-xs font-bold border border-cyan-500/40"
                >
                  {cargandoDatos ? 'Actualizando...' : '↻ Sincronizar'}
                </button>
              </div>

              {pestana === 'clases' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                  <form
                    onSubmit={(e) => void handleCrearClase(e)}
                    className="lg:col-span-5 bg-slate-950/90 border border-purple-800 rounded-2xl p-4 space-y-3 text-xs"
                  >
                    <h3 className="font-bold text-sm text-amber-300">Nueva clase / grupo</h3>
                    <input
                      type="text"
                      required
                      value={nombreClase}
                      onChange={(e) => setNombreClase(e.target.value)}
                      placeholder="Nombre de la clase (ej. 6.º A Olimpíada)"
                      className="w-full px-3 py-2 rounded-xl bg-[#140c28] border border-purple-700 text-white"
                    />
                    <input
                      type="text"
                      required
                      value={institucionClase}
                      onChange={(e) => setInstitucionClase(e.target.value)}
                      placeholder="Institución / Colegio"
                      className="w-full px-3 py-2 rounded-xl bg-[#140c28] border border-purple-700 text-white"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={nivelClase}
                        onChange={(e) => setNivelClase(e.target.value)}
                        className="px-3 py-2 rounded-xl bg-[#140c28] border border-purple-700 text-white"
                      >
                        <option value="IA">Nivel IA (4.º)</option>
                        <option value="IB">Nivel IB (5.º)</option>
                        <option value="IC">Nivel IC (6.º)</option>
                      </select>
                      <select
                        value={islaGuiadaId}
                        onChange={(e) => setIslaGuiadaId(e.target.value)}
                        className="px-3 py-2 rounded-xl bg-[#140c28] border border-purple-700 text-white"
                      >
                        <option value="1">Isla 1 • Ángulos</option>
                        <option value="2">Isla 2 • Perímetros</option>
                        <option value="3">Isla 3 • Áreas</option>
                        <option value="4">Isla 4 • Círculos</option>
                        <option value="5">Isla 5 • Simetría</option>
                        <option value="6">Isla 6 • 3D / Volumen</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <label className="block text-slate-400 mb-1">Estación</label>
                        <select
                          value={estacionClaseId}
                          onChange={(e) => {
                            const id = e.target.value;
                            setEstacionClaseId(id);
                            const est = estacionesActivas.find((item) => item.id === id);
                            setMisionClaseId(est?.misiones[0]?.id || '');
                            if (est) setTemaGuiado(est.temaRepositorio);
                          }}
                          className="w-full px-3 py-2 rounded-xl bg-[#140c28] border border-purple-700 text-white"
                        >
                          {estacionesActivas.map((est) => (
                            <option key={est.id} value={est.id}>
                              {est.nombre} ({est.temaRepositorio})
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-slate-400 mb-1">Misión inicial</label>
                        <select
                          value={misionClaseId}
                          onChange={(e) => setMisionClaseId(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-[#140c28] border border-purple-700 text-white"
                        >
                          <option value="">Todas las misiones</option>
                          {misionesDeEstacionClase.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.orden}. {m.titulo}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <input
                      type="text"
                      value={temaGuiado}
                      onChange={(e) => setTemaGuiado(e.target.value)}
                      placeholder="Tema guiado (opcional, toma el de la estación)"
                      className="w-full px-3 py-2 rounded-xl bg-[#140c28] border border-purple-700 text-white"
                    />
                    <button
                      type="submit"
                      className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-arcade text-[9px] font-bold"
                    >
                      + CREAR CLASE
                    </button>
                  </form>

                  <div className="lg:col-span-7 space-y-3 text-xs">
                    {clasesApi.length === 0 ? (
                      <div className="p-6 rounded-2xl bg-slate-950/80 border border-purple-800/70 text-slate-400">
                        Todavía no hay clases registradas en la base para este usuario.
                      </div>
                    ) : (
                      clasesApi.map((cl) => (
                        <div
                          key={cl.id}
                          className="p-4 rounded-2xl bg-slate-950/90 border border-purple-800 flex flex-wrap items-center justify-between gap-2"
                        >
                          <div>
                            <div className="font-bold text-sm text-white">{cl.nombre_clase}</div>
                            <div className="text-slate-400">
                              {cl.institucion} • Nivel {cl.nivel_olimpiada || 'IC'}
                              {cl.tema_guiado ? ` • Tema: ${cl.tema_guiado}` : ''}
                            </div>
                          </div>
                          {cl.codigo_vinculo && (
                            <span className="px-2.5 py-1 rounded-lg bg-purple-950 border border-amber-400/50 font-arcade text-[8px] text-amber-300">
                              {cl.codigo_vinculo}
                            </span>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {pestana === 'alumnos' && (
                <div className="space-y-4 text-xs">
                  <form
                    onSubmit={(e) => void handleVincularNino(e)}
                    className="bg-slate-950/90 border border-purple-800 rounded-2xl p-4 flex flex-wrap items-center gap-2"
                  >
                    <input
                      type="text"
                      value={usernameNinoVincular}
                      onChange={(e) => setUsernameNinoVincular(e.target.value)}
                      placeholder="Usuario del explorador (ej. guri_6a)"
                      className="flex-1 min-w-[180px] px-3 py-2 rounded-xl bg-[#140c28] border border-purple-700 text-white"
                    />
                    <select
                      value={claseVincularId}
                      onChange={(e) => setClaseVincularId(e.target.value)}
                      className="px-3 py-2 rounded-xl bg-[#140c28] border border-purple-700 text-white"
                    >
                      <option value="">Sin asignar a clase específica</option>
                      {clasesApi.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.nombre_clase}
                        </option>
                      ))}
                    </select>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold"
                    >
                      Vincular explorador
                    </button>
                  </form>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {alumnosApi.length === 0 ? (
                      <div className="col-span-2 p-6 rounded-2xl bg-slate-950/80 border border-purple-800/70 text-slate-400">
                        No hay exploradores vinculados todavía.
                      </div>
                    ) : (
                      alumnosApi.map((al) => {
                        const intentosAl = intentosApi.filter((i) => i.perfil_id === al.id);
                        const correctos = intentosAl.filter((i) => i.es_correcta).length;
                        const fbAl = feedbacksApi.filter((f) => f.perfil_id === al.id);
                        return (
                          <div
                            key={al.id}
                            className="p-4 rounded-2xl bg-slate-950/90 border border-purple-800 space-y-1.5"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-sm text-white">
                                {al.apodo_juego || al.nombre_nino || al.username}{' '}
                                <span className="text-cyan-300 font-normal">@{al.username}</span>
                              </span>
                              <span className="text-amber-300 font-bold">
                                {correctos}/{intentosAl.length} ★
                              </span>
                            </div>
                            <div className="text-slate-400">
                              {al.escuela_colegio || 'Sin colegio'} • Nivel{' '}
                              {al.nivel_olimpiada || 'IC'}
                            </div>
                            {fbAl.length > 0 && (
                              <div className="text-[11px] text-purple-200 pt-1">
                                Última opinión: {fbAl[0].percepcion_dificultad || '—'}
                                {fbAl[0].comentario ? ` — "${fbAl[0].comentario}"` : ''}
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}

              {pestana === 'repositorio' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start text-xs">
                  <form
                    onSubmit={(e) => void handleCrearEjercicioRepo(e)}
                    className="lg:col-span-6 bg-slate-950/90 border border-purple-800 rounded-2xl p-4 space-y-2.5"
                  >
                    <h3 className="font-bold text-sm text-amber-300">
                      Agregar ejercicio al banco
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <label className="block text-slate-400 mb-1">Estación</label>
                        <select
                          value={estacionEjId}
                          onChange={(e) => handleSeleccionarEstacionEj(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-[#140c28] border border-purple-700 text-white"
                        >
                          {estacionesActivas.map((est) => (
                            <option key={est.id} value={est.id}>
                              {est.nombre} ({est.temaRepositorio})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-slate-400 mb-1">Misión</label>
                        <select
                          value={misionEjId}
                          onChange={(e) => handleSeleccionarMisionEj(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-[#140c28] border border-purple-700 text-white"
                        >
                          <option value="">General de la estación</option>
                          {misionesDeEstacionEj.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.orden}. {m.titulo}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <input
                      type="text"
                      required
                      value={tituloEj}
                      onChange={(e) => setTituloEj(e.target.value)}
                      placeholder="Título del ejercicio"
                      className="w-full px-3 py-2 rounded-xl bg-[#140c28] border border-purple-700 text-white"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        required
                        value={temaEj}
                        onChange={(e) => setTemaEj(e.target.value)}
                        placeholder="Tema (ej. Geometría, Álgebra...)"
                        className="w-full px-3 py-2 rounded-xl bg-[#140c28] border border-purple-700 text-white"
                      />
                      <input
                        type="text"
                        value={subtemaEj}
                        onChange={(e) => setSubtemaEj(e.target.value)}
                        placeholder="Subtema (opcional)"
                        className="w-full px-3 py-2 rounded-xl bg-[#140c28] border border-purple-700 text-white"
                      />
                    </div>
                    <textarea
                      rows={3}
                      required
                      value={enunciadoEj}
                      onChange={(e) => setEnunciadoEj(e.target.value)}
                      placeholder="Enunciado..."
                      className="w-full px-3 py-2 rounded-xl bg-[#140c28] border border-purple-700 text-white"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        required
                        value={respuestaEj}
                        onChange={(e) => setRespuestaEj(e.target.value)}
                        placeholder="Respuesta"
                        className="w-full px-3 py-2 rounded-xl bg-[#140c28] border border-purple-700 text-white"
                      />
                      <input
                        type="text"
                        value={unidadEj}
                        onChange={(e) => setUnidadEj(e.target.value)}
                        placeholder="Unidad (cm, cm²...)"
                        className="w-full px-3 py-2 rounded-xl bg-[#140c28] border border-purple-700 text-white"
                      />
                    </div>
                    <textarea
                      rows={2}
                      value={solucionEj}
                      onChange={(e) => setSolucionEj(e.target.value)}
                      placeholder="Resolución explicada (opcional)"
                      className="w-full px-3 py-2 rounded-xl bg-[#140c28] border border-purple-700 text-white"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={pista1Ej}
                        onChange={(e) => setPista1Ej(e.target.value)}
                        placeholder="Pista 1 (opcional)"
                        className="w-full px-3 py-2 rounded-xl bg-[#140c28] border border-purple-700 text-white"
                      />
                      <input
                        type="text"
                        value={pista2Ej}
                        onChange={(e) => setPista2Ej(e.target.value)}
                        placeholder="Pista 2 (opcional)"
                        className="w-full px-3 py-2 rounded-xl bg-[#140c28] border border-purple-700 text-white"
                      />
                    </div>

                    <EditorFigurasGeometria svgInicial={svgEj} onChangeSvg={setSvgEj} />

                    <label className="flex items-center gap-2 text-slate-300">
                      <input
                        type="checkbox"
                        checked={publicoEj}
                        onChange={(e) => setPublicoEj(e.target.checked)}
                      />
                      <span>Compartir con la comunidad docente</span>
                    </label>
                    <button
                      type="submit"
                      className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-arcade text-[9px] font-bold"
                    >
                      + GUARDAR EJERCICIO
                    </button>
                  </form>

                  <div className="lg:col-span-6 space-y-2.5">
                    {repositorio.map((ej) => {
                      const estMatch = estacionesActivas.find((e) => e.id === ej.estacionId);
                      const misMatch = estMatch?.misiones.find((m) => m.id === ej.misionId);

                      return (
                        <div
                          key={ej.id}
                          className="p-3.5 rounded-2xl bg-slate-950/90 border border-purple-800 space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-sm text-white">{ej.titulo}</span>
                            <span className="text-[11px] text-cyan-300">
                              {estMatch ? `${estMatch.nombre} · ` : ''}
                              {ej.tema}
                              {misMatch ? ` / ${misMatch.titulo}` : ''}
                            </span>
                          </div>
                          <p className="text-slate-300">{ej.enunciado}</p>
                          {ej.svgCode && (
                            <div
                              className="w-full max-h-40 rounded-lg overflow-hidden bg-[#0d071c] border border-purple-900/80 flex items-center justify-center p-1"
                              dangerouslySetInnerHTML={{
                                __html: sanearSvgPreview(ej.svgCode),
                              }}
                            />
                          )}
                          <div className="text-amber-300 font-semibold">
                            Respuesta: {ej.respuesta} {ej.unidad || ''}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}