export type ModoAsignacionClase = 'entrenamiento' | 'olimpiada';

export type NivelOlimpiadaEscolar = 'IA' | 'IB' | 'IC';

export type TemaSlugBase =
  | 'numerico'
  | 'algebra'
  | 'patrones'
  | 'conteo'
  | 'proporciones'
  | 'geometria'
  | 'olimpica';

export interface ContextoGaussMision {
  temaSlug: string;
  temaNombre: string;
  subtema?: string;
  niveles: NivelOlimpiadaEscolar[];
  focoPedagogico: string;
  /** Clave o filtro de metadatos listo para usar al consultar el RAG del tema */
  ragFiltroTema: string;
}

export interface MisionSubmodulo {
  id: string;
  estacionId: string;
  temaSlug: string;
  titulo: string;
  subtema?: string;
  niveles: NivelOlimpiadaEscolar[];
  orden: number;
  resumenTeorico: string;
  ejemploGuia: string;
  contextoGauss: ContextoGaussMision;
}

export interface EstacionModulo {
  id: string;
  slug: string;
  nombre: string;
  /** Nombre canónico del tema en el repositorio (un tema por estación) */
  temaRepositorio: string;
  subtemas: string[];
  niveles: NivelOlimpiadaEscolar[];
  orden: number;
  activa: boolean;
  esOlimpica?: boolean;
  misiones: MisionSubmodulo[];
}

export interface RespuestaEjercicio {
  valor: string;
  unidad?: string;
}

export interface EjercicioRepositorio {
  id: string;
  tema: string;
  subtema?: string;
  nivelOlimpiada?: NivelOlimpiadaEscolar | string;
  estacionId?: string;
  misionId?: string;
  titulo: string;
  enunciado: string;
  respuesta: string;
  unidad?: string;
  /** Lista opcional cuando el ejercicio tiene más de una respuesta */
  respuestas?: RespuestaEjercicio[];
  /** Solución principal paso a paso */
  solucionExplicada: string;
  /** Estrategia o camino alternativo de resolución */
  solucionAlternativa?: string;
  /** Pistas socráticas para Gauss */
  pistas: string[];
  /** Esquema SVG generado con ConstructorGeometrico / EditorFigurasGeometria o pegado */
  svgCode?: string;
  /** Metadatos del repositorio compartido */
  esBase: boolean;
  autorDocente: string;
  creadoEn: string;
}

export interface AsignacionClaseItem {
  ejercicioId: string;
  modo: ModoAsignacionClase;
  /** Opcional: si es para olimpiada/misión, puede vincularse a una isla/estación específica */
  islaId?: number;
  estacionId?: string;
  misionId?: string;
  orden: number;
}

export interface ClaseDocente {
  id: string;
  nombre: string;
  codigoVinculacion: string;
  docenteNombre: string;
  alumnosVinculados: string[];
  asignaciones: AsignacionClaseItem[];
}

const KEY_REPOSITORIO = 'gurilab_repositorio_global_v2';
const KEY_CLASES = 'gurilab_clases_docentes_v2';
const KEY_CATALOGO_ESTACIONES = 'gurilab_catalogo_estaciones_v1';

function crearContextoGauss(params: {
  temaSlug: string;
  temaNombre: string;
  subtema?: string;
  niveles: NivelOlimpiadaEscolar[];
  focoPedagogico: string;
}): ContextoGaussMision {
  return {
    temaSlug: params.temaSlug,
    temaNombre: params.temaNombre,
    subtema: params.subtema,
    niveles: params.niveles,
    focoPedagogico: params.focoPedagogico,
    ragFiltroTema: params.temaSlug,
  };
}

function leerArrayDesdeStorage<T extends { id?: unknown }>(
  key: string,
  fallback: T[],
  guardaItem?: (item: unknown) => item is T
): T[] {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return fallback;
    if (guardaItem) {
      const validos = parsed.filter(guardaItem);
      return validos.length > 0 ? validos : fallback;
    }
    return parsed as T[];
  } catch {
    return fallback;
  }
}

function esObjetoConId(item: unknown): item is { id: string } {
  return (
    typeof item === 'object' &&
    item !== null &&
    'id' in item &&
    typeof (item as { id?: unknown }).id === 'string' &&
    (item as { id: string }).id.trim().length > 0
  );
}

function esEstacionValida(item: unknown): item is EstacionModulo {
  if (!esObjetoConId(item)) return false;
  const est = item as Partial<EstacionModulo>;
  return (
    typeof est.nombre === 'string' &&
    typeof est.temaRepositorio === 'string' &&
    Array.isArray(est.misiones)
  );
}

function esEjercicioValido(item: unknown): item is EjercicioRepositorio {
  if (!esObjetoConId(item)) return false;
  const ej = item as Partial<EjercicioRepositorio>;
  return (
    typeof ej.tema === 'string' &&
    typeof ej.titulo === 'string' &&
    typeof ej.enunciado === 'string' &&
    typeof ej.respuesta === 'string'
  );
}

function esClaseValida(item: unknown): item is ClaseDocente {
  if (!esObjetoConId(item)) return false;
  const cl = item as Partial<ClaseDocente>;
  return (
    typeof cl.nombre === 'string' &&
    typeof cl.codigoVinculacion === 'string' &&
    Array.isArray(cl.alumnosVinculados) &&
    Array.isArray(cl.asignaciones)
  );
}

export const ESTACIONES_INICIALES: EstacionModulo[] = [
  {
    id: 'est-numerico',
    slug: 'numerico',
    nombre: 'Estación Numérica',
    temaRepositorio: 'Numérico',
    subtemas: [
      'Valor posicional y descomposición',
      'Paridad, múltiplos y divisores',
      'Criterios y restos',
      'Números capicúas y especiales',
    ],
    niveles: ['IA', 'IB', 'IC'],
    orden: 1,
    activa: true,
    misiones: [
      {
        id: 'mis-num-1',
        estacionId: 'est-numerico',
        temaSlug: 'numerico',
        titulo: 'Cifras, posición y capicúas',
        subtema: 'Valor posicional y descomposición',
        niveles: ['IA', 'IB', 'IC'],
        orden: 1,
        resumenTeorico:
          'Cada dígito vale según el lugar que ocupa (unidades, decenas, centenas, miles). Cambiar el orden de las cifras o armar números con restricciones cambia su valor.',
        ejemploGuia:
          'Con las cifras 2, 5 y 8 sin repetir, el mayor número de 3 cifras es 852 y el menor es 258.',
        contextoGauss: crearContextoGauss({
          temaSlug: 'numerico',
          temaNombre: 'Numérico',
          subtema: 'Valor posicional y descomposición',
          niveles: ['IA', 'IB', 'IC'],
          focoPedagogico: 'Guiar con valor posicional y pruebas ordenadas sin dar la respuesta directa.',
        }),
      },
      {
        id: 'mis-num-2',
        estacionId: 'est-numerico',
        temaSlug: 'numerico',
        titulo: 'Paridad, divisores y restos',
        subtema: 'Paridad, múltiplos y divisores',
        niveles: ['IA', 'IB', 'IC'],
        orden: 2,
        resumenTeorico:
          'Analizar si un número es par o impar, qué múltiplos comparte o qué resto deja al dividir ayuda a descartar casos rápidos.',
        ejemploGuia:
          'Si repartís 29 caramelos en bolsas de 4, hacés 7 bolsas completas (28) y sobra 1 de resto.',
        contextoGauss: crearContextoGauss({
          temaSlug: 'numerico',
          temaNombre: 'Numérico',
          subtema: 'Paridad, múltiplos y divisores',
          niveles: ['IA', 'IB', 'IC'],
          focoPedagogico: 'Ayudar a usar paridad, múltiplos y división con resto.',
        }),
      },
      {
        id: 'mis-num-3',
        estacionId: 'est-numerico',
        temaSlug: 'numerico',
        titulo: 'Retos numéricos y criterios',
        subtema: 'Criterios y restos',
        niveles: ['IB', 'IC'],
        orden: 3,
        resumenTeorico:
          'Combinar condiciones de divisibilidad y cifras permite acotar el conjunto de números posibles hasta dar con el buscado.',
        ejemploGuia:
          'Si buscamos un número par entre 20 y 30, probamos 20 (suma 2), 22 (suma 4), 24 (suma 6), 26 (suma 8) y 28 (suma 10).',
        contextoGauss: crearContextoGauss({
          temaSlug: 'numerico',
          temaNombre: 'Numérico',
          subtema: 'Criterios y restos',
          niveles: ['IB', 'IC'],
          focoPedagogico: 'Promover filtrado por condiciones paso a paso.',
        }),
      },
    ],
  },
  {
    id: 'est-algebra',
    slug: 'algebra',
    nombre: 'Estación de Álgebra',
    temaRepositorio: 'Álgebra',
    subtemas: [
      'Balanzas y equivalencias',
      'Criptoaritmética',
      'Ecuaciones y valores desconocidos',
      'Problemas de edades',
    ],
    niveles: ['IA', 'IB', 'IC'],
    orden: 2,
    activa: true,
    misiones: [
      {
        id: 'mis-alg-1',
        estacionId: 'est-algebra',
        temaSlug: 'algebra',
        titulo: 'Balanzas y valores ocultos',
        subtema: 'Balanzas y equivalencias',
        niveles: ['IA', 'IB', 'IC'],
        orden: 1,
        resumenTeorico:
          'Una balanza en equilibrio representa una igualdad: si quitás o agregás lo mismo en ambos lados, el equilibrio se mantiene.',
        ejemploGuia:
          'Si 2 manzanas pesan igual que 6 ciruelas, cada manzana equivale a 3 ciruelas.',
        contextoGauss: crearContextoGauss({
          temaSlug: 'algebra',
          temaNombre: 'Álgebra',
          subtema: 'Balanzas y equivalencias',
          niveles: ['IA', 'IB', 'IC'],
          focoPedagogico: 'Usar equivalencias y compensaciones visuales.',
        }),
      },
      {
        id: 'mis-alg-2',
        estacionId: 'est-algebra',
        temaSlug: 'algebra',
        titulo: 'Criptoaritmética y ecuaciones',
        subtema: 'Criptoaritmética',
        niveles: ['IB', 'IC'],
        orden: 2,
        resumenTeorico:
          'Cuando símbolos o letras representan dígitos o números desconocidos, las unidades y las llevadas dan pistas clave.',
        ejemploGuia:
          'Si A + A = 14, el valor de A es 7.',
        contextoGauss: crearContextoGauss({
          temaSlug: 'algebra',
          temaNombre: 'Álgebra',
          subtema: 'Criptoaritmética',
          niveles: ['IB', 'IC'],
          focoPedagogico: 'Guiar por unidades, llevadas y sustitución ordenada.',
        }),
      },
      {
        id: 'mis-alg-3',
        estacionId: 'est-algebra',
        temaSlug: 'algebra',
        titulo: 'Edades y relaciones',
        subtema: 'Problemas de edades',
        niveles: ['IB', 'IC'],
        orden: 3,
        resumenTeorico:
          'Con el paso de los años, la edad de cada persona aumenta en la misma cantidad, por lo que la diferencia de edades entre dos personas no cambia.',
        ejemploGuia:
          'Si hoy tenés 10 años y tu hermano 7, la diferencia es 3 años; dentro de 5 años tendréis 15 y 12, y la diferencia sigue siendo 3.',
        contextoGauss: crearContextoGauss({
          temaSlug: 'algebra',
          temaNombre: 'Álgebra',
          subtema: 'Problemas de edades',
          niveles: ['IB', 'IC'],
          focoPedagogico: 'Recordar invariantes como la diferencia de edades.',
        }),
      },
    ],
  },
  {
    id: 'est-patrones',
    slug: 'patrones',
    nombre: 'Estación de Patrones',
    temaRepositorio: 'Patrones',
    subtemas: [
      'Secuencias visuales',
      'Secuencias numéricas',
      'Ciclos y periodicidad',
      'Generalización y sumas',
    ],
    niveles: ['IA', 'IB', 'IC'],
    orden: 3,
    activa: true,
    misiones: [
      {
        id: 'mis-pat-1',
        estacionId: 'est-patrones',
        temaSlug: 'patrones',
        titulo: 'Secuencias visuales y numéricas',
        subtema: 'Secuencias numéricas',
        niveles: ['IA', 'IB', 'IC'],
        orden: 1,
        resumenTeorico:
          'Observá cómo cambia cada paso respecto al anterior: ¿se suma siempre lo mismo, se multiplica o alterna reglas?',
        ejemploGuia:
          'En 3, 7, 11, 15..., cada paso suma 4, así que el siguiente es 19.',
        contextoGauss: crearContextoGauss({
          temaSlug: 'patrones',
          temaNombre: 'Patrones',
          subtema: 'Secuencias numéricas',
          niveles: ['IA', 'IB', 'IC'],
          focoPedagogico: 'Pedir que detecten diferencias o reglas paso a paso.',
        }),
      },
      {
        id: 'mis-pat-2',
        estacionId: 'est-patrones',
        temaSlug: 'patrones',
        titulo: 'Ciclos y repeticiones',
        subtema: 'Ciclos y periodicidad',
        niveles: ['IA', 'IB', 'IC'],
        orden: 2,
        resumenTeorico:
          'Cuando una secuencia de figuras, colores o letras se repite cada k pasos, el resto al dividir por k indica en qué lugar del ciclo caés.',
        ejemploGuia:
          'Si un ciclo de 3 colores (rojo, azul, verde) se repite, el resto al dividir el número de paso entre 3 determina el color.',
        contextoGauss: crearContextoGauss({
          temaSlug: 'patrones',
          temaNombre: 'Patrones',
          subtema: 'Ciclos y periodicidad',
          niveles: ['IA', 'IB', 'IC'],
          focoPedagogico: 'Orientar a encontrar la longitud del ciclo y el resto.',
        }),
      },
      {
        id: 'mis-pat-3',
        estacionId: 'est-patrones',
        temaSlug: 'patrones',
        titulo: 'Términos lejanos y reglas',
        subtema: 'Generalización y sumas',
        niveles: ['IB', 'IC'],
        orden: 3,
        resumenTeorico:
          'Para llegar lejos sin contar uno por uno, buscá una regla general o agrupá términos que sumen lo mismo.',
        ejemploGuia:
          'Al sumar números consecutivos desde 1 hasta n, agrupar extremos opuestos facilita el cálculo.',
        contextoGauss: crearContextoGauss({
          temaSlug: 'patrones',
          temaNombre: 'Patrones',
          subtema: 'Generalización y sumas',
          niveles: ['IB', 'IC'],
          focoPedagogico: 'Ayudar a construir generalizaciones a partir de casos chicos.',
        }),
      },
    ],
  },
  {
    id: 'est-conteo',
    slug: 'conteo',
    nombre: 'Estación de Conteo',
    temaRepositorio: 'Conteo',
    subtemas: [
      'Listas y casos ordenados',
      'Diagramas de árbol y combinaciones',
      'Conteo en figuras y tableros',
      'Caminos y posibilidades',
    ],
    niveles: ['IA', 'IB', 'IC'],
    orden: 4,
    activa: true,
    misiones: [
      {
        id: 'mis-con-1',
        estacionId: 'est-conteo',
        temaSlug: 'conteo',
        titulo: 'Listas y casos ordenados',
        subtema: 'Listas y casos ordenados',
        niveles: ['IA', 'IB', 'IC'],
        orden: 1,
        resumenTeorico:
          'Contar con orden evita olvidar opciones o contar dos veces la misma. Fijá un criterio de orden (por ejemplo, de menor a mayor).',
        ejemploGuia:
          'Para formar pares distintos con {1, 2, 3}, listá primero los que empiezan con 1, luego con 2 y finalmente con 3.',
        contextoGauss: crearContextoGauss({
          temaSlug: 'conteo',
          temaNombre: 'Conteo',
          subtema: 'Listas y casos ordenados',
          niveles: ['IA', 'IB', 'IC'],
          focoPedagogico: 'Fomentar un orden sistemático para evitar duplicados u omisiones.',
        }),
      },
      {
        id: 'mis-con-2',
        estacionId: 'est-conteo',
        temaSlug: 'conteo',
        titulo: 'Árboles y posibilidades',
        subtema: 'Diagramas de árbol y combinaciones',
        niveles: ['IA', 'IB', 'IC'],
        orden: 2,
        resumenTeorico:
          'Si cada elección independiente tiene un número fijo de opciones, podés ramificar en un árbol o multiplicar las opciones de cada paso.',
        ejemploGuia:
          'Con 3 remeras y 2 pantalones combinables, hay 3 × 2 = 6 conjuntos distintos.',
        contextoGauss: crearContextoGauss({
          temaSlug: 'conteo',
          temaNombre: 'Conteo',
          subtema: 'Diagramas de árbol y combinaciones',
          niveles: ['IA', 'IB', 'IC'],
          focoPedagogico: 'Guiar entre ramificar o multiplicar etapas independientes.',
        }),
      },
      {
        id: 'mis-con-3',
        estacionId: 'est-conteo',
        temaSlug: 'conteo',
        titulo: 'Contar figuras y caminos',
        subtema: 'Conteo en figuras y tableros',
        niveles: ['IB', 'IC'],
        orden: 3,
        resumenTeorico:
          'Al contar triángulos, segmentos o rectángulos dentro de una figura, separá por tamaño (de 1 pieza, de 2 piezas, etc.).',
        ejemploGuia:
          'En un segmento dividido en 2 partes consecutivas, hay 2 segmentos simples y 1 segmento total (3 en total).',
        contextoGauss: crearContextoGauss({
          temaSlug: 'conteo',
          temaNombre: 'Conteo',
          subtema: 'Conteo en figuras y tableros',
          niveles: ['IB', 'IC'],
          focoPedagogico: 'Separar por tamaño o tipo de figura para contar sin errores.',
        }),
      },
    ],
  },
  {
    id: 'est-proporciones',
    slug: 'proporciones',
    nombre: 'Estación de Proporciones',
    temaRepositorio: 'Proporciones',
    subtemas: [
      'Razones y escalas',
      'Proporcionalidad directa',
      'Fracciones y porcentajes simples',
      'Comparación de razones',
    ],
    niveles: ['IA', 'IB', 'IC'],
    orden: 5,
    activa: true,
    misiones: [
      {
        id: 'mis-pro-1',
        estacionId: 'est-proporciones',
        temaSlug: 'proporciones',
        titulo: 'Escalas y medidas',
        subtema: 'Razones y escalas',
        niveles: ['IA', 'IB', 'IC'],
        orden: 1,
        resumenTeorico:
          'Una escala o razón compara dos cantidades: si una se multiplica por un factor, la otra cambia en la misma proporción directa.',
        ejemploGuia:
          'Si 1 cm en un plano representa 5 m reales, 4 cm representan 20 m.',
        contextoGauss: crearContextoGauss({
          temaSlug: 'proporciones',
          temaNombre: 'Proporciones',
          subtema: 'Razones y escalas',
          niveles: ['IA', 'IB', 'IC'],
          focoPedagogico: 'Ayudar a identificar la relación unitaria o el factor de escala.',
        }),
      },
      {
        id: 'mis-pro-2',
        estacionId: 'est-proporciones',
        temaSlug: 'proporciones',
        titulo: 'Repartos y reglas de tres',
        subtema: 'Proporcionalidad directa',
        niveles: ['IB', 'IC'],
        orden: 2,
        resumenTeorico:
          'Calcular primero cuánto corresponde a 1 unidad (reducción a la unidad) suele ser más claro y seguro que aplicar fórmulas mecánicas.',
        ejemploGuia:
          'Si 3 entradas cuestan $300, cada entrada cuesta $100, así que 5 entradas cuestan $500.',
        contextoGauss: crearContextoGauss({
          temaSlug: 'proporciones',
          temaNombre: 'Proporciones',
          subtema: 'Proporcionalidad directa',
          niveles: ['IB', 'IC'],
          focoPedagogico: 'Priorizar el valor unitario y la verificación de proporcionalidad.',
        }),
      },
      {
        id: 'mis-pro-3',
        estacionId: 'est-proporciones',
        temaSlug: 'proporciones',
        titulo: 'Fracciones y comparaciones',
        subtema: 'Fracciones y porcentajes simples',
        niveles: ['IB', 'IC'],
        orden: 3,
        resumenTeorico:
          'Una fracción indica parte de un todo: asegurate de tener claro cuál es el entero de referencia antes de sumar o comparar.',
        ejemploGuia:
          'La mitad de 80 es 40; un cuarto de 80 es 20.',
        contextoGauss: crearContextoGauss({
          temaSlug: 'proporciones',
          temaNombre: 'Proporciones',
          subtema: 'Fracciones y porcentajes simples',
          niveles: ['IB', 'IC'],
          focoPedagogico: 'Aclarar siempre el total de referencia.',
        }),
      },
    ],
  },
  {
    id: 'est-geometria',
    slug: 'geometria',
    nombre: 'Estación de Geometría',
    temaRepositorio: 'Geometría',
    subtemas: [
      'Ángulos y triángulos',
      'Perímetros escalonados',
      'Áreas por descomposición',
      'Círculos, simetría y 3D',
    ],
    niveles: ['IA', 'IB', 'IC'],
    orden: 6,
    activa: true,
    misiones: [
      {
        id: 'mis-geo-1',
        estacionId: 'est-geometria',
        temaSlug: 'geometria',
        titulo: 'Ángulos y triángulos',
        subtema: 'Ángulos y triángulos',
        niveles: ['IA', 'IB', 'IC'],
        orden: 1,
        resumenTeorico:
          'La suma de los ángulos interiores de cualquier triángulo es 180°. En triángulos isósceles, lados iguales se oponen a ángulos iguales.',
        ejemploGuia:
          'Si el ángulo superior de un triángulo isósceles mide 40°, los otros dos miden 70° cada uno.',
        contextoGauss: crearContextoGauss({
          temaSlug: 'geometria',
          temaNombre: 'Geometría',
          subtema: 'Ángulos y triángulos',
          niveles: ['IA', 'IB', 'IC'],
          focoPedagogico: 'Guiar con 180° en triángulos y simetría de lados/ángulos.',
        }),
      },
      {
        id: 'mis-geo-2',
        estacionId: 'est-geometria',
        temaSlug: 'geometria',
        titulo: 'Perímetros escalonados',
        subtema: 'Perímetros escalonados',
        niveles: ['IA', 'IB', 'IC'],
        orden: 2,
        resumenTeorico:
          'El perímetro es el contorno exterior. En figuras escalonadas, proyectar lados horizontales y verticales ayuda a no olvidar tramos.',
        ejemploGuia:
          'Un rectángulo de 8 cm × 5 cm tiene perímetro 26 cm; un recorte en esquina puede conservar o cambiar el borde según cómo entre y salga.',
        contextoGauss: crearContextoGauss({
          temaSlug: 'geometria',
          temaNombre: 'Geometría',
          subtema: 'Perímetros escalonados',
          niveles: ['IA', 'IB', 'IC'],
          focoPedagogico: 'Pedir que sigan el borde completo y comparen tramos.',
        }),
      },
      {
        id: 'mis-geo-3',
        estacionId: 'est-geometria',
        temaSlug: 'geometria',
        titulo: 'Áreas, círculos, simetría y 3D',
        subtema: 'Áreas por descomposición',
        niveles: ['IB', 'IC'],
        orden: 3,
        resumenTeorico:
          'Dividí figuras compuestas en partes conocidas o calculá el total y restá lo recortado.',
        ejemploGuia:
          'Restar el área de un triángulo de esquina al área total de un rectángulo.',
        contextoGauss: crearContextoGauss({
          temaSlug: 'geometria',
          temaNombre: 'Geometría',
          subtema: 'Áreas por descomposición',
          niveles: ['IB', 'IC'],
          focoPedagogico: 'Sugerir cortes, restas de áreas o proyección visual.',
        }),
      },
    ],
  },
  {
    id: 'est-olimpica',
    slug: 'olimpica',
    nombre: 'Estación Olímpica',
    temaRepositorio: 'Olímpica',
    subtemas: [
      'Problemas combinados IA/IB/IC',
      'Estrategia y razonamiento lógico',
      'Simulacros por nivel',
    ],
    niveles: ['IA', 'IB', 'IC'],
    orden: 7,
    activa: true,
    esOlimpica: true,
    misiones: [
      {
        id: 'mis-oli-1',
        estacionId: 'est-olimpica',
        temaSlug: 'olimpica',
        titulo: 'Calentamiento olímpico',
        subtema: 'Problemas combinados IA/IB/IC',
        niveles: ['IA', 'IB', 'IC'],
        orden: 1,
        resumenTeorico:
          'Leé despacio qué pide la consigna, anotá los datos y probá con un ejemplo chico antes de calcular.',
        ejemploGuia:
          'Verificar siempre si la respuesta cumple todas las condiciones del enunciado.',
        contextoGauss: crearContextoGauss({
          temaSlug: 'olimpica',
          temaNombre: 'Olímpica',
          subtema: 'Problemas combinados IA/IB/IC',
          niveles: ['IA', 'IB', 'IC'],
          focoPedagogico: 'Acompañar la comprensión del problema sin adelantar la estrategia.',
        }),
      },
      {
        id: 'mis-oli-2',
        estacionId: 'est-olimpica',
        temaSlug: 'olimpica',
        titulo: 'Estrategia y razonamiento',
        subtema: 'Estrategia y razonamiento lógico',
        niveles: ['IA', 'IB', 'IC'],
        orden: 2,
        resumenTeorico:
          'Muchos problemas olímpicos se resuelven buscando contraejemplos, trabajando hacia atrás o organizando casos.',
        ejemploGuia:
          'Si llegás a un resultado final, probá deshacer los pasos desde el final hasta el inicio.',
        contextoGauss: crearContextoGauss({
          temaSlug: 'olimpica',
          temaNombre: 'Olímpica',
          subtema: 'Estrategia y razonamiento lógico',
          niveles: ['IA', 'IB', 'IC'],
          focoPedagogico: 'Guiar hacia estrategias heurísticas de resolución de problemas.',
        }),
      },
      {
        id: 'mis-oli-3',
        estacionId: 'est-olimpica',
        temaSlug: 'olimpica',
        titulo: 'Simulacro de competencia',
        subtema: 'Simulacros por nivel',
        niveles: ['IA', 'IB', 'IC'],
        orden: 3,
        resumenTeorico:
          'Practicá resolver consignas variadas administrando tu tiempo y revisando cada cuenta.',
        ejemploGuia:
          'Si un ejercicio te traba, marcálo, avanzá con otro y volvé con mente fresca.',
        contextoGauss: crearContextoGauss({
          temaSlug: 'olimpica',
          temaNombre: 'Olímpica',
          subtema: 'Simulacros por nivel',
          niveles: ['IA', 'IB', 'IC'],
          focoPedagogico: 'Dar pistas graduales respetando el contexto olímpico.',
        }),
      },
    ],
  },
];

export const REPOSITORIO_BASE: EjercicioRepositorio[] = [
  {
    id: 'base-geo-01',
    tema: 'Geometría',
    subtema: 'Ángulos y triángulos',
    nivelOlimpiada: 'IC',
    estacionId: 'est-geometria',
    misionId: 'mis-geo-1',
    titulo: 'Triángulo isósceles con ángulo de 40°',
    enunciado:
      'En un triángulo isósceles de lados iguales AB y AC, el ángulo interior en A mide 40°. ¿Cuánto mide cada ángulo interior en B y en C?',
    respuesta: '70',
    unidad: '°',
    solucionExplicada:
      '1) La suma de los ángulos interiores de un triángulo es 180°. 2) Restamos el ángulo conocido: 180° - 40° = 140°. 3) Como AB = AC, los ángulos opuestos B y C son iguales, así que dividimos 140° ÷ 2 = 70°.',
    solucionAlternativa:
      'Pensando en el ángulo exterior en A: el ángulo exterior suplementario mide 180° - 40° = 140°, y como el ángulo exterior es igual a la suma de los dos interiores no adyacentes (B + C) que son iguales, cada uno vale la mitad: 70°.',
    pistas: [
      'Los tres ángulos interiores de cualquier triángulo suman 180°.',
      'Como los lados AB y AC son iguales, los ángulos en B y en C valen lo mismo.',
    ],
    svgCode: `<svg viewBox="0 0 260 170" xmlns="http://www.w3.org/2000/svg">
      <polygon points="130,20 55,145 205,145" fill="rgba(56,189,248,0.18)" stroke="#38BDF8" stroke-width="2.5"/>
      <text x="130" y="14" text-anchor="middle" fill="#F8FAFC" font-size="11" font-weight="bold">A (40°)</text>
      <text x="45" y="158" text-anchor="middle" fill="#E879F9" font-size="11" font-weight="bold">B (?)</text>
      <text x="215" y="158" text-anchor="middle" fill="#E879F9" font-size="11" font-weight="bold">C (?)</text>
    </svg>`,
    esBase: true,
    autorDocente: 'Equipo guriLAB (Base)',
    creadoEn: 'Base Oficial',
  },
  {
    id: 'base-geo-02',
    tema: 'Geometría',
    subtema: 'Perímetros escalonados',
    nivelOlimpiada: 'IC',
    estacionId: 'est-geometria',
    misionId: 'mis-geo-2',
    titulo: 'Rectángulo con borde escalonado',
    enunciado:
      'Un rectángulo tiene 8 cm de largo y 5 cm de ancho. Si se le quita un cuadradito de 2 cm de lado en una esquina, ¿cuál es su nuevo perímetro?',
    respuesta: '26',
    unidad: 'cm',
    solucionExplicada:
      'El perímetro original es 2 × (8 + 5) = 26 cm. Al recortar un cuadrado de 2 cm en una esquina, desaparecen dos segmentos de 2 cm del borde original, pero aparecen dos segmentos nuevos de 2 cm hacia adentro. Por lo tanto, el perímetro no cambia: sigue siendo 26 cm.',
    solucionAlternativa:
      'Sumando cada tramo del contorno: 8 cm (base) + 5 cm (altura izquierda) + 6 cm (arriba) + 2 cm (baja) + 2 cm (derecha) + 3 cm (baja hasta la esquina) = 26 cm.',
    pistas: [
      'Dibujá el recorte en una esquina y seguí todo el borde exterior.',
      'Compará los tramos horizontales totales y los tramos verticales totales con los del rectángulo completo.',
    ],
    svgCode: `<svg viewBox="0 0 260 160" xmlns="http://www.w3.org/2000/svg">
      <polygon points="40,25 170,25 170,60 220,60 220,130 40,130" fill="rgba(16,185,129,0.22)" stroke="#34D399" stroke-width="2.5"/>
      <text x="130" y="146" text-anchor="middle" fill="#67E8F9" font-size="11" font-weight="bold">8 cm</text>
      <text x="24" y="80" text-anchor="middle" fill="#67E8F9" font-size="11" font-weight="bold">5 cm</text>
    </svg>`,
    esBase: true,
    autorDocente: 'Equipo guriLAB (Base)',
    creadoEn: 'Base Oficial',
  },
];

export const CLASES_INICIALES: ClaseDocente[] = [
  {
    id: 'clase-demo-6a',
    nombre: 'Taller Olímpico 6.º Año',
    codigoVinculacion: 'GURI-6A',
    docenteNombre: 'Docente',
    alumnosVinculados: ['Sofi', 'Dani', 'Vale'],
    asignaciones: [
      {
        ejercicioId: 'base-geo-01',
        modo: 'entrenamiento',
        estacionId: 'est-geometria',
        misionId: 'mis-geo-1',
        orden: 1,
      },
      {
        ejercicioId: 'base-geo-02',
        modo: 'olimpiada',
        islaId: 6,
        estacionId: 'est-geometria',
        misionId: 'mis-geo-2',
        orden: 2,
      },
    ],
  },
];

export function slugifyTema(texto: string): string {
  return (
    texto
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '') || 'tema'
  );
}

export function cargarCatalogoEstaciones(): EstacionModulo[] {
  return leerArrayDesdeStorage(KEY_CATALOGO_ESTACIONES, ESTACIONES_INICIALES, esEstacionValida);
}

export function guardarCatalogoEstaciones(estaciones: EstacionModulo[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(KEY_CATALOGO_ESTACIONES, JSON.stringify(estaciones));
  } catch {
    // ignorar
  }
}

export function agregarEstacion(
  estaciones: EstacionModulo[],
  nueva: Omit<EstacionModulo, 'id' | 'slug' | 'orden' | 'misiones'> & {
    id?: string;
    slug?: string;
    orden?: number;
    misiones?: MisionSubmodulo[];
  }
): EstacionModulo[] {
  const temaLimpio = nueva.temaRepositorio.trim();
  const nombreLimpio = nueva.nombre.trim();
  const slug = nueva.slug?.trim() || slugifyTema(temaLimpio || nombreLimpio);
  const id = nueva.id?.trim() || `est-${slug}-${Date.now()}`;
  const orden = nueva.orden ?? estaciones.length + 1;
  const estacionCompleta: EstacionModulo = {
    id,
    slug,
    nombre: nombreLimpio,
    temaRepositorio: temaLimpio,
    subtemas: nueva.subtemas ?? [],
    niveles: nueva.niveles?.length ? nueva.niveles : ['IA', 'IB', 'IC'],
    orden,
    activa: nueva.activa ?? true,
    esOlimpica: nueva.esOlimpica ?? false,
    misiones: nueva.misiones ?? [],
  };
  const next = [...estaciones, estacionCompleta].sort((a, b) => a.orden - b.orden);
  guardarCatalogoEstaciones(next);
  return next;
}

export function actualizarEstacion(
  estaciones: EstacionModulo[],
  estacionId: string,
  patch: Partial<EstacionModulo>
): EstacionModulo[] {
  const next = estaciones
    .map((est) => {
      if (est.id !== estacionId) return est;
      const temaActualizado = patch.temaRepositorio?.trim() || est.temaRepositorio;
      const slugActualizado = patch.slug?.trim() || est.slug || slugifyTema(temaActualizado);
      const misionesFuente = patch.misiones ?? est.misiones;
      const misionesActualizadas = misionesFuente.map((m) => ({
        ...m,
        estacionId: est.id,
        temaSlug: slugActualizado,
        contextoGauss: {
          ...m.contextoGauss,
          temaSlug: slugActualizado,
          temaNombre: temaActualizado,
          niveles: m.niveles,
          subtema: m.subtema,
          ragFiltroTema: slugActualizado,
        },
      }));
      return {
        ...est,
        ...patch,
        nombre: patch.nombre !== undefined ? patch.nombre.trim() : est.nombre,
        temaRepositorio: temaActualizado,
        slug: slugActualizado,
        misiones: misionesActualizadas,
      };
    })
    .sort((a, b) => a.orden - b.orden);
  guardarCatalogoEstaciones(next);
  return next;
}

export function agregarMisionAEstacion(
  estaciones: EstacionModulo[],
  estacionId: string,
  misionInput: {
    id?: string;
    titulo: string;
    subtema?: string;
    niveles?: NivelOlimpiadaEscolar[];
    resumenTeorico: string;
    ejemploGuia: string;
    focoPedagogico?: string;
  }
): EstacionModulo[] {
  const next = estaciones.map((est) => {
    if (est.id !== estacionId) return est;
    const orden = est.misiones.length + 1;
    const id = misionInput.id?.trim() || `mis-${est.slug}-${Date.now()}`;
    const niveles = misionInput.niveles?.length ? misionInput.niveles : est.niveles;
    const subtema = misionInput.subtema?.trim() || undefined;
    const nuevaMision: MisionSubmodulo = {
      id,
      estacionId: est.id,
      temaSlug: est.slug,
      titulo: misionInput.titulo.trim(),
      subtema,
      niveles,
      orden,
      resumenTeorico: misionInput.resumenTeorico.trim(),
      ejemploGuia: misionInput.ejemploGuia.trim(),
      contextoGauss: crearContextoGauss({
        temaSlug: est.slug,
        temaNombre: est.temaRepositorio,
        subtema,
        niveles,
        focoPedagogico:
          misionInput.focoPedagogico?.trim() ||
          `Guiar paso a paso dentro de ${est.temaRepositorio} sin dar la respuesta directa.`,
      }),
    };
    return {
      ...est,
      misiones: [...est.misiones, nuevaMision].sort((a, b) => a.orden - b.orden),
    };
  });
  guardarCatalogoEstaciones(next);
  return next;
}

export function actualizarMisionEnEstacion(
  estaciones: EstacionModulo[],
  estacionId: string,
  misionId: string,
  patch: Partial<MisionSubmodulo> & { focoPedagogico?: string }
): EstacionModulo[] {
  const next = estaciones.map((est) => {
    if (est.id !== estacionId) return est;
    const misiones = est.misiones
      .map((m) => {
        if (m.id !== misionId) return m;
        const subtema =
          patch.subtema !== undefined ? patch.subtema?.trim() || undefined : m.subtema;
        const niveles = patch.niveles?.length ? patch.niveles : m.niveles;
        const focoPedagogico =
          patch.focoPedagogico?.trim() || m.contextoGauss.focoPedagogico;
        return {
          ...m,
          ...patch,
          titulo: patch.titulo !== undefined ? patch.titulo.trim() : m.titulo,
          resumenTeorico:
            patch.resumenTeorico !== undefined
              ? patch.resumenTeorico.trim()
              : m.resumenTeorico,
          ejemploGuia:
            patch.ejemploGuia !== undefined ? patch.ejemploGuia.trim() : m.ejemploGuia,
          subtema,
          niveles,
          contextoGauss: {
            ...m.contextoGauss,
            temaSlug: est.slug,
            temaNombre: est.temaRepositorio,
            subtema,
            niveles,
            focoPedagogico,
            ragFiltroTema: est.slug,
          },
        };
      })
      .sort((a, b) => a.orden - b.orden);
    return { ...est, misiones };
  });
  guardarCatalogoEstaciones(next);
  return next;
}

export function cargarRepositorioGlobal(): EjercicioRepositorio[] {
  return leerArrayDesdeStorage(KEY_REPOSITORIO, REPOSITORIO_BASE, esEjercicioValido);
}

export function guardarRepositorioGlobal(ejercicios: EjercicioRepositorio[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(KEY_REPOSITORIO, JSON.stringify(ejercicios));
  } catch {
    // ignorar
  }
}

export function cargarClasesDocente(): ClaseDocente[] {
  return leerArrayDesdeStorage(KEY_CLASES, CLASES_INICIALES, esClaseValida);
}

export function guardarClasesDocente(clases: ClaseDocente[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(KEY_CLASES, JSON.stringify(clases));
  } catch {
    // ignorar
  }
}

export function eliminarEstacion(
  estaciones: EstacionModulo[],
  estacionId: string
): EstacionModulo[] {
  const next = estaciones
    .filter((est) => est.id !== estacionId)
    .sort((a, b) => a.orden - b.orden)
    .map((est, idx) => ({ ...est, orden: idx + 1 }));
  guardarCatalogoEstaciones(next);
  return next;
}

export function eliminarMisionDeEstacion(
  estaciones: EstacionModulo[],
  estacionId: string,
  misionId: string
): EstacionModulo[] {
  const next = estaciones.map((est) => {
    if (est.id !== estacionId) return est;
    const misiones = est.misiones
      .filter((m) => m.id !== misionId)
      .sort((a, b) => a.orden - b.orden)
      .map((m, idx) => ({ ...m, orden: idx + 1 }));
    return { ...est, misiones };
  });
  guardarCatalogoEstaciones(next);
  return next;
}