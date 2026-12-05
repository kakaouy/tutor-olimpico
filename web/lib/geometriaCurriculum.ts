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
  svgVisual?:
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
}

export interface SkillGeometria {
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
  skills: SkillGeometria[];
}

export const MODULOS_GEOMETRIA: ModuloTematico[] = [
  {
    id: 'mod_poligonos',
    numero: 'A',
    titulo: 'Figuras Bidimensionales y Polígonos',
    descripcion: 'Identificación, clasificación por lados y propiedades de cuadriláteros.',
    skills: [
      {
        id: 'A1',
        codigo: 'GEO-A1',
        titulo: 'Identificar y clasificar polígonos',
        nivelDificultad: 'Inicial',
        resumenConcepto:
          'Un polígono es una figura plana cerrada formada únicamente por segmentos rectos llamados lados. Se nombran según su cantidad de lados.',
        propiedadesClave: [
          'Triángulo: 3 lados y 3 vértices.',
          'Cuadrilátero: 4 lados y 4 vértices (cuadrado, rectángulo, rombo, trapecio).',
          'Pentágono: 5 lados • Hexágono: 6 lados • Octógono: 8 lados.',
          'Polígono regular: tiene TODOS sus lados iguales y TODOS sus ángulos interiores iguales.',
        ],
        ejemploResuelto: {
          problema: 'Una señal de tránsito tiene 8 lados iguales y 8 ángulos iguales. ¿Cómo se llama?',
          pasos: [
            '1. Contamos los lados: tiene 8 lados rectos cerrados.',
            '2. Como tiene 8 lados, es un octógono.',
            '3. Como todos sus lados y ángulos son iguales, es un octógono regular.',
          ],
          resultado: 'Octógono regular',
        },
        reglasRapidas: [
          {
            id: 'r_poligono',
            titulo: '¿Qué es un polígono?',
            pregunta: '¿Qué diferencia a un polígono de un círculo?',
            regla:
              'Un polígono tiene únicamente bordes rectos (segmentos) y esquinas (vértices). Si tiene alguna línea curva o está abierto, NO es un polígono.',
            ejemplo: 'Un triángulo es un polígono; un círculo o una medialuna no lo son.',
          },
          {
            id: 'r_regular',
            titulo: 'Polígono Regular vs. Irregular',
            pregunta: '¿Qué significa que un polígono sea "regular"?',
            regla:
              'Regular significa doble igualdad: todos los lados miden lo mismo Y todos los ángulos interiores miden lo mismo.',
            ejemplo: 'Un rectángulo alargado tiene 4 ángulos de 90°, pero sus lados no son todos iguales, así que NO es regular.',
          },
        ],
        ejercicios: [
          {
            id: 'A1_1',
            enunciado: '¿Cuántos lados y vértices tiene un hexágono?',
            tipo: 'numero',
            respuestaCorrecta: 6,
            unidad: 'lados',
            pistaRapida: 'El prefijo "hexa" significa seis.',
            explicacionPasoAPaso: 'Un hexágono es un polígono cerrado de 6 lados rectos y 6 vértices.',
            svgVisual: 'poligonos_clasif',
          },
          {
            id: 'A1_2',
            enunciado: '¿Cuál de estas figuras es un polígono regular?',
            tipo: 'opcion',
            opciones: ['Rectángulo (6 cm × 2 cm)', 'Cuadrado', 'Trapecio escaleno', 'Romboide'],
            respuestaCorrecta: 'Cuadrado',
            pistaRapida: 'Buscá la figura que tenga todos los lados iguales y todos los ángulos iguales.',
            explicacionPasoAPaso:
              'El cuadrado tiene sus 4 lados de igual longitud y sus 4 ángulos iguales a 90°.',
            svgVisual: 'poligonos_clasif',
          },
          {
            id: 'A1_3',
            enunciado: 'Si una figura cerrada tiene 5 vértices y 5 lados rectos, ¿cómo se llama?',
            tipo: 'opcion',
            opciones: ['Hexágono', 'Pentágono', 'Octógono', 'Cuadrilátero'],
            respuestaCorrecta: 'Pentágono',
            pistaRapida: 'Penta = 5 (como los dedos de una mano).',
            explicacionPasoAPaso: 'Todo polígono de 5 lados y 5 vértices recibe el nombre de pentágono.',
            svgVisual: 'poligonos_clasif',
          },
          {
            id: 'A1_4',
            enunciado: '¿Cuántas diagonales se pueden trazar en total dentro de un rectángulo?',
            tipo: 'numero',
            respuestaCorrecta: 2,
            unidad: 'diagonales',
            pistaRapida: 'Una diagonal une dos vértices opuestos que no están en el mismo lado.',
            explicacionPasoAPaso:
              'En un cuadrilátero hay 4 vértices; al unir los pares opuestos se forman exactamente 2 diagonales.',
            svgVisual: 'poligonos_clasif',
          },
        ],
      },
      {
        id: 'A2',
        codigo: 'GEO-A2',
        titulo: 'Clasificar cuadriláteros y paralelogramos',
        nivelDificultad: 'Intermedio',
        resumenConcepto:
          'Los cuadriláteros se clasifican según cuántos pares de lados paralelos tienen (lados que nunca se cortan aunque se estiren al infinito).',
        propiedadesClave: [
          'Paralelogramo: tiene 2 pares de lados opuestos paralelos e iguales (cuadrado, rectángulo, rombo, romboide).',
          'Trapecio: tiene SOLO 1 par de lados opuestos paralelos (llamados bases).',
          'Rombo: tiene los 4 lados iguales y lados opuestos paralelos.',
          'Todo cuadrado es a la vez rectángulo (4 ángulos rectos) y rombo (4 lados iguales).',
        ],
        ejemploResuelto: {
          problema: 'Un rombo tiene un lado de 7 cm. ¿Cuánto suman sus otros tres lados?',
          pasos: [
            '1. Por definición, un rombo tiene sus 4 lados iguales.',
            '2. Cada uno de los otros 3 lados mide también 7 cm.',
            '3. Sumamos: 7 + 7 + 7 = 21 cm.',
          ],
          resultado: '21 cm',
        },
        reglasRapidas: [
          {
            id: 'r_paralelas',
            titulo: 'Rectas Paralelas',
            pregunta: '¿Qué son lados paralelos?',
            regla:
              'Son lados que mantienen siempre la misma distancia entre sí y nunca se cruzan, como las vías del tren.',
            ejemplo: 'En un rectángulo, el lado de arriba y el de abajo son paralelos.',
          },
          {
            id: 'r_trapecio',
            titulo: 'Paralelogramo vs. Trapecio',
            pregunta: '¿Cuál es la diferencia entre un trapecio y un paralelogramo?',
            regla:
              'El paralelogramo tiene DOS pares de lados paralelos. El trapecio tiene SOLO UN par de lados paralelos.',
            ejemplo: 'Si los dos costados se van inclinando hacia adentro y solo arriba y abajo son paralelos, es un trapecio.',
          },
        ],
        ejercicios: [
          {
            id: 'A2_1',
            enunciado: '¿Cuántos pares de lados paralelos tiene un trapecio?',
            tipo: 'numero',
            respuestaCorrecta: 1,
            unidad: 'par',
            pistaRapida: 'Recordá que solo las dos bases (arriba y abajo) van en la misma dirección.',
            explicacionPasoAPaso: 'Un trapecio se define por tener exactamente 1 par de lados paralelos.',
            svgVisual: 'poligonos_clasif',
          },
          {
            id: 'A2_2',
            enunciado:
              'En un paralelogramo, los lados opuestos miden lo mismo. Si dos lados miden 9 cm y 4 cm, ¿cuánto mide el lado opuesto al de 4 cm?',
            tipo: 'numero',
            respuestaCorrecta: 4,
            unidad: 'cm',
            pistaRapida: 'Los lados enfrentados en un paralelogramo son iguales.',
            explicacionPasoAPaso: 'El lado opuesto al de 4 cm mide exactamente 4 cm.',
            svgVisual: 'poligonos_clasif',
          },
          {
            id: 'A2_3',
            enunciado: '¿Qué cuadrilátero tiene siempre los 4 lados iguales pero NO necesita tener ángulos de 90°?',
            tipo: 'opcion',
            opciones: ['Rectángulo', 'Rombo', 'Trapecio', 'Triángulo equilátero'],
            respuestaCorrecta: 'Rombo',
            pistaRapida: 'Pensá en un cuadrado "inclinado" con sus 4 lados iguales.',
            explicacionPasoAPaso: 'El rombo tiene sus 4 lados iguales; si además tiene ángulos de 90°, es un cuadrado.',
            svgVisual: 'poligonos_clasif',
          },
        ],
      },
    ],
  },
  {
    id: 'mod_angulos_triangulos',
    numero: 'B',
    titulo: 'Ángulos y Triángulos',
    descripcion: 'Medición de aberturas, ángulos complementarios/suplementarios y suma 180°.',
    skills: [
      {
        id: 'B1',
        codigo: 'GEO-B1',
        titulo: 'Tipos de ángulos y medidas',
        nivelDificultad: 'Inicial',
        resumenConcepto:
          'Un ángulo mide la abertura o giro entre dos semirrectas que nacen en un mismo punto llamado vértice. Se mide en grados (°).',
        propiedadesClave: [
          'Ángulo agudo: mide menos de 90° (es más cerrado que una esquina).',
          'Ángulo recto: mide exactamente 90° (esquina perfecta, se marca con un cuadradito).',
          'Ángulo obtuso: mide más de 90° y menos de 180°.',
          'Ángulo llano: mide 180° (forma una línea recta).',
        ],
        ejemploResuelto: {
          problema: 'Sobre una línea recta (180°), un ángulo mide 115°. ¿Cuánto mide el ángulo vecino?',
          pasos: [
            '1. Como forman una línea recta juntos, suman 180° (son suplementarios).',
            '2. Restamos al total: 180° - 115° = 65°.',
          ],
          resultado: '65°',
        },
        reglasRapidas: [
          {
            id: 'r_llano',
            titulo: 'Ángulo Llano (180°)',
            pregunta: '¿Cuánto suman dos ángulos pegados sobre una línea recta?',
            regla:
              'Siempre suman 180° (medio giro completo). Si conocés uno, el otro es 180° menos ese ángulo.',
            ejemplo: 'Si uno mide 130°, el de al lado mide 180° - 130° = 50°.',
          },
          {
            id: 'r_recto',
            titulo: 'Ángulo Recto (90°)',
            pregunta: '¿Qué significa el cuadradito dibujado en una esquina?',
            regla:
              'Indica que el ángulo es recto y mide exactamente 90° (un cuarto de vuelta).',
            ejemplo: 'Si un ángulo recto se divide en 30° y otro pedazo, el otro mide 90° - 30° = 60°.',
          },
        ],
        ejercicios: [
          {
            id: 'B1_1',
            enunciado: 'Un ángulo mide 125°. ¿Cómo se clasifica?',
            tipo: 'opcion',
            opciones: ['Agudo', 'Recto', 'Obtuso', 'Llano'],
            respuestaCorrecta: 'Obtuso',
            pistaRapida: 'Compará 125° con 90° y con 180°.',
            explicacionPasoAPaso: 'Como 125° es mayor que 90° y menor que 180°, es un ángulo obtuso.',
            svgVisual: 'angulos_tipos',
          },
          {
            id: 'B1_2',
            enunciado: 'Dos ángulos forman un ángulo recto (90°). Si uno mide 38°, ¿cuánto mide el otro?',
            tipo: 'numero',
            respuestaCorrecta: 52,
            unidad: '°',
            pistaRapida: 'Entre los dos completan una esquina de 90°.',
            explicacionPasoAPaso: 'Restamos: 90° - 38° = 52°.',
            svgVisual: 'angulos_tipos',
          },
          {
            id: 'B1_3',
            enunciado: 'Sobre una recta (180°), un ángulo mide 45°. ¿Cuánto mide el ángulo suplementario?',
            tipo: 'numero',
            respuestaCorrecta: 135,
            unidad: '°',
            pistaRapida: 'Una línea recta mide 180° en total.',
            explicacionPasoAPaso: '180° - 45° = 135°.',
            svgVisual: 'angulos_tipos',
          },
        ],
      },
      {
        id: 'B2',
        codigo: 'GEO-B2',
        titulo: 'Suma de ángulos interiores en triángulos',
        nivelDificultad: 'Intermedio',
        resumenConcepto:
          'En CUALQUIER triángulo (grande, chico, inclinado o recto), la suma de sus tres ángulos interiores es siempre 180°.',
        propiedadesClave: [
          'Propiedad Universal: Ángulo A + Ángulo B + Ángulo C = 180°.',
          'Triángulo equilátero: tiene 3 lados iguales y 3 ángulos iguales de 60° cada uno (60° × 3 = 180°).',
          'Triángulo isósceles: tiene 2 lados iguales, y los 2 ángulos opuestos a esos lados también son iguales.',
          'Triángulo rectángulo: tiene un ángulo de 90°, así que los otros dos suman 90°.',
        ],
        ejemploResuelto: {
          problema: 'Un triángulo isósceles tiene un ángulo de 40° en la punta superior. ¿Cuánto mide cada ángulo de la base?',
          pasos: [
            '1. Los 3 ángulos suman 180°. Quitamos los 40° de la punta: 180° - 40° = 140°.',
            '2. Como es isósceles, los dos ángulos de la base son iguales.',
            '3. Dividimos en dos partes iguales: 140° ÷ 2 = 70° cada uno.',
          ],
          resultado: '70°',
        },
        reglasRapidas: [
          {
            id: 'r_triangulo_180',
            titulo: 'Teorema de los 180°',
            pregunta: '¿Cambia la suma de los ángulos si el triángulo es muy grande?',
            regla:
              '¡Nunca! Aunque el triángulo mida kilómetros, si recortás sus tres puntas y las juntás, siempre forman una línea recta de 180°.',
            ejemplo: 'Si dos ángulos miden 50° y 60°, el tercero siempre vale 180° - (50° + 60°) = 70°.',
          },
          {
            id: 'r_isosceles',
            titulo: 'Truco del Triángulo Isósceles',
            pregunta: '¿Cómo reconocer qué ángulos son iguales en un isósceles?',
            regla:
              'A lados iguales se oponen ángulos iguales. Si los dos lados inclinados son iguales, los dos ángulos de abajo (la base) miden lo mismo.',
            ejemplo: 'Si la base tiene dos ángulos de 65°, juntos suman 130°, y el de arriba mide 50°.',
          },
        ],
        ejercicios: [
          {
            id: 'B2_1',
            enunciado: 'En un triángulo, dos ángulos miden 55° y 75°. ¿Cuánto mide el tercer ángulo?',
            tipo: 'numero',
            respuestaCorrecta: 50,
            unidad: '°',
            pistaRapida: 'Sumá 55° + 75° y fijate cuánto falta para llegar a 180°.',
            explicacionPasoAPaso: '55° + 75° = 130°. Luego: 180° - 130° = 50°.',
            svgVisual: 'triangulo_180',
          },
          {
            id: 'B2_2',
            enunciado: 'Un triángulo isósceles tiene dos ángulos iguales de 65° en su base. ¿Cuánto mide el tercer ángulo?',
            tipo: 'numero',
            respuestaCorrecta: 50,
            unidad: '°',
            pistaRapida: 'Los dos ángulos de la base suman 65° + 65° = 130°.',
            explicacionPasoAPaso: '65° + 65° = 130°. El ángulo restante mide 180° - 130° = 50°.',
            svgVisual: 'triangulo_isosceles',
          },
          {
            id: 'B2_3',
            enunciado: 'Un triángulo rectángulo (tiene un ángulo de 90°) tiene otro ángulo de 32°. ¿Cuánto mide el tercero?',
            tipo: 'numero',
            respuestaCorrecta: 58,
            unidad: '°',
            pistaRapida: 'Recordá que el ángulo recto vale 90°.',
            explicacionPasoAPaso: '90° + 32° = 122°. Luego: 180° - 122° = 58°.',
            svgVisual: 'triangulo_180',
          },
          {
            id: 'B2_4',
            enunciado: '¿Cuánto mide cada ángulo interior de un triángulo equilátero?',
            tipo: 'numero',
            respuestaCorrecta: 60,
            unidad: '°',
            pistaRapida: 'Tiene los 3 ángulos exactamente iguales y suman 180°.',
            explicacionPasoAPaso: 'Dividimos 180° entre 3 ángulos iguales: 180° ÷ 3 = 60°.',
            svgVisual: 'triangulo_isosceles',
          },
        ],
      },
    ],
  },
  {
    id: 'mod_perimetro',
    numero: 'C',
    titulo: 'Perímetro y Bordes',
    descripcion: 'Cálculo de contornos y método olímpico de proyección en figuras escalonadas.',
    skills: [
      {
        id: 'C1',
        codigo: 'GEO-C1',
        titulo: 'Perímetro de polígonos y figuras compuestas',
        nivelDificultad: 'Intermedio',
        resumenConcepto:
          'El perímetro es la longitud total del borde exterior de una figura. Imaginalo como los metros de cerca o cinta necesarios para rodearla por fuera.',
        propiedadesClave: [
          'Perímetro = suma de todos los lados exteriores (nunca se suman líneas internas).',
          'Perímetro del cuadrado = 4 × lado.',
          'Perímetro del rectángulo = 2 × base + 2 × altura.',
          'Truco Olímpico (Proyección): Una figura con forma de escalera tiene el MISMO perímetro que el rectángulo completo que la encierra.',
        ],
        ejemploResuelto: {
          problema: 'Un jardín con forma de escalera cabe justo en un rectángulo de 10 m de largo por 6 m de alto. ¿Cuál es su perímetro?',
          pasos: [
            '1. Empujamos mentalmente todos los escalones horizontales hacia arriba: suman 10 m.',
            '2. Empujamos todos los escalones verticales hacia la derecha: suman 6 m.',
            '3. El contorno total mide igual que el rectángulo de 10 × 6: 10 + 6 + 10 + 6 = 32 m.',
          ],
          resultado: '32 m',
        },
        reglasRapidas: [
          {
            id: 'r_proyeccion',
            titulo: 'Proyección de Escalones',
            pregunta: '¿Cómo calcular el perímetro si no me dan la medida de cada escalón?',
            regla:
              '¡No necesitás cada escalón! Todos los tramos horizontales juntos miden igual que la base total, y todos los verticales juntos miden igual que la altura total.',
            ejemplo: 'Si el ancho total es 8 cm y el alto total es 5 cm, el perímetro de la escalera es (8 + 5) × 2 = 26 cm.',
          },
          {
            id: 'r_unir_figuras',
            titulo: 'Figuras Pegadas',
            pregunta: 'Si pego dos cuadrados lado con lado, ¿el perímetro es el doble?',
            regla:
              '¡No! Al pegarlos, los dos lados que quedan adentro se esconden y dejan de ser borde exterior.',
            ejemplo: 'Dos cuadrados de lado 3 cm separados suman 12 + 12 = 24 cm; pegados forman un rectángulo de 6 × 3 cuyo perímetro es 18 cm.',
          },
        ],
        ejercicios: [
          {
            id: 'C1_1',
            enunciado: 'Calculá el perímetro de un rectángulo de 12 cm de base y 5 cm de altura.',
            tipo: 'numero',
            respuestaCorrecta: 34,
            unidad: 'cm',
            pistaRapida: 'Recordá sumar los 4 lados: dos de 12 cm y dos de 5 cm.',
            explicacionPasoAPaso: '12 + 5 + 12 + 5 = 34 cm.',
            svgVisual: 'perimetro_rect',
          },
          {
            id: 'C1_2',
            enunciado: 'Una figura escalonada tiene un ancho total de 10 m y un alto total de 6 m. ¿Cuál es su perímetro?',
            tipo: 'numero',
            respuestaCorrecta: 32,
            unidad: 'm',
            pistaRapida: 'Proyectá los escalones: el borde mide igual que un rectángulo de 10 m × 6 m.',
            explicacionPasoAPaso: 'Todos los tramos horizontales suman 10 m arriba y 10 m abajo; los verticales 6 m y 6 m. Total = 32 m.',
            svgVisual: 'perimetro_escalera',
          },
          {
            id: 'C1_3',
            enunciado: 'Tres cuadrados de 4 cm de lado se colocan en fila pegados uno al lado del otro. ¿Cuál es el perímetro del rectángulo formado?',
            tipo: 'numero',
            respuestaCorrecta: 32,
            unidad: 'cm',
            pistaRapida: 'El rectángulo resultante mide 12 cm de largo (4+4+4) y 4 cm de alto.',
            explicacionPasoAPaso: 'Base = 12 cm, Altura = 4 cm. Perímetro = 12 + 4 + 12 + 4 = 32 cm.',
            svgVisual: 'perimetro_rect',
          },
        ],
      },
    ],
  },
  {
    id: 'mod_area',
    numero: 'D',
    titulo: 'Área y Descomposición',
    descripcion: 'Medición de superficies, área del triángulo y figuras sombreadas.',
    skills: [
      {
        id: 'D1',
        codigo: 'GEO-D1',
        titulo: 'Área de rectángulos, triángulos y regiones sombreadas',
        nivelDificultad: 'Olímpico',
        resumenConcepto:
          'El área mide cuánto espacio o superficie cubre una figura por dentro (se mide en unidades cuadradas como cm² o m²).',
        propiedadesClave: [
          'Área del cuadrado = lado × lado.',
          'Área del rectángulo = base × altura.',
          'Área del triángulo = (base × altura) ÷ 2 (siempre es la mitad de un rectángulo con esa base y altura).',
          'Estrategia Olímpica (Resta o Traslado): Área sombreada = Área total − Área blanca, o mover piezas iguales.',
        ],
        ejemploResuelto: {
          problema: 'Un triángulo tiene 10 cm de base y 6 cm de altura. ¿Cuál es su área?',
          pasos: [
            '1. Multiplicamos base por altura: 10 × 6 = 60 cm² (eso sería el rectángulo entero).',
            '2. Dividimos entre 2 porque el triángulo ocupa exactamente la mitad: 60 ÷ 2 = 30 cm².',
          ],
          resultado: '30 cm²',
        },
        reglasRapidas: [
          {
            id: 'r_triangulo_mitad',
            titulo: '¿Por qué dividir entre 2?',
            pregunta: '¿Por qué el área del triángulo es (base × altura) ÷ 2?',
            regla:
              'Porque cualquier triángulo es exactamente la mitad de un rectángulo que tenga su misma base y su misma altura.',
            ejemplo: 'Si un rectángulo mide 8 × 5 = 40 cm², cualquier triángulo adentro con base 8 y altura 5 mide 20 cm².',
          },
          {
            id: 'r_diagonales_cuadrado',
            titulo: 'Diagonales del Cuadrado',
            pregunta: '¿En cuántas partes iguales dividen las 2 diagonales a un cuadrado?',
            regla:
              'Las dos diagonales cortan al cuadrado en 4 triángulos exactamente iguales (cada uno vale 1/4 del área total).',
            ejemplo: 'Si el cuadrado mide 100 cm², cada uno de los 4 triángulos internos mide 25 cm².',
          },
        ],
        ejercicios: [
          {
            id: 'D1_1',
            enunciado: 'Calculá el área de un rectángulo de 9 cm de base y 4 cm de altura.',
            tipo: 'numero',
            respuestaCorrecta: 36,
            unidad: 'cm²',
            pistaRapida: 'Multiplicá la base por la altura.',
            explicacionPasoAPaso: 'Área = 9 cm × 4 cm = 36 cm².',
            svgVisual: 'area_rect',
          },
          {
            id: 'D1_2',
            enunciado: 'Un triángulo tiene 10 cm de base y 7 cm de altura. ¿Cuál es su área?',
            tipo: 'numero',
            respuestaCorrecta: 35,
            unidad: 'cm²',
            pistaRapida: 'No te olvides de dividir entre 2 después de multiplicar 10 × 7.',
            explicacionPasoAPaso: '(10 × 7) ÷ 2 = 70 ÷ 2 = 35 cm².',
            svgVisual: 'area_triangulo',
          },
          {
            id: 'D1_3',
            enunciado: 'Un cuadrado de 10 cm de lado se divide con sus dos diagonales en 4 triángulos iguales. ¿Cuál es el área de UNO de esos triángulos?',
            tipo: 'numero',
            respuestaCorrecta: 25,
            unidad: 'cm²',
            pistaRapida: 'Primero calculá el área total del cuadrado (10 × 10) y luego dividí entre 4.',
            explicacionPasoAPaso: 'Área cuadrado = 10 × 10 = 100 cm². Cada cuarto mide 100 ÷ 4 = 25 cm².',
            svgVisual: 'area_compuesta',
          },
        ],
      },
    ],
  },
  {
    id: 'mod_3d',
    numero: 'E',
    titulo: 'Cuerpos 3D, Cubos y Razonamiento Espacial',
    descripcion: 'Caras, aristas, vértices, volumen de prismas y cubos pintados.',
    skills: [
      {
        id: 'E1',
        codigo: 'GEO-E1',
        titulo: 'Elementos de cuerpos 3D y cubos armados',
        nivelDificultad: 'Olímpico',
        resumenConcepto:
          'Los cuerpos geométricos tienen tres dimensiones: largo, ancho y alto. Se analizan contando sus caras, aristas y vértices.',
        propiedadesClave: [
          'Un cubo tiene: 6 caras cuadradas, 12 aristas (bordes) y 8 vértices (esquinas).',
          'Volumen de un prisma rectangular = largo × ancho × alto (en cm³).',
          'Cubo pintado 3×3×3 (27 cubitos): los 8 de las esquinas tienen 3 caras pintadas; los 12 de los bordes tienen 2; los 6 del centro de cada cara tienen 1; y el del corazón interno tiene 0.',
        ],
        ejemploResuelto: {
          problema: 'Una caja mide 4 cm de largo, 3 cm de ancho y 2 cm de alto. ¿Cuántos cubitos de 1 cm³ caben adentro?',
          pasos: [
            '1. En el piso de la caja caben 4 × 3 = 12 cubitos.',
            '2. Como tiene 2 pisos de alto, multiplicamos por 2: 12 × 2 = 24 cubitos.',
          ],
          resultado: '24 cm³',
        },
        reglasRapidas: [
          {
            id: 'r_arista_vertice',
            titulo: 'Cara, Arista y Vértice',
            pregunta: '¿Qué es una arista en un cuerpo 3D?',
            regla:
              'La cara es la pared plana, la arista es el borde recto donde se juntan dos caras, y el vértice es la esquina puntiaguda.',
            ejemplo: 'Un dado (cubo) tiene 6 caras con números, 12 bordes (aristas) y 8 esquinas (vértices).',
          },
          {
            id: 'r_cubo_pintado',
            titulo: 'El Cubo 3×3×3 Pintado',
            pregunta: '¿Cuántos cubitos quedan sin pintar adentro de un cubo 3×3×3?',
            regla:
              'Solo el cubito que está justo en el centro oculto queda sin tocar por la pintura: exactamente 1 cubito.',
            ejemplo: '27 cubitos totales = 8 (esquinas) + 12 (aristas) + 6 (centros de cara) + 1 (interior).',
          },
        ],
        ejercicios: [
          {
            id: 'E1_1',
            enunciado: '¿Cuántas aristas (bordes rectos) tiene en total un cubo?',
            tipo: 'numero',
            respuestaCorrecta: 12,
            unidad: 'aristas',
            pistaRapida: 'Contá 4 arriba, 4 abajo y 4 columnas verticales.',
            explicacionPasoAPaso: '4 bordes superiores + 4 inferiores + 4 verticales = 12 aristas.',
            svgVisual: 'cubo_3d',
          },
          {
            id: 'E1_2',
            enunciado: 'Un cubo grande formado por 27 cubitos (3×3×3) se pinta por fuera. ¿Cuántos cubitos quedan con 3 caras pintadas?',
            tipo: 'numero',
            respuestaCorrecta: 8,
            unidad: 'cubitos',
            pistaRapida: 'Solo los cubitos de las esquinas muestran 3 caras hacia afuera.',
            explicacionPasoAPaso: 'Como un cubo tiene 8 vértices (esquinas), hay exactamente 8 cubitos con 3 caras pintadas.',
            svgVisual: 'cubo_3d',
          },
          {
            id: 'E1_3',
            enunciado: 'Calculá el volumen de una caja rectangular de 5 cm de largo, 4 cm de ancho y 3 cm de alto.',
            tipo: 'numero',
            respuestaCorrecta: 60,
            unidad: 'cm³',
            pistaRapida: 'Multiplicá largo × ancho × alto.',
            explicacionPasoAPaso: '5 × 4 × 3 = 60 cm³.',
            svgVisual: 'cubo_3d',
          },
        ],
      },
    ],
  },
];

export interface DesafioOlimpicoDocente {
  id: string;
  titulo: string;
  categoria: 'Base' | 'Olímpico IC' | 'Jefe Final';
  bloque: string;
  enunciado: string;
  respuestaCorrecta: number;
  unidad: string;
  pista1: string;
  pista2: string;
  svgVisual?: EjercicioEntrenamiento['svgVisual'];
}

export const STORAGE_CURRICULUM_DOCENTE = 'tutor_olimpico_curriculum_custom_v1';
export const STORAGE_OLIMPICOS_DOCENTE = 'tutor_olimpico_desafios_custom_v1';

export function cargarModulosConPersonalizacion(): ModuloTematico[] {
  if (typeof window === 'undefined') return MODULOS_GEOMETRIA;
  try {
    const raw = localStorage.getItem(STORAGE_CURRICULUM_DOCENTE);
    if (!raw) return MODULOS_GEOMETRIA;
    const parsed = JSON.parse(raw) as ModuloTematico[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : MODULOS_GEOMETRIA;
  } catch {
    return MODULOS_GEOMETRIA;
  }
}

export function guardarModulosPersonalizados(modulos: ModuloTematico[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_CURRICULUM_DOCENTE, JSON.stringify(modulos));
}