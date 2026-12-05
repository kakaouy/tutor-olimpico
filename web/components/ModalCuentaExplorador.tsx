'use client';

import React, { useEffect, useState } from 'react';
import { PerfilExplorador, ResumenEstadisticasExplorador } from '@/lib/supabase';

interface Props {
  abierto: boolean;
  onCerrar: () => void;
  perfilActual: PerfilExplorador | null;
  onLoginExitoso: (perfil: PerfilExplorador, progresoDb?: any[]) => void;
  onLogout: () => void;
  progresoLocal?: any;
  cartasLocales?: string[];
  avatarActual?: string;
  islaActivaId?: number;
  temaActivo?: string;
}

type VistaModal = 'login' | 'registro' | 'recuperar' | 'perfil' | 'aviso_legal';

export default function ModalCuentaExplorador({
  abierto,
  onCerrar,
  perfilActual,
  onLoginExitoso,
  onLogout,
  progresoLocal,
  cartasLocales,
  avatarActual = 'guri_estelar',
  islaActivaId,
  temaActivo,
}: Props) {
  const [vista, setVista] = useState<VistaModal>(perfilActual ? 'perfil' : 'login');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mensajeOk, setMensajeOk] = useState<string | null>(null);

  // Campos Login
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');

  // Campos Registro / Edición de Ficha
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [apodoJuego, setApodoJuego] = useState('');
  const [nombreNino, setNombreNino] = useState('');
  const [edad, setEdad] = useState('');
  const [gradoEscolar, setGradoEscolar] = useState('6.º');
  const [nivelOlimpiada, setNivelOlimpiada] = useState<'IA' | 'IB' | 'IC'>('IC');
  const [escuelaColegio, setEscuelaColegio] = useState('');
  const [departamentoCiudad, setDepartamentoCiudad] = useState('Montevideo');
  const [nombreTutor, setNombreTutor] = useState('');
  const [emailTutor, setEmailTutor] = useState('');
  const [telefonoTutor, setTelefonoTutor] = useState('');
  const [aceptoAvisoLegal, setAceptoAvisoLegal] = useState(false);
  const [mostrarFichaCompleta, setMostrarFichaCompleta] = useState(true);

  // Campos Recuperación
  const [identificadorRec, setIdentificadorRec] = useState('');
  const [usuarioRecuperado, setUsuarioRecuperado] = useState<string | null>(null);
  const [codigoRec, setCodigoRec] = useState('');
  const [nuevaPassRec, setNuevaPassRec] = useState('');
  const [codigoDemoInfo, setCodigoDemoInfo] = useState<string | null>(null);

  // Pestañas dentro del perfil del niño: datos | estadisticas | opinion
  const [tabPerfil, setTabPerfil] = useState<'datos' | 'estadisticas' | 'opinion'>('datos');
  const [stats, setStats] = useState<ResumenEstadisticasExplorador | null>(null);

  // Feedback del niño dentro de su perfil
  const [dificultad, setDificultad] = useState<'facil' | 'justo' | 'dificil' | null>(null);
  const [utilidadGauss, setUtilidadGauss] = useState<'mucho' | 'poco' | 'no_use' | null>(null);
  const [comentarioOpinion, setComentarioOpinion] = useState('');

  useEffect(() => {
    if (!abierto) return;
    setError(null);
    setMensajeOk(null);

    if (perfilActual) {
      setVista('perfil');
      setApodoJuego(perfilActual.apodo_juego || '');
      setNombreNino(perfilActual.nombre_nino || '');
      setEdad(perfilActual.edad ? String(perfilActual.edad) : '');
      setGradoEscolar(perfilActual.grado_escolar || '6.º');
      setNivelOlimpiada(perfilActual.nivel_olimpiada || 'IC');
      setEscuelaColegio(perfilActual.escuela_colegio || '');
      setDepartamentoCiudad(perfilActual.departamento_ciudad || '');
      setNombreTutor(perfilActual.nombre_tutor || '');
      setEmailTutor(perfilActual.email_tutor || '');
      setTelefonoTutor(perfilActual.telefono_tutor || '');
      cargarEstadisticas(perfilActual.id);
    } else {
      setVista('login');
    }
  }, [abierto, perfilActual]);

  const cargarEstadisticas = async (perfilId: string) => {
    try {
      const res = await fetch('/api/progreso', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accion: 'obtener_estadisticas', perfil_id: perfilId }),
      });
      const data = await res.json();
      if (data.ok) setStats(data.resumen);
    } catch {
      // silencioso
    }
  };

  const handleCambioGrado = (nuevoGrado: string) => {
    setGradoEscolar(nuevoGrado);
    if (nuevoGrado === '4.º') setNivelOlimpiada('IA');
    else if (nuevoGrado === '5.º') setNivelOlimpiada('IB');
    else setNivelOlimpiada('IC');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setCargando(true);
    setError(null);
    try {
      const res = await fetch('/api/auth-explorador', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accion: 'login',
          username: loginUser,
          password: loginPass,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo iniciar sesión.');
      onLoginExitoso(data.perfil, data.progreso);
      onCerrar();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  const handleRegistro = async (e: React.FormEvent) => {
    e.preventDefault();
    setCargando(true);
    setError(null);
    try {
      const res = await fetch('/api/auth-explorador', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accion: 'registro',
          username,
          password,
          apodo_juego: apodoJuego || username,
          nombre_nino: nombreNino,
          edad,
          grado_escolar: gradoEscolar,
          nivel_olimpiada: nivelOlimpiada,
          avatar_id: avatarActual,
          escuela_colegio: escuelaColegio,
          departamento_ciudad: departamentoCiudad,
          nombre_tutor: nombreTutor,
          email_tutor: emailTutor,
          telefono_tutor: telefonoTutor,
          acepto_aviso_legal: aceptoAvisoLegal,
          progreso_inicial: progresoLocal,
          cartas_iniciales: cartasLocales,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al crear la cuenta.');
      onLoginExitoso(data.perfil);
      onCerrar();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  const handleGuardarFicha = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!perfilActual) return;
    setCargando(true);
    setError(null);
    setMensajeOk(null);
    try {
      const res = await fetch('/api/auth-explorador', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accion: 'actualizar_perfil',
          perfil_id: perfilActual.id,
          apodo_juego: apodoJuego,
          nombre_nino: nombreNino,
          edad,
          grado_escolar: gradoEscolar,
          nivel_olimpiada: nivelOlimpiada,
          avatar_id: avatarActual,
          escuela_colegio: escuelaColegio,
          departamento_ciudad: departamentoCiudad,
          nombre_tutor: nombreTutor,
          email_tutor: emailTutor,
          telefono_tutor: telefonoTutor,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo actualizar.');
      onLoginExitoso(data.perfil);
      setMensajeOk('¡Ficha actualizada y guardada en la nube!');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  const handleEnviarOpinionPerfil = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!perfilActual) return;
    setCargando(true);
    setError(null);
    setMensajeOk(null);
    try {
      const res = await fetch('/api/progreso', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accion: 'guardar_feedback',
          perfil_id: perfilActual.id,
          mundo_id: 'poligono',
          isla_id: islaActivaId || null,
          tema: temaActivo || null,
          percepcion_dificultad: dificultad,
          utilidad_gauss: utilidadGauss,
          comentario_libre: comentarioOpinion,
        }),
      });
      if (!res.ok) throw new Error('No se pudo enviar tu opinión.');
      setMensajeOk('¡Gracias! Tu opinión quedó guardada en tu perfil.');
      setDificultad(null);
      setUtilidadGauss(null);
      setComentarioOpinion('');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  const handleSolicitarRecuperacion = async (e: React.FormEvent) => {
    e.preventDefault();
    setCargando(true);
    setError(null);
    try {
      const res = await fetch('/api/auth-explorador', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accion: 'solicitar_recuperacion',
          identificador: identificadorRec,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se encontró la cuenta.');
      setUsuarioRecuperado(data.username);
      setCodigoDemoInfo(data.codigo_demo || null);
      setMensajeOk(
        `Tu usuario es "${data.username}". Enviamos un código de 6 dígitos a ${data.email_oculto}.`
      );
    } catch (err: any) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  const handleRestablecerClave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!usuarioRecuperado) return;
    setCargando(true);
    setError(null);
    try {
      const res = await fetch('/api/auth-explorador', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          accion: 'restablecer_password',
          username: usuarioRecuperado,
          codigo: codigoRec,
          nueva_password: nuevaPassRec,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Código inválido.');
      setMensajeOk('¡Contraseña actualizada! Ya podés iniciar sesión.');
      setUsuarioRecuperado(null);
      setVista('login');
      setLoginUser(usuarioRecuperado);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  if (!abierto) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="w-full max-w-2xl bg-[#16102d] border-2 border-indigo-400/50 rounded-3xl shadow-2xl overflow-hidden text-slate-100 my-auto">
        <div className="px-5 py-4 bg-gradient-to-r from-indigo-950 via-[#1f1642] to-purple-950 border-b border-indigo-400/30 flex items-center justify-between">
          <div>
            <p className="font-arcade text-[10px] sm:text-xs text-amber-300">
              {vista === 'login' && '🚀 INGRESO DE EXPLORADOR'}
              {vista === 'registro' && '✨ CREAR CUENTA EN GURILAB'}
              {vista === 'recuperar' && '🔑 RECUPERAR USUARIO O CLAVE'}
              {vista === 'perfil' && `🧑‍🚀 PERFIL DE ${perfilActual?.apodo_juego?.toUpperCase()}`}
              {vista === 'aviso_legal' && '🔒 AVISO LEGAL Y PRIVACIDAD'}
            </p>
            <p className="text-xs text-indigo-200/80 mt-0.5">
              Guardá tus estrellas, historial por tema, opinión y avances olímpicos
            </p>
          </div>
          <button
            onClick={onCerrar}
            className="px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-xs font-bold text-slate-200 border border-slate-600"
          >
            ✕ Cerrar
          </button>
        </div>

        {error && (
          <div className="mx-5 mt-4 p-3 rounded-xl bg-rose-950/80 border border-rose-400/60 text-xs text-rose-200">
            ⚠️ {error}
          </div>
        )}
        {mensajeOk && (
          <div className="mx-5 mt-4 p-3 rounded-xl bg-emerald-950/80 border border-emerald-400/60 text-xs text-emerald-200">
            ✅ {mensajeOk}
          </div>
        )}

        {vista === 'login' && (
          <form onSubmit={handleLogin} className="p-5 sm:p-6 space-y-4">
            <div>
              <label className="block text-xs font-bold text-indigo-200 mb-1">
                Nombre de usuario
              </label>
              <input
                type="text"
                required
                value={loginUser}
                onChange={(e) => setLoginUser(e.target.value)}
                placeholder="Ej: federcica"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-indigo-400/40 text-sm focus:outline-none focus:border-amber-300"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-indigo-200 mb-1">Contraseña</label>
              <input
                type="password"
                required
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                placeholder="••••••"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-indigo-400/40 text-sm focus:outline-none focus:border-amber-300"
              />
            </div>

            <div className="flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setMensajeOk(null);
                  setVista('recuperar');
                }}
                className="text-amber-300 hover:underline"
              >
                ¿Olvidaste tu usuario o contraseña?
              </button>
              <button
                type="button"
                onClick={() => setVista('aviso_legal')}
                className="text-indigo-300 hover:underline"
              >
                🔒 Aviso de privacidad
              </button>
            </div>

            <button
              type="submit"
              disabled={cargando}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 font-arcade text-[10px] shadow-lg"
            >
              {cargando ? 'CONECTANDO...' : '▶ ENTRAR A MI CUENTA'}
            </button>

            <div className="pt-3 border-t border-indigo-400/20 text-center">
              <p className="text-xs text-slate-300 mb-2">
                ¿Todavía no tenés cuenta? Podés jugar libremente o crear una cuenta sin estar
                asociado a ningún grupo ni escuela.
              </p>
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setMensajeOk(null);
                  setVista('registro');
                }}
                className="px-4 py-2 rounded-xl bg-indigo-600/40 hover:bg-indigo-600/60 border border-indigo-400/50 text-xs font-bold text-indigo-100"
              >
                ✨ Crear cuenta nueva (con permiso de adulto)
              </button>
            </div>
          </form>
        )}

        {vista === 'registro' && (
          <form
            onSubmit={handleRegistro}
            className="p-5 sm:p-6 space-y-4 max-h-[78vh] overflow-y-auto"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-amber-300 mb-1">
                  Usuario para entrar *
                </label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Ej: mateo_geo"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-indigo-400/40 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-amber-300 mb-1">Contraseña *</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo 4 caracteres"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-indigo-400/40 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-indigo-200 mb-1">
                  Apodo en el juego *
                </label>
                <input
                  type="text"
                  required
                  value={apodoJuego}
                  onChange={(e) => setApodoJuego(e.target.value)}
                  placeholder="Nombre visible en la nave"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-indigo-400/40 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-indigo-200 mb-1">Grado</label>
                  <select
                    value={gradoEscolar}
                    onChange={(e) => handleCambioGrado(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-900 border border-indigo-400/40 text-sm"
                  >
                    <option value="3.º">3.º año</option>
                    <option value="4.º">4.º año</option>
                    <option value="5.º">5.º año</option>
                    <option value="6.º">6.º año</option>
                    <option value="7.º">7.º (1.º Liceo)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-indigo-200 mb-1">
                    Nivel Olímpico
                  </label>
                  <select
                    value={nivelOlimpiada}
                    onChange={(e) => setNivelOlimpiada(e.target.value as 'IA' | 'IB' | 'IC')}
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-900 border border-indigo-400/40 text-sm"
                  >
                    <option value="IA">Nivel IA (4.º)</option>
                    <option value="IB">Nivel IB (5.º)</option>
                    <option value="IC">Nivel IC (6.º)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-900/70 border border-indigo-400/30 space-y-3">
              <button
                type="button"
                onClick={() => setMostrarFichaCompleta(!mostrarFichaCompleta)}
                className="w-full flex items-center justify-between text-xs font-bold text-cyan-300"
              >
                <span>📋 Datos educativos y del adulto responsable (opcionales)</span>
                <span>{mostrarFichaCompleta ? '▲' : '▼'}</span>
              </button>

              {mostrarFichaCompleta && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-[11px] text-slate-300 mb-1">
                      Nombre del niño/a
                    </label>
                    <input
                      type="text"
                      value={nombreNino}
                      onChange={(e) => setNombreNino(e.target.value)}
                      placeholder="Opcional"
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-300 mb-1">Edad</label>
                    <input
                      type="number"
                      min={5}
                      max={18}
                      value={edad}
                      onChange={(e) => setEdad(e.target.value)}
                      placeholder="Ej: 11"
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-300 mb-1">
                      Escuela o Colegio (opcional)
                    </label>
                    <input
                      type="text"
                      value={escuelaColegio}
                      onChange={(e) => setEscuelaColegio(e.target.value)}
                      placeholder="Puede quedar vacío"
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-300 mb-1">
                      Departamento / Localidad
                    </label>
                    <input
                      type="text"
                      value={departamentoCiudad}
                      onChange={(e) => setDepartamentoCiudad(e.target.value)}
                      placeholder="Ej: Montevideo / Malvín"
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-300 mb-1">
                      Nombre del adulto responsable
                    </label>
                    <input
                      type="text"
                      value={nombreTutor}
                      onChange={(e) => setNombreTutor(e.target.value)}
                      placeholder="Madre, padre o tutor"
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-amber-200 mb-1">
                      Email del adulto (para recuperar clave)
                    </label>
                    <input
                      type="email"
                      value={emailTutor}
                      onChange={(e) => setEmailTutor(e.target.value)}
                      placeholder="tutor@ejemplo.com"
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] text-slate-300 mb-1">
                      Teléfono de contacto del adulto (opcional)
                    </label>
                    <input
                      type="tel"
                      value={telefonoTutor}
                      onChange={(e) => setTelefonoTutor(e.target.value)}
                      placeholder="Ej: 099 123 456"
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="p-3.5 rounded-2xl bg-indigo-950/60 border border-indigo-400/40 space-y-2 text-[11px] text-indigo-100 leading-relaxed">
              <p className="font-bold text-amber-300">
                🔒 Compromiso de Privacidad y Uso Exclusivamente Educativo
              </p>
              <p>
                Los datos solicitados se utilizan <strong>única y exclusivamente</strong> para
                conservar el progreso del estudiante, habilitar la recuperación de su cuenta y
                elaborar estadísticas <strong>anónimas y agregadas</strong> que permitan medir el
                uso de los recursos, evaluar el avance por tema y mejorar la propuesta pedagógica
                de <strong>guriLAB</strong>.{' '}
                <strong>
                  No se utilizan para identificar personalmente a ningún niño ni adulto, no se
                  comparten con terceros ni tienen fines comerciales.
                </strong>{' '}
                <button
                  type="button"
                  onClick={() => setVista('aviso_legal')}
                  className="underline text-cyan-300 font-bold"
                >
                  Leer aviso legal completo
                </button>
              </p>
              <label className="flex items-start gap-2 pt-1 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={aceptoAvisoLegal}
                  onChange={(e) => setAceptoAvisoLegal(e.target.checked)}
                  className="mt-0.5 accent-amber-400"
                  required
                />
                <span className="font-semibold text-white">
                  Soy padre, madre o adulto responsable, leí el aviso de privacidad y autorizo el
                  uso educativo de la plataforma.
                </span>
              </label>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setVista('login')}
                className="px-4 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-xs font-bold"
              >
                ← Volver
              </button>
              <button
                type="submit"
                disabled={cargando}
                className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-300 hover:to-teal-400 text-slate-950 font-arcade text-[10px] shadow-lg"
              >
                {cargando ? 'CREANDO...' : '🚀 GUARDAR Y EMPEZAR'}
              </button>
            </div>
          </form>
        )}

        {vista === 'aviso_legal' && (
          <div className="p-5 sm:p-6 space-y-3 text-xs text-slate-200 leading-relaxed max-h-[75vh] overflow-y-auto">
            <h3 className="font-bold text-sm text-amber-300">
              Aviso Legal y Protección de Datos Personales — guriLAB
            </h3>
            <p>
              <strong>1. Finalidad estrictamente educativa y de mejora:</strong> La información
              registrada en <strong>guriLAB</strong> (edad, grado, nivel olímpico, centro
              educativo, historial de ejercicios, tiempos de resolución, uso de pistas y
              valoraciones de dificultad) se recopila con el único propósito de personalizar la
              experiencia de aprendizaje del estudiante, conservar su avance entre sesiones y
              analizar estadísticamente el funcionamiento de los recursos pedagógicos para mejorar
              la plataforma.
            </p>
            <p>
              <strong>2. No identificación y anonimización:</strong> Todos los indicadores de
              avances, métricas de aprendizaje y estadísticas de uso se procesan de manera{' '}
              <strong>pseudonimizada y agregada</strong>. En ningún caso se utilizan estos datos
              para identificar individualmente a los estudiantes ni para elaborar perfiles
              comerciales o publicitarios.
            </p>
            <p>
              <strong>3. Datos del adulto responsable:</strong> El correo electrónico o teléfono
              del tutor se solicita exclusivamente para habilitar la recuperación de usuario o
              contraseña y asegurar la autorización parental conforme a la Ley N.º 18.331 de
              Protección de Datos Personales.
            </p>
            <p>
              <strong>4. Resguardo y derechos:</strong> Los datos no se ceden, venden ni
              transfieren a terceros. El adulto responsable puede solicitar en cualquier momento la
              consulta, modificación o eliminación definitiva de la cuenta y de todo su historial
              asociado.
            </p>
            <button
              type="button"
              onClick={() => setVista(perfilActual ? 'perfil' : 'registro')}
              className="mt-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white"
            >
              ← Entendido, volver
            </button>
          </div>
        )}

        {vista === 'recuperar' && (
          <div className="p-5 sm:p-6 space-y-4">
            {!usuarioRecuperado ? (
              <form onSubmit={handleSolicitarRecuperacion} className="space-y-4">
                <p className="text-xs text-slate-300">
                  Ingresá tu <strong>nombre de usuario</strong> o el{' '}
                  <strong>email del adulto responsable</strong> registrado. Te recordaremos tu
                  usuario y generaremos un código de 6 dígitos para crear una nueva contraseña.
                </p>
                <input
                  type="text"
                  required
                  value={identificadorRec}
                  onChange={(e) => setIdentificadorRec(e.target.value)}
                  placeholder="Usuario o email del tutor"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-indigo-400/40 text-sm"
                />
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setVista('login')}
                    className="px-4 py-2.5 rounded-xl bg-slate-800 text-xs font-bold"
                  >
                    ← Volver
                  </button>
                  <button
                    type="submit"
                    disabled={cargando}
                    className="flex-1 py-2.5 rounded-xl bg-amber-400 text-slate-950 font-bold text-xs"
                  >
                    {cargando ? 'BUSCANDO...' : 'Enviar código de recuperación'}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleRestablecerClave} className="space-y-3">
                {codigoDemoInfo && (
                  <div className="p-2.5 rounded-xl bg-amber-950/70 border border-amber-400/50 text-xs text-amber-200">
                    Código de verificación generado: <strong>{codigoDemoInfo}</strong>
                  </div>
                )}
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Código de 6 dígitos</label>
                  <input
                    type="text"
                    required
                    value={codigoRec}
                    onChange={(e) => setCodigoRec(e.target.value)}
                    placeholder="123456"
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-indigo-400/40 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Nueva contraseña</label>
                  <input
                    type="password"
                    required
                    value={nuevaPassRec}
                    onChange={(e) => setNuevaPassRec(e.target.value)}
                    placeholder="Mínimo 4 caracteres"
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-indigo-400/40 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={cargando}
                  className="w-full py-2.5 rounded-xl bg-emerald-400 text-slate-950 font-bold text-xs"
                >
                  Guardar nueva contraseña
                </button>
              </form>
            )}
          </div>
        )}

        {vista === 'perfil' && perfilActual && (
          <div className="p-5 sm:p-6 space-y-4 max-h-[78vh] overflow-y-auto">
            <div className="flex flex-wrap gap-2 border-b border-indigo-400/20 pb-2">
              <button
                type="button"
                onClick={() => setTabPerfil('datos')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold ${
                  tabPerfil === 'datos'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-900 text-slate-300'
                }`}
              >
                📋 Mis Datos y Nivel
              </button>
              <button
                type="button"
                onClick={() => {
                  setTabPerfil('estadisticas');
                  cargarEstadisticas(perfilActual.id);
                }}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold ${
                  tabPerfil === 'estadisticas'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-900 text-slate-300'
                }`}
              >
                📊 Mis Estadísticas e Historial
              </button>
              <button
                type="button"
                onClick={() => setTabPerfil('opinion')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold ${
                  tabPerfil === 'opinion'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-900 text-slate-300'
                }`}
              >
                💬 Mi Opinión
              </button>
            </div>

            {tabPerfil === 'datos' && (
              <form onSubmit={handleGuardarFicha} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block text-slate-300 mb-1">Apodo en pantalla</label>
                    <input
                      type="text"
                      value={apodoJuego}
                      onChange={(e) => setApodoJuego(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1">Nivel Olímpico</label>
                    <select
                      value={nivelOlimpiada}
                      onChange={(e) => setNivelOlimpiada(e.target.value as 'IA' | 'IB' | 'IC')}
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700"
                    >
                      <option value="IA">Nivel IA (4.º)</option>
                      <option value="IB">Nivel IB (5.º)</option>
                      <option value="IC">Nivel IC (6.º)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1">Nombre completo</label>
                    <input
                      type="text"
                      value={nombreNino}
                      onChange={(e) => setNombreNino(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1">Edad</label>
                    <input
                      type="number"
                      min={5}
                      max={18}
                      value={edad}
                      onChange={(e) => setEdad(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1">Escuela / Colegio (opcional)</label>
                    <input
                      type="text"
                      value={escuelaColegio}
                      onChange={(e) => setEscuelaColegio(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1">Departamento / Localidad</label>
                    <input
                      type="text"
                      value={departamentoCiudad}
                      onChange={(e) => setDepartamentoCiudad(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1">Adulto responsable</label>
                    <input
                      type="text"
                      value={nombreTutor}
                      onChange={(e) => setNombreTutor(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 mb-1">Email del adulto</label>
                    <input
                      type="email"
                      value={emailTutor}
                      onChange={(e) => setEmailTutor(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-slate-300 mb-1">Teléfono del adulto</label>
                    <input
                      type="tel"
                      value={telefonoTutor}
                      onChange={(e) => setTelefonoTutor(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      onLogout();
                      onCerrar();
                    }}
                    className="px-3.5 py-2 rounded-xl bg-rose-950/70 hover:bg-rose-900 border border-rose-500/40 text-xs text-rose-200"
                  >
                    Cerrar sesión
                  </button>
                  <button
                    type="submit"
                    disabled={cargando}
                    className="px-5 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold text-xs"
                  >
                    {cargando ? 'Guardando...' : '💾 Guardar cambios'}
                  </button>
                </div>
              </form>
            )}

            {tabPerfil === 'estadisticas' && (
              <div className="space-y-4 text-xs">
                {!stats || stats.totalIntentos === 0 ? (
                  <p className="text-slate-300 py-6 text-center">
                    Todavía no registraste intentos con esta cuenta. ¡Resolvé desafíos en La Arena
                    para ver tus estadísticas acá!
                  </p>
                ) : (
                  <>
                    <div className="grid grid-cols-3 gap-2.5 text-center">
                      <div className="p-3 rounded-2xl bg-slate-900 border border-indigo-400/30">
                        <p className="text-lg font-bold text-amber-300">{stats.totalIntentos}</p>
                        <p className="text-[11px] text-slate-400">Intentos</p>
                      </div>
                      <div className="p-3 rounded-2xl bg-slate-900 border border-emerald-400/30">
                        <p className="text-lg font-bold text-emerald-300">{stats.aciertos}</p>
                        <p className="text-[11px] text-slate-400">Aciertos</p>
                      </div>
                      <div className="p-3 rounded-2xl bg-slate-900 border border-cyan-400/30">
                        <p className="text-lg font-bold text-cyan-300">{stats.tasaAcierto}%</p>
                        <p className="text-[11px] text-slate-400">Efectividad</p>
                      </div>
                    </div>

                    <div>
                      <p className="font-bold text-indigo-200 mb-2">Rendimiento por tema</p>
                      <div className="space-y-1.5">
                        {Object.entries(stats.porTema).map(([tema, info]) => {
                          const pct = Math.round((info.aciertos / info.total) * 100);
                          return (
                            <div
                              key={tema}
                              className="p-2.5 rounded-xl bg-slate-900/90 flex items-center justify-between"
                            >
                              <span className="capitalize">{tema.replace(/_/g, ' ')}</span>
                              <span className="font-bold text-amber-300">
                                {info.aciertos}/{info.total} ({pct}%)
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <p className="font-bold text-indigo-200 mb-2">Historial reciente de preguntas</p>
                      <div className="space-y-1.5 max-h-44 overflow-y-auto">
                        {stats.ultimosIntentos.map((it, idx) => (
                          <div
                            key={idx}
                            className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <p className="font-semibold text-white truncate">
                                {it.pregunta_titulo || it.tema}
                              </p>
                              <p className="text-[11px] text-slate-400">
                                Tema: {it.tema} • Respuesta: {it.respuesta_enviada}
                              </p>
                            </div>
                            <span
                              className={`px-2 py-0.5 rounded-lg text-[11px] font-bold flex-shrink-0 ${
                                it.es_correcta
                                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
                                  : 'bg-rose-950 text-rose-300 border border-rose-500/40'
                              }`}
                            >
                              {it.es_correcta ? '✓ Bien' : '✕ Intento'}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {tabPerfil === 'opinion' && (
              <form onSubmit={handleEnviarOpinionPerfil} className="space-y-4 text-xs">
                <div>
                  <p className="font-bold text-indigo-200 mb-2">
                    1. ¿Cómo sentiste los desafíos?
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'facil', label: '😎 Fácil' },
                      { id: 'justo', label: '🤔 Justo bien' },
                      { id: 'dificil', label: '🤯 Difícil' },
                    ].map((op) => (
                      <button
                        key={op.id}
                        type="button"
                        onClick={() => setDificultad(op.id as any)}
                        className={`py-2.5 px-2 rounded-xl border font-semibold ${
                          dificultad === op.id
                            ? 'bg-amber-400 text-slate-950 border-amber-200'
                            : 'bg-slate-900 border-slate-700 text-slate-200'
                        }`}
                      >
                        {op.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="font-bold text-indigo-200 mb-2">
                    2. ¿Te ayudaron las pistas y Gauss?
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'mucho', label: '🤖 ¡Mucho!' },
                      { id: 'poco', label: '😐 Un poco' },
                      { id: 'no_use', label: '🚀 No las usé' },
                    ].map((op) => (
                      <button
                        key={op.id}
                        type="button"
                        onClick={() => setUtilidadGauss(op.id as any)}
                        className={`py-2.5 px-2 rounded-xl border font-semibold ${
                          utilidadGauss === op.id
                            ? 'bg-cyan-400 text-slate-950 border-cyan-200'
                            : 'bg-slate-900 border-slate-700 text-slate-200'
                        }`}
                      >
                        {op.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-indigo-200 mb-1">
                    3. ¿Querés dejarnos una idea o pedir un tema? (opcional)
                  </label>
                  <textarea
                    rows={3}
                    value={comentarioOpinion}
                    onChange={(e) => setComentarioOpinion(e.target.value)}
                    placeholder="Escribí acá tu mensaje..."
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs"
                  />
                </div>

                <button
                  type="submit"
                  disabled={cargando}
                  className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-arcade text-[10px]"
                >
                  {cargando ? 'ENVIANDO...' : 'GUARDAR MI OPINIÓN'}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}