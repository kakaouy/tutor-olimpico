// web/lib/curriculum/modulos/planetaPoligono.ts
import { MODULOS_GEOMETRIA } from '@/lib/geometriaCurriculum';
import { ISLAS_POLIGONO } from '@/lib/planetaPoligonoData';
import type { DestinoGalaxiaModulo } from '../types';

export const planetaPoligonoModulo: DestinoGalaxiaModulo = {
  id: 'planeta-poligono',
  slug: 'planeta-poligono',
  topicKey: 'geometry',
  kind: 'planet',
  nombreMistico: 'Planeta Polígono',
  subtituloTema: 'Geometría y Razonamiento Espacial',
  descripcion:
    'Ángulos, perímetros escalonados, áreas por descomposición, círculos y cuerpos 3D.',
  mapCoords: { x: 140, y: 310 },
  habilitado: true,
  modulosTematicos: MODULOS_GEOMETRIA,
  islas: ISLAS_POLIGONO,
};