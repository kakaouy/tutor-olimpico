// web/lib/curriculum/registry.ts
import { planetaPoligonoModulo } from './modulos/planetaPoligono';
import type { DestinoGalaxiaModulo, TopicKey } from './types';

// Plantillas base para los demás módulos (puedes mover cada uno a su archivo en ./modulos/)
const nebulosaPatronesModulo: DestinoGalaxiaModulo = {
  id: 'nebulosa-patrones',
  slug: 'nebulosa-patrones',
  topicKey: 'patterns',
  kind: 'nebula',
  nombreMistico: 'Nebulosa Patrones',
  subtituloTema: 'Patrones, Sucesiones y Regularidades',
  descripcion: 'Secuencias numéricas y visuales, regularidades, paridad y reglas ocultas.',
  mapCoords: { x: 265, y: 180 },
  habilitado: false,
  modulosTematicos: [],
  islas: [],
};

const constelacionConteoModulo: DestinoGalaxiaModulo = {
  id: 'constelacion-conteo',
  slug: 'constelacion-conteo',
  topicKey: 'counting',
  kind: 'constellation',
  nombreMistico: 'Constelación Conteo',
  subtituloTema: 'Conteo Sistemático y Combinatoria',
  descripcion: 'Conteo ordenado sin olvidar ni repetir casos, caminos, combinaciones y palomar.',
  mapCoords: { x: 410, y: 340 },
  habilitado: false,
  modulosTematicos: [],
  islas: [],
};

const asteroideProporcionModulo: DestinoGalaxiaModulo = {
  id: 'asteroide-proporcion',
  slug: 'asteroide-proporcion',
  topicKey: 'proportions',
  kind: 'asteroid',
  nombreMistico: 'Asteroide Proporción',
  subtituloTema: 'Razones, Proporciones y Escalas',
  descripcion: 'Relaciones proporcionales, recetas, escalas, repartos y porcentajes intuitivos.',
  mapCoords: { x: 470, y: 210 },
  habilitado: false,
  modulosTematicos: [],
  islas: [],
};

const cumuloNumericoModulo: DestinoGalaxiaModulo = {
  id: 'cumulo-numerico',
  slug: 'cumulo-numerico',
  topicKey: 'number_theory',
  kind: 'cluster',
  nombreMistico: 'Cúmulo Numérico',
  subtituloTema: 'Numería, Divisibilidad y Propiedades',
  descripcion: 'Sistemas de numeración, múltiplos, divisores, restos, primos y cifras.',
  mapCoords: { x: 560, y: 330 },
  habilitado: false,
  modulosTematicos: [],
  islas: [],
};

const estacionAlgebraModulo: DestinoGalaxiaModulo = {
  id: 'estacion-algebra',
  slug: 'estacion-algebra',
  topicKey: 'algebra',
  kind: 'station',
  nombreMistico: 'Nexo Álgebra',
  subtituloTema: 'Expresiones, Incógnitas y Relaciones',
  descripcion: 'Balanzas, valores desconocidos, generalización con símbolos y ecuaciones iniciales.',
  mapCoords: { x: 640, y: 220 },
  habilitado: false,
  modulosTematicos: [],
  islas: [],
};

const estacionOlimpicaOmegaModulo: DestinoGalaxiaModulo = {
  id: 'estacion-olimpica-omega',
  slug: 'estacion-olimpica-omega',
  topicKey: 'olympiad',
  kind: 'station',
  nombreMistico: 'Estación Olímpica Omega',
  subtituloTema: 'Desafíos Integradores y Estrategia Olímpica',
  descripcion: 'Problemas combinados, razonamiento lógico y pruebas tipo olimpíada.',
  mapCoords: { x: 730, y: 140 },
  habilitado: false,
  modulosTematicos: [],
  islas: [],
};

export const TODOS_LOS_DESTINOS: DestinoGalaxiaModulo[] = [
  planetaPoligonoModulo,
  nebulosaPatronesModulo,
  constelacionConteoModulo,
  asteroideProporcionModulo,
  cumuloNumericoModulo,
  estacionAlgebraModulo,
  estacionOlimpicaOmegaModulo,
];

export const DESTINOS_ACTIVOS: DestinoGalaxiaModulo[] = TODOS_LOS_DESTINOS.filter(
  (dest) => dest.habilitado
);

export function obtenerDestinoPorId(id: string): DestinoGalaxiaModulo | undefined {
  return TODOS_LOS_DESTINOS.find((d) => d.id === id || d.slug === id);
}

export function obtenerDestinoPorTema(topicKey: TopicKey): DestinoGalaxiaModulo | undefined {
  return TODOS_LOS_DESTINOS.find((d) => d.topicKey === topicKey);
}