import { GuardianId, IconoCartaId } from '@/components/ArcadeSprites';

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

export const ISLAS_POLIGONO: IslaData[] = [
  {
    id: 1,
    codigo: 'GEO-01-A',
    nombre: 'El Faro de los Ángulos',
    bloque: 'Bloque 1 • Rectas, Ángulos y Triángulos',
    guardian: 'cangrejo',
    coords: { x: 140, y: 310 },
    descripcion:
      'Cazá ángulos escondidos encadenando triángulos isósceles y usando el giro del robot sin necesitar transportador.',
    cartas: [
      {
        id: 'c1_espejo',
        nombre: 'Efecto Espejo Isósceles',
        autor: 'Mira',
        icono: 'rayo',
        desc: 'Si dos lados de un triángulo son iguales, los dos ángulos opuestos a esos lados miden exactamente lo mismo.',
      },
      {
        id: 'c1_robot',
        nombre: 'El Giro del Robot (180°)',
        autor: 'Tito',
        icono: 'estrella',
        desc: 'Los 3 ángulos de adentro de cualquier triángulo suman 180°, y dos ángulos vecinos sobre una recta también suman 180°.',
      },
    ],
    etapa1: {
      escena:
        'Tito programó un robot para dibujar un triángulo gigante en la pista del Faro, pero se rompió el transportador. Solo sabe que dos lados miden 5 m cada uno y el ángulo entre ellos mide 40°.',
      debateMira:
        'No necesitamos transportador: como dos lados son iguales, los otros dos ángulos son iguales entre sí.',
      debateTito: 'Pero si solo tenemos el 40°, ¿cómo sabemos cuánto vale cada uno de los otros dos?',
      pregunta: '¿Cuánto mide cada uno de los otros dos ángulos del triángulo?',
      opciones: [
        { id: 'a', texto: '70° cada uno (porque 180° - 40° = 140°, y 140° ÷ 2 = 70°)', correcta: true },
        { id: 'b', texto: '40° cada uno (todos los ángulos son iguales)', correcta: false },
        { id: 'c', texto: '140° cada uno', correcta: false },
      ],
      feedbackOk:
        '¡Exacto! Como suman 180° en total, al sacar 40° quedan 140° para repartir en dos partes iguales: 70° y 70°.',
      feedbackFail:
        '¡Casi! Acordate que los tres ángulos juntos suman 180°. Si uno mide 40°, quedan 140° para repartir entre los dos ángulos iguales.',
    },
    etapa2: {
      concepto:
        'En todo triángulo, la suma de sus 3 ángulos interiores siempre es 180°. Además, si un triángulo es isósceles (tiene 2 lados iguales), los ángulos opuestos a esos lados también son iguales.',
      trampaTitulo: 'Detector de Trampas (Evaluación Aristas)',
      trampaPregunta:
        'Si dibujamos un triángulo gigante en el patio y otro chiquito en el cuaderno, ¿la suma de los ángulos del triángulo gigante es mayor que 180°?',
      trampaOpciones: [
        {
          texto: 'No, sigue siendo exactamente 180°',
          correcta: true,
          feedback:
            '¡Muy bien! Al agrandar una figura, los lados se estiran pero las esquinas mantienen la misma abertura.',
        },
        {
          texto: 'Sí, porque sus lados son mucho más largos',
          correcta: false,
          feedback:
            '¡Trampa clásica! Confundiste largo de lados con abertura de ángulos. Si los ángulos sumaran más de 180°, los lados no se cerrarían.',
        },
      ],
    },
    etapa3: {
      miraDesc:
        'Antes de poner números, pintá del mismo color los ángulos iguales en triángulos isósceles pegados para ver cómo viaja la medida de un triángulo al otro.',
      titoDesc:
        'Si conocés el ángulo distinto de un isósceles (ej. 40°), hacé siempre: (180° - ángulo) ÷ 2. Si conocés uno de los iguales (ej. 50°), hacé: 180° - (50° × 2).',
      liaDesc:
        'Para saber cuánto suman los ángulos de un polígono de N lados, dividilo en triángulos desde una esquina: siempre salen (N - 2) triángulos × 180°.',
    },
    arena: [
      {
        nivel: 1,
        titulo: 'Nivel 1 • Calentamiento: El Triángulo de Señales',
        enunciado:
          'En un triángulo ABC, el ángulo A mide 50° y el ángulo B mide 65°. ¿Cuántos grados mide el ángulo C?',
        respuesta: 65,
        unidad: '°',
        trampas: {
          115: '115° es la suma de 50° + 65°. Ahora te falta restarle eso a 180° para encontrar el tercer ángulo.',
          75: 'Revisá la resta: 180 - 115 no da 75. Probá sumar 115 + 65.',
        },
        pistas: [
          'Pista 1: Sumá los dos ángulos que ya conocés (50° + 65°).',
          'Pista 2: Como los tres ángulos juntos suman 180°, hacé 180 - 115.',
        ],
        svgTipo: '1_1',
      },
      {
        nivel: 2,
        titulo: 'Nivel 2 • Desafío IC: Dos Isósceles Pegados',
        enunciado:
          'Dos triángulos isósceles comparten el lado AC: en ABC (con AB = AC) el ángulo en A mide 40°. Pegado a él, en ACD (con AC = AD) el ángulo en A mide 30°. ¿Cuánto mide el ángulo completo BCD (sumando las dos esquinas en C)?',
        respuesta: 145,
        unidad: '°',
        trampas: {
          70: '70° es solo el ángulo ACB del primer triángulo. ¡Te falta sumarle el ángulo ACD del segundo triángulo!',
          75: '75° es solo el ángulo ACD del segundo triángulo. ¡Sumalo con los 70° del primero!',
        },
        pistas: [
          'Pista 1: Calculá por separado el ángulo en C del primer triángulo isósceles: (180° - 40°) ÷ 2.',
          'Pista 2: Hacé lo mismo con el segundo triángulo: (180° - 30°) ÷ 2, y luego sumá ambos resultados.',
        ],
        svgTipo: '1_2',
      },
      {
        nivel: 3,
        titulo: 'Nivel 3 • Jefe Final: Triángulo Equilátero + Cuadrado',
        enunciado:
          'Pegamos un triángulo equilátero ABC (todos sus ángulos miden 60°) a un lado de un cuadrado BCDE (ángulos de 90°). Se forma un triángulo isósceles ABE donde AB = BE. ¿Cuántos grados mide el ángulo agudo AEB?',
        respuesta: 15,
        unidad: '°',
        trampas: {
          150: '150° es el ángulo grande ABE (60° + 90°). Ahora mirá el triángulo isósceles ABE: si el ángulo distinto mide 150°, ¿cuánto mide cada uno de los otros dos?',
          30: '30° es lo que falta para llegar a 180° (180° - 150° = 30°), pero tenés que dividirlo entre los DOS ángulos iguales del triángulo isósceles.',
        },
        pistas: [
          'Pista 1: Sumá la esquina del triángulo equilátero (60°) y la del cuadrado (90°) en el vértice B: el ángulo ABE mide 150°.',
          'Pista 2: Como AB = BC = BE, el triángulo ABE es isósceles. Repartí lo que falta para 180° en dos ángulos iguales.',
        ],
        svgTipo: '1_3',
      },
    ],
  },
  {
    id: 2,
    codigo: 'GEO-04-A',
    nombre: 'La Ciudad Escalonada',
    bloque: 'Bloque 4 • Perímetros y Cortes',
    guardian: 'medusa',
    coords: { x: 265, y: 130 },
    descripcion:
      'Calculá perímetros de terrazas escalonadas con medidas tapadas empujando paredes y dominando el truco del corte (+2c).',
    cartas: [
      {
        id: 'c2_paredes',
        nombre: 'Proyección de Paredes',
        autor: 'Mira',
        icono: 'rayo',
        desc: 'En una figura escalonada sin cuevas, todos los escalones horizontales suman igual que la base y los verticales igual que la altura.',
      },
      {
        id: 'c2_corte',
        nombre: 'El Truco del Corte (+2c)',
        autor: 'Lía',
        icono: 'fuego',
        desc: 'Al cortar una figura por una línea de largo c, nacen dos bordes nuevos: la suma de perímetros aumenta en 2 × c.',
      },
    ],
    etapa1: {
      escena:
        'Don Anselmo quiere cercar un cantero escalonado, pero ¡se cayó café sobre las medidas de los escalones! Solo se ven la base de 10 m y la altura de 6 m.',
      debateMira:
        'No falta ningún número: empujando los escalones hacia afuera, el contorno mide exactamente igual que un rectángulo de 10 × 6 (32 m).',
      debateTito: 'Sin saber cuánto mide cada escalón por separado, es imposible calcular el borde.',
      pregunta: '¿Cuánto mide todo el borde (perímetro) del cantero escalonado?',
      opciones: [
        { id: 'a', texto: '32 metros (igual que el rectángulo completo de 10 m × 6 m)', correcta: true },
        { id: 'b', texto: '16 metros (10 m + 6 m)', correcta: false },
        { id: 'c', texto: 'No se puede saber sin medir los escalones', correcta: false },
      ],
      feedbackOk:
        '¡Brillante! Todos los tramos horizontales suman 10 m y todos los verticales suman 6 m: (10 + 6) × 2 = 32 m.',
      feedbackFail:
        '¡Ojo! Fijate que los escalones que suben suman 6 m en total, y los que van hacia la derecha suman 10 m en total. ¡Con la base y la pared izquierda da 32 m!',
    },
    etapa2: {
      concepto:
        'El perímetro es la longitud total del contorno exterior de una figura (el recorrido de una hormiga por todo el borde). No se mide en cm², sino en unidades de longitud (cm, m).',
      trampaTitulo: 'Detector de Trampas (Evaluación Aristas)',
      trampaPregunta:
        'Si a un cuadrado de 5 cm de lado (perímetro 20 cm) le recortamos un cuadradito de 1×1 cm en una esquina, ¿qué pasa con su perímetro?',
      trampaOpciones: [
        {
          texto: 'Queda exactamente igual en 20 cm',
          correcta: true,
          feedback:
            '¡Exacto! El área se achica, pero los 2 bordes que se van en la esquina reaparecen igualitos hacia adentro.',
        },
        {
          texto: 'Se achica a 18 cm porque tiene menos papel',
          correcta: false,
          feedback:
            '¡Trampa clásica! Pensaste en el área. Al cortar una esquina, los 2 lados que quitás afuera vuelven a aparecer adentro.',
        },
      ],
    },
    etapa3: {
      miraDesc:
        'Imaginá paredes corredizas: empujá todos los escalones horizontales hacia el techo y los verticales hacia la pared derecha hasta completar un rectángulo.',
      titoDesc:
        'Si un problema tiene solución única sin dar cada escalón, inventá medidas válidas que sumen 10 y 6 (ej. 4+6 y 2+4): ¡siempre da 32 m!',
      liaDesc:
        'Cuando cortás una figura en dos piezas con un corte recto de largo c, el perímetro total sube en 2 × c porque el corte queda en ambas piezas.',
    },
    arena: [
      {
        nivel: 1,
        titulo: 'Nivel 1 • Calentamiento: La Cruz de 5 Cuadrados',
        enunciado:
          'Una cruz simétrica está formada por 5 cuadrados iguales de 3 cm de lado pegados uno en el centro y cuatro alrededor. ¿Cuál es el perímetro total de la cruz?',
        respuesta: 36,
        unidad: 'cm',
        trampas: {
          60: '60 cm sería si sumaras los lados pegados por adentro. Recordá contar solo los 12 bordes exteriores.',
          12: '12 cm es el perímetro de un solo cuadrado. ¡Contá todos los bordes exteriores de la cruz!',
        },
        pistas: [
          'Pista 1: Cada uno de los 4 cuadrados de las puntas tiene 3 lados hacia afuera. El del centro no tiene ninguno afuera.',
          'Pista 2: En total hay 4 × 3 = 12 lados exteriores de 3 cm cada uno.',
        ],
        svgTipo: '2_1',
      },
      {
        nivel: 2,
        titulo: 'Nivel 2 • Desafío IC: El Corte Misterioso',
        enunciado:
          'Un rectángulo tiene 40 cm de perímetro. Lo cortamos con una línea recta obteniendo dos rectángulos más chicos. Si la suma de los perímetros de los dos rectángulos chicos es 54 cm, ¿cuánto mide el corte que hicimos?',
        respuesta: 7,
        unidad: 'cm',
        trampas: {
          14: '¡Muy cerca! 14 cm es la diferencia total (54 - 40), pero acordate de la carta de Lía (+2c): el corte quedó dibujado dos veces, una en cada pieza.',
        },
        pistas: [
          'Pista 1: Compará el después (54 cm) con el antes (40 cm): aparecieron 14 cm nuevos.',
          'Pista 2: Esos 14 cm corresponden a dos veces el corte (2 × c). Dividí 14 entre 2.',
        ],
        svgTipo: '2_2',
      },
      {
        nivel: 3,
        titulo: 'Nivel 3 • Jefe Final: La Cueva en Forma de U',
        enunciado:
          "A un cuadrado de 10 cm de lado se le hace un corte hundido en forma de 'U' de 3 cm de ancho y 4 cm de profundidad en su lado superior. ¿Cuál es el nuevo perímetro de la figura?",
        respuesta: 48,
        unidad: 'cm',
        trampas: {
          40: '40 cm era el cuadrado original. El fondo de 3 cm reemplaza el hueco de arriba, pero se suman las dos paredes verticales de 4 cm.',
          44: "¡Casi! Sumaste una sola pared de 4 cm, pero la 'U' tiene dos paredes verticales de 4 cm.",
        },
        pistas: [
          "Pista 1: El piso de la 'U' (3 cm) compensa el tramo horizontal cortado arriba.",
          'Pista 2: A los 40 cm del cuadrado original sumale las dos paredes verticales de 4 cm cada una.',
        ],
        svgTipo: '2_3',
      },
    ],
  },
  {
    id: 3,
    codigo: 'GEO-04-B',
    nombre: 'El Valle de las Velas',
    bloque: 'Bloque 4 y 2 • Áreas y Triángulos',
    guardian: 'verde',
    coords: { x: 545, y: 130 },
    descripcion:
      'Dominá los triángulos elásticos de igual base y altura, cortá y pegá piezas y usá el modo escultor.',
    cartas: [
      {
        id: 'c3_elastico',
        nombre: 'Triángulo Elástico',
        autor: 'Mira',
        icono: 'pocion',
        desc: 'Si un triángulo apoya su base en un lado de un rectángulo y su punta toca el lado de enfrente, siempre ocupa la mitad del área.',
      },
      {
        id: 'c3_escultor',
        nombre: 'Modo Escultor (Resta)',
        autor: 'Tito',
        icono: 'rayo',
        desc: 'Cuando una figura está torcida, encerrala en un rectángulo completo y restale los triángulos blancos de las esquinas.',
      },
    ],
    etapa1: {
      escena:
        'Tres velas triangulares tienen la misma base de 10 cm y la misma altura de 8 cm, pero la vela de Lía está súper inclinada hacia un costado.',
      debateMira: 'Si deslizás la punta de arriba por un riel paralelo a la base, ¡ninguna cambia de área!',
      debateTito: 'La vela de Lía parece mucho más larga, seguro gasta más tela.',
      pregunta: '¿Cuál de las tres velas tiene mayor área?',
      opciones: [
        { id: 'a', texto: 'Las tres tienen exactamente la misma área (40 cm²)', correcta: true },
        { id: 'b', texto: 'La vela inclinada de Lía tiene más área', correcta: false },
        { id: 'c', texto: 'La vela simétrica de Tito tiene más área', correcta: false },
      ],
      feedbackOk:
        '¡Exacto! El área del triángulo es (base × altura) ÷ 2 = (10 × 8) ÷ 2 = 40 cm² en los tres casos.',
      feedbackFail:
        '¡Ojo! Aunque los bordes inclinados se estiren, ni la base (10 cm) ni la altura vertical (8 cm) cambiaron. ¡Las tres valen 40 cm²!',
    },
    etapa2: {
      concepto:
        'Todo triángulo es la mitad de un rectángulo o paralelogramo de igual base y altura: Área = (base × altura) ÷ 2. La altura siempre se mide en ángulo recto (90°) respecto a la base.',
      trampaTitulo: 'Detector de Trampas (Evaluación Aristas)',
      trampaPregunta:
        'Si duplicamos tanto la base como la altura de un triángulo, ¿su área también se duplica?',
      trampaOpciones: [
        {
          texto: 'No, su área se multiplica por 4 (cabe 4 veces adentro)',
          correcta: true,
          feedback: '¡Excelente! Al duplicar ancho y alto, el área crece 2 × 2 = 4 veces.',
        },
        {
          texto: 'Sí, al doble de lados le corresponde el doble de área',
          correcta: false,
          feedback:
            '¡Trampa clásica! Probá con base 2 y altura 2 (área 2) vs base 4 y altura 4 (área 8): ¡es 4 veces más grande!',
        },
      ],
    },
    etapa3: {
      miraDesc:
        'Buscá piezas pintadas que encajen en huecos blancos (Cortar y Pegar) para transformar figuras raras en medios cuadrados.',
      titoDesc:
        'Encerrá figuras inclinadas dentro de un rectángulo grande y restá los triángulos rectángulos blancos de las esquinas.',
      liaDesc:
        'Si un triángulo comparte base con un rectángulo y toca el lado opuesto, su área siempre es exactamente la mitad del rectángulo.',
    },
    arena: [
      {
        nivel: 1,
        titulo: 'Nivel 1 • Calentamiento: El Cuadrado Partido',
        enunciado:
          'Un cuadrado de 12 cm de lado (área 144 cm²) se divide con sus dos diagonales en 4 triángulos iguales. Pintamos uno entero y la mitad de otro. ¿Cuántos cm² quedaron pintados?',
        respuesta: 54,
        unidad: 'cm²',
        trampas: {
          36: '36 cm² es un cuarto del cuadrado, pero además pintamos la mitad de otro cuarto (18 cm² más).',
        },
        pistas: [
          'Pista 1: Cada uno de los 4 triángulos iguales mide 144 ÷ 4 = 36 cm².',
          'Pista 2: Sumale a 36 cm² la mitad de otro triángulo (36 ÷ 2 = 18 cm²).',
        ],
        svgTipo: '3_1',
      },
      {
        nivel: 2,
        titulo: 'Nivel 2 • Desafío IC: El Punto P Móvil',
        enunciado:
          'Un rectángulo ABCD tiene un área total de 60 cm². Marcamos un punto P cualquiera sobre el lado superior AB y formamos el triángulo PCD con la base de abajo. ¿Cuál es el área del triángulo PCD?',
        respuesta: 30,
        unidad: 'cm²',
        trampas: {
          60: '60 cm² es todo el rectángulo. Acordate de la carta Triángulo Elástico: el triángulo ocupa exactamente la mitad.',
        },
        pistas: [
          'Pista 1: La base del triángulo PCD es el largo del rectángulo, y su altura es el ancho del rectángulo.',
          'Pista 2: Como largo × ancho = 60, el triángulo (base × altura ÷ 2) vale la mitad.',
        ],
        svgTipo: '3_2',
      },
      {
        nivel: 3,
        titulo: 'Nivel 3 • Jefe Final: Las Dos Alas Azules',
        enunciado:
          'En un rectángulo de 10 cm de base por 6 cm de altura (área 60 cm²), unimos un punto P del borde superior con las dos esquinas inferiores. Pintamos de azul los dos triángulos que quedan a los costados. ¿Cuánto suman las áreas de los dos triángulos azules?',
        respuesta: 30,
        unidad: 'cm²',
        trampas: {
          60: '60 cm² es el rectángulo entero. Si le restás el triángulo blanco del medio (30 cm²), te quedan los dos azules.',
        },
        pistas: [
          'Pista 1: En vez de calcular cada triángulo azul por separado, mirá el triángulo blanco del medio: siempre vale la mitad del rectángulo (30 cm²).',
          'Pista 2: Los dos triángulos azules juntos son lo que sobra: 60 - 30.',
        ],
        svgTipo: '3_3',
      },
    ],
  },
  {
    id: 4,
    codigo: 'GEO-03-A',
    nombre: 'La Bahía de Pi',
    bloque: 'Bloque 3 • Circunferencia y Círculo',
    guardian: 'ovni',
    coords: { x: 675, y: 310 },
    descripcion:
      'Resolvé rompecabezas curvos trasladando semicírculos y usando π como una manzana sin cuentas sucias.',
    cartas: [
      {
        id: 'c4_mordisco',
        nombre: 'Mordisco y Relleno Curvo',
        autor: 'Mira',
        icono: 'pocion',
        desc: 'Si a un cuadrado le muerden un semicírculo de un lado y se lo pegan en otro, trasladalo mentalmente: ¡el área no cambia!',
      },
      {
        id: 'c4_manzana',
        nombre: 'Dejar π como Manzana',
        autor: 'Tito',
        icono: 'estrella',
        desc: 'En olimpíadas trabajá con π como si fuera una letra (ej. 16π - 4π = 12π) y recién al final reemplazá por 3,14 si hace falta.',
      },
    ],
    etapa1: {
      escena:
        'Mira dibujó un cuadrado de 10 cm de lado, le recortó un semicírculo hacia adentro en el borde izquierdo y lo pegó hacia afuera en el borde derecho.',
      debateMira: '¡Sale mentalmente sin usar 3,14! El área es exactamente 100 cm².',
      debateTito: 'Pero tiene bordes redondos, ¿cómo no vas a usar π?',
      pregunta: '¿Cuánto vale el área de esa baldosa ondulada?',
      opciones: [
        {
          id: 'a',
          texto: '100 cm² (el semicírculo que sale a la derecha rellena el hueco de la izquierda)',
          correcta: true,
        },
        { id: 'b', texto: '100 + 3,14 cm²', correcta: false },
        { id: 'c', texto: '50 cm²', correcta: false },
      ],
      feedbackOk:
        '¡Genial! Al mover el semicírculo de vuelta al hueco, vuelve a ser un cuadrado perfecto de 10 × 10 = 100 cm².',
      feedbackFail:
        '¡Fijate bien! Lo que se sacó de un lado es exactamente igual a lo que se agregó del otro: si lo encajás de nuevo, ¡es un cuadrado de 10 × 10!',
    },
    etapa2: {
      concepto:
        'La circunferencia es el borde (Longitud = Diámetro × π = 2 × π × r) y el círculo es la superficie de adentro (Área = π × r²).',
      trampaTitulo: 'Detector de Trampas (Evaluación Aristas)',
      trampaPregunta:
        'Si una pizza mide 20 cm de diámetro, ¿qué número ponés como radio (r) en la fórmula del área π × r²?',
      trampaOpciones: [
        {
          texto: '10 cm (el radio es la mitad del diámetro)',
          correcta: true,
          feedback:
            '¡Perfecto! El diámetro va de punta a punta; el radio va desde el centro hasta el borde (10 cm).',
        },
        {
          texto: '20 cm',
          correcta: false,
          feedback:
            '¡Cuidado! 20 cm es el diámetro completo. Si ponés 20, calculás una pizza 4 veces más grande.',
        },
      ],
    },
    etapa3: {
      miraDesc:
        'Juntá dos semicírculos iguales para formar un círculo completo, o trasladá semicírculos salientes hacia huecos entrantes.',
      titoDesc:
        'Sumá y restá expresiones con π (como 25π - 9π = 16π) antes de multiplicar por 3,14 para evitar errores de decimales.',
      liaDesc:
        'Un ángulo central de 90° es 1/4 de círculo; uno de 180° es 1/2 círculo; uno de 60° es 1/6 de círculo.',
    },
    arena: [
      {
        nivel: 1,
        titulo: 'Nivel 1 • Calentamiento: La Rueda del Parque',
        enunciado:
          'Una pista circular tiene 20 metros de diámetro. Si damos una vuelta completa por todo el borde exterior usando π = 3,14, ¿cuántos metros recorremos? (Escribí el número, ej: 62.8)',
        respuesta: 62.8,
        unidad: 'm',
        trampas: {
          31.4: '31,4 m sería si el diámetro fuera 10 m, pero acá 20 m ya es el diámetro completo (20 × 3,14).',
          314: '314 m² es el área de adentro (3,14 × 10²), pero nos piden caminar por el borde exterior.',
        },
        pistas: [
          'Pista 1: El borde exterior es la longitud de la circunferencia: Diámetro × π.',
          'Pista 2: Multiplicá directamente 20 × 3,14.',
        ],
        svgTipo: '4_1',
      },
      {
        nivel: 2,
        titulo: 'Nivel 2 • Desafío IC: El Círculo Encerrado',
        enunciado:
          'Dentro de un cuadrado de 10 cm de lado dibujamos el círculo más grande posible que entra adentro. Usando π = 3,14, ¿cuántos cm² miden las cuatro esquinas que quedaron afuera del círculo?',
        respuesta: 21.5,
        unidad: 'cm²',
        trampas: {
          78.5: '78,5 cm² es el área del círculo de adentro. Ahora restáselo a los 100 cm² del cuadrado para obtener las esquinas.',
        },
        pistas: [
          'Pista 1: El diámetro del círculo es 10 cm, así que su radio es 5 cm. Calculá su área: 3,14 × 5 × 5 = 78,5 cm².',
          'Pista 2: Usá el Modo Escultor: restale el círculo al cuadrado (100 - 78,5).',
        ],
        svgTipo: '4_2',
      },
      {
        nivel: 3,
        titulo: 'Nivel 3 • Jefe Final: El Reloj de Arena Curvo',
        enunciado:
          'A un cuadrado de 8 cm de lado le recortamos dos semicírculos blancos de diámetro 8 cm (uno a la izquierda y otro a la derecha). Usando π = 3,14, ¿cuál es el área de la zona que queda pintada en el centro?',
        respuesta: 13.76,
        unidad: 'cm²',
        trampas: {
          50.24: '50,24 cm² es el área de los dos semicírculos juntos (un círculo de radio 4). Restáselo a los 64 cm² del cuadrado.',
        },
        pistas: [
          'Pista 1: Los dos semicírculos blancos de diámetro 8 cm (radio 4 cm) forman juntos un círculo entero de área 3,14 × 16 = 50,24 cm².',
          'Pista 2: Restale 50,24 al área del cuadrado (8 × 8 = 64).',
        ],
        svgTipo: '4_3',
      },
    ],
  },
  {
    id: 5,
    codigo: 'GEO-05-A',
    nombre: 'El Templo de los Espejos',
    bloque: 'Bloque 5 • Simetría, Plegados y Patrones',
    guardian: 'amarillo',
    coords: { x: 545, y: 365 },
    descripcion:
      'Desdoblá hojas perforadas usando espejos de simetría, contá fósforos sin dibujar y usá tableros de ajedrez.',
    cartas: [
      {
        id: 'c5_espejo',
        nombre: 'El Espejo de Simetría',
        autor: 'Mira',
        icono: 'globo',
        desc: 'Cada doblez de papel funciona como un espejo que duplica los agujeros y cortes hacia el otro lado a la misma distancia.',
      },
      {
        id: 'c5_patron',
        nombre: 'Paso a Paso (Fijo + Salto)',
        autor: 'Tito',
        icono: 'fuego',
        desc: 'En secuencias de fósforos o baldosas, separá lo que queda fijo al principio de lo que se agrega en cada paso nuevo.',
      },
    ],
    etapa1: {
      escena:
        'Mira dobló una hoja cuadrada por la mitad de izquierda a derecha y luego por la mitad de arriba hacia abajo. Hizo 1 solo agujero con la perforadora.',
      debateMira:
        'Cada doblez actúa como un espejo: al abrir dos dobleces, ¡aparecen 4 agujeros simétricos!',
      debateTito: 'Como hiciste un solo agujero, deberían quedar solo 2 agujeros.',
      pregunta: '¿Cuántos agujeros tendrá la hoja cuando la desdobles por completo?',
      opciones: [
        { id: 'a', texto: '4 agujeros (se duplica por cada uno de los 2 dobleces)', correcta: true },
        { id: 'b', texto: '2 agujeros', correcta: false },
        { id: 'c', texto: '8 agujeros', correcta: false },
      ],
      feedbackOk:
        '¡Exacto! La perforadora atravesó 4 capas de papel a la vez, así que al abrir quedan 4 agujeros simétricos.',
      feedbackFail:
        '¡Contá las capas de papel! Al doblar dos veces por la mitad tenés 2 × 2 = 4 capas superpuestas: un pinchazo atraviesa las 4.',
    },
    etapa2: {
      concepto:
        'Un eje de simetría divide una figura en dos mitades que coinciden punto por punto al doblar por esa línea. Además, los únicos polígonos regulares que cubren el plano sin huecos son el triángulo equilátero, el cuadrado y el hexágono regular.',
      trampaTitulo: 'Detector de Trampas (Evaluación Aristas)',
      trampaPregunta:
        'Si doblamos un rectángulo de 10 cm × 6 cm por su diagonal, ¿las dos mitades coinciden exactamente una encima de la otra?',
      trampaOpciones: [
        {
          texto: 'No, las puntas se salen hacia afuera (la diagonal no es eje de simetría)',
          correcta: true,
          feedback:
            '¡Excelente! Aunque tienen igual área, al doblar un rectángulo por la diagonal los vértices no coinciden.',
        },
        {
          texto: 'Sí, porque la diagonal lo parte en dos triángulos iguales',
          correcta: false,
          feedback:
            '¡Trampa clásica! Que tengan igual tamaño no significa que coincidan al doblar. Solo el cuadrado tiene simetría en sus diagonales.',
        },
      ],
    },
    etapa3: {
      miraDesc:
        'Desdoblá paso por paso hacia atrás: cada línea de doblez refleja lo recortado hacia el otro lado.',
      titoDesc:
        'En filas de figuras con fósforos, mirá cuánto suma cada figura nueva: 1 palito inicial + 3 palitos por cada cuadrado.',
      liaDesc:
        'Para saber si una figura se cubre con fichas de dominó (2×1), pintala como tablero de ajedrez: cada ficha tapa 1 blanca y 1 negra.',
    },
    arena: [
      {
        nivel: 1,
        titulo: 'Nivel 1 • Calentamiento: La Fila de Fósforos',
        enunciado:
          'Para armar 1 cuadrado usamos 4 fósforos; para 2 cuadrados pegados en fila usamos 7 fósforos; para 3 cuadrados usamos 10. ¿Cuántos fósforos necesitamos para armar 10 cuadrados pegados en fila?',
        respuesta: 31,
        unidad: 'fósforos',
        trampas: {
          40: '40 sería si los cuadrados estuvieran separados, pero comparten los palitos del medio. Cada cuadrado nuevo suma solo 3 fósforos.',
        },
        pistas: [
          'Pista 1: Ponés 1 fósforo inicial a la izquierda y luego agregás 3 fósforos por cada cuadrado.',
          'Pista 2: Calculá 1 + (10 × 3), o también 4 + (9 × 3).',
        ],
        svgTipo: '5_1',
      },
      {
        nivel: 2,
        titulo: 'Nivel 2 • Desafío IC: El Recorte Central',
        enunciado:
          'Doblamos una hoja cuadrada a la mitad izquierda-derecha y luego arriba-abajo. Recortamos un triangulito justo en la esquina donde se juntan todos los dobleces. Al abrir la hoja, ¿cuántos lados tiene la figura hueca que queda en el centro?',
        respuesta: 4,
        unidad: 'lados',
        trampas: {
          3: 'Al desdoblar dos veces, los 4 triangulitos se juntan en el centro formando un rombo (cuadrado girado) de 4 lados.',
        },
        pistas: [
          'Pista 1: La esquina donde se juntan ambos dobleces es exactamente el centro de la hoja abierta.',
          'Pista 2: Los 4 triangulitos se unen por sus catetos formando un rombo en el medio.',
        ],
        svgTipo: '5_2',
      },
      {
        nivel: 3,
        titulo: 'Nivel 3 • Jefe Final: El Tablero Mutilado',
        enunciado:
          'A un tablero de ajedrez de 8×8 (64 casillas: 32 blancas y 32 negras) le recortamos dos esquinas opuestas (ambas blancas), quedando 62 casillas. ¿Cuántas casillas negras quedaron en el tablero?',
        respuesta: 32,
        unidad: 'casillas',
        trampas: {
          30: '30 son las casillas blancas que quedaron (32 - 2 = 30). Como cortamos dos esquinas blancas, ¡las 32 negras siguen intactas! Por eso es imposible cubrirlo con 31 fichas de dominó.',
        },
        pistas: [
          'Pista 1: En un tablero de ajedrez, dos esquinas opuestas en diagonal tienen siempre el mismo color (aquí ambas son blancas).',
          'Pista 2: Si quitamos 2 blancas, quedan 30 blancas y todas las 32 negras intactas.',
        ],
        svgTipo: '5_3',
      },
    ],
  },
  {
    id: 6,
    codigo: 'GEO-06-A',
    nombre: 'La Fortaleza 3D',
    bloque: 'Bloque 6 • Geometría en el Espacio',
    guardian: 'bicefalo',
    coords: { x: 265, y: 365 },
    descripcion:
      'Explorá cubos pintados por capas, contá caras, vértices y aristas y aplaná cajas para hallar caminos mínimos.',
    cartas: [
      {
        id: 'c6_capas',
        nombre: 'Rayos X por Capas (3D)',
        autor: 'Tito',
        icono: 'estrella',
        desc: 'Contá cubos piso por piso, o pelá la cáscara exterior restando 2 unidades a cada dimensión para hallar el núcleo limpio.',
      },
      {
        id: 'c6_aplanar',
        nombre: 'Aplanar el 3D',
        autor: 'Mira',
        icono: 'rayo',
        desc: 'Para encontrar el camino más corto de una hormiga sobre una caja, abrí su desarrollo plano y trazá una línea recta.',
      },
    ],
    etapa1: {
      escena:
        'Tito armó un cubo grande de 3 × 3 × 3 (27 cubitos) y lo sumergió entero en pintura azul. Luego lo desarmó en los 27 cubitos originales.',
      debateMira:
        'Quedó un cubito escondido justo en el corazón del cubo grande sin ninguna gota de pintura.',
      debateTito: '¡Si lo sumergí entero por afuera, todos tienen que tener algo de azul!',
      pregunta: '¿Cuántos cubitos quedaron completamente limpios (0 caras pintadas)?',
      opciones: [
        { id: 'a', texto: '1 solo cubito (justo en el centro del cubo de 3×3×3)', correcta: true },
        { id: 'b', texto: '0 cubitos (todos se mancharon)', correcta: false },
        { id: 'c', texto: '6 cubitos (uno por cara)', correcta: false },
      ],
      feedbackOk:
        '¡Exacto! El cubito del centro queda rodeado por los 26 cubitos exteriores, así que no toca la pintura.',
      feedbackFail:
        '¡Imaginá el piso del medio del cubo de 3×3×3! Tiene 9 cubitos: los 8 del borde dan al exterior, pero el del medio queda encerrado.',
    },
    etapa2: {
      concepto:
        'Todo cubo tiene 6 caras, 8 vértices (puntas) y 12 aristas (bordes). Siempre cumple la fórmula de Euler: Caras + Vértices - Aristas = 2.',
      trampaTitulo: 'Detector de Trampas (Evaluación Aristas)',
      trampaPregunta: 'En un cubo, ¿qué hay en mayor cantidad: caras, vértices o aristas?',
      trampaOpciones: [
        {
          texto: 'Aristas (tiene 12 bordes, contra 8 vértices y 6 caras)',
          correcta: true,
          feedback: '¡Muy bien! 4 aristas en el techo, 4 en el piso y 4 columnas verticales = 12 aristas.',
        },
        {
          texto: 'Vértices (tiene 12 puntas)',
          correcta: false,
          feedback:
            '¡Ojo! Un cubo tiene 8 puntas (vértices: 4 arriba y 4 abajo) y 12 bordes (aristas).',
        },
      ],
    },
    etapa3: {
      miraDesc:
        'Para hallar el camino más corto por las caras de una caja, desdoblala sobre la mesa (desarrollo plano) y trazá una línea recta.',
      titoDesc:
        'Para calcular el volumen de un prisma, multiplicá los cubitos del primer piso (largo × ancho) por la cantidad de pisos (alto).',
      liaDesc:
        'En cualquier cubo pintado: las 8 esquinas tienen 3 caras pintadas; los bordes (sin esquinas) tienen 2; los centros de cara tienen 1.',
    },
    arena: [
      {
        nivel: 1,
        titulo: 'Nivel 1 • Calentamiento: La Caja de Cubitos',
        enunciado:
          'Con cubitos de 1 cm de arista armamos una caja maciza de 4 cm de largo, 3 cm de ancho y 2 cm de alto. ¿Cuántos cubitos usamos en total?',
        respuesta: 24,
        unidad: 'cubitos',
        trampas: {
          9: '9 es la suma (4 + 3 + 2), pero acá tenés que multiplicar: 4 × 3 en el primer piso, por 2 pisos de alto.',
        },
        pistas: [
          'Pista 1: En el piso de abajo hay un rectángulo de 4 × 3 = 12 cubitos.',
          'Pista 2: Como tiene 2 pisos de altura, multiplicá 12 × 2.',
        ],
        svgTipo: '6_1',
      },
      {
        nivel: 2,
        titulo: 'Nivel 2 • Desafío IC: Los Bordes Pintados',
        enunciado:
          'En el cubo de 3 × 3 × 3 pintado de azul por afuera, ¿cuántos cubitos tienen EXACTAMENTE 2 caras pintadas?',
        respuesta: 12,
        unidad: 'cubitos',
        trampas: {
          8: '8 son los cubitos de las esquinas, pero esos tienen 3 caras pintadas.',
          24: 'Ojo: en cada arista de 3 cubitos, los dos de las puntas son esquinas (3 caras). Solo queda 1 en el medio de cada arista.',
        },
        pistas: [
          'Pista 1: Los cubitos con 2 caras pintadas están en el medio de cada borde (arista), sin contar las esquinas.',
          'Pista 2: Un cubo tiene 12 aristas y en cada una hay 1 cubito central con 2 caras pintadas.',
        ],
        svgTipo: '6_2',
      },
      {
        nivel: 3,
        titulo: 'Nivel 3 • Jefe Final: El Núcleo del Cubo 4×4×4',
        enunciado:
          'Construimos un cubo grande de 4 × 4 × 4 (64 cubitos) y lo pintamos todo de rojo por afuera. Si sacamos todos los cubitos que tienen al menos una cara roja, ¿cuántos cubitos limpios (0 caras pintadas) quedan adentro?',
        respuesta: 8,
        unidad: 'cubitos',
        trampas: {
          16: '16 es un piso de 4×4, pero acá pelamos las 6 caras exteriores: queda un cubo interior de 2 × 2 × 2.',
          1: '1 cubito limpio queda en el de 3×3×3; en el de 4×4×4 el núcleo interior mide 2 × 2 × 2.',
        },
        pistas: [
          'Pista 1: Al pelar la cáscara exterior de cada lado, restamos 2 unidades a cada dimensión: (4 - 2) = 2.',
          'Pista 2: El núcleo oculto es un cubo interior de 2 × 2 × 2.',
        ],
        svgTipo: '6_3',
      },
    ],
  },
];