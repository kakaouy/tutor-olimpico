export type ModoAsignacionClase = 'entrenamiento' | 'olimpiada';

export interface EjercicioRepositorio {
  id: string;
  tema: string;
  titulo: string;
  enunciado: string;
  respuesta: string;
  unidad?: string;
  /** Solución principal paso a paso */
  solucionExplicada: string;
  /** Estrategia o camino alternativo de resolución */
  solucionAlternativa?: string;
  /** Pistas socráticas para Gauss */
  pistas: string[];
  /** Esquema SVG generado con ConstructorGeometrico o pegado */
  svgCode?: string;
  /** Metadatos del repositorio compartido */
  esBase: boolean;
  autorDocente: string;
  creadoEn: string;
}

export interface AsignacionClaseItem {
  ejercicioId: string;
  modo: ModoAsignacionClase;
  /** Opcional: si es para olimpiada/misión, puede vincularse a una isla específica */
  islaId?: number;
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

export const REPOSITORIO_BASE: EjercicioRepositorio[] = [
  {
    id: 'base-geo-01',
    tema: 'Ángulos y triángulos',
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
    tema: 'Perímetros y áreas',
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
      { ejercicioId: 'base-geo-01', modo: 'entrenamiento', orden: 1 },
      { ejercicioId: 'base-geo-02', modo: 'olimpiada', islaId: 2, orden: 2 },
    ],
  },
];

export function cargarRepositorioGlobal(): EjercicioRepositorio[] {
  if (typeof window === 'undefined') return REPOSITORIO_BASE;
  try {
    const raw = window.localStorage.getItem(KEY_REPOSITORIO);
    if (!raw) return REPOSITORIO_BASE;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : REPOSITORIO_BASE;
  } catch {
    return REPOSITORIO_BASE;
  }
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
  if (typeof window === 'undefined') return CLASES_INICIALES;
  try {
    const raw = window.localStorage.getItem(KEY_CLASES);
    if (!raw) return CLASES_INICIALES;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : CLASES_INICIALES;
  } catch {
    return CLASES_INICIALES;
  }
}

export function guardarClasesDocente(clases: ClaseDocente[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(KEY_CLASES, JSON.stringify(clases));
  } catch {
    // ignorar
  }
}