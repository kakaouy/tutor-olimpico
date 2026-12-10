'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import ModalCuentaExplorador from './ModalCuentaExplorador';
import { PerfilExplorador } from '@/lib/supabase';
import { ISLAS_POLIGONO } from '@/lib/planetaPoligonoData';
import {
  cargarCatalogoEstaciones,
  cargarClasesDocente,
  cargarRepositorioGlobal,
  ClaseDocente,
  EjercicioRepositorio,
  EstacionModulo,
  guardarCatalogoEstaciones,
  guardarClasesDocente,
  guardarRepositorioGlobal,
  MisionSubmodulo,
} from '@/lib/bancoDocenteStorage';
import ArcadeBackdrop, { BiomaTipo } from './ArcadeBackdrop';
import ZonaEntrenamientoGeometria from './ZonaEntrenamientoGeometria';
import PanelDocente, {
  SesionDocenteActiva,
} from './PanelDocente';
import PanelSuperAdmin from './PanelSuperAdmin';
import {
  SpriteTito,
  SpriteMira,
  SpriteLia,
  SpriteGauss,
  SpriteCorazon,
  SpriteMoneda,
  SpritePlanetaHud,
  SpriteGuardian,
  SpriteIconoCarta,
  GaussMood,
} from './ArcadeSprites';

type NivelOlimpico = 'IA' | 'IB' | 'IC';
type VistaActual = 'inicio' | 'galaxia' | 'entrenar' | 'mapa' | 'isla';

export type AvatarNinoId =
  | 'guri_estelar'
  | 'poli_bicho'
  | 'buho_sabio'
  | 'zorro_agil'
  | 'dragon_prisma'
  | 'cubo_bot'
  | 'cadete_tito'
  | 'exploradora_mira'
  | 'detective_lia'
  | 'mini_gauss';

interface MensajeChat {
  autor: 'gauss' | 'user';
  texto: string;
  mood?: GaussMood;
}

interface MundoGalaxia {
  id: string;
  estacionId: string;
  temaSlug: string;
  nombre: string;
  area: string;
  descripcion: string;
  disponible: boolean;
  badge: string;
  color: string;
  coords: { x: number; y: number };
  niveles: number;
  estrellasMax: number;
  misiones: MisionSubmodulo[];
}

interface FilaProgresoDb {
  isla_id: number;
  desbloqueada?: boolean;
  estrellas?: number;
  niveles_resueltos?: boolean[];
  cartas_desbloqueadas?: string[];
}

const GRADOS_OLIMPICOS: {
  nivel: NivelOlimpico;
  grado: string;
  etiqueta: string;
  disponible: boolean;
}[] = [
  { nivel: 'IA', grado: '4.º Escuela', etiqueta: 'NIVEL IA', disponible: false },
  { nivel: 'IB', grado: '5.º Escuela', etiqueta: 'NIVEL IB', disponible: false },
  { nivel: 'IC', grado: '6.º Escuela', etiqueta: 'NIVEL IC', disponible: true },
];

const COORDS_ESTACIONES: Array<{ x: number; y: number; color: string }> = [
  { x: 145, y: 315, color: '#38BDF8' },
  { x: 285, y: 155, color: '#C084FC' },
  { x: 455, y: 295, color: '#F472B6' },
  { x: 575, y: 135, color: '#FBBF24' },
  { x: 695, y: 280, color: '#34D399' },
  { x: 745, y: 95, color: '#F97316' },
  { x: 82, y: 120, color: '#2DD4BF' },
];

function construirMundosDesdeEstaciones(estaciones: EstacionModulo[]): MundoGalaxia[] {
  const ordenadas = [...estaciones].sort((a, b) => a.orden - b.orden);
  return ordenadas.map((est, idx) => {
    const coord = COORDS_ESTACIONES[idx % COORDS_ESTACIONES.length];
    const esGeometriaBase = est.slug === 'geometria';
    const cantMisiones = Math.max(1, est.misiones.length);
    const primeraMision = est.misiones[0];

    return {
      id: est.slug || est.id,
      estacionId: est.id,
      temaSlug: est.slug,
      nombre: est.nombre,
      area: `Tema: ${est.temaRepositorio} • Niveles ${est.niveles.join(' / ')}`,
      descripcion:
        primeraMision?.resumenTeorico ||
        `Estación dedicada a ${est.temaRepositorio} con teoría, práctica guiada y misiones olímpicas.`,
      disponible: esGeometriaBase ? true : est.activa && est.slug === 'geometria',
      badge: esGeometriaBase
        ? 'ACTIVO • NIVEL IC'
        : est.esOlimpica
        ? 'ESTACIÓN OLÍMPICA'
        : 'PRÓXIMA MISIÓN',
      color: coord.color,
      coords: coord,
      niveles: cantMisiones,
      estrellasMax: cantMisiones * 3,
      misiones: est.misiones,
    };
  });
}

const EQUIPO_BASICO = [
  {
    id: 'tito' as const,
    nombre: 'TITO',
    rol: 'Constructor Espacial',
    poder: 'Arma maquetas, cuenta piezas y organiza los datos numéricos.',
    color: 'border-sky-400/60 bg-sky-950/40',
  },
  {
    id: 'mira' as const,
    nombre: 'MIRA',
    rol: 'Exploradora Visual',
    poder: 'Descubre simetrías, cortes secretos y formas escondidas.',
    color: 'border-purple-400/60 bg-purple-950/40',
  },
  {
    id: 'lia' as const,
    nombre: 'LÍA',
    rol: 'Detective Lógica',
    poder: 'Detecta trampas en los enunciados y ordena las pistas.',
    color: 'border-pink-400/60 bg-pink-950/40',
  },
  {
    id: 'gauss' as const,
    nombre: 'GAUSS (IA)',
    rol: 'Copiloto Robot',
    poder: 'Corre a tu lado y te da pistas socráticas sin spoilear.',
    color: 'border-emerald-400/60 bg-emerald-950/40',
  },
];

const AVATARES_NINO: {
  id: AvatarNinoId;
  nombre: string;
  tag: string;
  colorNave: string;
}[] = [
  { id: 'guri_estelar', nombre: 'Guri Estelar', tag: 'Pelo Fucsia • Traje Dorado', colorNave: '#FACC15' },
  { id: 'poli_bicho', nombre: 'Poli-Bicho', tag: 'Bichito Geométrico', colorNave: '#38BDF8' },
  { id: 'buho_sabio', nombre: 'Búho Sabio', tag: 'Bichito Nocturno', colorNave: '#A78BFA' },
  { id: 'zorro_agil', nombre: 'Zorro Ágil', tag: 'Bichito Veloz', colorNave: '#FB923C' },
  { id: 'dragon_prisma', nombre: 'Dragón Prisma', tag: 'Bichito Cristal', colorNave: '#F472B6' },
  { id: 'cubo_bot', nombre: 'Cubo-Bot 3D', tag: 'Bichito Turquesa', colorNave: '#2DD4BF' },
  { id: 'cadete_tito', nombre: 'Dani Rayo', tag: 'Pelo Rubio • Buzo Azul', colorNave: '#3B82F6' },
  { id: 'exploradora_mira', nombre: 'Sofi Estelar', tag: 'Coletas Turquesa • Coral', colorNave: '#14B8A6' },
  { id: 'detective_lia', nombre: 'Vale Prisma', tag: 'Vincha Dorada • Violeta', colorNave: '#A855F7' },
  { id: 'mini_gauss', nombre: 'Mini-Bot Dorado', tag: 'Robot Dorado', colorNave: '#F59E0B' },
];

export default function GalaxiaPlanetaPoligono({
  codigosActivosDb = ['GEO-01-A'],
}: {
  codigosActivosDb?: string[];
}) {
  const [nombreJugador, setNombreJugador] = useState<string>('');
  const [gradoSeleccionado, setGradoSeleccionado] = useState<NivelOlimpico>('IC');
  const [avatarNino, setAvatarNino] = useState<AvatarNinoId>('guri_estelar');
  const [modoExplorador, setModoExplorador] = useState(true);
  const [vista, setVista] = useState<VistaActual>('inicio');
  const [mundoSeleccionadoId, setMundoSeleccionadoId] = useState<string>('geometria');
  const [misionSeleccionadaId, setMisionSeleccionadaId] = useState<string | null>(null);

  const [menuIzqAbierto, setMenuIzqAbierto] = useState<boolean>(false);
  const [menuDerAbierto, setMenuDerAbierto] = useState<boolean>(false);
  const [panelDocenteAbierto, setPanelDocenteAbierto] = useState<boolean>(false);
  const [superAdminAbierto, setSuperAdminAbierto] = useState<boolean>(false);
  const [docenteSesion, setDocenteSesion] = useState<SesionDocenteActiva | null>(null);

  const [estacionesCatalogo, setEstacionesCatalogo] = useState<EstacionModulo[]>(() =>
    cargarCatalogoEstaciones()
  );
  const [repositorioGlobal, setRepositorioGlobal] = useState<EjercicioRepositorio[]>(() =>
    cargarRepositorioGlobal()
  );
  const [clasesDocente, setClasesDocente] = useState<ClaseDocente[]>(() =>
    cargarClasesDocente()
  );

  const [islaSeleccionadaId, setIslaSeleccionadaId] = useState<number>(1);
  const [islaActivaId, setIslaActivaId] = useState<number>(1);
  const [etapaActual, setEtapaActual] = useState<number>(1);
  const [nivelArenaActual, setNivelArenaActual] = useState<number>(1);
  const [energia, setEnergia] = useState<number>(6);

  const [progresoIslas, setProgresoIslas] = useState<
    Record<number, { desbloqueada: boolean; estrellas: number; nivelesResueltos: boolean[] }>
  >({
    1: { desbloqueada: true, estrellas: 0, nivelesResueltos: [false, false, false] },
    2: { desbloqueada: true, estrellas: 0, nivelesResueltos: [false, false, false] },
    3: { desbloqueada: false, estrellas: 0, nivelesResueltos: [false, false, false] },
    4: { desbloqueada: false, estrellas: 0, nivelesResueltos: [false, false, false] },
    5: { desbloqueada: false, estrellas: 0, nivelesResueltos: [false, false, false] },
    6: { desbloqueada: false, estrellas: 0, nivelesResueltos: [false, false, false] },
  });

  const [cartasDesbloqueadas, setCartasDesbloqueadas] = useState<string[]>([]);
  const [modalAbierto, setModalAbierto] = useState<'mazo' | null>(null);

  const [fbEtapa1, setFbEtapa1] = useState<{ ok: boolean; texto: string } | null>(null);
  const [fbEtapa2, setFbEtapa2] = useState<{ ok: boolean; texto: string } | null>(null);

  const [respuestaArena, setRespuestaArena] = useState('');
  const [justificacionArena, setJustificacionArena] = useState('');
  const [chatInput, setChatInput] = useState('');
  const [cargandoGauss, setCargandoGauss] = useState(false);
  const [pistasUsadas, setPistasUsadas] = useState<Record<string, number>>({});
  const [chatHistorial, setChatHistorial] = useState<Record<string, MensajeChat[]>>({});

  const [perfilExplorador, setPerfilExplorador] = useState<PerfilExplorador | null>(null);
  const [modalCuentaAbierto, setModalCuentaAbierto] = useState(false);
  const [inicioPreguntaMs, setInicioPreguntaMs] = useState<number>(0);

  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setInicioPreguntaMs(Date.now());
  }, []);

  useEffect(() => {
    guardarCatalogoEstaciones(estacionesCatalogo);
  }, [estacionesCatalogo]);

  useEffect(() => {
    guardarRepositorioGlobal(repositorioGlobal);
  }, [repositorioGlobal]);

  useEffect(() => {
    guardarClasesDocente(clasesDocente);
  }, [clasesDocente]);

  const mundosGalaxia = useMemo(
    () => construirMundosDesdeEstaciones(estacionesCatalogo),
    [estacionesCatalogo]
  );

  const nombreVisibleNino = nombreJugador.trim() || 'GURI';

  const claseVinculada = useMemo(() => {
    if (!clasesDocente.length) return undefined;
    const porNombre = clasesDocente.find((c) =>
      c.alumnosVinculados.some(
        (al) => al.trim().toLowerCase() === nombreVisibleNino.trim().toLowerCase()
      )
    );
    return porNombre || clasesDocente[0];
  }, [clasesDocente, nombreVisibleNino]);

  const ejerciciosEntrenamientoClase = useMemo(() => {
    if (!claseVinculada) return [];
    const asignadosEntreno = [...claseVinculada.asignaciones]
      .filter((a) => a.modo === 'entrenamiento')
      .sort((a, b) => a.orden - b.orden);

    return asignadosEntreno
      .map((a) => repositorioGlobal.find((ej) => ej.id === a.ejercicioId))
      .filter((ej): ej is EjercicioRepositorio => Boolean(ej));
  }, [claseVinculada, repositorioGlobal]);

  const avatarIdx = Math.max(
    0,
    AVATARES_NINO.findIndex((a) => a.id === avatarNino)
  );
  const avatarActualObj = AVATARES_NINO[avatarIdx] || AVATARES_NINO[0];

  const cambiarAvatarCarrusel = (dir: -1 | 1) => {
    const nextIdx = (avatarIdx + dir + AVATARES_NINO.length) % AVATARES_NINO.length;
    setAvatarNino(AVATARES_NINO[nextIdx].id);
  };

  useEffect(() => {
    try {
      const saved = localStorage.getItem('tutor_olimpico_perfil_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.nombreJugador) setNombreJugador(parsed.nombreJugador);
        if (parsed.gradoSeleccionado) setGradoSeleccionado(parsed.gradoSeleccionado);
        if (parsed.avatarNino) setAvatarNino(parsed.avatarNino);
        if (parsed.progresoIslas) setProgresoIslas(parsed.progresoIslas);
        if (parsed.cartasDesbloqueadas) setCartasDesbloqueadas(parsed.cartasDesbloqueadas);
      }

      const guardadoNube = localStorage.getItem('gurilab_perfil_explorador');
      if (guardadoNube) {
        setPerfilExplorador(JSON.parse(guardadoNube));
      }

      const guardadoDocente = localStorage.getItem('gurilab_sesion_docente');
      if (guardadoDocente) {
        const parsedDoc = JSON.parse(guardadoDocente);
        if (parsedDoc?.rol === 'super_admin' || parsedDoc?.rol === 'docente') {
          setDocenteSesion(parsedDoc as SesionDocenteActiva);
        }
      }
    } catch {
      // ignorar
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        'tutor_olimpico_perfil_v1',
        JSON.stringify({
          nombreJugador,
          gradoSeleccionado,
          avatarNino,
          progresoIslas,
          cartasDesbloqueadas,
        })
      );
    } catch {
      // ignorar
    }
  }, [nombreJugador, gradoSeleccionado, avatarNino, progresoIslas, cartasDesbloqueadas]);

  const handleSesionDocente = (sesion: SesionDocenteActiva | null) => {
    setDocenteSesion(sesion);
    try {
      if (sesion) {
        localStorage.setItem('gurilab_sesion_docente', JSON.stringify(sesion));
      } else {
        localStorage.removeItem('gurilab_sesion_docente');
        setSuperAdminAbierto(false);
      }
    } catch {
      // ignorar
    }
  };

  const handleLoginExitoso = (perfil: PerfilExplorador, progresoDb?: FilaProgresoDb[]) => {
    setPerfilExplorador(perfil);
    localStorage.setItem('gurilab_perfil_explorador', JSON.stringify(perfil));
    if (perfil.apodo_juego) setNombreJugador(perfil.apodo_juego);
    if (perfil.nivel_olimpiada) setGradoSeleccionado(perfil.nivel_olimpiada);
    if (perfil.avatar_id) setAvatarNino(perfil.avatar_id as AvatarNinoId);

    if (progresoDb && progresoDb.length > 0) {
      setProgresoIslas((prev) => {
        const actualizado = { ...prev };
        const cartasAcumuladas = new Set<string>(cartasDesbloqueadas);

        progresoDb.forEach((fila) => {
          if (actualizado[fila.isla_id]) {
            actualizado[fila.isla_id] = {
              desbloqueada: Boolean(fila.desbloqueada),
              estrellas: Number(fila.estrellas || 0),
              nivelesResueltos: Array.isArray(fila.niveles_resueltos)
                ? fila.niveles_resueltos
                : [false, false, false],
            };
          }
          if (Array.isArray(fila.cartas_desbloqueadas)) {
            fila.cartas_desbloqueadas.forEach((c: string) => cartasAcumuladas.add(c));
          }
        });

        setCartasDesbloqueadas(Array.from(cartasAcumuladas));
        return actualizado;
      });
    }
  };

  const handleLogout = () => {
    setPerfilExplorador(null);
    localStorage.removeItem('gurilab_perfil_explorador');
  };

  const mundoSeleccionado =
    mundosGalaxia.find((m) => m.id === mundoSeleccionadoId) || mundosGalaxia[0];
  const misionActiva =
    mundoSeleccionado?.misiones.find((m) => m.id === misionSeleccionadaId) ||
    mundoSeleccionado?.misiones[0] ||
    null;

  const islaSeleccionada =
    ISLAS_POLIGONO.find((i) => i.id === islaSeleccionadaId) || ISLAS_POLIGONO[0];
  const islaActiva = ISLAS_POLIGONO.find((i) => i.id === islaActivaId) || ISLAS_POLIGONO[0];
  const probActual = islaActiva.arena[nivelArenaActual - 1];
  const arenaKey = `${islaActiva.id}_${nivelArenaActual}`;

  const totalEstrellas = Object.values(progresoIslas).reduce((acc, p) => acc + p.estrellas, 0);
  const islasConquistadas = Object.values(progresoIslas).filter((p) => p.estrellas === 3).length;

  const isIslaAccesible = (id: number) => modoExplorador || progresoIslas[id]?.desbloqueada;

  const biomaActual: BiomaTipo =
    vista === 'inicio'
      ? 'dia'
      : vista === 'galaxia'
      ? 'espacio'
      : vista === 'entrenar'
      ? 'purpura'
      : vista === 'mapa'
      ? 'espacio'
      : islaActivaId <= 2
      ? 'purpura'
      : islaActivaId <= 4
      ? 'magenta'
      : 'dia';

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistorial, arenaKey, cargandoGauss]);

  const irAGalaxia = () => {
    setMenuIzqAbierto(false);
    setMenuDerAbierto(false);
    setVista('galaxia');
  };

  const irAMapaPlaneta = (misionId?: string) => {
    setMenuIzqAbierto(false);
    setMenuDerAbierto(false);
    if (misionId) {
      setMisionSeleccionadaId(misionId);
    }
    setVista('mapa');
  };

  const irAEntrenar = (misionId?: string) => {
    setMenuIzqAbierto(false);
    setMenuDerAbierto(false);
    if (misionId) {
      setMisionSeleccionadaId(misionId);
    }
    setVista('entrenar');
  };

  const aterrizarEnIsla = (id: number) => {
    if (!isIslaAccesible(id)) return;
    setIslaActivaId(id);
    setNivelArenaActual(1);
    setEnergia(6);
    setFbEtapa1(null);
    setFbEtapa2(null);
    setRespuestaArena('');
    setJustificacionArena('');
    setInicioPreguntaMs(Date.now());
    setVista('isla');
    irAEtapa(1, id);
  };

  const irAEtapa = (num: number, idOverride?: number) => {
    const idTarget = idOverride ?? islaActivaId;
    const targetIsla = ISLAS_POLIGONO.find((i) => i.id === idTarget) ?? ISLAS_POLIGONO[0];
    setEtapaActual(num);
    setFbEtapa1(null);
    setFbEtapa2(null);

    if (num === 3) {
      setCartasDesbloqueadas((prev) => {
        const set = new Set(prev);
        targetIsla.cartas.forEach((c) => set.add(c.id));
        return Array.from(set);
      });
    }

    if (num === 4) {
      setInicioPreguntaMs(Date.now());
      const k = `${idTarget}_1`;
      setChatHistorial((prev) =>
        prev[k]
          ? prev
          : {
              ...prev,
              [k]: [
                {
                  autor: 'gauss',
                  mood: 'happy',
                  texto: `¡Hola ${nombreVisibleNino}! Aterrizamos junto a Tito, Mira y Lía en ${targetIsla.arena[0].titulo}. Leé el enunciado, mirá el esquema y probá calcularlo.`,
                },
              ],
            }
      );
    }
  };

  const cambiarNivelArena = (n: number) => {
    setNivelArenaActual(n);
    setRespuestaArena('');
    setJustificacionArena('');
    setInicioPreguntaMs(Date.now());
    const k = `${islaActiva.id}_${n}`;
    const prob = islaActiva.arena[n - 1];
    setChatHistorial((prev) =>
      prev[k]
        ? prev
        : {
            ...prev,
            [k]: [
              {
                autor: 'gauss',
                mood: 'happy',
                texto: `¡Listos para ${prob.titulo}, ${nombreVisibleNino}! Calculalo con calma y escribime acá si querés una pista.`,
              },
            ],
          }
    );
  };

  const pushMensaje = (autor: 'gauss' | 'user', texto: string, mood: GaussMood = 'happy') => {
    setChatHistorial((prev) => ({
      ...prev,
      [arenaKey]: [...(prev[arenaKey] || []), { autor, texto, mood }],
    }));
  };

  const consultarApiGauss = async (intentoTexto: string, diagnosticoTrampa?: string) => {
    setCargandoGauss(true);
    const contextoTema = misionActiva?.contextoGauss;
    try {
      const res = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          modo: 'pista',
          nivelOlimpico: gradoSeleccionado,
          capsulaId: islaActiva.codigo,
          tema: contextoTema?.temaNombre || islaActiva.nombre,
          temaSlug: contextoTema?.temaSlug || mundoSeleccionado?.temaSlug || 'geometria',
          subtema: contextoTema?.subtema || islaActiva.bloque,
          estacionId: mundoSeleccionado?.estacionId || 'est-geometria',
          misionId: misionActiva?.id || `mision-${islaActiva.id}`,
          ragFiltroTema: contextoTema?.ragFiltroTema || mundoSeleccionado?.temaSlug || 'geometria',
          nivelArena: nivelArenaActual,
          enunciado: probActual.enunciado,
          intentoAlumno: intentoTexto,
          diagnosticoTrampa,
        }),
      });
      const data = await res.json();
      if (data.mensaje) {
        pushMensaje('gauss', data.mensaje, diagnosticoTrampa ? 'alert' : 'thinking');
      } else {
        pushMensaje(
          'gauss',
          diagnosticoTrampa || probActual.pistas[0],
          diagnosticoTrampa ? 'alert' : 'thinking'
        );
      }
    } catch {
      pushMensaje(
        'gauss',
        diagnosticoTrampa || probActual.pistas[0],
        diagnosticoTrampa ? 'alert' : 'thinking'
      );
    } finally {
      setCargandoGauss(false);
    }
  };

  const pedirPistaArena = () => {
    const usadas = pistasUsadas[arenaKey] || 0;
    if (usadas < probActual.pistas.length) {
      setPistasUsadas((prev) => ({ ...prev, [arenaKey]: usadas + 1 }));
      pushMensaje('user', 'Gauss, ¿me das una pista?');
      pushMensaje('gauss', `💡 ${probActual.pistas[usadas]}`, 'thinking');
    } else {
      pushMensaje(
        'gauss',
        'Ya tenés las 2 pistas principales sobre la mesa. ¡Probá hacer la cuenta con esos datos y decime qué te da!',
        'happy'
      );
    }
  };

  const registrarIntentoEnNube = (
    esCorrecta: boolean,
    respuestaVal: number,
    trampaDiagnostico: string | null,
    estadoIslaActualizado?: { desbloqueada: boolean; estrellas: number; nivelesResueltos: boolean[] }
  ) => {
    const segundosTranscurridos = Math.max(
      1,
      Math.round((Date.now() - (inicioPreguntaMs || Date.now())) / 1000)
    );
    setInicioPreguntaMs(Date.now());

    if (!perfilExplorador?.id) return;

    fetch('/api/progreso', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        accion: 'registrar_intento',
        perfil_id: perfilExplorador.id,
        mundo_id: mundoSeleccionado?.id || 'geometria',
        isla_id: islaActiva.id,
        codigo_capsula: islaActiva.codigo,
        tema: misionActiva?.contextoGauss.temaNombre || islaActiva.nombre,
        nivel_olimpiada: perfilExplorador.nivel_olimpiada || gradoSeleccionado,
        nivel_dificultad: nivelArenaActual,
        pregunta_titulo: probActual.titulo,
        respuesta_enviada: `${respuestaVal} ${probActual.unidad}`,
        es_correcta: esCorrecta,
        trampa_activada: trampaDiagnostico,
        pistas_pedidas: pistasUsadas[arenaKey] || 0,
        consulto_gauss: (chatHistorial[arenaKey]?.length || 0) > 1,
        justificacion_texto: nivelArenaActual === 3 ? justificacionArena : null,
        tiempo_respuesta_segundos: segundosTranscurridos,
        progreso_isla: estadoIslaActualizado || progresoIslas[islaActiva.id],
        cartas_desbloqueadas: cartasDesbloqueadas,
      }),
    }).catch(() => {});
  };

  const comprobarArena = async () => {
    const val = parseFloat(respuestaArena);
    if (Number.isNaN(val)) {
      pushMensaje('gauss', 'Escribí un número en el casillero para que lo revisemos juntos.', 'thinking');
      return;
    }

    pushMensaje('user', `Mi respuesta: ${val} ${probActual.unidad}`);
    const esCorrecta = Math.abs(val - probActual.respuesta) < 0.05;

    if (esCorrecta) {
      if (nivelArenaActual === 3 && justificacionArena.trim().length < 12) {
        pushMensaje(
          'gauss',
          `¡El número ${probActual.respuesta} ${probActual.unidad} es exacto! 🎉 Pero en el Nivel 3 (Jefe Final) tenés que escribir tu justificación en el cuadro rosa explicando cómo lo pensaste.`,
          'alert'
        );
        return;
      }

      const actual = progresoIslas[islaActiva.id];
      const nuevosNiveles = [...actual.nivelesResueltos];
      nuevosNiveles[nivelArenaActual - 1] = true;
      const nuevasEstrellas = nuevosNiveles.filter(Boolean).length;
      const islaActualizada = {
        ...actual,
        nivelesResueltos: nuevosNiveles,
        estrellas: nuevasEstrellas,
      };

      setProgresoIslas((prev) => {
        const nextState = {
          ...prev,
          [islaActiva.id]: islaActualizada,
        };
        if (nuevasEstrellas === 3 && islaActiva.id < ISLAS_POLIGONO.length) {
          nextState[islaActiva.id + 1] = {
            ...nextState[islaActiva.id + 1],
            desbloqueada: true,
          };
        }
        return nextState;
      });

      registrarIntentoEnNube(true, val, null, islaActualizada);

      pushMensaje(
        'gauss',
        `¡Impecable, ${nombreVisibleNino}! 🎉 ${probActual.respuesta} ${probActual.unidad} es correcto. ¡Sumaste una estrella para esta misión!`,
        'happy'
      );
    } else {
      if (energia > 1) setEnergia((e) => e - 1);
      const trampaMsg = probActual.trampas[val];
      registrarIntentoEnNube(false, val, trampaMsg || null);
      await consultarApiGauss(`Respondí ${val} ${probActual.unidad}`, trampaMsg);
    }
  };

  const enviarChatGauss = async () => {
    const txt = chatInput.trim();
    if (!txt) return;
    setChatInput('');
    pushMensaje('user', txt);
    await consultarApiGauss(txt);
  };

  return (
    <div className="flex flex-col min-h-screen relative">
      <ArcadeBackdrop
        bioma={biomaActual}
        personaje="tito"
        nombreExplorador={nombreVisibleNino.toUpperCase()}
        esInicio={vista === 'inicio'}
        avatarNino={avatarNino}
      />

      <header className="sticky top-0 z-40 hud-arcade px-3 sm:px-5 py-2.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => {
                setMenuIzqAbierto((v) => !v);
                setMenuDerAbierto(false);
              }}
              className="btn-arcade flex items-center gap-2 px-3.5 py-2 rounded-xl bg-purple-900 hover:bg-purple-800 text-amber-300 font-arcade text-[9px] sm:text-[10px] border-2 border-amber-400/60 shadow-md"
            >
              <span>☰</span>
              <span>EQUIPO Y MAPA</span>
            </button>

            <button
              onClick={() => setVista('inicio')}
              className="btn-arcade hidden sm:flex items-center gap-2 text-left"
              title="Ir a Inicio"
            >
              <SpritePlanetaHud className="w-8 h-8 flex-shrink-0" />
              <span className="font-arcade text-[10px] text-white">guriLAB</span>
            </button>

            <span className="hidden md:inline-flex px-2.5 py-1 rounded-lg bg-emerald-950/90 border border-emerald-400/50 font-arcade text-[8px] text-emerald-300">
              NIVEL {gradoSeleccionado}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div
              title="Corazones de Energía (3 corazones = 6 puntos; cada error en La Arena resta medio corazón)"
              className="hidden md:flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-950/90 border-2 border-purple-800/80"
            >
              {[0, 1, 2].map((i) => {
                const pts = energia - i * 2;
                const estado = pts >= 2 ? 'full' : pts === 1 ? 'half' : 'empty';
                return <SpriteCorazon key={i} estado={estado} />;
              })}
            </div>

            <div
              title="Monedas / Estrellas acumuladas en las misiones"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950/90 border-2 border-amber-500/50"
            >
              <SpriteMoneda className="w-5 h-5" />
              <span className="font-arcade text-xs text-amber-300">
                {String(totalEstrellas).padStart(2, '0')}/18
              </span>
            </div>

            <button
              onClick={irAGalaxia}
              className="btn-arcade hidden lg:inline-flex px-3 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-arcade text-[9px]"
            >
              🌌 ESTACIONES
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setMenuDerAbierto((v) => !v);
                setMenuIzqAbierto(false);
              }}
              className="btn-arcade flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-950 hover:bg-purple-950 text-cyan-300 font-arcade text-[9px] sm:text-[10px] border-2 border-cyan-400/60 shadow-md"
            >
              <AvatarNinoSprite id={avatarNino} className="w-7 h-7" />
              <span className="max-w-[110px] truncate">{nombreVisibleNino.toUpperCase()}</span>
              {perfilExplorador && <span className="text-emerald-400 text-[8px]">●</span>}
              <span>▼</span>
            </button>
          </div>
        </div>
      </header>

      {menuIzqAbierto && (
        <div className="fixed inset-0 z-50 flex">
          <div className="w-full max-w-sm bg-[#140c28]/98 border-r-4 border-amber-400 p-5 overflow-y-auto chat-scroll space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b-2 border-purple-800 pb-3">
              <span className="font-arcade text-[10px] text-amber-300">🚀 TU EQUIPO Y RUTAS</span>
              <button
                onClick={() => setMenuIzqAbierto(false)}
                className="w-8 h-8 rounded-lg bg-slate-900 text-amber-300 font-arcade text-xs border border-purple-700"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2.5">
              <div className="font-arcade text-[8px] text-cyan-300">
                TU EQUIPO DE AVENTURA (SIEMPRE CONTIGO)
              </div>
              <div className="space-y-2">
                {EQUIPO_BASICO.map((p) => (
                  <div
                    key={p.id}
                    className={`p-3 rounded-2xl border-2 ${p.color} flex items-start gap-3`}
                  >
                    <div className="flex-shrink-0">
                      {p.id === 'tito' && <SpriteTito className="w-11 h-11" />}
                      {p.id === 'mira' && <SpriteMira className="w-11 h-11" />}
                      {p.id === 'lia' && <SpriteLia className="w-11 h-11" />}
                      {p.id === 'gauss' && <SpriteGauss mood="happy" className="w-11 h-11" />}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-arcade text-[9px] text-white">{p.nombre}</span>
                        <span className="text-[10px] font-bold text-amber-300">• {p.rol}</span>
                      </div>
                      <p className="text-xs text-slate-200 mt-1 leading-snug">{p.poder}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-purple-800/80">
              <div className="font-arcade text-[8px] text-cyan-300">NAVEGACIÓN</div>
              <button
                onClick={() => {
                  setVista('inicio');
                  setMenuIzqAbierto(false);
                }}
                className="btn-arcade w-full p-3 rounded-xl bg-slate-900 hover:bg-purple-950 text-left text-xs font-bold text-white border border-purple-700"
              >
                🏠 Bienvenida e Inicio
              </button>
              <button
                onClick={irAGalaxia}
                className="btn-arcade w-full p-3 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 text-left text-xs font-bold text-purple-200 border border-purple-400/50"
              >
                🌌 Mapa de Estaciones
              </button>
              <button
                onClick={() => {
                  setModalAbierto('mazo');
                  setMenuIzqAbierto(false);
                }}
                className="btn-arcade w-full p-3 rounded-xl bg-amber-400/20 hover:bg-amber-400/30 text-left text-xs font-bold text-amber-200 border border-amber-400/50 flex items-center justify-between"
              >
                <span>🃏 Mazo Heurístico</span>
                <span className="font-arcade text-[9px] bg-slate-950 px-2 py-0.5 rounded">
                  {cartasDesbloqueadas.length}/12
                </span>
              </button>
            </div>

            <div className="pt-2 border-t border-purple-800/80">
              <label className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-purple-700 cursor-pointer">
                <div>
                  <div className="text-xs font-bold text-white">🔓 Modo Libre</div>
                  <div className="text-[10px] text-slate-400">
                    Desbloquea todos los niveles sin esperar
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={modoExplorador}
                  onChange={(e) => setModoExplorador(e.target.checked)}
                  className="accent-amber-400 w-5 h-5 cursor-pointer"
                />
              </label>
            </div>
          </div>
          <div
            className="flex-1 bg-slate-950/65 backdrop-blur-xs"
            onClick={() => setMenuIzqAbierto(false)}
          />
        </div>
      )}

      {menuDerAbierto && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="flex-1 bg-slate-950/65 backdrop-blur-xs"
            onClick={() => setMenuDerAbierto(false)}
          />
          <div className="w-full max-w-sm bg-[#140c28]/98 border-l-4 border-cyan-400 p-5 overflow-y-auto chat-scroll space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b-2 border-purple-800 pb-3">
              <span className="font-arcade text-[10px] text-cyan-300">👤 TU PERFIL OLÍMPICO</span>
              <button
                onClick={() => setMenuDerAbierto(false)}
                className="w-8 h-8 rounded-lg bg-slate-900 text-cyan-300 font-arcade text-xs border border-purple-700"
              >
                ✕
              </button>
            </div>

            <div className="bg-slate-950 p-3.5 rounded-2xl border-2 border-amber-400/50 space-y-2">
              <label className="block font-arcade text-[8px] text-amber-300">
                1. TU NOMBRE DE EXPLORADOR:
              </label>
              <input
                type="text"
                maxLength={18}
                value={nombreJugador}
                onChange={(e) => setNombreJugador(e.target.value)}
                placeholder="GURI (o escribí tu nombre)..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#140c28] border-2 border-amber-400/60 focus:border-amber-300 focus:outline-none text-white font-bold text-sm"
              />
            </div>

            <div className="bg-slate-950 p-3.5 rounded-2xl border-2 border-cyan-500/40 space-y-2">
              <label className="block font-arcade text-[8px] text-cyan-300">
                2. ELEGÍ TU NIVEL / GRADO:
              </label>
              <div className="grid grid-cols-3 gap-2">
                {GRADOS_OLIMPICOS.map((g) => {
                  const activo = gradoSeleccionado === g.nivel;
                  return (
                    <button
                      key={g.nivel}
                      type="button"
                      disabled={!g.disponible}
                      onClick={() => setGradoSeleccionado(g.nivel)}
                      className={`p-2.5 rounded-xl border-2 text-left transition-all ${
                        !g.disponible
                          ? 'bg-[#140c28]/60 border-slate-800 text-slate-500 cursor-not-allowed'
                          : activo
                          ? 'bg-purple-900/90 border-amber-400 shadow'
                          : 'bg-[#140c28] border-purple-800 hover:border-purple-500'
                      }`}
                    >
                      <div className="flex items-center justify-between font-arcade text-[7px] mb-0.5">
                        <span className={g.disponible ? 'text-amber-300' : 'text-slate-500'}>
                          {g.etiqueta}
                        </span>
                        <span>{g.disponible ? '✅' : '🔒'}</span>
                      </div>
                      <div className="text-xs font-bold text-white">{g.grado}</div>
                      <div className="text-[9px] text-slate-400 leading-tight mt-0.5">
                        {g.disponible ? 'Activo' : 'Próx.'}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="bg-slate-950 p-4 rounded-2xl border-2 border-purple-700/80 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-arcade text-[8px] text-amber-300">
                  3. ELEGÍ TU AVATAR ({avatarIdx + 1}/{AVATARES_NINO.length})
                </span>
                <span className="text-[10px] text-cyan-300 font-bold">{avatarActualObj.tag}</span>
              </div>

              <div className="flex items-center justify-between gap-2 bg-[#140c28] p-3 rounded-2xl border border-purple-800">
                <button
                  type="button"
                  onClick={() => cambiarAvatarCarrusel(-1)}
                  className="btn-arcade w-10 h-10 rounded-xl bg-purple-900 hover:bg-purple-800 text-amber-300 font-arcade text-xs border border-amber-400/50 flex items-center justify-center"
                  aria-label="Avatar anterior"
                >
                  ◀
                </button>

                <div className="flex flex-col items-center">
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 font-arcade text-[8px] mb-1 shadow">
                    {nombreVisibleNino.toUpperCase()}
                  </span>
                  <AvatarNinoSprite id={avatarNino} className="w-20 h-20 animate-float" />
                  <span className="text-xs font-bold text-white mt-1">
                    {avatarActualObj.nombre}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => cambiarAvatarCarrusel(1)}
                  className="btn-arcade w-10 h-10 rounded-xl bg-purple-900 hover:bg-purple-800 text-amber-300 font-arcade text-xs border border-amber-400/50 flex items-center justify-center"
                  aria-label="Avatar siguiente"
                >
                  ▶
                </button>
              </div>

              <div className="grid grid-cols-5 gap-1.5 pt-1">
                {AVATARES_NINO.map((av) => {
                  const sel = av.id === avatarNino;
                  return (
                    <button
                      key={av.id}
                      type="button"
                      onClick={() => setAvatarNino(av.id)}
                      title={av.nombre}
                      className={`p-1.5 rounded-xl border-2 flex items-center justify-center transition-all ${
                        sel
                          ? 'bg-purple-900 border-amber-400 scale-105'
                          : 'bg-[#140c28] border-purple-900/70 opacity-75 hover:opacity-100'
                      }`}
                    >
                      <AvatarNinoSprite id={av.id} className="w-8 h-8" />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="bg-slate-950 p-3.5 rounded-2xl border border-cyan-500/40 space-y-2.5">
              <div className="font-arcade text-[8px] text-cyan-300">
                4. CUENTA Y GUARDADO EN LA NUBE
              </div>

              {perfilExplorador ? (
                <div className="space-y-2">
                  <div className="p-2.5 rounded-xl bg-emerald-950/70 border border-emerald-400/50 text-xs text-emerald-200">
                    Conectado como: <strong>@{perfilExplorador.username}</strong>
                    {perfilExplorador.escuela_colegio && (
                      <div className="text-[11px] text-emerald-300/80 mt-0.5">
                        🏫 {perfilExplorador.escuela_colegio}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuDerAbierto(false);
                      setModalCuentaAbierto(true);
                    }}
                    className="btn-arcade w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-arcade text-[9px]"
                  >
                    📊 PERFIL, ESTADÍSTICAS Y OPINIÓN
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-[11px] text-slate-300 leading-snug">
                    Creá tu cuenta o iniciá sesión para guardar tus estrellas, historial por tema,
                    opinar y recuperar tu progreso desde cualquier dispositivo.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuDerAbierto(false);
                      setModalCuentaAbierto(true);
                    }}
                    className="btn-arcade w-full py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-arcade text-[9px]"
                  >
                    🔑 ENTRAR O CREAR CUENTA
                  </button>
                </div>
              )}
            </div>

            <div className="bg-slate-950 p-3.5 rounded-2xl border border-purple-800/80 space-y-2">
              <div className="font-arcade text-[8px] text-amber-300">5. TU PROGRESO</div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-[#140c28] p-2.5 rounded-xl border border-purple-900/60">
                  <div className="font-arcade text-[10px] text-amber-300">{totalEstrellas}/18</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Estrellas</div>
                </div>
                <div className="bg-[#140c28] p-2.5 rounded-xl border border-purple-900/60">
                  <div className="font-arcade text-[10px] text-cyan-300">
                    {islasConquistadas}/6
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Misiones</div>
                </div>
                <div className="bg-[#140c28] p-2.5 rounded-xl border border-purple-900/60">
                  <div className="font-arcade text-[10px] text-pink-300">
                    {cartasDesbloqueadas.length}/12
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Cartas</div>
                </div>
              </div>
            </div>

            <div className="pt-1 space-y-2">
              <button
                type="button"
                onClick={() => {
                  setMenuDerAbierto(false);
                  setPanelDocenteAbierto(true);
                }}
                className="w-full p-3 rounded-xl bg-slate-950 hover:bg-purple-950 border border-slate-700 hover:border-amber-400/60 flex items-center justify-between text-xs text-slate-300"
              >
                <span className="font-bold">6. 🎓 Perfil y Panel Docente</span>
                <span className="font-arcade text-[8px] text-amber-300">DOCENTE ▶</span>
              </button>

              {docenteSesion?.rol === 'super_admin' && (
                <button
                  type="button"
                  onClick={() => {
                    setMenuDerAbierto(false);
                    setSuperAdminAbierto(true);
                  }}
                  className="w-full p-3 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-600 flex items-center justify-between text-xs text-neutral-100"
                >
                  <span className="font-bold">
                    7. 🛠️ Modo Super-Admin ({docenteSesion.nombre_docente})
                  </span>
                  <span className="text-[10px] font-mono text-neutral-300">ADMIN ▶</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {vista === 'inicio' && (
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 pt-3 pb-10 flex flex-col justify-between relative">
          <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-4">
            <div className="flex flex-col items-center md:items-start z-20">
              <div className="px-3.5 py-1.5 rounded-full bg-[#140c28]/92 border border-amber-300/80 font-arcade text-[8px] sm:text-[9px] text-amber-300 tracking-wider shadow-md">
                ★ ACADEMIA INTERACTIVA DE MATEMÁTICA OLÍMPICA ★
              </div>

              <div className="-mt-4 h-[175px] pt-0 overflow-hidden flex items-start justify-center">
                <img
                  src="/gurilab_2.svg"
                  alt="guriLAB"
                  className="-mt-4 h-[380px] w-auto object-contain brightness-0 invert drop-shadow-[0_4px_18px_rgba(20,12,40,0.65)]"
                />
              </div>

              <button
                onClick={irAGalaxia}
                className="btn-arcade mt-2 py-3.5 px-5 sm:px-6 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-400 to-amber-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 font-arcade text-[9px] sm:text-[10px] shadow-2xl border-2 border-amber-100 flex items-center gap-2.5"
              >
                <span>🚀 COMENZAR AVENTURA POR LAS ESTACIONES</span>
                <span>▶</span>
              </button>
            </div>

            <div className="w-full max-w-xs sm:max-w-sm bg-[#140c28]/90 backdrop-blur-md border-2 border-cyan-400/70 rounded-2xl p-3.5 sm:p-4 text-left space-y-2.5 shadow-xl z-20">
              <div className="flex items-center justify-between border-b border-purple-700/80 pb-1.5">
                <span className="font-arcade text-[8px] text-cyan-300">
                  🛰️ ¿QUÉ ES GURILAB?
                </span>
                <span className="font-arcade text-[8px] text-amber-300">
                  AVATAR: {nombreVisibleNino.toUpperCase()}
                </span>
              </div>

              <p className="text-[11px] sm:text-xs text-slate-100 leading-relaxed">
                Un espacio interactivo para dominar la{' '}
                <strong className="text-cyan-300">Geometría</strong>, el{' '}
                <strong className="text-purple-300">Álgebra</strong>, el{' '}
                <strong className="text-pink-300">Conteo</strong>, los{' '}
                <strong className="text-emerald-300">Patrones</strong>, las{' '}
                <strong className="text-amber-300">Proporciones</strong> y lo{' '}
                <strong className="text-sky-300">Numérico</strong>: aprendé los conceptos con
                esquemas visuales, entrená con ejercicios paso a paso, consultale a Gauss sobre el
                tema y conquistá las misiones de cada estación.
              </p>

              <p className="text-[11px] text-emerald-200 leading-snug bg-emerald-950/65 border border-emerald-400/40 rounded-xl px-2.5 py-2">
                Siempre te va a acompañar <strong>Gauss</strong>, tu ayudante robot, con contexto
                del tema en el que estés trabajando.
              </p>

              <div className="pt-0.5 flex items-center justify-between text-[11px] text-slate-200">
                <button
                  type="button"
                  onClick={() => setModalCuentaAbierto(true)}
                  className="hover:text-amber-300 font-bold transition-colors"
                >
                  {perfilExplorador ? `🧑‍🚀 Cuenta: @${perfilExplorador.username}` : '🔑 Guardar mi progreso'}
                </button>
                <button
                  type="button"
                  onClick={() => setMenuDerAbierto(true)}
                  className="hover:text-cyan-300 font-bold transition-colors"
                >
                  🎭 Elegir avatar ({AVATARES_NINO.length})
                </button>
              </div>
            </div>
          </div>

          <div className="min-h-[300px] sm:min-h-[340px] pointer-events-none" />
        </main>
      )}

      {vista === 'galaxia' && (
        <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-4 py-5 flex flex-col gap-5 pb-24">
          <div className="panel-arcade p-4 sm:p-5 flex flex-col lg:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="flex flex-col items-center flex-shrink-0">
                <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 font-arcade text-[7px] mb-1">
                  {nombreVisibleNino.toUpperCase()}
                </span>
                <AvatarNinoSprite id={avatarNino} className="w-14 h-14 animate-float" />
              </div>
              <div>
                <div className="font-arcade text-[9px] text-amber-300 mb-1">
                  ESTACIONES OLÍMPICAS • NIVEL {gradoSeleccionado}
                </div>
                <h2 className="text-lg sm:text-2xl font-bold text-white">
                  ¿A qué estación viajamos hoy, {nombreVisibleNino}?
                </h2>
                <p className="text-xs sm:text-sm text-slate-200 mt-0.5">
                  Cada estación corresponde a un tema (más la Estación Olímpica) y tiene sus
                  misiones con <strong>Teoría</strong>, <strong>Entrenamiento</strong> y consultas
                  delimitadas a <strong>Gauss</strong>.
                </p>
              </div>
            </div>

            <button
              onClick={() => setVista('inicio')}
              className="btn-arcade px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-cyan-300 font-arcade text-[9px] border border-cyan-500/40"
            >
              ◀ INICIO
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-8 panel-arcade p-3 sm:p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between mb-2 px-1">
                <span className="font-arcade text-[9px] sm:text-[10px] text-cyan-300">
                  🌌 MAPA DE ESTACIONES • {mundosGalaxia.length} ESTACIONES (IA · IB · IC)
                </span>
                <span className="text-xs text-amber-200 font-semibold">
                  Hacé clic en una estación para explorar sus misiones
                </span>
              </div>

              <div className="w-full rounded-xl overflow-hidden border-2 border-purple-700/80 bg-[#0d071c]">
                <svg
                  viewBox="0 0 840 430"
                  className="w-full h-auto max-h-[430px] select-none pixel-art"
                >
                  <defs>
                    <radialGradient id="nebulaGlow" cx="50%" cy="50%" r="65%">
                      <stop offset="0%" stopColor="#311068" stopOpacity="0.85" />
                      <stop offset="60%" stopColor="#190b38" stopOpacity="0.92" />
                      <stop offset="100%" stopColor="#090414" stopOpacity="1" />
                    </radialGradient>
                  </defs>
                  <rect width="840" height="430" fill="url(#nebulaGlow)" />

                  <g>
                    <rect x="60" y="45" width="4" height="4" fill="#FFF" className="anim-star-1" />
                    <rect x="210" y="65" width="4" height="4" fill="#FDE047" className="anim-star-2" />
                    <rect x="390" y="38" width="4" height="4" fill="#67E8F9" className="anim-star-1" />
                    <rect x="520" y="210" width="4" height="4" fill="#FFF" className="anim-star-2" />
                    <rect x="650" y="55" width="4" height="4" fill="#F472B6" className="anim-star-1" />
                    <rect x="780" y="355" width="4" height="4" fill="#FDE047" className="anim-star-2" />
                    <rect x="110" y="380" width="4" height="4" fill="#67E8F9" className="anim-star-1" />
                    <rect x="330" y="365" width="4" height="4" fill="#FFF" className="anim-star-2" />
                  </g>

                  {mundosGalaxia.slice(0, -1).map((orig, idx) => {
                    const dest = mundosGalaxia[idx + 1];
                    return (
                      <line
                        key={orig.id}
                        x1={orig.coords.x}
                        y1={orig.coords.y}
                        x2={dest.coords.x}
                        y2={dest.coords.y}
                        stroke={orig.disponible ? '#FACC15' : '#4c2d85'}
                        strokeWidth={orig.disponible ? '3' : '2'}
                        strokeDasharray="6 6"
                      />
                    );
                  })}

                  {mundosGalaxia.map((m) => {
                    const selected = mundoSeleccionado.id === m.id;
                    return (
                      <g
                        key={m.id}
                        transform={`translate(${m.coords.x}, ${m.coords.y})`}
                        className="cursor-pointer"
                        onClick={() => {
                          setMundoSeleccionadoId(m.id);
                          setMisionSeleccionadaId(m.misiones[0]?.id || null);
                        }}
                      >
                        {selected && (
                          <circle
                            r="42"
                            fill="none"
                            stroke="#FACC15"
                            strokeWidth="3"
                            strokeDasharray="6 4"
                            className="island-pulse"
                          />
                        )}

                        <ellipse
                          rx="36"
                          ry="11"
                          fill="none"
                          stroke={m.disponible ? m.color : '#475569'}
                          strokeWidth="2.5"
                          transform="rotate(-15)"
                          opacity="0.7"
                        />

                        <circle
                          r="24"
                          fill={m.disponible ? m.color : '#334155'}
                          stroke={selected ? '#FACC15' : '#140c28'}
                          strokeWidth="3"
                        />
                        <circle
                          cx="-6"
                          cy="-6"
                          r="7"
                          fill="#FFFFFF"
                          opacity={m.disponible ? '0.35' : '0.1'}
                        />

                        {!m.disponible && (
                          <text y="5" textAnchor="middle" fontSize="13">
                            🔒
                          </text>
                        )}

                        <rect
                          x="-82"
                          y="32"
                          width="164"
                          height="24"
                          rx="6"
                          fill={selected ? '#3b0764' : 'rgba(20, 12, 40, 0.94)'}
                          stroke={selected ? '#FACC15' : '#6d28d9'}
                          strokeWidth="2"
                        />
                        <text
                          y="48"
                          textAnchor="middle"
                          fill={m.disponible ? '#FFFFFF' : '#94A3B8'}
                          fontSize="10.5"
                          fontWeight="bold"
                        >
                          {m.nombre}
                        </text>
                      </g>
                    );
                  })}

                  <g
                    className="svg-smooth pixel-art"
                    transform={`translate(${mundoSeleccionado.coords.x - 46}, ${
                      mundoSeleccionado.coords.y - 54
                    })`}
                  >
                    <rect x="14" y="0" width="4" height="4" fill="#FDE047" />
                    <rect x="12" y="4" width="8" height="4" fill={avatarActualObj.colorNave} />
                    <rect x="10" y="8" width="12" height="14" fill={avatarActualObj.colorNave} />
                    <rect x="14" y="10" width="4" height="6" fill="#FFF" />
                    <rect x="4" y="14" width="6" height="8" fill="#F59E0B" />
                    <rect x="22" y="14" width="6" height="8" fill="#F59E0B" />
                    <rect x="12" y="22" width="8" height="3" fill="#475569" />
                    <rect x="12" y="25" width="8" height="4" fill="#FACC15" className="anim-thruster" />
                    <rect x="14" y="29" width="4" height="4" fill="#EF4444" className="anim-thruster" />
                  </g>
                </svg>
              </div>
            </div>

            <div className="lg:col-span-4 panel-arcade p-5 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span
                    className={`font-arcade text-[8px] px-2.5 py-1.5 rounded border ${
                      mundoSeleccionado.disponible
                        ? 'bg-emerald-950 text-emerald-300 border-emerald-400/50'
                        : 'bg-slate-900 text-slate-400 border-slate-700'
                    }`}
                  >
                    {mundoSeleccionado.badge}
                  </span>
                  <span className="font-arcade text-[9px] text-amber-300">
                    {mundoSeleccionado.disponible
                      ? `${totalEstrellas}/${mundoSeleccionado.estrellasMax} ★`
                      : `0/${mundoSeleccionado.estrellasMax} ★`}
                  </span>
                </div>

                <div>
                  <h3 className="text-xl sm:text-2xl font-bold text-white">
                    {mundoSeleccionado.nombre}
                  </h3>
                  <p className="text-xs font-bold text-cyan-300 mt-0.5">
                    {mundoSeleccionado.area}
                  </p>
                </div>

                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                  {misionActiva?.resumenTeorico || mundoSeleccionado.descripcion}
                </p>

                {misionActiva?.ejemploGuia && (
                  <div className="p-3 rounded-2xl bg-purple-950/60 border border-purple-500/40 text-xs text-purple-100">
                    <span className="font-arcade text-[8px] text-amber-300 block mb-1">
                      EJEMPLO GUÍA • {misionActiva.titulo.toUpperCase()}
                    </span>
                    {misionActiva.ejemploGuia}
                  </div>
                )}

                {mundoSeleccionado.misiones.length > 0 && (
                  <div className="p-3 rounded-2xl bg-slate-950/90 border border-purple-800/80 space-y-1.5">
                    <div className="font-arcade text-[8px] text-cyan-300">
                      MISIONES DE ESTA ESTACIÓN ({mundoSeleccionado.misiones.length})
                    </div>
                    <div className="space-y-1">
                      {mundoSeleccionado.misiones.map((mis) => {
                        const activa = misionActiva?.id === mis.id;
                        return (
                          <button
                            key={mis.id}
                            type="button"
                            onClick={() => setMisionSeleccionadaId(mis.id)}
                            className={`w-full text-left px-2.5 py-1.5 rounded-xl text-xs transition flex items-center justify-between ${
                              activa
                                ? 'bg-purple-900/90 text-amber-300 border border-amber-400/50 font-bold'
                                : 'text-slate-300 hover:bg-slate-900'
                            }`}
                          >
                            <span className="truncate">
                              {mis.orden}. {mis.titulo}
                            </span>
                            {mis.subtema && (
                              <span className="text-[10px] text-slate-400 ml-2 shrink-0">
                                {mis.niveles.join('/')}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="p-3.5 rounded-2xl bg-slate-950/90 border border-purple-800 space-y-2">
                  <div className="font-arcade text-[8px] text-amber-300">
                    ¿QUÉ HAY DENTRO DE CADA MISIÓN?
                  </div>
                  <ul className="text-xs text-slate-300 space-y-1.5">
                    <li>📘 <strong>Teoría y Esquemas:</strong> reglas y dibujos del tema.</li>
                    <li>🎯 <strong>Entrenamiento:</strong> ejercicios guiados antes de competir.</li>
                    <li>
                      🤖 <strong>Gauss con contexto del tema:</strong> consultas filtradas por tema.
                    </li>
                  </ul>
                </div>
              </div>

              {mundoSeleccionado.disponible ? (
                <div className="space-y-2.5 pt-4">
                  <button
                    onClick={() => irAMapaPlaneta(misionActiva?.id)}
                    className="btn-arcade w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 font-arcade text-[10px] sm:text-xs shadow-lg border-2 border-amber-200"
                  >
                    🗺️ ENTRAR AL MAPA DE MISIONES ▶
                  </button>

                  <button
                    onClick={() => irAEntrenar(misionActiva?.id)}
                    className="btn-arcade w-full py-3 px-4 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-arcade text-[9px] sm:text-[10px] border-2 border-cyan-200"
                  >
                    📘 TEORÍA Y ENTRENAMIENTO
                  </button>
                </div>
              ) : (
                <div className="pt-4">
                  <div className="w-full py-3.5 px-4 rounded-2xl bg-slate-950 border-2 border-slate-800 text-center font-arcade text-[9px] text-slate-400">
                    🔒 ESTACIÓN PREPARADA EN CATÁLOGO PARA PRÓXIMA VERSIÓN
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>
      )}

      {vista === 'entrenar' && (
        <ZonaEntrenamientoGeometria
          nombreJugador={nombreVisibleNino}
          ejerciciosDocente={ejerciciosEntrenamientoClase}
          onVolverInicio={() => setVista('galaxia')}
          onIrAventura={() => setVista('mapa')}
        />
      )}

      {vista === 'mapa' && (
        <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-4 py-5 flex flex-col gap-5 pb-24">
          <div className="panel-arcade p-4 sm:p-5 flex flex-col lg:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex flex-col items-center flex-shrink-0">
                <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 font-arcade text-[7px] mb-1">
                  {nombreVisibleNino.toUpperCase()}
                </span>
                <AvatarNinoSprite id={avatarNino} className="w-14 h-14 animate-float" />
              </div>
              <div>
                <div className="font-arcade text-[9px] text-amber-300 mb-1">
                  {mundoSeleccionado.nombre.toUpperCase()} • NIVEL {gradoSeleccionado}
                  {misionActiva ? ` • MISIÓN: ${misionActiva.titulo.toUpperCase()}` : ''}
                </div>
                <h2 className="text-lg sm:text-2xl font-bold text-white">
                  Mapa de Misiones Geométricas
                </h2>
                <p className="text-xs sm:text-sm text-slate-200 mt-1 max-w-2xl">
                  Elegí una misión para aterrizar junto a tu equipo o practicá primero en la Zona de
                  Teoría y Entrenamiento.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                onClick={irAGalaxia}
                className="btn-arcade px-3 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-purple-300 font-arcade text-[8px] border border-purple-500/50"
              >
                🌌 ESTACIONES
              </button>
              <button
                onClick={() => irAEntrenar(misionActiva?.id)}
                className="btn-arcade px-3.5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-arcade text-[8px]"
              >
                📘 TEORÍA Y ENTRENAMIENTO
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-8 panel-arcade p-3 sm:p-4 relative overflow-hidden flex flex-col justify-between">
              <div className="flex items-center justify-between mb-2 px-1">
                <span className="font-arcade text-[9px] sm:text-[10px] text-cyan-300">
                  🕹️ 6 MISIONES DEL PLANETA POLÍGONO
                </span>
                <span className="text-xs text-amber-200 font-semibold">
                  {totalEstrellas}/18 Estrellas • {islasConquistadas}/6 Conquistadas
                </span>
              </div>

              <div className="w-full rounded-xl overflow-hidden border-2 border-purple-700/80 bg-[#140c28]/80">
                <svg
                  viewBox="0 0 820 480"
                  className="w-full h-auto max-h-[480px] select-none pixel-art"
                >
                  <defs>
                    <linearGradient id="arcadeSky" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#140c28" stopOpacity="0.82" />
                      <stop offset="55%" stopColor="#25124a" stopOpacity="0.85" />
                      <stop offset="100%" stopColor="#3b186e" stopOpacity="0.90" />
                    </linearGradient>
                  </defs>
                  <rect width="820" height="480" fill="url(#arcadeSky)" />

                  <g>
                    <rect x="65" y="42" width="4" height="4" fill="#FFF" className="anim-star-1" />
                    <rect x="190" y="28" width="4" height="4" fill="#FDE047" className="anim-star-2" />
                    <rect x="330" y="55" width="4" height="4" fill="#FFF" className="anim-star-1" />
                    <rect x="490" y="34" width="4" height="4" fill="#67E8F9" className="anim-star-2" />
                    <rect x="640" y="48" width="4" height="4" fill="#FFF" className="anim-star-1" />
                    <rect x="760" y="30" width="4" height="4" fill="#FDE047" className="anim-star-2" />

                    <polygon points="0,432 130,315 260,432" fill="#2e1065" />
                    <polygon points="180,432 340,295 500,432" fill="#3b0764" />
                    <polygon points="410,432 580,310 750,432" fill="#2e1065" />
                    <polygon points="620,432 760,325 820,385 820,432" fill="#3b0764" />

                    <rect x="0" y="432" width="820" height="10" fill="#F59E0B" />
                    <rect x="0" y="442" width="820" height="18" fill="#D97706" />
                    <rect x="0" y="460" width="820" height="20" fill="#B45309" />
                  </g>

                  {ISLAS_POLIGONO.slice(0, -1).map((orig, i) => {
                    const dest = ISLAS_POLIGONO[i + 1];
                    const activa = isIslaAccesible(dest.id);
                    return (
                      <line
                        key={orig.id}
                        x1={orig.coords.x}
                        y1={orig.coords.y}
                        x2={dest.coords.x}
                        y2={dest.coords.y}
                        stroke={activa ? '#FACC15' : '#4c2d85'}
                        strokeWidth={activa ? '4' : '2'}
                        className={activa ? 'route-active' : undefined}
                        strokeDasharray={activa ? undefined : '6 6'}
                      />
                    );
                  })}

                  {ISLAS_POLIGONO.map((isla) => {
                    const prog = progresoIslas[isla.id];
                    const accesible = isIslaAccesible(isla.id);
                    const completada = prog.estrellas === 3;
                    const seleccionada = islaSeleccionadaId === isla.id;

                    const mainColor = completada ? '#10B981' : accesible ? '#3B82F6' : '#334155';
                    const topColor = completada ? '#34D399' : accesible ? '#60A5FA' : '#475569';
                    const baseColor = completada ? '#047857' : accesible ? '#1D4ED8' : '#1E293B';

                    return (
                      <g
                        key={isla.id}
                        transform={`translate(${isla.coords.x}, ${isla.coords.y})`}
                        className="cursor-pointer"
                        onClick={() => setIslaSeleccionadaId(isla.id)}
                      >
                        {(seleccionada || (accesible && !completada)) && (
                          <rect
                            x="-36"
                            y="-36"
                            width="72"
                            height="72"
                            rx="16"
                            fill="none"
                            stroke={seleccionada ? '#FACC15' : '#38BDF8'}
                            strokeWidth="3"
                            className="island-pulse"
                          />
                        )}
                        <rect
                          x="-26"
                          y="-22"
                          width="52"
                          height="48"
                          rx="10"
                          fill={baseColor}
                          stroke={seleccionada ? '#FACC15' : '#140c28'}
                          strokeWidth={seleccionada ? '3' : '2'}
                        />
                        <rect x="-24" y="-24" width="48" height="42" rx="8" fill={mainColor} />
                        <rect x="-20" y="-22" width="40" height="8" rx="4" fill={topColor} />
                        <text
                          y="6"
                          textAnchor="middle"
                          fill="#FFFFFF"
                          fontSize="12"
                          className="font-arcade"
                        >
                          {accesible ? `0${isla.id}` : '🔒'}
                        </text>
                        <rect
                          x="-82"
                          y="32"
                          width="164"
                          height="22"
                          rx="6"
                          fill={seleccionada ? '#3b0764' : 'rgba(20, 12, 40, 0.94)'}
                          stroke={seleccionada ? '#FACC15' : '#6d28d9'}
                          strokeWidth="2"
                        />
                        <text
                          y="47"
                          textAnchor="middle"
                          fill={accesible ? '#F8FAFC' : '#94A3B8'}
                          fontSize="11"
                          fontWeight="bold"
                        >
                          {isla.id}. {isla.nombre}
                        </text>
                        <text y="-32" textAnchor="middle" fontSize="13" fill="#FACC15">
                          {'★'.repeat(prog.estrellas) + '☆'.repeat(3 - prog.estrellas)}
                        </text>
                      </g>
                    );
                  })}

                  <g
                    className="svg-smooth pixel-art"
                    transform={`translate(${islaSeleccionada.coords.x - 48}, ${
                      islaSeleccionada.coords.y - 48
                    })`}
                  >
                    <rect x="14" y="0" width="4" height="4" fill="#FDE047" />
                    <rect x="12" y="4" width="8" height="4" fill={avatarActualObj.colorNave} />
                    <rect x="10" y="8" width="12" height="14" fill={avatarActualObj.colorNave} />
                    <rect x="14" y="10" width="4" height="6" fill="#FFF" />
                    <rect x="4" y="14" width="6" height="8" fill="#F59E0B" />
                    <rect x="22" y="14" width="6" height="8" fill="#F59E0B" />
                    <rect x="12" y="22" width="8" height="3" fill="#475569" />
                    <rect x="12" y="25" width="8" height="4" fill="#FACC15" className="anim-thruster" />
                    <rect x="14" y="29" width="4" height="4" fill="#EF4444" className="anim-thruster" />
                  </g>
                </svg>
              </div>
            </div>

            <div className="lg:col-span-4 panel-arcade p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="font-arcade text-[9px] px-2.5 py-1.5 rounded bg-purple-950 text-cyan-300 border border-cyan-400/40">
                    MISIÓN 0{islaSeleccionada.id} • {islaSeleccionada.codigo}
                  </span>
                  <span className="text-sm font-bold text-amber-300">
                    {'★'.repeat(progresoIslas[islaSeleccionada.id].estrellas) +
                      '☆'.repeat(3 - progresoIslas[islaSeleccionada.id].estrellas)}
                  </span>
                </div>

                <div className="flex items-center gap-3.5 mb-3 bg-slate-950/80 p-3 rounded-2xl border-2 border-purple-800/70">
                  <SpriteGuardian
                    id={islaSeleccionada.guardian}
                    className="w-16 h-16 flex-shrink-0 animate-float"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-arcade text-[8px] text-amber-300 uppercase">
                        Guardián de Misión
                      </span>
                      {codigosActivosDb.includes(islaSeleccionada.codigo) && (
                        <span className="text-[10px] font-bold text-emerald-400">● RAG DB</span>
                      )}
                    </div>
                    <h3 className="text-lg sm:text-xl font-bold text-white leading-tight mt-0.5">
                      {islaSeleccionada.nombre}
                    </h3>
                    <p className="text-xs text-cyan-300 font-semibold mt-0.5">
                      {islaSeleccionada.bloque}
                    </p>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed mb-4">
                  {islaSeleccionada.descripcion}
                </p>

                <div className="bg-slate-950/90 border-2 border-purple-800/60 rounded-2xl p-3.5 mb-4">
                  <div className="font-arcade text-[9px] text-amber-300 mb-2.5">
                    CARTAS HEURÍSTICAS DE LA MISIÓN:
                  </div>
                  <div className="space-y-2 text-xs">
                    {islaSeleccionada.cartas.map((c) => {
                      const desbloq = cartasDesbloqueadas.includes(c.id);
                      return (
                        <div
                          key={c.id}
                          className={`flex items-center justify-between p-2 rounded-xl ${
                            desbloq
                              ? 'bg-amber-500/20 border border-amber-400/50 text-amber-200'
                              : 'bg-slate-900 border border-purple-900/60 text-slate-400'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <SpriteIconoCarta id={c.icono} />
                            <span className="font-bold">{c.nombre}</span>
                          </div>
                          <span className="font-arcade text-[8px] px-1.5 py-0.5 rounded bg-slate-950 text-cyan-300">
                            {c.autor}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div>
                <button
                  disabled={!isIslaAccesible(islaSeleccionada.id)}
                  onClick={() => aterrizarEnIsla(islaSeleccionada.id)}
                  className="btn-arcade w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 font-arcade text-xs shadow-lg border-2 border-amber-200 flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <span>START MISIÓN 0{islaSeleccionada.id}</span>
                  <span>▶</span>
                </button>
              </div>
            </div>
          </div>
        </main>
      )}

      {vista === 'isla' && (
        <section className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-4 py-5 space-y-5 pb-24">
          <div className="panel-arcade p-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b-2 border-purple-900/80">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setVista('mapa')}
                  className="btn-arcade px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-cyan-300 font-arcade text-[9px] border-2 border-cyan-500/40"
                >
                  ◀ MISIONES
                </button>
                <SpriteGuardian id={islaActiva.guardian} className="w-11 h-11 flex-shrink-0" />
                <div>
                  <span className="font-arcade text-[9px] text-amber-300">
                    MISIÓN 0{islaActiva.id} • {islaActiva.codigo} • NIVEL {gradoSeleccionado}
                  </span>
                  <h2 className="text-base sm:text-xl font-bold text-white leading-tight">
                    {islaActiva.nombre}
                  </h2>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="font-arcade text-[9px] text-slate-300 hidden sm:inline">
                  ESTRELLAS:
                </span>
                <span className="px-3 py-1.5 rounded-xl bg-slate-950 border-2 border-amber-400/40 text-amber-300 font-bold text-sm">
                  {'★'.repeat(progresoIslas[islaActiva.id].estrellas) +
                    '☆'.repeat(3 - progresoIslas[islaActiva.id].estrellas)}
                </span>
              </div>
            </div>

            <div className="pt-3 flex items-center gap-2 overflow-x-auto pb-1">
              {[
                { num: 1, label: 'El Gancho' },
                { num: 2, label: 'El Taller (Base)' },
                { num: 3, label: 'Las 3 Miradas' },
                { num: 4, label: 'La Arena + Gauss' },
                { num: 5, label: 'Cofre Final' },
              ].map((st, idx) => {
                const active = etapaActual === st.num;
                const done = etapaActual > st.num;
                return (
                  <React.Fragment key={st.num}>
                    {idx > 0 && <span className="text-purple-400 font-bold">▶</span>}
                    <button
                      onClick={() => irAEtapa(st.num)}
                      className={`flex-shrink-0 flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                        active
                          ? 'bg-amber-400 text-slate-950 border-2 border-amber-200 shadow-md'
                          : done
                          ? 'bg-emerald-950/90 text-emerald-300 border-2 border-emerald-500/50'
                          : 'bg-slate-950 text-slate-400 border-2 border-purple-900/60 hover:border-purple-600'
                      }`}
                    >
                      <span
                        className={`w-6 h-6 rounded-lg flex items-center justify-center font-arcade text-[10px] ${
                          active
                            ? 'bg-slate-950 text-amber-300'
                            : done
                            ? 'bg-emerald-500 text-slate-950'
                            : 'bg-purple-950 text-slate-300'
                        }`}
                      >
                        {st.num}
                      </span>
                      <span>{st.label}</span>
                    </button>
                  </React.Fragment>
                );
              })}
            </div>
          </div>

          {etapaActual === 1 && (
            <div className="panel-arcade p-5 sm:p-7 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-arcade text-[9px] px-3 py-1.5 rounded bg-orange-500/20 text-amber-300 border border-amber-400/40">
                  STAGE 01/05 • EL DESAFÍO INICIAL
                </span>
                <span className="text-xs text-cyan-300 font-semibold">
                  Activá tu intuición antes de ver fórmulas
                </span>
              </div>

              <p className="text-base sm:text-lg text-slate-100 leading-relaxed">
                {islaActiva.etapa1.escena}
              </p>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-6 bg-[#140c28]/90 border-2 border-purple-800/80 rounded-2xl p-5 flex flex-col items-center justify-center">
                  <RenderEsquemaIsla id={islaActiva.id} />
                </div>

                <div className="lg:col-span-6 space-y-3.5">
                  <div className="p-3.5 rounded-2xl bg-purple-950/70 border-2 border-purple-500/40 flex gap-3 items-start">
                    <SpriteMira className="w-11 h-11 flex-shrink-0" />
                    <div>
                      <div className="font-arcade text-[9px] text-purple-300">MIRA DICE:</div>
                      <p className="text-sm text-slate-100 mt-1">
                        &ldquo;{islaActiva.etapa1.debateMira}&rdquo;
                      </p>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-teal-950/60 border-2 border-teal-500/40 flex gap-3 items-start">
                    <SpriteTito className="w-11 h-11 flex-shrink-0" />
                    <div>
                      <div className="font-arcade text-[9px] text-teal-300">TITO DUDA:</div>
                      <p className="text-sm text-slate-100 mt-1">
                        &ldquo;{islaActiva.etapa1.debateTito}&rdquo;
                      </p>
                    </div>
                  </div>

                  <div className="pt-1 space-y-2">
                    <div className="text-sm font-bold text-amber-300">
                      {islaActiva.etapa1.pregunta}
                    </div>
                    {islaActiva.etapa1.opciones.map((op) => (
                      <button
                        key={op.id}
                        onClick={() =>
                          setFbEtapa1({
                            ok: op.correcta,
                            texto: op.correcta
                              ? islaActiva.etapa1.feedbackOk
                              : islaActiva.etapa1.feedbackFail,
                          })
                        }
                        className="btn-arcade w-full p-3.5 rounded-xl bg-slate-950 hover:bg-purple-950/70 border-2 border-purple-800 hover:border-amber-400 text-left text-sm text-white font-semibold"
                      >
                        {op.texto}
                      </button>
                    ))}
                  </div>

                  {fbEtapa1 && (
                    <div
                      className={`p-4 rounded-xl text-sm leading-relaxed border-2 ${
                        fbEtapa1.ok
                          ? 'bg-emerald-950/85 border-emerald-400 text-emerald-200'
                          : 'bg-amber-950/85 border-amber-400 text-amber-200'
                      }`}
                    >
                      <strong>🤖 Gauss:</strong> {fbEtapa1.texto}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  onClick={() => irAEtapa(2)}
                  className="btn-arcade px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-arcade text-[10px] shadow-lg"
                >
                  STAGE 02: EL TALLER ▶
                </button>
              </div>
            </div>
          )}

          {etapaActual === 2 && (
            <div className="panel-arcade p-5 sm:p-7 space-y-5">
              <span className="font-arcade text-[9px] px-3 py-1.5 rounded bg-blue-500/20 text-cyan-300 border border-cyan-400/40">
                STAGE 02/05 • EL TALLER (BASE CURRICULAR 6.º ANEP)
              </span>

              <div className="p-5 rounded-2xl bg-slate-950/90 border-2 border-cyan-500/40">
                <h3 className="text-lg font-bold text-cyan-300 mb-2">📘 Idea Clave del Taller</h3>
                <p className="text-base text-slate-100 leading-relaxed">
                  {islaActiva.etapa2.concepto}
                </p>
              </div>

              <div className="p-5 sm:p-6 rounded-2xl bg-amber-950/40 border-2 border-amber-400/50 space-y-4">
                <div className="flex items-center gap-2 text-amber-300 font-arcade text-[9px]">
                  <SpriteIconoCarta id="fuego" />
                  <span>{islaActiva.etapa2.trampaTitulo}</span>
                </div>
                <h4 className="text-lg sm:text-xl font-bold text-white">
                  {islaActiva.etapa2.trampaPregunta}
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {islaActiva.etapa2.trampaOpciones.map((op, idx) => (
                    <button
                      key={idx}
                      onClick={() => setFbEtapa2({ ok: op.correcta, texto: op.feedback })}
                      className="btn-arcade p-4 rounded-xl bg-slate-950 hover:bg-purple-950/60 border-2 border-purple-800 hover:border-amber-400 text-left text-sm font-semibold text-white"
                    >
                      {op.texto}
                    </button>
                  ))}
                </div>

                {fbEtapa2 && (
                  <div
                    className={`p-4 rounded-xl text-sm leading-relaxed border-2 ${
                      fbEtapa2.ok
                        ? 'bg-emerald-950/85 border-emerald-400 text-emerald-200'
                        : 'bg-rose-950/85 border-rose-400 text-rose-200'
                    }`}
                  >
                    {fbEtapa2.texto}
                  </div>
                )}
              </div>

              <div className="flex justify-between pt-2">
                <button
                  onClick={() => irAEtapa(1)}
                  className="font-arcade text-[10px] text-slate-300 hover:text-white"
                >
                  ◀ STAGE 01
                </button>
                <button
                  onClick={() => irAEtapa(3)}
                  className="btn-arcade px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-arcade text-[10px] shadow-lg"
                >
                  STAGE 03: LAS 3 MIRADAS ▶
                </button>
              </div>
            </div>
          )}

          {etapaActual === 3 && (
            <div className="panel-arcade p-5 sm:p-7 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-arcade text-[9px] px-3 py-1.5 rounded bg-purple-500/20 text-purple-300 border border-purple-400/40">
                  STAGE 03/05 • CAJA DE HERRAMIENTAS (NIVEL {gradoSeleccionado})
                </span>
                <span className="font-arcade text-[9px] text-amber-300 bg-amber-500/20 px-3 py-1.5 rounded border border-amber-400/50">
                  ¡+2 CARTAS DESBLOQUEADAS!
                </span>
              </div>

              <h3 className="text-2xl font-bold text-white">Tres formas de pensar esta misión</h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-purple-950/65 border-2 border-purple-500/50 space-y-2.5">
                  <div className="flex items-center gap-3">
                    <SpriteMira className="w-12 h-12 flex-shrink-0" />
                    <div>
                      <div className="font-arcade text-[8px] text-purple-300">MIRADA VISUAL</div>
                      <div className="font-bold text-white">MIRA</div>
                    </div>
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed">
                    {islaActiva.etapa3.miraDesc}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-teal-950/65 border-2 border-teal-500/50 space-y-2.5">
                  <div className="flex items-center gap-3">
                    <SpriteTito className="w-12 h-12 flex-shrink-0" />
                    <div>
                      <div className="font-arcade text-[8px] text-teal-300">MIRADA NUMÉRICA</div>
                      <div className="font-bold text-white">TITO</div>
                    </div>
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed">
                    {islaActiva.etapa3.titoDesc}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-pink-950/60 border-2 border-pink-500/50 space-y-2.5">
                  <div className="flex items-center gap-3">
                    <SpriteLia className="w-12 h-12 flex-shrink-0" />
                    <div>
                      <div className="font-arcade text-[8px] text-pink-300">MIRADA LÓGICA</div>
                      <div className="font-bold text-white">LÍA</div>
                    </div>
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed">
                    {islaActiva.etapa3.liaDesc}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {islaActiva.cartas.map((c) => (
                  <div
                    key={c.id}
                    className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/20 to-purple-900/40 border-2 border-amber-400/60 flex items-start gap-3"
                  >
                    <SpriteIconoCarta id={c.icono} />
                    <div>
                      <div className="font-arcade text-[8px] text-amber-300">
                        NUEVA CARTA • {c.autor}
                      </div>
                      <div className="font-bold text-white text-base mt-0.5">{c.nombre}</div>
                      <p className="text-xs text-slate-200 mt-1">{c.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-between pt-2">
                <button
                  onClick={() => irAEtapa(2)}
                  className="font-arcade text-[10px] text-slate-300 hover:text-white"
                >
                  ◀ STAGE 02
                </button>
                <button
                  onClick={() => irAEtapa(4)}
                  className="btn-arcade px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-arcade text-[10px] shadow-lg"
                >
                  STAGE 04: LA ARENA ▶
                </button>
              </div>
            </div>
          )}

          {etapaActual === 4 && (
            <div className="panel-arcade p-5 sm:p-7 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-arcade text-[9px] px-3 py-1.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-400/40">
                  STAGE 04/05 • LA ARENA DE DESAFÍOS (3 ESTRELLAS)
                </span>
                <span className="text-xs text-amber-200 font-semibold">
                  Superá los 3 niveles para conquistar la misión
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {islaActiva.arena.map((p, idx) => {
                  const n = idx + 1;
                  const resuelto = progresoIslas[islaActiva.id].nivelesResueltos[idx];
                  const activo = nivelArenaActual === n;
                  return (
                    <button
                      key={n}
                      onClick={() => cambiarNivelArena(n)}
                      className={`btn-arcade p-3.5 rounded-2xl border-2 text-left transition-all ${
                        activo
                          ? 'bg-purple-900/75 border-amber-400 shadow-md'
                          : 'bg-slate-950/90 border-purple-900/60 hover:border-purple-600'
                      }`}
                    >
                      <div className="flex items-center justify-between font-arcade text-[8px] mb-1.5">
                        <span
                          className={
                            n === 1
                              ? 'text-sky-300'
                              : n === 2
                              ? 'text-amber-300'
                              : 'text-pink-300'
                          }
                        >
                          {n === 1
                            ? '★ NIVEL 1 • BASE'
                            : n === 2
                            ? `★★ NIVEL 2 • ${gradoSeleccionado}`
                            : '★★★ NIVEL 3 • JEFE'}
                        </span>
                        <span className="text-xs">{resuelto ? '✅' : '⚪'}</span>
                      </div>
                      <div className="font-bold text-white text-sm truncate">
                        {p.titulo.split(': ')[1] || p.titulo}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-6 bg-[#140c28]/90 border-2 border-purple-800/80 rounded-2xl p-5 flex flex-col justify-between space-y-4">
                  <div>
                    <h3 className="text-lg font-bold text-white mb-2">{probActual.titulo}</h3>
                    <p className="text-sm sm:text-base text-slate-100 leading-relaxed mb-4">
                      {probActual.enunciado}
                    </p>
                    <div className="bg-slate-950 border-2 border-purple-900/70 rounded-xl p-4 flex items-center justify-center min-h-[165px]">
                      <RenderEsquemaArena tipo={probActual.svgTipo} />
                    </div>
                  </div>

                  <div className="space-y-3 pt-2 border-t-2 border-purple-900/60">
                    <label className="block text-xs font-bold text-amber-300">
                      Tu respuesta ({probActual.unidad}):
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        step="any"
                        value={respuestaArena}
                        onChange={(e) => setRespuestaArena(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && comprobarArena()}
                        placeholder="Escribí el número..."
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border-2 border-purple-700 focus:border-amber-400 focus:outline-none text-white font-bold text-base"
                      />
                      <button
                        onClick={comprobarArena}
                        disabled={cargandoGauss}
                        className="btn-arcade px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-arcade text-[10px] flex-shrink-0 disabled:opacity-50"
                      >
                        ENVIAR
                      </button>
                    </div>

                    {nivelArenaActual === 3 && (
                      <div>
                        <label className="block text-xs font-bold text-pink-300 mb-1">
                          ✍️ Justificación obligatoria (explicá cómo lo pensaste):
                        </label>
                        <textarea
                          rows={2}
                          value={justificacionArena}
                          onChange={(e) => setJustificacionArena(e.target.value)}
                          placeholder="Explicá en tus palabras cómo llegaste al resultado..."
                          className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border-2 border-pink-500/50 focus:border-pink-400 focus:outline-none text-xs sm:text-sm text-white"
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div className="lg:col-span-6 bg-slate-950/95 border-2 border-cyan-500/50 rounded-2xl flex flex-col h-[435px] overflow-hidden">
                  <div className="bg-cyan-950/90 px-4 py-3 border-b-2 border-cyan-500/40 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <SpriteGauss mood={cargandoGauss ? 'thinking' : 'happy'} className="w-9 h-9" />
                      <div>
                        <div className="font-arcade text-[10px] text-white">GAUSS • TUTOR IA</div>
                        <div className="text-[11px] text-cyan-300">
                          Contexto: {misionActiva?.contextoGauss.temaNombre || 'Geometría'} • Nivel{' '}
                          {gradoSeleccionado}
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={pedirPistaArena}
                      className="btn-arcade flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs"
                    >
                      <SpriteIconoCarta id="rayo" />
                      <span>Pista ({pistasUsadas[arenaKey] || 0}/2)</span>
                    </button>
                  </div>

                  <div className="flex-1 p-4 overflow-y-auto chat-scroll space-y-3">
                    {(chatHistorial[arenaKey] || []).map((m, idx) =>
                      m.autor === 'gauss' ? (
                        <div key={idx} className="flex items-start gap-2.5">
                          <SpriteGauss mood={m.mood || 'happy'} className="w-8 h-8 flex-shrink-0" />
                          <div className="bg-slate-900 border-2 border-cyan-500/40 rounded-2xl rounded-tl-none px-3.5 py-2.5 text-sm text-slate-100 leading-relaxed">
                            {m.texto}
                          </div>
                        </div>
                      ) : (
                        <div key={idx} className="flex justify-end">
                          <div className="bg-amber-400 text-slate-950 font-bold rounded-2xl rounded-tr-none px-3.5 py-2 text-sm max-w-[82%]">
                            {m.texto}
                          </div>
                        </div>
                      )
                    )}
                    {cargandoGauss && (
                      <div className="flex items-center gap-2.5 text-xs text-cyan-300">
                        <SpriteGauss mood="thinking" className="w-8 h-8 animate-pulse" />
                        <span>Gauss está consultando el contexto del tema...</span>
                      </div>
                    )}
                    <div ref={chatEndRef} />
                  </div>

                  <div className="p-3 bg-[#140c28] border-t-2 border-purple-900/70 flex gap-2">
                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && enviarChatGauss()}
                      placeholder="Preguntale a Gauss sobre este tema..."
                      className="flex-1 px-3.5 py-2 rounded-xl bg-slate-950 border-2 border-purple-800 focus:border-cyan-400 focus:outline-none text-sm text-white"
                    />
                    <button
                      onClick={enviarChatGauss}
                      disabled={cargandoGauss}
                      className="btn-arcade px-3.5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-arcade text-[9px] disabled:opacity-50"
                    >
                      OK
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex justify-between pt-2">
                <button
                  onClick={() => irAEtapa(3)}
                  className="font-arcade text-[10px] text-slate-300 hover:text-white"
                >
                  ◀ STAGE 03
                </button>
                <button
                  onClick={() => irAEtapa(5)}
                  className="btn-arcade px-5 py-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-arcade text-[10px] shadow-lg"
                >
                  STAGE 05: COFRE FINAL ▶
                </button>
              </div>
            </div>
          )}

          {etapaActual === 5 && (
            <div className="panel-arcade p-6 sm:p-8 text-center space-y-6">
              <span className="font-arcade text-[9px] px-3 py-1.5 rounded bg-amber-500/20 text-amber-300 border border-amber-400/50">
                STAGE 05/05 • COFRE DE RECOMPENSAS
              </span>

              <div className="max-w-xl mx-auto space-y-2">
                <SpriteGuardian
                  id={islaActiva.guardian}
                  className="w-16 h-16 mx-auto animate-float"
                />
                <h3 className="text-2xl sm:text-3xl font-bold text-white">
                  {progresoIslas[islaActiva.id].estrellas === 3
                    ? `¡Conquistaste ${islaActiva.nombre}!`
                    : `Resumen de ${islaActiva.nombre}`}
                </h3>
                <p className="text-amber-300 font-bold text-lg">
                  Monedas Estelares ganadas:{' '}
                  {'★'.repeat(progresoIslas[islaActiva.id].estrellas) +
                    '☆'.repeat(3 - progresoIslas[islaActiva.id].estrellas)}{' '}
                  ({progresoIslas[islaActiva.id].estrellas}/3)
                </p>
              </div>

              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <button
                  onClick={() => setVista('mapa')}
                  className="btn-arcade px-6 py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-arcade text-xs shadow-lg border-2 border-amber-200"
                >
                  VOLVER AL MAPA DE MISIONES ▶
                </button>
                <button
                  onClick={() => irAEtapa(4)}
                  className="btn-arcade px-5 py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-cyan-300 font-arcade text-[10px] border-2 border-cyan-500/40"
                >
                  SEGUIR EN LA ARENA
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {modalAbierto === 'mazo' && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="panel-arcade max-w-4xl w-full p-6 sm:p-7 my-8">
            <div className="flex items-center justify-between mb-4">
              <div>
                <span className="font-arcade text-[9px] text-amber-300">
                  COLECCIÓN DE ESTRATEGIAS
                </span>
                <h3 className="text-2xl font-bold text-white mt-0.5">
                  Mazo Heurístico del Planeta Polígono
                </h3>
              </div>
              <button
                onClick={() => setModalAbierto(null)}
                className="w-10 h-10 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-300 font-arcade text-xs border-2 border-purple-700"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 max-h-[60vh] overflow-y-auto chat-scroll pr-1">
              {ISLAS_POLIGONO.flatMap((isla) =>
                isla.cartas.map((c) => {
                  const desbloq = cartasDesbloqueadas.includes(c.id);
                  return desbloq ? (
                    <div
                      key={c.id}
                      className="p-4 rounded-2xl bg-gradient-to-br from-amber-500/20 to-slate-950 border-2 border-amber-400/60 flex items-start gap-3"
                    >
                      <SpriteIconoCarta id={c.icono} />
                      <div>
                        <div className="font-arcade text-[8px] text-amber-300 mb-1">
                          {c.autor} • {isla.nombre}
                        </div>
                        <div className="font-bold text-white text-sm">{c.nombre}</div>
                        <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">{c.desc}</p>
                      </div>
                    </div>
                  ) : (
                    <div
                      key={c.id}
                      className="p-4 rounded-2xl bg-slate-950/90 border-2 border-dashed border-purple-900/70 opacity-60"
                    >
                      <div className="font-arcade text-[8px] text-slate-500 mb-1">
                        🔒 {isla.nombre}
                      </div>
                      <div className="font-bold text-slate-400 text-sm">{c.nombre}</div>
                      <p className="text-xs text-slate-500 mt-1">
                        Visitá la Etapa 3 de {isla.nombre} para desbloquearla.
                      </p>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      <ModalCuentaExplorador
        abierto={modalCuentaAbierto}
        onCerrar={() => setModalCuentaAbierto(false)}
        perfilActual={perfilExplorador}
        onLoginExitoso={handleLoginExitoso}
        onLogout={handleLogout}
        progresoLocal={progresoIslas}
        cartasLocales={cartasDesbloqueadas}
        avatarActual={avatarNino}
        islaActivaId={islaActiva?.id}
        temaActivo={islaActiva?.nombre}
      />

      {panelDocenteAbierto && (
        <PanelDocente
          docenteActual={docenteSesion}
          onLoginDocente={handleSesionDocente}
          ejerciciosExternos={repositorioGlobal}
          onChangeEjerciciosExternos={setRepositorioGlobal}
          onCerrar={() => setPanelDocenteAbierto(false)}
        />
      )}

      {superAdminAbierto && docenteSesion?.rol === 'super_admin' && (
        <PanelSuperAdmin
          adminNombre={docenteSesion.nombre_docente || 'CeciliaP'}
          adminId={docenteSesion.id}
          ejerciciosExternos={repositorioGlobal}
          onChangeEjerciciosExternos={setRepositorioGlobal}
          clasesExternas={clasesDocente}
          onCerrar={() => setSuperAdminAbierto(false)}
        />
      )}
    </div>
  );
}

function AvatarNinoSprite({
  id,
  className = 'w-12 h-12',
}: {
  id: AvatarNinoId;
  className?: string;
}) {
  switch (id) {
    case 'guri_estelar':
      return (
        <svg viewBox="0 0 16 16" className={`${className} pixel-art`}>
          <rect x="4" y="1" width="8" height="3" fill="#EC4899" />
          <rect x="3" y="3" width="10" height="2" fill="#FFFFFF" />
          <rect x="4" y="5" width="8" height="5" fill="#FDE68A" />
          <rect x="5" y="6" width="2" height="2" fill="#0F172A" />
          <rect x="9" y="6" width="2" height="2" fill="#0F172A" />
          <rect x="4" y="10" width="8" height="4" fill="#FACC15" />
          <rect x="7" y="11" width="2" height="2" fill="#38BDF8" />
          <rect x="4" y="14" width="3" height="2" fill="#0284C7" />
          <rect x="9" y="14" width="3" height="2" fill="#0284C7" />
        </svg>
      );
    case 'poli_bicho':
      return (
        <svg viewBox="0 0 16 16" className={`${className} pixel-art`}>
          <rect x="7" y="1" width="2" height="2" fill="#FACC15" />
          <rect x="5" y="3" width="6" height="2" fill="#38BDF8" />
          <rect x="3" y="5" width="10" height="4" fill="#0284C7" />
          <rect x="5" y="6" width="2" height="2" fill="#FFF" />
          <rect x="9" y="6" width="2" height="2" fill="#FFF" />
          <rect x="4" y="9" width="8" height="4" fill="#38BDF8" />
          <rect x="5" y="13" width="2" height="2" fill="#FACC15" />
          <rect x="9" y="13" width="2" height="2" fill="#FACC15" />
        </svg>
      );
    case 'buho_sabio':
      return (
        <svg viewBox="0 0 16 16" className={`${className} pixel-art`}>
          <rect x="3" y="2" width="2" height="2" fill="#A78BFA" />
          <rect x="11" y="2" width="2" height="2" fill="#A78BFA" />
          <rect x="3" y="4" width="10" height="8" fill="#7C3AED" />
          <rect x="4" y="5" width="3" height="3" fill="#FFF" />
          <rect x="9" y="5" width="3" height="3" fill="#FFF" />
          <rect x="5" y="6" width="1" height="1" fill="#0F172A" />
          <rect x="10" y="6" width="1" height="1" fill="#0F172A" />
          <rect x="7" y="8" width="2" height="2" fill="#FACC15" />
          <rect x="5" y="12" width="2" height="2" fill="#F59E0B" />
          <rect x="9" y="12" width="2" height="2" fill="#F59E0B" />
        </svg>
      );
    case 'zorro_agil':
      return (
        <svg viewBox="0 0 16 16" className={`${className} pixel-art`}>
          <rect x="3" y="2" width="2" height="3" fill="#EA580C" />
          <rect x="11" y="2" width="2" height="3" fill="#EA580C" />
          <rect x="3" y="5" width="10" height="5" fill="#F97316" />
          <rect x="4" y="8" width="8" height="2" fill="#FFF" />
          <rect x="5" y="6" width="2" height="2" fill="#0F172A" />
          <rect x="9" y="6" width="2" height="2" fill="#0F172A" />
          <rect x="4" y="10" width="8" height="4" fill="#EA580C" />
          <rect x="4" y="14" width="3" height="2" fill="#1E293B" />
          <rect x="9" y="14" width="3" height="2" fill="#1E293B" />
        </svg>
      );
    case 'dragon_prisma':
      return (
        <svg viewBox="0 0 16 16" className={`${className} pixel-art`}>
          <rect x="6" y="1" width="4" height="2" fill="#FACC15" />
          <rect x="4" y="3" width="8" height="6" fill="#EC4899" />
          <rect x="5" y="5" width="2" height="2" fill="#FDE047" />
          <rect x="9" y="5" width="2" height="2" fill="#FDE047" />
          <rect x="2" y="8" width="2" height="4" fill="#F9A8D4" />
          <rect x="12" y="8" width="2" height="4" fill="#F9A8D4" />
          <rect x="4" y="9" width="8" height="5" fill="#DB2777" />
          <rect x="4" y="14" width="3" height="2" fill="#FACC15" />
          <rect x="9" y="14" width="3" height="2" fill="#FACC15" />
        </svg>
      );
    case 'cubo_bot':
      return (
        <svg viewBox="0 0 16 16" className={`${className} pixel-art`}>
          <rect x="7" y="1" width="2" height="2" fill="#FACC15" />
          <rect x="3" y="3" width="10" height="8" fill="#0D9488" />
          <rect x="4" y="4" width="8" height="6" fill="#14B8A6" />
          <rect x="5" y="6" width="2" height="2" fill="#FEF08A" />
          <rect x="9" y="6" width="2" height="2" fill="#FEF08A" />
          <rect x="5" y="11" width="6" height="3" fill="#0F766E" />
          <rect x="4" y="14" width="3" height="2" fill="#2DD4BF" />
          <rect x="9" y="14" width="3" height="2" fill="#2DD4BF" />
        </svg>
      );
    case 'cadete_tito':
      return (
        <svg viewBox="0 0 16 16" className={`${className} pixel-art`}>
          <rect x="4" y="1" width="8" height="3" fill="#FACC15" />
          <rect x="4" y="4" width="8" height="6" fill="#FDBA74" />
          <rect x="5" y="6" width="2" height="2" fill="#1E3A8A" />
          <rect x="9" y="6" width="2" height="2" fill="#1E3A8A" />
          <rect x="4" y="10" width="8" height="4" fill="#2563EB" />
          <rect x="4" y="14" width="3" height="2" fill="#1E293B" />
          <rect x="9" y="14" width="3" height="2" fill="#1E293B" />
        </svg>
      );
    case 'exploradora_mira':
      return (
        <svg viewBox="0 0 16 16" className={`${className} pixel-art`}>
          <rect x="3" y="1" width="10" height="4" fill="#14B8A6" />
          <rect x="4" y="4" width="8" height="6" fill="#FDE68A" />
          <rect x="5" y="6" width="2" height="2" fill="#0F766E" />
          <rect x="9" y="6" width="2" height="2" fill="#0F766E" />
          <rect x="4" y="10" width="8" height="4" fill="#FB7185" />
          <rect x="4" y="14" width="3" height="2" fill="#1D4ED8" />
          <rect x="9" y="14" width="3" height="2" fill="#1D4ED8" />
        </svg>
      );
    case 'detective_lia':
      return (
        <svg viewBox="0 0 16 16" className={`${className} pixel-art`}>
          <rect x="3" y="1" width="10" height="3" fill="#0F172A" />
          <rect x="4" y="3" width="8" height="1" fill="#FACC15" />
          <rect x="4" y="4" width="8" height="6" fill="#FDBA74" />
          <rect x="5" y="6" width="2" height="2" fill="#0F172A" />
          <rect x="9" y="6" width="2" height="2" fill="#0F172A" />
          <rect x="4" y="10" width="8" height="4" fill="#A855F7" />
          <rect x="4" y="14" width="3" height="2" fill="#15803D" />
          <rect x="9" y="14" width="3" height="2" fill="#15803D" />
        </svg>
      );
    case 'mini_gauss':
    default:
      return (
        <svg viewBox="0 0 16 16" className={`${className} pixel-art`}>
          <rect x="7" y="1" width="2" height="2" fill="#34D399" />
          <rect x="3" y="3" width="10" height="8" fill="#F59E0B" />
          <rect x="4" y="5" width="8" height="5" fill="#064E3B" />
          <rect x="5" y="6" width="2" height="2" fill="#34D399" />
          <rect x="9" y="6" width="2" height="2" fill="#34D399" />
          <rect x="5" y="11" width="6" height="3" fill="#D97706" />
          <rect x="6" y="14" width="4" height="2" fill="#34D399" />
        </svg>
      );
  }
}

function RenderEsquemaIsla({ id }: { id: number }) {
  switch (id) {
    case 1:
      return (
        <svg viewBox="0 0 320 200" className="w-full max-w-sm h-auto">
          <polygon points="160,22 75,175 245,175" fill="rgba(56,189,248,0.18)" stroke="#38BDF8" strokeWidth="3" />
          <text x="160" y="58" textAnchor="middle" fill="#67E8F9" fontSize="14" fontWeight="bold">40°</text>
          <text x="102" y="163" textAnchor="middle" fill="#E879F9" fontSize="14" fontWeight="bold">?</text>
          <text x="218" y="163" textAnchor="middle" fill="#E879F9" fontSize="14" fontWeight="bold">?</text>
        </svg>
      );
    case 2:
      return (
        <svg viewBox="0 0 340 200" className="w-full max-w-sm h-auto">
          <polygon points="65,28 130,28 130,72 205,72 205,116 275,116 275,165 65,165" fill="rgba(16,185,129,0.22)" stroke="#34D399" strokeWidth="3" />
          <text x="42" y="102" fill="#67E8F9" fontSize="13" fontWeight="bold">6 m</text>
          <text x="170" y="188" textAnchor="middle" fill="#67E8F9" fontSize="13" fontWeight="bold">10 m</text>
        </svg>
      );
    case 3:
      return (
        <svg viewBox="0 0 340 185" className="w-full max-w-sm h-auto">
          <polygon points="45,150 125,150 85,32" fill="rgba(245,158,11,0.25)" stroke="#FBBF24" strokeWidth="2.5" />
          <polygon points="155,150 235,150 295,32" fill="rgba(16,185,129,0.25)" stroke="#34D399" strokeWidth="2.5" />
        </svg>
      );
    case 4:
      return (
        <svg viewBox="0 0 320 180" className="w-full max-w-sm h-auto">
          <path d="M95,28 L215,28 A60,60 0 0,1 215,148 L95,148 A60,60 0 0,0 95,28 Z" fill="rgba(168,85,247,0.24)" stroke="#C084FC" strokeWidth="3" />
        </svg>
      );
    case 5:
      return (
        <svg viewBox="0 0 320 170" className="w-full max-w-sm h-auto">
          <rect x="65" y="22" width="120" height="120" fill="rgba(56,189,248,0.15)" stroke="#38BDF8" strokeWidth="2.5" />
          <circle cx="100" cy="58" r="6" fill="#FACC15" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 280 180" className="w-full max-w-xs h-auto">
          <polygon points="140,22 215,62 140,102 65,62" fill="rgba(56,189,248,0.38)" stroke="#38BDF8" strokeWidth="2" />
          <polygon points="65,62 140,102 140,172 65,132" fill="rgba(2,132,199,0.48)" stroke="#38BDF8" strokeWidth="2" />
          <polygon points="140,102 215,62 215,132 140,172" fill="rgba(3,105,161,0.58)" stroke="#38BDF8" strokeWidth="2" />
        </svg>
      );
  }
}

function RenderEsquemaArena({ tipo }: { tipo: string }) {
  return (
    <svg viewBox="0 0 220 140" className="w-48 h-auto">
      <polygon points="110,18 40,120 180,120" fill="rgba(56,189,248,0.22)" stroke="#38BDF8" strokeWidth="2.5" />
      <text x="110" y="95" textAnchor="middle" fill="#FDE047" fontSize="11" fontWeight="bold">
        Desafío {tipo}
      </text>
    </svg>
  );
}