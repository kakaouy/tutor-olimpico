import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface CartaHeuristica {
  id: string;
  personaje: string;
  titulo: string;
  descripcion: string;
}

export interface ProblemaArena {
  nivel: number;
  titulo: string;
  enunciado: string;
  respuesta_correcta: number;
  unidad: string;
  trampas_comunes: { valor: number; diagnostico: string }[];
  pistas: string[];
}

export interface CapsulaContenido {
  id: string;
  planeta: string;
  bloque: number;
  orden: number;
  titulo: string;
  subtitulo: string;
  guardian_sprite: string;
  pedagogia: {
    grado_referencia: string;
    concepto_anep: string;
    error_aristas: string;
  };
  gancho: {
    escena: string;
    narrativa: string;
    pregunta_detonante: string;
  };
  taller_exploracion: {
    objetivo: string;
    widget: string;
    parametros_iniciales: {
      angulo_alfa: number;
      mostrar_transportador: boolean;
      mostrar_arco_llano: boolean;
    };
    consignas: string[];
    descubrimiento_clave: string;
  };
  cartas_heuristicas: CartaHeuristica[];
  arena_problemas: ProblemaArena[];
  cierre_justificacion: {
    consigna_final: string;
    criterios_rubrica: string[];
    respuesta_modelo: string;
  };
}

export interface PerfilExplorador {
  id: string;
  username: string;
  apodo_juego: string;
  nombre_nino?: string | null;
  edad?: number | null;
  grado_escolar?: string | null;
  nivel_olimpiada: 'IA' | 'IB' | 'IC';
  avatar_id: string;
  escuela_colegio?: string | null;
  departamento_ciudad?: string | null;
  nombre_tutor?: string | null;
  email_tutor?: string | null;
  telefono_tutor?: string | null;
  racha_dias?: number;
}

export interface ResumenEstadisticasExplorador {
  totalIntentos: number;
  aciertos: number;
  tasaAcierto: number;
  porTema: Record<string, { total: number; aciertos: number }>;
  ultimosIntentos: {
    tema: string;
    pregunta_titulo: string | null;
    respuesta_enviada: string;
    es_correcta: boolean;
    pistas_pedidas: number;
    created_at: string;
  }[];
}