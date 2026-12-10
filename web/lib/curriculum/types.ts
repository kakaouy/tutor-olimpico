// web/lib/curriculum/types.ts
import type { GuardianId, IconoCartaId } from '@/components/ArcadeSprites';

export type TopicKey =
  | 'geometry'
  | 'patterns'
  | 'counting'
  | 'proportions'
  | 'number_theory'
  | 'algebra'
  | 'olympiad';

export type DestinationKind =
  | 'planet'
  | 'nebula'
  | 'constellation'
  | 'asteroid'
  | 'cluster'
  | 'station';

export type SvgVisualGeometria =
  | 'poligonos_clasif'
  | 'angulos_tipos'
  | 'triangulo_180'
  | 'triangulo_isosceles'
  | 'perimetro_rect'
  | 'perimetro_escalera'
  | 'area_rect'
  | 'area_triangulo'
  | 'area_compuesta'
  | 'cubo_3d';

export interface ReglaRapida {
  id: string;
  titulo: string;
  pregunta: string;
  regla: string;
  ejemplo: string;
}

export interface EjercicioEntrenamiento {
  id: string;
  enunciado: string;
  tipo: 'numero' | 'opcion';
  opciones?: string[];
  respuestaCorrecta: number | string;
  unidad?: string;
  pistaRapida: string;
  explicacionPasoAPaso: string;
  svgVisual?: SvgVisualGeometria;
}

export interface SkillModulo {
  id: string;
  codigo: string;
  titulo: string;
  nivelDificultad: 'Inicial' | 'Intermedio' | 'Olímpico';
  resumenConcepto: string;
  propiedadesClave: string[];
  ejemploResuelto: {
    problema: string;
    pasos: string[];
    resultado: string;
  };
  reglasRapidas: ReglaRapida[];
  ejercicios: EjercicioEntrenamiento[];
}

export interface ModuloTematico {
  id: string;
  numero: string;
  titulo: string;
  descripcion: string;
  skills: SkillModulo[];
}

export interface CartaData {
  id: string;
  nombre: string;
  autor: string;
  icono: IconoCartaId;
  desc: string;
}

export interface ProblemaArenaData {
  nivel: number;
  titulo: string;
  enunciado: string;
  respuesta: number;
  unidad: string;
  trampas: Record<number, string>;
  pistas: string[];
  svgTipo: string;
}

export interface IslaData {
  id: number;
  codigo: string;
  nombre: string;
  bloque: string;
  guardian: GuardianId;
  coords: { x: number; y: number };
  descripcion: string;
  cartas: CartaData[];
  etapa1: {
    escena: string;
    debateMira: string;
    debateTito: string;
    pregunta: string;
    opciones: { id: string; texto: string; correcta: boolean }[];
    feedbackOk: string;
    feedbackFail: string;
  };
  etapa2: {
    concepto: string;
    trampaTitulo: string;
    trampaPregunta: string;
    trampaOpciones: { texto: string; correcta: boolean; feedback: string }[];
  };
  etapa3: {
    miraDesc: string;
    titoDesc: string;
    liaDesc: string;
  };
  arena: ProblemaArenaData[];
}

export interface DestinoGalaxiaModulo {
  id: string;              // ej. 'planeta-poligono'
  slug: string;            // ej. 'planeta-poligono'
  topicKey: TopicKey;      // 'geometry' | 'patterns' | 'counting' | 'proportions' | 'number_theory' | 'algebra' | 'olympiad'
  kind: DestinationKind;
  nombreMistico: string;   // ej. 'Planeta Polígono'
  subtituloTema: string;   // ej. 'Geometría y Razonamiento Espacial'
  descripcion: string;
  mapCoords: { x: number; y: number };
  habilitado: boolean;
  modulosTematicos: ModuloTematico[];
  islas: IslaData[];
}