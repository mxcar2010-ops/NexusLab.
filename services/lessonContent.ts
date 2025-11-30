
import { LessonContent, QuizQuestion, Subject, SimulationGuide } from "../types";
import { IMAGES } from "./imageAssets";

// --- JOPARA TRANSLATION UTILITIES ---

const JOPARA_DICTIONARY: Record<string, string> = {
    "Gravedad": "Gravedad (Mbarete)",
    "Fuerza": "Mbarete",
    "Velocidad": "Pya'e",
    "Aceleración": "Aceleración (Ñe'ẽngu)",
    "Tiempo": "Ara",
    "Espacio": "Pa'ũ",
    "Tierra": "Yvy",
    "Luna": "Jasy",
    "Sol": "Kuarahy",
    "Agua": "Y",
    "Fuego": "Tata",
    "Aire": "Yvytu",
    "Átomo": "Átomo (Kytira'y)",
    "Dinero": "Viru",
    "Trabajo": "Mba'apo",
    "Gobierno": "Mburuvicha",
    "Guerra": "Ñorairõ",
    "Paz": "Py'aguapy",
    "Libertad": "Sãsõ",
    "Orden": "Tegua",
    "Hola": "Maiteiporã",
    "Consejo": "Jesareko",
    "Ejemplo": "Techapyrã",
    "Pregunta": "Porandu",
    "Respuesta": "Mbohovái",
    "Si": "Oiméramo", // Conditional if
    "No": "Nahániri",
    "Grande": "Tuicha",
    "Pequeño": "Michĩ",
    "Rápido": "Pya'e",
    "Lento": "Mbegue",
    "Computadora": "Mohendaha",
    "Internet": "Ñanduti",
    "Mente": "Apytu'ũ",
    "Vida": "Tekove",
    "Muerte": "Mano",
    "Rojo": "Pytã",
    "Azul": "Hovy",
    "Verde": "Hovyũ",
    "Negro": "Hũ",
    "Blanco": "Morotĩ"
};

const convertToJopara = (text: string): string => {
    let translated = text;
    
    // Replace specific phrases first
    translated = translated.replace(/Por ejemplo/g, "Techapyrãrã");
    translated = translated.replace(/Es decir/g, "He'iséva");
    translated = translated.replace(/Sin embargo/g, "Upéicharõ jepe");
    
    // Replace keywords
    Object.keys(JOPARA_DICTIONARY).forEach(key => {
        const regex = new RegExp(`\\b${key}\\b`, 'gi'); // Case insensitive word boundary
        translated = translated.replace(regex, (match) => {
            // Keep original casing if possible, else use dictionary value
            const replacement = JOPARA_DICTIONARY[key];
            return match[0] === match[0].toUpperCase() ? replacement : replacement.toLowerCase();
        });
    });

    return translated;
};

const translateContent = (data: { theory: LessonContent, quiz: QuizQuestion[], simulation: SimulationGuide }, lang: 'es' | 'gn') => {
    if (lang === 'es') return data;

    // Deep copy to avoid mutating original
    const newData = JSON.parse(JSON.stringify(data));

    // Translate Slides
    newData.theory.slides.forEach((slide: any) => {
        slide.title = convertToJopara(slide.title);
        slide.content = convertToJopara(slide.content);
        if (slide.fabiTip) slide.fabiTip = convertToJopara(slide.fabiTip);
    });

    // Translate Quiz
    newData.quiz.forEach((q: any) => {
        q.question = convertToJopara(q.question);
        q.options = q.options.map((opt: string) => convertToJopara(opt));
        q.explanation = convertToJopara(q.explanation);
    });

    // Translate Simulation Guide
    newData.simulation.title = convertToJopara(newData.simulation.title);
    newData.simulation.objective = convertToJopara(newData.simulation.objective);
    newData.simulation.conceptExplanation = convertToJopara(newData.simulation.conceptExplanation);
    newData.simulation.controlsExplanation = convertToJopara(newData.simulation.controlsExplanation);

    return newData;
};

// --- CONTENT CREATION ---

const getRandomTip = () => {
    const tips = [
        "¡Toma nota de esto para el quiz!", 
        "¡Este concepto será clave en la simulación!", 
        "La ciencia nos ayuda a entender el universo.", 
        "¿Sabías esto? ¡Es fascinante!", 
        "¡Sigue así, vas muy bien!",
        "Recuerda relacionar esto con lo que ya sabes."
    ];
    return tips[Math.floor(Math.random() * tips.length)];
};

const createContent = (
    slides: {t: string, c: string, i: string, tip?: string}[], 
    questions: {q: string, o: string[], a: number}[],
    sim: SimulationGuide
): { theory: LessonContent, quiz: QuizQuestion[], simulation: SimulationGuide } => {
    return {
        theory: {
            slides: slides.map(s => ({
                title: s.t,
                content: s.c,
                imageUrl: s.i,
                fabiTip: s.tip || getRandomTip()
            }))
        },
        quiz: questions.map(q => ({
            question: q.q,
            options: q.o,
            correctAnswer: q.a,
            explanation: "Respuesta correcta basada en la teoría estudiada."
        })),
        simulation: sim
    };
};

const DATA: Record<string, { theory: LessonContent, quiz: QuizQuestion[], simulation: SimulationGuide }> = {
    // =========================================================================
    // TECHNOLOGY / CODING
    // =========================================================================
    
    // L1: ALGORITMOS (SECUENCIAS)
    "technology_1": createContent(
        [
            { t: "1. ¿Qué es un Algoritmo?", c: "Un algoritmo es como una receta de cocina: una **serie de pasos ordenados** para lograr algo. Las computadoras no son inteligentes, solo siguen recetas muy rápido.", i: IMAGES.metaphors.recipe, tip: "Orden es la clave." },
            { t: "2. La Secuencia Importa", c: "Si en una receta pones los huevos en la sartén *antes* de romperlos, sale mal. En código, el orden de las instrucciones (arriba hacia abajo) es vital.", i: IMAGES.technology.code },
            { t: "3. Lenguajes de Programación", c: "Las computadoras hablan binario (1 y 0). Nosotros usamos lenguajes como Python o JavaScript (o bloques) para darles órdenes que traduzcan.", i: IMAGES.technology.matrix },
            { t: "4. Input y Output", c: "**Input (Entrada):** Lo que le das a la máquina (clic, texto). **Output (Salida):** Lo que la máquina te devuelve (imagen, sonido, cálculo).", i: IMAGES.technology.circuit },
            { t: "5. Precisión Absoluta", c: "Si le dices a un robot 've a la puerta' y hay una silla en medio, chocará. Debes decir: 'avanza, esquiva silla, avanza'.", i: IMAGES.technology.robot },
            { t: "6. Pensamiento Computacional", c: "Es la habilidad de dividir un problema gigante en pasos pequeñitos que una máquina pueda entender. ¡Es un superpoder!", i: IMAGES.metaphors.puzzle }
        ],
        [
            { q: "¿Qué es un algoritmo?", o: ["Un robot", "Una serie de pasos ordenados", "Un virus informático", "Una pieza de hardware"], a: 1 },
            { q: "¿Por qué importa el orden de los pasos?", o: ["No importa", "Para que se vea bonito", "Para que funcione lógicamente", "Para ahorrar batería"], a: 2 },
            { q: "Lo que la computadora te devuelve se llama...", o: ["Input", "Output", "Bug", "Hardware"], a: 1 },
            { q: "El lenguaje que realmente entienden las máquinas es...", o: ["Inglés", "Español", "Binario (1 y 0)", "Python"], a: 2 },
            { q: "Si un robot choca, ¿de quién es la culpa?", o: ["Del robot", "Del programador (algoritmo)", "De la batería", "Del suelo"], a: 1 }
        ],
        {
            title: "HACKER INICIADO",
            objective: "Guía al avatar a la salida.",
            conceptExplanation: "Crea una secuencia lógica.",
            controlsExplanation: "Arrastra bloques de movimiento.",
            config: { level: 1, type: 'sequence' }
        }
    ),

    // L2: DEBUGGING (DEPURACIÓN)
    "technology_2": createContent(
        [
            { t: "1. ¿Qué es un Bug?", c: "Un **Bug** es un error en el código. El término viene de 1947, cuando una polilla real (bug) se metió en una computadora gigante y la averió.", i: IMAGES.technology.bug, tip: "¡Malditas polillas!" },
            { t: "2. Debugging (Depuración)", c: "Es el arte de encontrar y arreglar errores. Los programadores pasan más tiempo arreglando código (debugging) que escribiendo nuevo.", i: IMAGES.technology.screen_glitch },
            { t: "3. Tipos de Errores", c: "**Sintaxis:** Escribiste mal una palabra (como 'prnt' en vez de 'print'). **Lógica:** El código corre, pero hace lo incorrecto (el robot gira a la izquierda en vez de derecha).", i: IMAGES.metaphors.maze },
            { t: "4. Leer el Código", c: "Para arreglar algo, debes leerlo paso a paso simulando ser la computadora. 'A ver, aquí avanzo, aquí giro... ¡Ajá! Aquí está el error'.", i: IMAGES.technology.code },
            { t: "5. Prueba y Error", c: "No tengas miedo de fallar. En programación, fallar te da pistas. Si el código falla en la línea 5, ya sabes dónde buscar.", i: IMAGES.metaphors.puzzle },
            { t: "6. La Goma de Pato", c: "Muchos programadores explican su código a un patito de hule. Al decirlo en voz alta, suelen darse cuenta del error ellos mismos.", i: IMAGES.technology.duck }
        ],
        [
            { q: "¿Cuál es el origen de la palabra 'Bug'?", o: ["Un virus", "Un error matemático", "Una polilla real", "Un cable roto"], a: 2 },
            { q: "¿Qué es 'Debugging'?", o: ["Crear virus", "Limpiar la pantalla", "Arreglar errores en el código", "Instalar juegos"], a: 2 },
            { q: "Si el robot gira al lado contrario, es un error de...", o: ["Sintaxis", "Lógica", "Hardware", "Electricidad"], a: 1 },
            { q: "¿Qué ayuda a encontrar errores?", o: ["Leer el código paso a paso", "Golpear el teclado", "Gritar", "Apagar la pantalla"], a: 0 },
            { q: "¿Qué es el 'Rubber Ducking'?", o: ["Bañarse", "Explicar el código a un pato", "Comer pato", "Nadar"], a: 1 }
        ],
        {
            title: "CAZADOR DE BUGS",
            objective: "Corrige el código roto.",
            conceptExplanation: "El script tiene errores.",
            controlsExplanation: "Elimina bloques incorrectos.",
            config: { level: 2, type: 'debug' }
        }
    ),

    // L3: BUCLES (LOOPS)
    "technology_3": createContent(
        [
            { t: "1. El Poder de Repetir", c: "Imagina escribir 'Avanza' 100 veces. ¡Qué aburrido! En programación usamos **Bucles (Loops)** para repetir acciones automáticamente.", i: IMAGES.metaphors.clock, tip: "DRY: Don't Repeat Yourself." },
            { t: "2. Bucle 'Repetir X veces'", c: "Le dices a la máquina: 'Haz esto 5 veces'. Es perfecto para dibujar cuadrados (Avanza, Gira, Avanza, Gira...).", i: IMAGES.technology.blocks },
            { t: "3. Patrones", c: "Para usar bucles, debes identificar **patrones**. Si ves que el robot hace 'Paso, Salto, Paso, Salto', puedes poner eso dentro de un bucle.", i: IMAGES.technology.matrix },
            { t: "4. Bucle Infinito", c: "¡Cuidado! Si le dices 'Repite por siempre', la computadora se quedará congelada haciéndolo eternamente hasta que se le acabe la batería o la apagues.", i: IMAGES.technology.screen_glitch },
            { t: "5. Eficiencia", c: "Un código con bucles es más corto, más fácil de leer y ocupa menos memoria. 3 líneas de bucle valen por 1000 líneas de comandos repetidos.", i: IMAGES.global.server },
            { t: "6. Bucles en la Vida", c: "Tu corazón late en bucle. El sol sale en bucle. Las estaciones del año son un bucle. ¡La naturaleza ama los ciclos!", i: IMAGES.physics.water_sphere }
        ],
        [
            { q: "¿Para qué sirve un bucle?", o: ["Para frenar", "Para repetir instrucciones", "Para borrar datos", "Para hackear"], a: 1 },
            { q: "¿Qué es un bucle infinito?", o: ["Uno que nunca termina", "Uno muy grande", "Uno de 8 pasos", "Un error de sintaxis"], a: 0 },
            { q: "¿Qué debes buscar para usar un bucle?", o: ["Colores", "Patrones repetitivos", "Números pares", "Errores"], a: 1 },
            { q: "Un código con bucles es...", o: ["Más largo", "Más eficiente", "Más lento", "Más pesado"], a: 1 },
            { q: "DRY significa...", o: ["Don't Repeat Yourself", "Do Repeat Yes", "Data Run Yet", "Ninguna"], a: 0 }
        ],
        {
            title: "MAESTRO DEL CICLO",
            objective: "Cruza el puente largo.",
            conceptExplanation: "Usa el bloque REPETIR.",
            controlsExplanation: "Ahorra bloques usando bucles.",
            config: { level: 3, type: 'loop' }
        }
    ),

    // L4: CONDICIONALES
    "technology_4": createContent(
        [
            { t: "1. Tomando Decisiones", c: "Los programas no son lineales. A veces deben elegir. Usamos **Condicionales**: 'Si pasa X, entonces haz Y'.", i: IMAGES.metaphors.traffic_light },
            { t: "2. IF (Si...)", c: "Es la estructura básica. 'SI llueve, ENTONCES llevo paraguas'. La computadora evalúa si la condición es Verdadera o Falsa.", i: IMAGES.metaphors.maze },
            { t: "3. ELSE (Si no...)", c: "¿Qué pasa si NO llueve? Usamos ELSE. 'SI llueve llevo paraguas, SI NO (Else) llevo gafas de sol'. Cubres todas las opciones.", i: IMAGES.math.intercept },
            { t: "4. Sensores", c: "En robótica, los condicionales usan sensores. 'SI el sensor de choque detecta pared, ENTONCES gira'. Así funcionan las aspiradoras robot.", i: IMAGES.technology.robot },
            { t: "5. Anidación", c: "Puedes poner un SI dentro de otro SI. 'SI tengo hambre (Y SI tengo dinero) -> Compro pizza'. Se vuelve complejo rápido.", i: IMAGES.technology.circuit },
            { t: "6. Videojuegos", c: "Todo videojuego es puro condicional. 'SI tocas la moneda, puntos +10'. 'SI salud = 0, Game Over'.", i: IMAGES.ui.gachaBox }
        ],
        [
            { q: "¿Qué estructura permite tomar decisiones?", o: ["Bucle", "Condicional (IF)", "Variable", "Array"], a: 1 },
            { q: "¿Qué hace el ELSE?", o: ["Repite", "Ejecuta si la condición es Falsa", "Borra todo", "Inicia el programa"], a: 1 },
            { q: "Un ejemplo de condicional en la vida real es...", o: ["Respirar", "Caminar recto", "Si tengo frío, me pongo abrigo", "Contar hasta 10"], a: 2 },
            { q: "En videojuegos, 'Si salud = 0' entonces...", o: ["Ganas", "Game Over", "Saltas", "Nada"], a: 1 },
            { q: "Los robots usan condicionales con...", o: ["Sensores", "Ruedas", "Aceite", "Magia"], a: 0 }
        ],
        {
            title: "EL LABERINTO LÓGICO",
            objective: "Esquiva peligros.",
            conceptExplanation: "Usa lógica SI/NO.",
            controlsExplanation: "Detecta lava y gira.",
            config: { level: 4, type: 'conditional' }
        }
    ),

    // L5: FUNCIONES
    "technology_5": createContent(
        [
            { t: "1. Divide y Vencerás", c: "Cuando un programa es gigante, no puedes escribir todo seguido. Creas **Funciones**: pequeños sub-programas que hacen una tarea específica.", i: IMAGES.metaphors.toolbox },
            { t: "2. Reutilización", c: "Imagina enseñar a un perro el truco 'Hacerse el muerto'. Una vez lo aprende, solo dices la palabra clave y lo hace. No tienes que explicarle cada movimiento de nuevo.", i: IMAGES.technology.robot },
            { t: "3. Modularidad", c: "Puedes tener una función 'Saltar', otra 'Disparar'. Si el salto falla, solo revisas la función 'Saltar', no todo el código.", i: IMAGES.technology.blocks },
            { t: "4. Parámetros", c: "Las funciones pueden recibir datos. Función 'Saludar(nombre)'. Si le das 'Ana', dice 'Hola Ana'. Son flexibles.", i: IMAGES.metaphors.recipe },
            { t: "5. Librerías", c: "Los programadores comparten funciones. No tienes que programar cómo dibujar un círculo desde cero, usas una librería gráfica que ya tiene la función.", i: IMAGES.global.server },
            { t: "6. Abstracción", c: "Usar funciones te permite ignorar los detalles complicados y enfocarte en la idea general. Es la clave de la ingeniería de software.", i: IMAGES.math.blueprint }
        ],
        [
            { q: "¿Qué es una función?", o: ["Un error", "Un sub-programa reutilizable", "Un tipo de variable", "Un botón"], a: 1 },
            { q: "¿Cuál es la ventaja principal de las funciones?", o: ["Hacen el código más bonito", "Evitan repetir código", "Usan más memoria", "Son difíciles"], a: 1 },
            { q: "¿Qué son los parámetros?", o: ["Datos que recibe la función", "Errores", "Colores", "Cables"], a: 0 },
            { q: "Si 'Saltar' falla, ¿dónde revisas?", o: ["En todo el código", "En la función 'Saltar'", "En la función 'Correr'", "En el monitor"], a: 1 },
            { q: "Las funciones permiten...", o: ["Abstracción", "Confusión", "Destrucción", "Lentitud"], a: 0 }
        ],
        {
            title: "SISTEMA MAESTRO",
            objective: "Usa funciones para ganar.",
            conceptExplanation: "Crea bloques personalizados.",
            controlsExplanation: "Define y llama funciones.",
            config: { level: 5, type: 'functions' }
        }
    ),

    // =========================================================================
    // PHYSICS
    // =========================================================================
    
    // L1: INTRO MOVIMIENTO (EARTH)
    "physics_1": createContent(
        [
            { t: "1. La Fuerza Invisible", c: "La gravedad es una de las 4 fuerzas fundamentales. En la Tierra, nos atrae hacia el centro con una aceleración de **9.8 m/s²**. Sin ella, la atmósfera se escaparía al espacio.", i: IMAGES.physics.earth, tip: "Es lo que nos mantiene con los pies en la tierra." },
            { t: "2. Masa vs. Peso", c: "La **Masa** es cuánta materia tienes (kg). El **Peso** es la fuerza con la que la gravedad tira de esa masa (Newtons). Tu masa es la misma aquí y en Marte, pero tu peso cambia.", i: IMAGES.physics.force },
            { t: "3. El Experimento de Galileo", c: "Galileo demostró que **todos los objetos caen a la misma velocidad** sin importar su masa, si ignoramos el aire. Un martillo y una pluma tocan el suelo al mismo tiempo en el vacío.", i: IMAGES.physics.feather },
            { t: "4. Aceleración Constante", c: "Al caer, no vas a una velocidad fija. **Aceleras**. Cada segundo que pasa, tu velocidad aumenta 9.8 m/s. (0, 9.8, 19.6, 29.4...)", i: IMAGES.physics.acceleration },
            { t: "5. Movimiento de Proyectiles", c: "Cuando lanzas algo, combinas dos movimientos: uno horizontal (constante) y uno vertical (acelerado hacia abajo). Esto crea una curva llamada **Parábola**.", i: IMAGES.physics.trajectory },
            { t: "6. Satélites", c: "La Estación Espacial está en 'caída libre' constante alrededor de la Tierra. Se mueve tan rápido hacia adelante que, al caer, la Tierra se curva debajo de ella. ¡Nunca toca el suelo!", i: IMAGES.global.network, tip: "Caer con estilo." }
        ],
        [
            { q: "¿Cuál es el valor estándar de la gravedad terrestre?", o: ["5.5 m/s²", "9.8 m/s²", "12 m/s²", "0 m/s²"], a: 1 },
            { q: "Si viajas a Júpiter, ¿qué cambia?", o: ["Tu masa", "Tu peso", "Tus átomos", "Tu edad"], a: 1 },
            { q: "En ausencia de aire, ¿qué cae más rápido?", o: ["Un piano", "Una moneda", "Caen igual", "La moneda"], a: 2 },
            { q: "¿Qué forma geométrica describe un balón lanzado?", o: ["Círculo", "Línea recta", "Parábola", "Hipérbola"], a: 2 },
            { q: "¿Qué le pasa a la velocidad de un objeto que cae?", o: ["Se mantiene igual", "Aumenta constantemente", "Disminuye", "Llega a cero"], a: 1 },
        ],
        {
            title: "CAMPO DE TIRO: TIERRA",
            objective: "Acierta al blanco usando gravedad estándar.",
            conceptExplanation: "Gravedad 9.8 m/s². Ajusta tu ángulo.",
            controlsExplanation: "Dispara con 45 grados para máximo alcance.",
            config: { gravity: 9.8, bgImage: IMAGES.physics.earth, theme: 'earth' }
        }
    ),

    // L2: ACELERACIÓN (MOON)
    "physics_2": createContent(
        [
            { t: "1. Definiciones Clave", c: "**Posición**: Dónde estás.\n**Velocidad**: Qué tan rápido cambias de posición.\n**Aceleración**: Qué tan rápido cambia tu velocidad.", i: IMAGES.physics.acceleration },
            { t: "2. Sentir la Aceleración", c: "No sientes la velocidad (en un avión a 900km/h te sientes quieto). Solo sientes la **aceleración** (el empujón al despegar o frenar).", i: IMAGES.physics.rocket },
            { t: "3. Gravedad Lunar", c: "La Luna tiene 1/6 de la masa de la Tierra. Su gravedad es **1.6 m/s²**. Allí, caerías muy lentamente, como en cámara lenta.", i: IMAGES.physics.moon },
            { t: "4. Fórmulas Básicas", c: "Velocidad final = Velocidad inicial + (Aceleración × Tiempo). Si dejas caer una piedra en la Luna por 3 segundos: V = 0 + (1.6 × 3) = 4.8 m/s.", i: IMAGES.physics.formula, tip: "V = Vo + at" },
            { t: "5. Resistencia del Aire", c: "En la Tierra, el aire frena los objetos rápidos hasta una 'Velocidad Terminal'. En la Luna, como no hay aire, sigues acelerando hasta golpear el suelo.", i: IMAGES.physics.void },
            { t: "6. Salto Lunar", c: "Como la gravedad te frena menos, tus músculos pueden impulsarte 6 veces más alto que en la Tierra. ¡Podrías saltar sobre una casa pequeña!", i: IMAGES.physics.moon }
        ],
        [
            { q: "¿Qué sentimos físicamente?", o: ["Velocidad constante", "Aceleración", "Posición", "Tiempo"], a: 1 },
            { q: "¿Cuál es la gravedad aproximada de la Luna?", o: ["9.8 m/s²", "1.6 m/s²", "5 m/s²", "0.5 m/s²"], a: 1 },
            { q: "Si aceleras a 2 m/s² durante 4 segundos partiendo de 0, ¿cuál es tu velocidad?", o: ["2 m/s", "6 m/s", "8 m/s", "4 m/s"], a: 2 },
            { q: "¿Por qué no hay velocidad terminal en la Luna?", o: ["No hay gravedad", "No hay atmósfera", "Es muy pequeña", "Es gris"], a: 1 },
            { q: "¿Cuánto más alto saltarías en la Luna aprox?", o: ["Igual", "El doble", "6 veces más", "Menos"], a: 2 },
        ],
        {
            title: "CAMPO DE TIRO: LUNA",
            objective: "Observa la aceleración lenta.",
            conceptExplanation: "Gravedad 1.6 m/s². Todo parece cámara lenta.",
            controlsExplanation: "Usa poca fuerza, ¡todo vuela lejos!",
            config: { gravity: 1.6, bgImage: IMAGES.physics.moon, theme: 'moon' }
        }
    ),

    // L3: TIRO PARABÓLICO
    "physics_3": createContent(
        [
            { t: "1. Anatomía de la Parábola", c: "Una trayectoria parabólica es simétrica. El objeto sube, alcanza un máximo, y baja igual que como subió (en terreno plano).", i: IMAGES.physics.trajectory },
            { t: "2. El Vértice", c: "Es el punto más alto. Aquí, la velocidad vertical es **CERO** por un instante. La gravedad ha frenado toda la subida y está a punto de acelerar la bajada.", i: IMAGES.math.origin },
            { t: "3. Alcance Horizontal", c: "Depende de la velocidad inicial y del ángulo. Si lanzas muy vertical, cae cerca. Si lanzas muy horizontal, cae rápido.", i: IMAGES.physics.force },
            { t: "4. El Ángulo Dorado", c: "Matemáticamente, **45 grados** es el ángulo que logra la mayor distancia posible en el vacío. (sen(2×45) = 1, el máximo valor).", i: IMAGES.physics.angle, tip: "45° es el rey." },
            { t: "5. Ángulos Complementarios", c: "Lanzar a 30° y a 60° te dará exactamente el mismo alcance horizontal, aunque las alturas serán diferentes. (30+60=90).", i: IMAGES.math.climb },
            { t: "6. Aplicaciones", c: "Desde deportes (baloncesto, golf) hasta la ingeniería de cohetes y fuentes de agua. Todo sigue estas leyes.", i: IMAGES.physics.water_sphere }
        ],
        [
            { q: "¿Cuánto vale la velocidad vertical en el vértice?", o: ["Máxima", "Mínima", "Cero", "Igual a la inicial"], a: 2 },
            { q: "¿Qué ángulo da el máximo alcance?", o: ["30°", "45°", "60°", "90°"], a: 1 },
            { q: "Si lanzas a 30°, ¿qué otro ángulo cae en el mismo lugar?", o: ["45°", "50°", "60°", "20°"], a: 2 },
            { q: "La forma de la trayectoria se llama:", o: ["Círculo", "Elipse", "Parábola", "Recta"], a: 2 },
            { q: "¿Qué fuerza curva la trayectoria?", o: ["El viento", "La gravedad", "El impulso", "El magnetismo"], a: 1 },
        ],
        {
            title: "CAMPO DE TIRO: MARTE",
            objective: "Calcula la parábola exacta.",
            conceptExplanation: "Gravedad 3.7 m/s². El punto medio.",
            controlsExplanation: "Apunta al rover lejano.",
            config: { gravity: 3.7, bgImage: IMAGES.physics.mars, theme: 'mars' }
        }
    ),

    // L4: VECTORES
    "physics_4": createContent(
        [
            { t: "1. Escalar vs Vector", c: "Un escalar es solo un número (masa: 5kg). Un **Vector** es número + dirección (fuerza: 5N hacia abajo). Se dibujan como flechas.", i: IMAGES.physics.force },
            { t: "2. Descomposición", c: "Un vector diagonal se puede separar en dos: una sombra en el suelo (X) y una altura en la pared (Y). Es trigonometría básica.", i: IMAGES.physics.angle },
            { t: "3. Independencia", c: "El movimiento en X no afecta al movimiento en Y. Si disparas una bala horizontalmente y dejas caer otra al mismo tiempo, ¡tocan el suelo a la vez!", i: IMAGES.physics.feather },
            { t: "4. Suma de Vectores", c: "Si un barco va al norte a 10km/h y la corriente va al este a 10km/h, el barco se moverá en diagonal al noreste.", i: IMAGES.math.grid },
            { t: "5. Gravedad Extrema: Júpiter", c: "En Júpiter (g=24.8), el vector de peso es enorme. Necesitas vectores de fuerza gigantescos para moverte. Tus huesos pesarían 2.5 veces más.", i: IMAGES.physics.jupiter },
            { t: "6. Aterrizajes", c: "Para aterrizar en Marte, los ingenieros deben calcular vectores de frenado precisos para cancelar la velocidad de caída justo antes de tocar el suelo.", i: IMAGES.physics.rocket }
        ],
        [
            { q: "¿Qué necesita un vector además de magnitud?", o: ["Color", "Dirección", "Peso", "Tiempo"], a: 1 },
            { q: "Si disparas horizontalmente y dejas caer una bola, ¿cuál cae primero?", o: ["La disparada", "La que cae", "Llegan igual", "Depende del aire"], a: 2 },
            { q: "¿Cómo se representa un vector gráficamente?", o: ["Un punto", "Una flecha", "Un círculo", "Un cuadrado"], a: 1 },
            { q: "En Júpiter, los vectores de peso son...", o: ["Menores", "Iguales", "Mucho mayores", "Cero"], a: 2 },
            { q: "La velocidad es un...", o: ["Escalar", "Vector", "Sentimiento", "Lugar"], a: 1 },
        ],
        {
            title: "CAMPO DE TIRO: JÚPITER",
            objective: "Vence la gravedad aplastante.",
            conceptExplanation: "Gravedad 24.8 m/s². Requiere máxima potencia.",
            controlsExplanation: "¡Sube la potencia al 100%!",
            config: { gravity: 24.8, bgImage: IMAGES.physics.jupiter, theme: 'storm' }
        }
    ),

    // L5: GRAVEDAD CERO
    "physics_5": createContent(
        [
            { t: "1. La Inercia", c: "1ª Ley de Newton: Las cosas quieren seguir haciendo lo que ya hacen. Si se mueven, se seguirán moviendo recto hasta que algo las pare.", i: IMAGES.physics.void },
            { t: "2. ¿Existe la Gravedad Cero?", c: "Técnicamente, la gravedad llega a todas partes. Pero si estás lejos de masas grandes, es casi cero. Lo llamamos **Microgravedad**.", i: IMAGES.physics.earth },
            { t: "3. Trayectorias Rectas", c: "Sin una fuerza de gravedad que curve el camino, un proyectil viaja en una **Línea Recta** perfecta para siempre.", i: IMAGES.physics.trajectory },
            { t: "4. Conservación del Momento", c: "En el espacio, si lanzas una llave inglesa hacia adelante, tú sales disparado hacia atrás. Acción y Reacción.", i: IMAGES.physics.force },
            { t: "5. Fluidos en el Espacio", c: "El agua no cae. Se junta en esferas perfectas debido a la tensión superficial. ¡Beber es difícil sin gravedad!", i: IMAGES.physics.water_sphere },
            { t: "6. Viajes Interestelares", c: "Para ir a otras estrellas, apuntamos la nave, aceleramos una vez, y luego apagamos motores. La inercia nos lleva el resto del camino.", i: IMAGES.physics.rocket }
        ],
        [
            { q: "¿Qué ley explica que sigamos moviéndonos sin motor?", o: ["Gravedad", "Inercia", "Termodinámica", "Magnetismo"], a: 1 },
            { q: "En el espacio profundo, ¿cómo se mueven los objetos?", o: ["En círculos", "En zig-zag", "En línea recta", "Se detienen"], a: 2 },
            { q: "Si lanzas algo en el espacio, ¿qué te pasa a ti?", o: ["Nada", "Te mueves al revés", "Explotas", "Te detienes"], a: 1 },
            { q: "¿Qué forma toma el agua en microgravedad?", o: ["Plana", "Esfera", "Cubo", "Pirámide"], a: 1 },
            { q: "¿Necesitas combustible para mantener la velocidad en el vacío?", o: ["Sí, mucho", "No, por la inercia", "Solo un poco", "Depende del cohete"], a: 1 },
        ],
        {
            title: "CAMPO DE TIRO: VACÍO",
            objective: "Dispara en línea recta.",
            conceptExplanation: "Gravedad 0 m/s². No hay caída.",
            controlsExplanation: "Apunta directo al blanco flotante.",
            config: { gravity: 0, bgImage: IMAGES.physics.void, theme: 'space' }
        }
    ),

    // =========================================================================
    // MATH
    // =========================================================================
    
    // L1: PLANO CARTESIANO
    "math_1": createContent(
        [
            { t: "1. René Descartes", c: "Cuenta la leyenda que Descartes inventó este sistema viendo una mosca en el techo. Quería describir su posición exacta usando números.", i: IMAGES.math.grid },
            { t: "2. Los Ejes", c: "Son dos rectas numéricas perpendiculares. **X** es horizontal (izquierda-derecha). **Y** es vertical (arriba-abajo).", i: IMAGES.math.origin },
            { t: "3. El Origen (0,0)", c: "Es el punto central donde se cruzan los ejes. Es el 'kilómetro cero' de las matemáticas. Todo se mide desde aquí.", i: IMAGES.math.origin },
            { t: "4. Los 4 Cuadrantes", c: "I (+,+): Arriba derecha.\nII (-,+): Arriba izquierda.\nIII (-,-): Abajo izquierda.\nIV (+,-): Abajo derecha.", i: IMAGES.math.grid, tip: "Giran contra el reloj." },
            { t: "5. Puntos en los Ejes", c: "Si un punto está sobre la línea X, su coordenada Y es 0 (ej: 5,0). Si está sobre la línea Y, su X es 0 (ej: 0,5).", i: IMAGES.math.intercept },
            { t: "6. Uso Real", c: "Mapas de videojuegos, pantallas de píxeles, GPS, arquitectura... Todo usa coordenadas cartesianas.", i: IMAGES.math.blueprint }
        ],
        [
            { q: "¿Quién inspiró el plano cartesiano?", o: ["Newton", "Descartes", "Einstein", "Pitágoras"], a: 1 },
            { q: "¿Cómo se llama el eje horizontal?", o: ["X", "Y", "Z", "W"], a: 0 },
            { q: "¿Cuáles son las coordenadas del Origen?", o: ["(1,1)", "(0,0)", "(10,10)", "Infinito"], a: 1 },
            { q: "El cuadrante con ambos números negativos es el...", o: ["I", "II", "III", "IV"], a: 2 },
            { q: "Un punto en (0, 5) está sobre...", o: ["El eje X", "El eje Y", "El origen", "El aire"], a: 1 },
        ],
        { title: "EL ORIGEN", objective: "Dibuja una línea por el origen.", conceptExplanation: "Pasa por (0,0).", controlsExplanation: "Intercepto en 0.", config: { slopeRange: 1 } }
    ),

    // L2: COORDENADAS
    "math_2": createContent(
        [
            { t: "1. Pares Ordenados", c: "Siempre se escribe **(x, y)**. X va primero porque es como caminar hasta el edificio, e Y va segundo porque es subir el ascensor.", i: IMAGES.math.grid },
            { t: "2. Signos Positivos", c: "X Positiva = Derecha. Y Positiva = Arriba. El cuadrante I es la zona de los positivos.", i: IMAGES.math.climb },
            { t: "3. Signos Negativos", c: "X Negativa = Izquierda. Y Negativa = Abajo. Es como ir al sótano o retroceder.", i: IMAGES.math.origin },
            { t: "4. Encontrando Puntos", c: "Para (-3, 2): Empieza en el centro, muévete 3 a la izquierda, luego sube 2.", i: IMAGES.metaphors.maze },
            { t: "5. Distancia", c: "Podemos calcular la distancia entre dos puntos formando un triángulo y usando a Pitágoras. ¡Todo conecta!", i: IMAGES.physics.angle },
            { t: "6. Coordenadas 3D", c: "En el mundo real añadimos un tercer eje: **Z** (profundidad). Así funcionan los videojuegos 3D (x, y, z).", i: IMAGES.technology.matrix }
        ],
        [
            { q: "En el par (x, y), ¿cuál movimiento es vertical?", o: ["x", "y", "ambos", "ninguno"], a: 1 },
            { q: "Para graficar (2, -4) te mueves...", o: ["Derecha y Arriba", "Izquierda y Abajo", "Derecha y Abajo", "Izquierda y Arriba"], a: 2 },
            { q: "¿Qué signo tiene X si te mueves a la izquierda?", o: ["Positivo", "Negativo", "Neutro", "Doble"], a: 1 },
            { q: "¿Qué eje se añade para el 3D?", o: ["A", "B", "Z", "W"], a: 2 },
            { q: "El origen es...", o: ["(1,1)", "(0,0)", "(x,y)", "(1,0)"], a: 1 },
        ],
        { title: "COORDENADAS", objective: "Ajusta la línea.", conceptExplanation: "Conecta los puntos.", controlsExplanation: "Cambia m y b.", config: { slopeRange: 2 } }
    ),

    // L3: PENDIENTES
    "math_3": createContent(
        [
            { t: "1. ¿Qué es m?", c: "La pendiente (**m**) es el grado de inclinación de una recta. Nos dice cuánto sube (o baja) por cada paso que avanza.", i: IMAGES.math.climb },
            { t: "2. Rise over Run", c: "La fórmula mágica es **Elevación ÷ Avance**. Si subes 3 metros por cada 1 metro que avanzas, m = 3/1 = 3.", i: IMAGES.metaphors.stairs },
            { t: "3. Positiva vs Negativa", c: "**Positiva (/)**: Sube de izquierda a derecha. **Negativa (\\)**: Baja de izquierda a derecha.", i: IMAGES.physics.trajectory },
            { t: "4. Cero e Indefinida", c: "Una línea horizontal tiene **m = 0** (no hay subida). una línea vertical tiene pendiente **Indefinida** (es imposible de escalar).", i: IMAGES.metaphors.bridge },
            { t: "5. Valor Absoluto", c: "Entre más grande sea el número (ej: 10 vs 0.5), más empinada es la recta. Una pendiente de 10 es casi una pared.", i: IMAGES.math.mountain },
            { t: "6. En la vida real", c: "Las carreteras tienen límites de pendiente (generalmente 6% o 0.06) para que los camiones puedan subir. Los techos se diseñan según la lluvia.", i: IMAGES.history.city }
        ],
        [
            { q: "¿Qué letra simboliza la pendiente?", o: ["p", "x", "m", "b"], a: 2 },
            { q: "Si una recta baja de izquierda a derecha, su pendiente es...", o: ["Positiva", "Negativa", "Cero", "Infinita"], a: 1 },
            { q: "¿Qué pendiente es horizontal?", o: ["1", "-1", "0", "100"], a: 2 },
            { q: "Fórmula de pendiente:", o: ["Avance / Elevación", "Elevación / Avance", "X / Y", "Suma total"], a: 1 },
            { q: "¿Qué pendiente es más empinada?", o: ["0.1", "1", "5", "0.5"], a: 2 },
        ],
        { title: "MAESTRO DE PENDIENTES", objective: "Iguala la inclinación.", conceptExplanation: "Controla la 'm'.", controlsExplanation: "Prueba negativos.", config: { slopeRange: 4 } }
    ),

    // L4: INTERCEPTOS
    "math_4": createContent(
        [
            { t: "1. El Intercepto Y", c: "Es el punto donde la línea corta al eje vertical Y. Lo llamamos **b** en la ecuación. Es el 'punto de partida'.", i: IMAGES.math.intercept },
            { t: "2. Significado Gráfico", c: "Si b=0, la línea pasa por el origen. Si b=5, la línea cruza arriba. Si b=-3, cruza abajo.", i: IMAGES.math.grid },
            { t: "3. Significado Real", c: "Imagina un taxi. Te cobra $5 solo por subirte (b=5) y luego $2 por km (m=2). El intercepto es el costo fijo inicial.", i: IMAGES.math.taxi },
            { t: "4. Intercepto X", c: "También existe el punto donde cruza el eje X (La Raíz), pero en la forma 'y=mx+b' nos enfocamos en el eje Y.", i: IMAGES.metaphors.bridge },
            { t: "5. Cambiando b", c: "Si cambias 'b' pero dejas 'm' igual, la línea se mueve arriba o abajo, pero mantiene su ángulo. Creas líneas **Paralelas**.", i: IMAGES.technology.matrix },
            { t: "6. Encontrando b", c: "Si tienes la gráfica, solo mira dónde toca el eje vertical. Ese número es tu b.", i: IMAGES.math.origin }
        ],
        [
            { q: "¿Qué representa 'b'?", o: ["La pendiente", "El intercepto Y", "El intercepto X", "El final"], a: 1 },
            { q: "Si un taxi cobra $10 de base, ¿cuál es su b?", o: ["0", "1", "10", "Depende"], a: 2 },
            { q: "Si cambias b pero no m, las líneas son...", o: ["Cruzadas", "Perpendiculares", "Paralelas", "Curvas"], a: 2 },
            { q: "Si la línea pasa por el origen, b es...", o: ["1", "0", "-1", "Infinito"], a: 1 },
            { q: "¿Dónde miramos para encontrar b?", o: ["Eje Horizontal", "Eje Vertical", "En la esquina", "En el centro"], a: 1 },
        ],
        { title: "EL ASCENSOR", objective: "Mueve la línea verticalmente.", conceptExplanation: "Cambia 'b'.", controlsExplanation: "Sube o baja la recta.", config: { slopeRange: 2 } }
    ),

    // L5: ECUACIÓN DE LA RECTA
    "math_5": createContent(
        [
            { t: "1. La Fórmula Maestra", c: "**y = mx + b**. Esta simple ecuación contiene toda la información necesaria para dibujar cualquier línea recta infinita.", i: IMAGES.math.formula },
            { t: "2. Variables vs Constantes", c: "**x** e **y** son variables (cambian para cada punto). **m** y **b** son constantes (definen la forma de la línea).", i: IMAGES.metaphors.scale },
            { t: "3. Predicción", c: "Si tienes la ecuación y = 2x + 1, puedes saber dónde estará 'y' para cualquier valor de 'x'. Si x=100, y=201.", i: IMAGES.technology.code },
            { t: "4. Modelado", c: "Los científicos usan esto para modelar fenómenos lineales. Crecimiento de bacterias simple, velocidad constante, costos de producción...", i: IMAGES.chemistry.reaction },
            { t: "5. De Gráfica a Ecuación", c: "Si ves una línea, primero halla 'b' (donde cruza Y). Luego cuenta cuadritos para hallar 'm' (subida/avance). ¡Ya tienes la fórmula!", i: IMAGES.math.blueprint },
            { t: "6. Poder Matemático", c: "Entender esta ecuación es el primer paso hacia el cálculo y la física avanzada. Es el bloque de construcción del universo matemático.", i: IMAGES.physics.void }
        ],
        [
            { q: "¿Cuál es la ecuación pendiente-intercepto?", o: ["y = mx + b", "a² + b² = c²", "E = mc²", "y = x²"], a: 0 },
            { q: "En y = -3x + 2, ¿cuál es la pendiente?", o: ["2", "3", "-3", "x"], a: 2 },
            { q: "En y = 4x - 5, ¿cuál es el intercepto?", o: ["4", "5", "-5", "0"], a: 2 },
            { q: "¿Para qué sirve esta ecuación?", o: ["Para cocinar", "Para predecir y modelar", "Para escribir", "Para nada"], a: 1 },
            { q: "Si x=0, ¿cuánto vale y?", o: ["m", "0", "b", "Incalculable"], a: 2 },
        ],
        { title: "ARQUITECTO MATEMÁTICO", objective: "Construye la recta final.", conceptExplanation: "Usa m y b juntos.", controlsExplanation: "Control total.", config: { slopeRange: 5 } }
    ),

    // =========================================================================
    // CHEMISTRY
    // =========================================================================

    // L1: ÁTOMOS
    "chemistry_1": createContent(
        [
            { t: "1. El Universo Microscópico", c: "Todo lo que tocas, ves y respiras está hecho de **Átomos**. Son increíblemente pequeños: un millón de átomos alineados apenas cubren el grosor de un cabello.", i: IMAGES.chemistry.atom },
            { t: "2. El Núcleo", c: "El centro del átomo es denso y pequeño. Contiene **Protones** (+) y **Neutrones** (0). Aquí reside casi toda la masa del átomo.", i: IMAGES.chemistry.reaction },
            { t: "3. La Nube Electrónica", c: "Los **Electrones** (-) vuelan alrededor del núcleo a gran velocidad. Son 2000 veces más ligeros que los protones. Definen el volumen del átomo.", i: IMAGES.physics.void },
            { t: "4. Espacio Vacío", c: "El átomo es 99.99% espacio vacío. Si el núcleo fuera una canica en el centro de un estadio de fútbol, los electrones estarían en las gradas más altas.", i: IMAGES.custom.abstract[0], tip: "¡Somos mayormente vacío!" },
            { t: "5. Elementos", c: "El número de Protones define qué elemento es. 1 protón = Hidrógeno. 6 protones = Carbono. 79 protones = Oro. ¡La alquimia es cambiar protones!", i: IMAGES.chemistry.gold },
            { t: "6. Isótopos", c: "A veces un átomo tiene más neutrones de lo normal. Sigue siendo el mismo elemento, pero es más pesado. Algunos son radiactivos.", i: IMAGES.chemistry.periodic }
        ],
        [
            { q: "¿Qué partícula tiene carga negativa?", o: ["Protón", "Neutrón", "Electrón", "Quark"], a: 2 },
            { q: "¿Qué hay en el núcleo?", o: ["Electrones y Protones", "Protones y Neutrones", "Solo Neutrones", "Aire"], a: 1 },
            { q: "¿Qué define el tipo de elemento?", o: ["Número de electrones", "Número de protones", "Su color", "Su temperatura"], a: 1 },
            { q: "El átomo es mayormente...", o: ["Sólido", "Líquido", "Espacio vacío", "Fuego"], a: 2 },
            { q: "¿Qué es un isótopo?", o: ["Un átomo con diferente número de neutrones", "Un átomo roto", "Un nuevo elemento", "Una molécula"], a: 0 },
        ],
        { title: "SÍNTESIS: AGUA", objective: "Crea H₂O.", conceptExplanation: "H + H + O", controlsExplanation: "Usa 2 H por cada O.", config: { moleculeType: 'water' } }
    ),
    
    // L2-L5 expanded
    "chemistry_2": createContent(
        [
            {t:"1. Enlaces Químicos",c:"Fuerza que une átomos.",i:IMAGES.metaphors.magnets}, 
            {t:"2. Iónico",c:"Uno roba electrones al otro.",i:IMAGES.chemistry.salt}, 
            {t:"3. Covalente",c:"Comparten electrones como hermanos.",i:IMAGES.chemistry.water}, 
            {t:"4. Regla del Octeto",c:"Buscan 8 electrones fuera.",i:IMAGES.chemistry.atom}, 
            {t:"5. Metálico",c:"Mar de electrones libres.",i:IMAGES.history.city}, 
            {t:"6. Moléculas",c:"Grupos de átomos unidos.",i:IMAGES.chemistry.ammonia}
        ],
        [{q:"¿Qué enlace comparte electrones?",o:["Iónico","Covalente","Metálico","Ninguno"],a:1}, {q:"¿Cuántos electrones buscan tener?",o:["2","4","8","10"],a:2}, {q:"El agua tiene enlaces...",o:["Covalentes","Iónicos","Débiles","Metálicos"],a:0}, {q:"¿Qué es una molécula?",o:["Un átomo","Un grupo de átomos","Una célula","Un protón"],a:1}, {q:"El NaCl (Sal) es un ejemplo de enlace...",o:["Covalente","Iónico","Mágico","Nuclear"],a:1}],
        { title: "SÍNTESIS: AMONIACO", objective: "Crea NH₃.", conceptExplanation: "1 N y 3 H.", controlsExplanation: "Equilibra la molécula.", config: { moleculeType: 'ammonia' } }
    ),
    "chemistry_3": createContent(
        [
            {t:"1. Reacciones",c:"Cambio de sustancias.",i:IMAGES.chemistry.reaction}, 
            {t:"2. Reactivos -> Productos",c:"Antes -> Después.",i:IMAGES.metaphors.recipe}, 
            {t:"3. Exotérmica",c:"Libera calor (Fuego).",i:IMAGES.chemistry.fire}, 
            {t:"4. Endotérmica",c:"Absorbe calor (Hielo instantáneo).",i:IMAGES.chemistry.water}, 
            {t:"5. Velocidad",c:"Catalizadores aceleran todo.",i:IMAGES.physics.acceleration}, 
            {t:"6. Evidencias",c:"Cambio de color, burbujas, calor.",i:IMAGES.chemistry.ammonia}
        ],
        [{q:"¿Qué hay al inicio de una reacción?",o:["Productos","Reactivos","Residuos","Nada"],a:1}, {q:"Si libera calor es...",o:["Endotérmica","Exotérmica","Fría","Neutra"],a:1}, {q:"¿Qué hace un catalizador?",o:["Frena","Acelera","Explota","Nada"],a:1}, {q:"La fotosíntesis absorbe luz, es...",o:["Exotérmica","Endotérmica","Mágica","Rápida"],a:1}, {q:"¿Qué indica una reacción?",o:["Burbujas","Cambio de color","Calor","Todas"],a:3}],
        { title: "COMBUSTIÓN", objective: "Quema Metano.", conceptExplanation: "Necesita Oxígeno.", controlsExplanation: "CH₄ + O₂", config: { moleculeType: 'combustion' } }
    ),
    "chemistry_4": createContent(
        [
            {t:"1. Conservación de Masa",c:"Nada se pierde.",i:IMAGES.metaphors.scale}, 
            {t:"2. Balanceo",c:"Igualar átomos a ambos lados.",i:IMAGES.math.formula}, 
            {t:"3. Coeficientes",c:"Números grandes al frente.",i:IMAGES.chemistry.reaction}, 
            {t:"4. Subíndices",c:"Números pequeños (Intocables).",i:IMAGES.chemistry.water}, 
            {t:"5. Tanteo",c:"Prueba y error sistemático.",i:IMAGES.metaphors.puzzle}, 
            {t:"6. Importancia",c:"Medicina y cocina dependen de esto.",i:IMAGES.chemistry.ammonia}
        ],
        [{q:"¿Qué dice la ley de Lavoisier?",o:["Masa se crea","Masa se destruye","Masa se conserva","Masa desaparece"],a:2}, {q:"¿Qué números podemos cambiar?",o:["Subíndices","Coeficientes","Protones","Nombres"],a:1}, {q:"Si entran 4 Hidrógenos, salen...",o:["2","4","8","0"],a:1}, {q:"¿Podemos cambiar la fórmula H₂O a H₂O₂?",o:["Sí","No, cambia la sustancia","A veces","Solo si quieres"],a:1}, {q:"Balancear es como...",o:["Pintar","Cocinar","Matemáticas","Dormir"],a:2}],
        { title: "BALANCEO", objective: "Equilibra la ecuación.", conceptExplanation: "Entrada = Salida.", controlsExplanation: "Ajusta coeficientes.", config: { moleculeType: 'combustion' } }
    ),
    "chemistry_5": createContent(
        [
            {t:"1. El Mol",c:"Unidad de cantidad química.",i:IMAGES.chemistry.atom}, 
            {t:"2. Número de Avogadro",c:"6.022 x 10²³. ¡Enorme!",i:IMAGES.physics.void}, 
            {t:"3. Masa Molar",c:"Cuánto pesa un mol de algo.",i:IMAGES.metaphors.scale}, 
            {t:"4. Estequiometría",c:"Cálculos de recetas químicas.",i:IMAGES.metaphors.recipe}, 
            {t:"5. Reactivo Limitante",c:"El ingrediente que se acaba primero.",i:IMAGES.metaphors.puzzle}, 
            {t:"6. Rendimiento",c:"Eficiencia de la reacción.",i:IMAGES.global.lootbox}
        ],
        [{q:"¿Qué unidad mide cantidad de sustancia?",o:["Gramo","Litro","Mol","Metro"],a:2}, {q:"¿Qué es el reactivo limitante?",o:["El que sobra","El que se acaba primero","El catalizador","El producto"],a:1}, {q:"¿Cuántos átomos hay en un mol?",o:["100","1 millón","6.022 x 10²³","Infinitos"],a:2}, {q:"La estequiometría ayuda a...",o:["Calcular cantidades","Ver átomos","Nombrar cosas","Nada"],a:0}, {q:"Si se acaba la harina, no hay más pan. La harina es...",o:["Limitante","Exceso","Producto","Catalizador"],a:0}],
        { title: "FOTOSÍNTESIS", objective: "Crea azúcar.", conceptExplanation: "6 CO₂ + 6 H₂O", controlsExplanation: "Proceso complejo.", config: { moleculeType: 'photosynthesis' } }
    ),

    // =========================================================================
    // HISTORY & CITIZENSHIP (REWRITTEN & UNIQUE)
    // =========================================================================

    // L1: EL CONTRATO SOCIAL
    "history_1": createContent(
        [
            { t: "1. El Estado de Naturaleza", c: "Imagina un mundo sin leyes. Hobbes lo llamó 'guerra de todos contra todos'. La vida sería 'solitaria, pobre, desagradable, brutal y corta'.", i: IMAGES.history.war, tip: "Sin reglas, reina el caos." },
            { t: "2. El Miedo Original", c: "Sin gobierno, siempre tienes miedo de que te roben o ataquen. No puedes construir, cultivar ni estudiar porque no hay seguridad mínima.", i: IMAGES.history.protest },
            { t: "3. El Pacto Social", c: "Los humanos decidimos hacer un trato. Renunciamos a la libertad de hacer CUALQUIER cosa (como la violencia) a cambio de que una autoridad nos proteja.", i: IMAGES.history.hands },
            { t: "4. El Soberano (Leviathán)", c: "Creamos al Estado (Gobierno) para ser el árbitro. Le damos el monopolio de la fuerza para que nadie más la use. Él castiga a quien rompe el pacto.", i: IMAGES.history.government },
            { t: "5. Derechos y Deberes", c: "El contrato es doble: 'Yo obedezco las leyes (Deber) y a cambio tú proteges mi vida y propiedad (Derecho)'. Si uno falla, el sistema tiembla.", i: IMAGES.history.justice },
            { t: "6. El Derecho a la Rebelión", c: "Locke decía: Si el Estado abusa y se vuelve un tirano, rompe el contrato. El pueblo entonces tiene derecho a rebelarse y crear un nuevo gobierno.", i: IMAGES.history.constitution }
        ],
        [
            { q: "¿Qué describe el 'Estado de Naturaleza'?", o: ["Un paraíso", "Caos y guerra total", "Una democracia moderna", "El jardín del Edén"], a: 1 },
            { q: "¿Qué sacrificamos en el contrato social?", o: ["Dinero", "Libertad absoluta (violencia)", "Comida", "Familia"], a: 1 },
            { q: "¿Para qué sirve el Estado según Hobbes?", o: ["Para darnos dinero", "Para protegernos del caos", "Para hacer fiestas", "Para nada"], a: 1 },
            { q: "¿Quién tiene el monopolio de la fuerza legal?", o: ["Los ciudadanos", "El Estado", "Las empresas", "Nadie"], a: 1 },
            { q: "Si el gobierno rompe el contrato, ¿qué derecho surge?", o: ["Obediencia ciega", "Rebelión", "Silencio", "Viajar"], a: 1 },
        ],
        { title: "EL GOBERNANTE", objective: "Equilibra el reino.", conceptExplanation: "Toma decisiones difíciles.", controlsExplanation: "Elige entre dos males.", config: { scenarioSet: 'ancient' } }
    ),

    // L2: PODER Y EQUILIBRIO
    "history_2": createContent(
        [
            { t: "1. El Peligro del Poder", c: "Lord Acton dijo: 'El poder corrompe, y el poder absoluto corrompe absolutamente'. Si una sola persona hace las leyes, las juzga y las ejecuta, es un tirano.", i: IMAGES.history.crown, tip: "Nadie debe tener todo el poder." },
            { t: "2. División de Poderes", c: "Montesquieu propuso dividir el gobierno en tres ramas separadas para que se vigilen entre sí. Es como piedra, papel o tijera: nadie gana siempre.", i: IMAGES.history.greece },
            { t: "3. Legislativo (Escribir)", c: "El Congreso o Parlamento. Ellos crean las leyes y representan al pueblo. Tienen el 'poder de la bolsa' (presupuesto).", i: IMAGES.history.vote },
            { t: "4. Ejecutivo (Actuar)", c: "El Presidente o Primer Ministro. Ellos aplican las leyes y dirigen el país día a día. Comandan el ejército y la policía.", i: IMAGES.history.government },
            { t: "5. Judicial (Juzgar)", c: "Los Jueces y Cortes. Ellos interpretan las leyes y deciden si alguien (incluso el Presidente) las rompió. Protegen la Constitución.", i: IMAGES.history.justice },
            { t: "6. Pesos y Contrapesos", c: "Checks and Balances. El Presidente puede vetar leyes, pero el Congreso puede anular el veto. La Corte puede anular leyes inconstitucionales. Así nadie domina.", i: IMAGES.metaphors.scale }
        ],
        [
            { q: "¿Por qué dividimos el poder?", o: ["Para hacerlo más lento", "Para evitar la tiranía", "Para gastar más dinero", "Porque es divertido"], a: 1 },
            { q: "¿Quién crea las leyes?", o: ["Ejecutivo", "Judicial", "Legislativo", "La Policía"], a: 2 },
            { q: "¿Quién comanda el ejército?", o: ["Jueces", "Congresistas", "Presidente (Ejecutivo)", "El pueblo"], a: 2 },
            { q: "¿Qué hace el Poder Judicial?", o: ["Atrapa ladrones", "Interpreta las leyes", "Hace leyes nuevas", "Cobra impuestos"], a: 1 },
            { q: "¿Cómo se llama el sistema de vigilancia mutua?", o: ["Pesos y Contrapesos", "Guerra Civil", "Anarquía", "Monarquía"], a: 0 },
        ],
        { title: "EL GOBERNANTE", objective: "Equilibra los poderes.", conceptExplanation: "Evita la corrupción.", controlsExplanation: "Mantén el balance.", config: { scenarioSet: 'ancient' } }
    ),

    // L3: DESINFORMACIÓN (MODERNIDAD)
    "history_3": createContent(
        [
            { t: "1. La Nueva Arena", c: "La democracia ya no solo vive en las plazas, vive en internet. La información es la moneda del poder moderno.", i: IMAGES.global.server, tip: "Información es poder." },
            { t: "2. Fake News", c: "Noticias diseñadas para engañar. No son 'errores', son mentiras tácticas para manipular emociones (miedo o rabia) y cambiar votos.", i: IMAGES.history.news },
            { t: "3. Sesgo de Confirmación", c: "Nuestro cerebro ama leer cosas que ya cree ciertas. Los algoritmos nos muestran solo lo que nos gusta, creando 'burbujas' donde no vemos la realidad completa.", i: IMAGES.custom.brain },
            { t: "4. Bots y Granjas", c: "Millones de cuentas falsas simulan apoyo o ataque. Si ves 10,000 likes en un mensaje de odio, quizás solo sean 10 personas y 9,990 robots.", i: IMAGES.technology.robot },
            { t: "5. Polarización", c: "La desinformación busca dividirnos en 'nosotros vs ellos'. Cuando odias a tu vecino por política, la desinformación ha ganado.", i: IMAGES.history.war },
            { t: "6. Ciudadanía Digital", c: "Tu deber hoy no es solo votar, es verificar. Antes de compartir, piensa: ¿Es verdad? ¿Quién lo dice? ¿Qué quieren que sienta?", i: IMAGES.global.tablet }
        ],
        [
            { q: "¿Cuál es el objetivo de las Fake News?", o: ["Informar", "Entretener", "Manipular emociones", "Vender diarios"], a: 2 },
            { q: "¿Qué es el sesgo de confirmación?", o: ["Creer solo lo que nos gusta", "Confirmar la verdad", "Mentir siempre", "Usar internet"], a: 0 },
            { q: "¿Qué hacen los bots en redes sociales?", o: ["Limpian la red", "Simulan apoyo o ataque masivo", "Juegan ajedrez", "Nada"], a: 1 },
            { q: "¿Qué es una 'burbuja' informativa?", o: ["Ver solo opiniones iguales a la nuestra", "Un virus", "Un chat grupal", "Una app"], a: 0 },
            { q: "¿Qué debes hacer antes de compartir?", o: ["Dar like", "Verificar la fuente", "Copiar y pegar", "Ignorar"], a: 1 },
        ],
        { title: "CRISIS DIGITAL", objective: "Gestiona la verdad.", conceptExplanation: "Combate mentiras.", controlsExplanation: "Censura vs Educación.", config: { scenarioSet: 'digital' } }
    ),

    // L4: DERECHOS HUMANOS (EL FINAL)
    "history_4": createContent(
        [
            { t: "1. La Dignidad Inherente", c: "Los Derechos Humanos no te los da el gobierno. Los tienes por el simple hecho de ser humano. Naces con ellos, nadie te los puede quitar.", i: IMAGES.history.hands, tip: "Son tuyos desde que naces." },
            { t: "2. Historia de Sangre", c: "Tras los horrores de la 2ª Guerra Mundial y el Holocausto, el mundo dijo 'Nunca Más'. En 1948, la ONU creó la Declaración Universal.", i: IMAGES.history.world },
            { t: "3. Universales", c: "Aplican a todos. No importa si eres rico, pobre, hombre, mujer, o tu religión. En cualquier lugar del planeta, mereces trato digno.", i: IMAGES.global.network },
            { t: "4. Civiles y Políticos", c: "Derecho a la vida, a la libertad, a no ser torturado, a votar, a expresarte libremente. Son tu escudo contra el abuso de poder.", i: IMAGES.history.vote },
            { t: "5. Económicos y Sociales", c: "Derecho a la educación, a la salud, a un trabajo digno. No eres realmente libre si mueres de hambre o ignorancia.", i: IMAGES.global.school },
            { t: "6. La Lucha Continúa", c: "Los derechos no están garantizados para siempre. Cada generación debe luchar para protegerlos y expandirlos. La democracia es frágil.", i: IMAGES.history.protest }
        ],
        [
            { q: "¿Quién te da tus Derechos Humanos?", o: ["El Presidente", "La Policía", "Naces con ellos", "Tu jefe"], a: 2 },
            { q: "¿Cuándo se creó la Declaración Universal?", o: ["1800", "1948 (Pos-Guerra)", "2000", "En la Edad Media"], a: 1 },
            { q: "¿Qué significa que sean universales?", o: ["Son para el universo", "Son para todos los humanos sin distinción", "Son solo para ricos", "Son opcionales"], a: 1 },
            { q: "La libertad de expresión es un derecho...", o: ["Civil y Político", "Económico", "Militar", "Matemático"], a: 0 },
            { q: "¿Están los derechos garantizados para siempre?", o: ["Sí, automáticamente", "No, hay que defenderlos", "Depende del clima", "Solo en Europa"], a: 1 },
        ],
        { title: "EL GOBERNANTE", objective: "Protege la dignidad.", conceptExplanation: "Decisiones éticas.", controlsExplanation: "Prioriza al humano.", config: { scenarioSet: 'modern' } }
    ),

    // =========================================================================
    // GLOBAL PERSPECTIVE (REWRITTEN & UNIQUE)
    // =========================================================================

    // L1: BRECHA DIGITAL
    "global_perspective_1": createContent(
        [
            { t: "1. La Revolución Digital", c: "Internet es tan importante hoy como lo fue la electricidad hace 100 años. Es la base de la economía, educación y sociedad moderna.", i: IMAGES.global.server },
            { t: "2. La Brecha Digital", c: "No todos tienen acceso. Millones de personas no tienen internet o es muy lento/caro. Esto crea dos clases de ciudadanos: conectados y desconectados.", i: IMAGES.global.network },
            { t: "3. Geografía del Acceso", c: "En las ciudades hay fibra óptica rápida. En zonas rurales o selvas, a veces no hay ni señal de teléfono. La geografía define tu futuro digital.", i: IMAGES.global.antenna },
            { t: "4. Costo de Oportunidad", c: "Sin internet, un estudiante no puede investigar, un doctor no puede hacer telemedicina, y un agricultor no puede ver precios del mercado.", i: IMAGES.global.tablet },
            { t: "5. No solo es tener cables", c: "Existe la brecha de uso. Puedes tener internet, pero si no sabes usarlo (Alfabetización Digital), no te sirve de mucho.", i: IMAGES.technology.matrix },
            { t: "6. Un Derecho Humano", c: "La ONU ha declarado el acceso a internet como un derecho esencial. Sin él, no puedes ejercer plenamente tus otros derechos hoy en día.", i: IMAGES.history.world }
        ],
        [
            { q: "¿Qué es la brecha digital?", o: ["Un virus", "Desigualdad de acceso a internet", "Una app", "Un cable roto"], a: 1 },
            { q: "¿Qué factor afecta más la conexión?", o: ["El clima", "La geografía (rural vs urbano)", "La moda", "El horario"], a: 1 },
            { q: "Sin internet, se pierde...", o: ["Batería", "Oportunidades de educación y trabajo", "Tiempo de juego", "Nada importante"], a: 1 },
            { q: "¿Qué es la alfabetización digital?", o: ["Saber leer", "Saber usar tecnología productivamente", "Tener un iPhone", "Saber inglés"], a: 1 },
            { q: "La ONU considera internet como...", o: ["Un lujo", "Un juguete", "Un derecho esencial", "Una moda pasajera"], a: 2 },
        ],
        { title: "ARQUITECTO DE RED", objective: "Conecta la región.", conceptExplanation: "Infraestructura vital.", controlsExplanation: "Invierte presupuesto.", config: {} }
    ),

    // L2: INFRAESTRUCTURA INVISIBLE
    "global_perspective_2": createContent(
        [
            { t: "1. La Nube no está en el cielo", c: "La 'Nube' son en realidad edificios gigantes llenos de servidores (Data Centers) que consumen muchísima electricidad y agua para enfriarse.", i: IMAGES.global.server, tip: "La nube es pesada." },
            { t: "2. Cables Submarinos", c: "El 99% de internet viaja por cables bajo el mar, no por satélite. Son del grosor de una manguera y conectan continentes enteros.", i: IMAGES.global.network },
            { t: "3. La Última Milla", c: "Es la parte más cara: llevar el cable desde la calle hasta tu casa. Es fácil conectar ciudades, difícil conectar cada hogar individual.", i: IMAGES.history.city },
            { t: "4. Satélites LEO", c: "Nuevas redes como Starlink usan miles de satélites en órbita baja. Son ideales para lugares donde no llegan los cables, pero pueden generar basura espacial.", i: IMAGES.physics.void },
            { t: "5. 5G y el Futuro", c: "La red 5G no es solo más velocidad. Permite conectar millones de dispositivos a la vez (IoT): semáforos, coches, sensores de cultivo.", i: IMAGES.global.antenna },
            { t: "6. Vulnerabilidad", c: "Si un tiburón muerde un cable submarino (ha pasado) o un barco lo corta, un país entero puede quedarse desconectado. La red física es frágil.", i: IMAGES.physics.water_sphere }
        ],
        [
            { q: "¿Por dónde viaja la mayoría de internet?", o: ["Por el aire", "Por satélite", "Por cables submarinos", "Por magia"], a: 2 },
            { q: "¿Qué son los Data Centers?", o: ["Nubes reales", "Edificios llenos de servidores", "Oficinas de correos", "Antenas"], a: 1 },
            { q: "¿Qué es la 'última milla'?", o: ["Una película", "La conexión final al usuario", "El cable más largo", "El fin de internet"], a: 1 },
            { q: "¿Para qué sirve el 5G principalmente?", o: ["Ver TikTok", "Conectar millones de dispositivos (IoT)", "Llamar a Marte", "Ahorrar batería"], a: 1 },
            { q: "¿Es la infraestructura de internet indestructible?", o: ["Sí, es virtual", "No, es física y frágil", "Sí, es inalámbrica", "No se sabe"], a: 1 },
        ],
        { title: "INGENIERO DE DATOS", objective: "Optimiza la red.", conceptExplanation: "Gestiona el tráfico.", controlsExplanation: "Evita cuellos de botella.", config: {} }
    ),

    // L3: IMPACTO SOCIAL
    "global_perspective_3": createContent(
        [
            { t: "1. Teletrabajo Global", c: "Hoy puedes vivir en un pueblo y trabajar para una empresa en otro continente. Esto redistribuye la riqueza y reduce la migración forzada a las ciudades.", i: IMAGES.global.tablet },
            { t: "2. Educación Democratizada", c: "Con internet, tienes acceso a todo el conocimiento humano (Khan Academy, Wikipedia, YouTube). La barrera ya no es la información, es la curiosidad.", i: IMAGES.global.school },
            { t: "3. Telemedicina", c: "Un especialista puede diagnosticar a un paciente en la selva usando video y sensores remotos. Esto salva vidas donde no hay hospitales.", i: IMAGES.technology.robot },
            { t: "4. Comercio Electrónico", c: "Un artesano local puede vender sus productos al mundo entero sin intermediarios abusivos. Internet nivela el campo de juego económico.", i: IMAGES.global.lootbox },
            { t: "5. Redes Sociales y Salud Mental", c: "No todo es bueno. La hiperconexión puede causar ansiedad, depresión y adicción. Debemos aprender a desconectar para cuidar nuestra mente.", i: IMAGES.custom.brain },
            { t: "6. Huella de Carbono Digital", c: "Cada email, cada video en HD consume energía. Internet contamina tanto como la industria de la aviación. Debemos ser usuarios responsables.", i: IMAGES.history.world }
        ],
        [
            { q: "¿Qué permite el teletrabajo?", o: ["Trabajar desde cualquier lugar", "No trabajar", "Ganar menos", "Viajar siempre"], a: 0 },
            { q: "¿Cómo ayuda internet a la educación?", o: ["Haciendo la tarea por ti", "Dando acceso universal al conocimiento", "Eliminando escuelas", "No ayuda"], a: 1 },
            { q: "¿Qué es la telemedicina?", o: ["Medicina por TV", "Atención médica remota", "Robots doctores", "Magia curativa"], a: 1 },
            { q: "¿Un efecto negativo de la hiperconexión es?", o: ["Felicidad", "Ansiedad y adicción", "Más amigos reales", "Mejor sueño"], a: 1 },
            { q: "¿Internet contamina?", o: ["No, es virtual", "Sí, consume mucha energía", "Solo si imprimes", "Muy poco"], a: 1 },
        ],
        { title: "SOCIÓLOGO DIGITAL", objective: "Equilibra el progreso.", conceptExplanation: "Tecnología vs Bienestar.", controlsExplanation: "Toma decisiones éticas.", config: {} }
    ),
};

export const getLessonData = (subject: Subject, lessonId: number, language: 'es' | 'gn' = 'es') => {
    let data;
    const key = `${subject}_${lessonId}`;
    
    // Direct lookup first
    if (DATA[key]) {
        data = DATA[key];
    } else {
        // Fallbacks logic adjusted to map to available content correctly
        
        if (subject === 'history') {
            // History has 4 lessons now. Map IDs > 4 back to 4 or cycle.
            const safeId = lessonId > 4 ? 4 : lessonId;
            data = DATA[`history_${safeId}`] || DATA['history_1'];
        }
        else if (subject === 'global_perspective') {
            // Global has 3 lessons.
            const safeId = lessonId > 3 ? 3 : lessonId;
            data = DATA[`global_perspective_${safeId}`] || DATA['global_perspective_1'];
        }
        else if (subject === 'technology') {
             // Tech has 5
             const safeId = lessonId > 5 ? 5 : lessonId;
             data = DATA[`technology_${safeId}`] || DATA['technology_1'];
        }
        else if (subject === 'math') {
            const safeId = lessonId > 5 ? 5 : lessonId;
            data = DATA[`math_${safeId}`] || DATA['math_1'];
        }
        else if (subject === 'chemistry') {
            const safeId = lessonId > 5 ? 5 : lessonId;
            data = DATA[`chemistry_${safeId}`] || DATA['chemistry_1'];
        }
        else if (subject === 'physics') {
            const safeId = lessonId > 5 ? 5 : lessonId;
            data = DATA[`physics_${safeId}`] || DATA['physics_1'];
        }
        else {
            data = DATA['physics_1']; // Ultimate fallback
        }
    }

    return translateContent(data, language);
};
