import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';

const SEED_EXERCISES = [
  // === CALISTENIA: EMPUJE (PUSH) ===
  {
    slug: 'cal-push-incline',
    name: 'Flexiones Inclinadas',
    garmin_name: 'Incline Push-Up',
    garmin_category: 'Push-Up',
    environment: 'calisthenics',
    muscle_group: 'Pecho / Tríceps',
    equipment: 'Banco / Pared / Barra baja',
    animation_key: 'incline_pushup',
    instructions: 'Apoya las manos en un banco o superficie elevada al ancho de los hombros. Mantén el abdomen firme, baja el pecho controlado hasta tocar y empuja fuerte.',
    tips: 'Evita abrir los codos a 90°; llévalos a 45° respecto al torso. Mientras más bajo el apoyo, más difícil.',
    is_bodyweight: 1,
    is_timed: 0,
    progression_track: 'push',
    progression_level: 1,
    mastery_target: '3×15 limpias (banco bajo)'
  },
  {
    slug: 'cal-push-standard',
    name: 'Flexiones Estrictas (Push-Ups)',
    garmin_name: 'Push-Up',
    garmin_category: 'Push-Up',
    environment: 'calisthenics',
    muscle_group: 'Pecho / Tríceps',
    equipment: 'Peso corporal',
    animation_key: 'pushup',
    instructions: 'Cuerpo recto de cabeza a talones, glúteos y abdomen apretados. Baja hasta que el pecho roce el suelo y sube extendiendo por completo.',
    tips: 'No dejes caer la cadera ni subas la cabeza antes que el pecho.',
    is_bodyweight: 1,
    is_timed: 0,
    progression_track: 'push',
    progression_level: 2,
    mastery_target: '3×15 limpias'
  },
  {
    slug: 'cal-push-diamond',
    name: 'Flexiones Diamante',
    garmin_name: 'Diamond Push-Up',
    garmin_category: 'Push-Up',
    environment: 'calisthenics',
    muscle_group: 'Tríceps / Pecho',
    equipment: 'Peso corporal',
    animation_key: 'diamond_pushup',
    instructions: 'Junta los pulgares e índices formando un diamante bajo el pecho. Baja manteniendo los codos pegados al cuerpo y empuja.',
    tips: 'Excelente puente antes de pasar a fondos libres; protege muñecas rotando ligeramente hacia afuera.',
    is_bodyweight: 1,
    is_timed: 0,
    progression_track: 'push',
    progression_level: 3,
    mastery_target: '3×12 limpias'
  },
  {
    slug: 'cal-push-dips',
    name: 'Fondos en Paralelas (Dips)',
    garmin_name: 'Triceps Dip',
    garmin_category: 'Triceps Extension',
    environment: 'calisthenics',
    muscle_group: 'Pecho / Tríceps',
    equipment: 'Paralelas / Estación PF',
    animation_key: 'dips',
    instructions: 'Sostente con brazos bloqueados sobre las barras, inclina ligeramente el torso adelante y baja hasta 90° de flexión en codos.',
    tips: 'Si aún no salen libres, practícalos primero en la máquina asistida de Planet Fitness bajando el contrapeso.',
    is_bodyweight: 1,
    is_timed: 0,
    progression_track: 'push',
    progression_level: 4,
    mastery_target: '3×10 limpias'
  },
  {
    slug: 'cal-push-pike',
    name: 'Pike Push-Ups (Hombro)',
    garmin_name: 'Pike Push-Up',
    garmin_category: 'Push-Up',
    environment: 'calisthenics',
    muscle_group: 'Hombros',
    equipment: 'Peso corporal',
    animation_key: 'pike_pushup',
    instructions: 'Forma una V invertida con la cadera alta. Lleva la coronilla hacia adelante (frente a tus manos, formando un triángulo) y empuja hacia arriba.',
    tips: 'Es la base del Handstand Push-Up; dobla un poco las rodillas si los isquios están tensos.',
    is_bodyweight: 1,
    is_timed: 0,
    progression_track: 'push',
    progression_level: 5,
    mastery_target: '3×10 limpias'
  },

  // === CALISTENIA: TIRÓN (PULL) ===
  {
    slug: 'cal-pull-deadhang',
    name: 'Dead Hang (Colgado en Barra)',
    garmin_name: 'Dead Hang',
    garmin_category: 'Pull-Up',
    environment: 'calisthenics',
    muscle_group: 'Espalda / Agarre',
    equipment: 'Barra de dominadas',
    animation_key: 'dead_hang',
    instructions: 'Cuélgate de la barra con agarre prono (palmas al frente), brazos estirados, hombros estables y cuerpo quieto sin balancearte.',
    tips: 'Fortalece tendones, agarre y descomprime la columna desde el día 1.',
    is_bodyweight: 1,
    is_timed: 1,
    progression_track: 'pull',
    progression_level: 1,
    mastery_target: '3×45 seg'
  },
  {
    slug: 'cal-pull-scapular',
    name: 'Scapular Pulls (Retracción Escapular)',
    garmin_name: 'Scapular Pull-Up',
    garmin_category: 'Pull-Up',
    environment: 'calisthenics',
    muscle_group: 'Espalda',
    equipment: 'Barra de dominadas',
    animation_key: 'scapular_pull',
    instructions: 'Colgado con brazos totalmente rectos (sin doblar codos), baja y junta los omóplatos elevando el cuerpo unos centímetros. Pausa 1 segundo y baja.',
    tips: 'Enseña a activar la espalda antes de doblar los brazos en cualquier dominada.',
    is_bodyweight: 1,
    is_timed: 0,
    progression_track: 'pull',
    progression_level: 2,
    mastery_target: '3×12 controladas'
  },
  {
    slug: 'cal-pull-inverted-row',
    name: 'Remo Invertido / Australiano',
    garmin_name: 'Inverted Row',
    garmin_category: 'Row',
    environment: 'calisthenics',
    muscle_group: 'Espalda / Bíceps',
    equipment: 'Barra baja / Smith Machine PF',
    animation_key: 'inverted_row',
    instructions: 'Coloca la barra de la Smith Machine a la altura de la cintura. Cuélgate por debajo con cuerpo recto y jala el pecho hacia la barra.',
    tips: 'Cuanto más horizontal esté tu cuerpo, más intenso será el ejercicio.',
    is_bodyweight: 1,
    is_timed: 0,
    progression_track: 'pull',
    progression_level: 3,
    mastery_target: '3×12 pecho a barra'
  },
  {
    slug: 'cal-pull-assisted-negative',
    name: 'Dominadas Asistidas / Negativas',
    garmin_name: 'Assisted Pull-Up',
    garmin_category: 'Pull-Up',
    environment: 'calisthenics',
    muscle_group: 'Espalda / Bíceps',
    equipment: 'Máquina Asistida PF / Barra + Banda',
    animation_key: 'pullup',
    instructions: 'Sube con asistencia o saltando hasta pasar la barbilla y baja lo más lento posible (4 a 5 segundos) controlando cada centímetro.',
    tips: 'Las negativas lentas construyen la fuerza exacta para tu primera dominada estricta.',
    is_bodyweight: 0,
    is_timed: 0,
    progression_track: 'pull',
    progression_level: 4,
    mastery_target: '3×6 negativas de 5 seg'
  },
  {
    slug: 'cal-pull-strict',
    name: 'Dominadas Estrictas (Pull-Ups)',
    garmin_name: 'Pull-Up',
    garmin_category: 'Pull-Up',
    environment: 'calisthenics',
    muscle_group: 'Espalda / Bíceps',
    equipment: 'Barra de dominadas',
    animation_key: 'pullup',
    instructions: 'Desde colgado completo (brazos extendidos), inicia con depresión escapular y sube hasta pasar la barbilla sobre la barra sin impulso de piernas.',
    tips: 'Aprieta glúteos y abdomen (posición hollow) para evitar el balanceo.',
    is_bodyweight: 1,
    is_timed: 0,
    progression_track: 'pull',
    progression_level: 5,
    mastery_target: '3×8 estrictas'
  },

  // === CALISTENIA: CORE ===
  {
    slug: 'cal-core-plank',
    name: 'Plancha Frontal (Plank)',
    garmin_name: 'Plank',
    garmin_category: 'Core',
    environment: 'calisthenics',
    muscle_group: 'Core',
    equipment: 'Tapete / Peso corporal',
    animation_key: 'plank',
    instructions: 'Apoya antebrazos bajo los hombros, empuja el suelo con los codos, mete ligeramente la pelvis (retroversión) y contrae abdomen y glúteos.',
    tips: 'Si sientes la espalda baja, aprieta más los glúteos y mete el ombligo.',
    is_bodyweight: 1,
    is_timed: 1,
    progression_track: 'core',
    progression_level: 1,
    mastery_target: '3×60 seg'
  },
  {
    slug: 'cal-core-hollow',
    name: 'Hollow Body Hold',
    garmin_name: 'Hollow Hold',
    garmin_category: 'Core',
    environment: 'calisthenics',
    muscle_group: 'Core',
    equipment: 'Tapete / Peso corporal',
    animation_key: 'hollow_hold',
    instructions: 'Acostado boca arriba, pega por completo la zona lumbar al suelo. Eleva hombros y piernas estiradas a unos centímetros del piso formando una banana.',
    tips: 'Es la postura madre de la calistenia. Si se despega la lumbar, dobla ligeramente las rodillas.',
    is_bodyweight: 1,
    is_timed: 1,
    progression_track: 'core',
    progression_level: 2,
    mastery_target: '3×40 seg'
  },
  {
    slug: 'cal-core-hanging-knees',
    name: 'Elevación de Rodillas Colgado',
    garmin_name: 'Hanging Knee Raise',
    garmin_category: 'Core',
    environment: 'calisthenics',
    muscle_group: 'Core',
    equipment: 'Barra de dominadas',
    animation_key: 'hanging_raise',
    instructions: 'Cuélgate firme de la barra, sube las rodillas hacia el pecho enrollando ligeramente la pelvis al final y baja sin balancearte.',
    tips: 'Detén cada repetición 1 segundo abajo para no usar inercia.',
    is_bodyweight: 1,
    is_timed: 0,
    progression_track: 'core',
    progression_level: 3,
    mastery_target: '3×12 sin balanceo'
  },
  {
    slug: 'cal-core-tuck-lsit',
    name: 'Tuck L-Sit (En Paralelas o Suelo)',
    garmin_name: 'L-Sit',
    garmin_category: 'Core',
    environment: 'calisthenics',
    muscle_group: 'Core / Hombros',
    equipment: 'Paralelas / Suelo',
    animation_key: 'lsit',
    instructions: 'Empuja hacia abajo con brazos totalmente bloqueados elevando la cadera, y mantén las rodillas pegadas al pecho en el aire.',
    tips: 'Empuja fuerte los hombros hacia abajo lejos de las orejas.',
    is_bodyweight: 1,
    is_timed: 1,
    progression_track: 'core',
    progression_level: 4,
    mastery_target: '3×25 seg'
  },
  {
    slug: 'cal-core-lsit',
    name: 'L-Sit Completo',
    garmin_name: 'L-Sit',
    garmin_category: 'Core',
    environment: 'calisthenics',
    muscle_group: 'Core / Cuádriceps',
    equipment: 'Paralelas / Suelo',
    animation_key: 'lsit',
    instructions: 'Con brazos bloqueados, extiende ambas piernas horizontales paralelas al suelo formando una L de 90 grados con el torso.',
    tips: 'Requiere fuerza de abdomen y flexibilidad de isquiotibiales; estira piernas al final de pierna.',
    is_bodyweight: 1,
    is_timed: 1,
    progression_track: 'core',
    progression_level: 5,
    mastery_target: '3×20 seg'
  },

  // === CALISTENIA: PIERNA (LEGS) ===
  {
    slug: 'cal-legs-squat',
    name: 'Sentadilla Corporal Profunda',
    garmin_name: 'Bodyweight Squat',
    garmin_category: 'Squat',
    environment: 'calisthenics',
    muscle_group: 'Piernas',
    equipment: 'Peso corporal',
    animation_key: 'squat',
    instructions: 'Pies al ancho de hombros con puntas ligeramente hacia afuera. Baja controlado rompiendo el paralelo con espalda neutra y talones pegados al suelo.',
    tips: 'Empuja las rodillas hacia afuera siguiendo la línea de los dedos del pie.',
    is_bodyweight: 1,
    is_timed: 0,
    progression_track: 'legs',
    progression_level: 1,
    mastery_target: '3×20 profundas'
  },
  {
    slug: 'cal-legs-bulgarian',
    name: 'Zancada Búlgara (Peso Corporal / Mancuernas)',
    garmin_name: 'Bulgarian Split Squat',
    garmin_category: 'Lunge',
    environment: 'calisthenics',
    muscle_group: 'Piernas / Glúteo',
    equipment: 'Banco / Peso corporal',
    animation_key: 'lunge',
    instructions: 'Apoya el empeine trasero en un banco. Baja verticalmente llevando la rodilla trasera cerca del suelo y empuja con el talón delantero.',
    tips: 'Torso ligeramente inclinado adelante enfatiza glúteo; más recto enfatiza cuádriceps.',
    is_bodyweight: 1,
    is_timed: 0,
    progression_track: 'legs',
    progression_level: 2,
    mastery_target: '3×12 por pierna'
  },
  {
    slug: 'cal-legs-assisted-pistol',
    name: 'Pistol Squat Asistida (Poste / TRX)',
    garmin_name: 'Single-Leg Squat',
    garmin_category: 'Squat',
    environment: 'calisthenics',
    muscle_group: 'Piernas',
    equipment: 'Poste / TRX / Banco',
    animation_key: 'pistol_squat',
    instructions: 'Sujétate suavemente de un poste o correa, extiende una pierna al frente y baja profundo con la pierna de apoyo.',
    tips: 'Usa tus brazos solo para equilibrar, haz toda la fuerza con la pierna.',
    is_bodyweight: 1,
    is_timed: 0,
    progression_track: 'legs',
    progression_level: 3,
    mastery_target: '3×8 por pierna'
  },
  {
    slug: 'cal-legs-pistol',
    name: 'Pistol Squat (Sentadilla a Una Pierna)',
    garmin_name: 'Pistol Squat',
    garmin_category: 'Squat',
    environment: 'calisthenics',
    muscle_group: 'Piernas',
    equipment: 'Peso corporal',
    animation_key: 'pistol_squat',
    instructions: 'Extiende una pierna al frente sin que toque el piso, baja hasta sentadilla profunda en la pierna de apoyo y sube con control.',
    tips: 'La movilidad de tobillo es clave; puedes poner un disco pequeño bajo el talón al aprender.',
    is_bodyweight: 1,
    is_timed: 0,
    progression_track: 'legs',
    progression_level: 4,
    mastery_target: '3×5 por pierna'
  },

  // === PLANET FITNESS (MÁQUINAS Y MANCUERNAS) ===
  {
    slug: 'pf-smith-bench',
    name: 'Press de Pecho en Smith Machine',
    garmin_name: 'Smith Machine Bench Press',
    garmin_category: 'Bench Press',
    environment: 'planet_fitness',
    muscle_group: 'Pecho',
    equipment: 'Máquina Smith (PF)',
    animation_key: 'bench_press',
    instructions: 'Alinea el banco plano bajo la barra Smith a la altura media del pecho. Retrae escápulas, baja controlado al pecho y empuja arriba.',
    tips: 'La barra sola de Smith en PF suele pesar ~20–25 lb (9–11 kg). Registra el peso total o solo discos, pero sé consistente.',
    is_bodyweight: 0,
    is_timed: 0
  },
  {
    slug: 'pf-incline-db-press',
    name: 'Press Inclinado con Mancuernas',
    garmin_name: 'Incline Dumbbell Bench Press',
    garmin_category: 'Bench Press',
    environment: 'planet_fitness',
    muscle_group: 'Pecho / Hombros',
    equipment: 'Mancuernas + Banco Inclinado',
    animation_key: 'bench_press',
    instructions: 'Banco a 30–45°. Baja las mancuernas a los lados del pecho superior con codos a 45° y empuja juntándolas suavemente arriba.',
    tips: 'En Planet Fitness las mancuernas llegan hasta 75 lb (34 kg). Registra el peso de cada mancuerna o el total.',
    is_bodyweight: 0,
    is_timed: 0
  },
  {
    slug: 'pf-pec-deck',
    name: 'Pec Deck / Aperturas en Máquina',
    garmin_name: 'Seated Fly',
    garmin_category: 'Flye',
    environment: 'planet_fitness',
    muscle_group: 'Pecho',
    equipment: 'Máquina Pec Deck (PF)',
    animation_key: 'chest_fly',
    instructions: 'Ajusta el asiento para que los brazos queden paralelos al piso. Abre controlando el estiramiento del pecho y cierra apretando 1 segundo.',
    tips: 'Mantén los hombros pegados al respaldo y evita encoger el cuello.',
    is_bodyweight: 0,
    is_timed: 0
  },
  {
    slug: 'pf-lateral-raise',
    name: 'Elevaciones Laterales con Mancuernas',
    garmin_name: 'Dumbbell Lateral Raise',
    garmin_category: 'Shoulder Press',
    environment: 'planet_fitness',
    muscle_group: 'Hombros',
    equipment: 'Mancuernas',
    animation_key: 'lateral_raise',
    instructions: 'De pie, eleva las mancuernas hacia los lados hasta la altura de los hombros con codos ligeramente flexionados y baja lento.',
    tips: 'Prioriza técnica y control sobre peso excesivo; da forma visual ancha al hombro.',
    is_bodyweight: 0,
    is_timed: 0
  },
  {
    slug: 'pf-triceps-pushdown',
    name: 'Extensión de Tríceps en Polea',
    garmin_name: 'Triceps Pressdown',
    garmin_category: 'Triceps Extension',
    environment: 'planet_fitness',
    muscle_group: 'Tríceps',
    equipment: 'Polea Alta (Cuerda / Barra)',
    animation_key: 'triceps_pushdown',
    instructions: 'Codos fijos pegados a las costillas. Extiende el antebrazo hacia abajo hasta bloquear suavemente el tríceps y sube controlado.',
    tips: 'No muevas los hombros hacia adelante para ayudarte.',
    is_bodyweight: 0,
    is_timed: 0
  },
  {
    slug: 'pf-assisted-dip',
    name: 'Fondos en Máquina Asistida (PF)',
    garmin_name: 'Assisted Dip',
    garmin_category: 'Triceps Extension',
    environment: 'planet_fitness',
    muscle_group: 'Pecho / Tríceps',
    equipment: 'Máquina Asistida PF',
    animation_key: 'dips',
    instructions: 'Selecciona el peso de contrapeso (asistencia). Baja hasta 90° en los codos y sube controlado. Conforme mejoras, reduce el peso de asistencia.',
    tips: 'Anota aquí el contrapeso que usaste en lb para ver cómo va bajando semana a semana.',
    is_bodyweight: 0,
    is_timed: 0
  },
  {
    slug: 'pf-lat-pulldown',
    name: 'Jalón al Pecho en Polea (Lat Pulldown)',
    garmin_name: 'Lat Pulldown',
    garmin_category: 'Pull-Up',
    environment: 'planet_fitness',
    muscle_group: 'Espalda',
    equipment: 'Máquina Lat Pulldown (PF)',
    animation_key: 'lat_pulldown',
    instructions: 'Agarre ligeramente más ancho que los hombros. Saca el pecho, jala la barra hacia la parte superior del pecho llevando codos hacia abajo y regresa lento.',
    tips: 'Jala con los codos y la espalda, no te inclines demasiado hacia atrás.',
    is_bodyweight: 0,
    is_timed: 0
  },
  {
    slug: 'pf-seated-cable-row',
    name: 'Remo Sentado en Polea Baja',
    garmin_name: 'Seated Cable Row',
    garmin_category: 'Row',
    environment: 'planet_fitness',
    muscle_group: 'Espalda',
    equipment: 'Polea Baja (PF)',
    animation_key: 'cable_row',
    instructions: 'Espalda erguida, jala el agarre hacia el ombligo juntando los omóplatos al final y deja que estire la espalda adelante sin encorvar la lumbar.',
    tips: 'Pausa 1 segundo cuando el agarre toque tu abdomen.',
    is_bodyweight: 0,
    is_timed: 0
  },
  {
    slug: 'pf-face-pull',
    name: 'Face Pull en Polea (Hombro Posterior)',
    garmin_name: 'Face Pull',
    garmin_category: 'Row',
    environment: 'planet_fitness',
    muscle_group: 'Hombros / Espalda',
    equipment: 'Polea Alta con Cuerda',
    animation_key: 'cable_row',
    instructions: 'Jala la cuerda hacia tu frente separando las manos a los lados de las orejas y rotando externamente los hombros.',
    tips: 'Mantiene tus hombros sanos para calistenia y mejora la postura.',
    is_bodyweight: 0,
    is_timed: 0
  },
  {
    slug: 'pf-db-biceps-curl',
    name: 'Curl de Bíceps con Mancuernas',
    garmin_name: 'Dumbbell Biceps Curl',
    garmin_category: 'Curl',
    environment: 'planet_fitness',
    muscle_group: 'Bíceps',
    equipment: 'Mancuernas',
    animation_key: 'bicep_curl',
    instructions: 'Codos quietos a los costados, sube las mancuernas girando las palmas hacia arriba y baja en 2–3 segundos.',
    tips: 'Evita columpiar la espalda baja al subir.',
    is_bodyweight: 0,
    is_timed: 0
  },
  {
    slug: 'pf-leg-press',
    name: 'Prensa de Pierna (Leg Press)',
    garmin_name: 'Leg Press',
    garmin_category: 'Squat',
    environment: 'planet_fitness',
    muscle_group: 'Piernas',
    equipment: 'Prensa 45° / Horizontal (PF)',
    animation_key: 'leg_press',
    instructions: 'Pies al ancho de hombros, espalda baja y glúteos bien pegados al respaldo. Baja controlado hasta 90° o más y empuja sin bloquear rodillas al 100%.',
    tips: 'No dejes que se levante el glúteo del asiento en la parte baja.',
    is_bodyweight: 0,
    is_timed: 0
  },
  {
    slug: 'pf-smith-squat',
    name: 'Sentadilla en Máquina Smith',
    garmin_name: 'Smith Machine Squat',
    garmin_category: 'Squat',
    environment: 'planet_fitness',
    muscle_group: 'Piernas',
    equipment: 'Máquina Smith (PF)',
    animation_key: 'squat',
    instructions: 'Coloca los pies ligeramente por delante de la barra, mantén el pecho alto y baja profundo controlado antes de empujar arriba.',
    tips: 'La guía vertical de la Smith te permite concentrarte en cuádriceps y glúteos con seguridad.',
    is_bodyweight: 0,
    is_timed: 0
  },
  {
    slug: 'pf-db-rdl',
    name: 'Peso Muerto Rumano con Mancuernas',
    garmin_name: 'Dumbbell Romanian Deadlift',
    garmin_category: 'Deadlift',
    environment: 'planet_fitness',
    muscle_group: 'Piernas / Glúteo',
    equipment: 'Mancuernas',
    animation_key: 'rdl',
    instructions: 'Rodillas ligeramente flexionadas y fijas. Empuja la cadera hacia atrás deslizando las mancuernas pegadas a las piernas hasta sentir estiramiento en isquios y sube apretando glúteos.',
    tips: 'Espalda recta en todo momento; el movimiento nace en la cadera, no en doblar la cintura.',
    is_bodyweight: 0,
    is_timed: 0
  },
  {
    slug: 'pf-leg-extension',
    name: 'Extensión de Cuádriceps en Máquina',
    garmin_name: 'Leg Extension',
    garmin_category: 'Squat',
    environment: 'planet_fitness',
    muscle_group: 'Piernas',
    equipment: 'Máquina Leg Extension (PF)',
    animation_key: 'leg_press',
    instructions: 'Ajusta el rodillo sobre el empeine y el respaldo para alinear la rodilla con el eje. Extiende por completo apretando 1 segundo arriba y baja lento.',
    tips: 'Controla el descenso para evitar tirones en la rodilla.',
    is_bodyweight: 0,
    is_timed: 0
  },
  {
    slug: 'pf-seated-leg-curl',
    name: 'Curl Femoral Sentado en Máquina',
    garmin_name: 'Seated Leg Curl',
    garmin_category: 'Deadlift',
    environment: 'planet_fitness',
    muscle_group: 'Piernas',
    equipment: 'Máquina Leg Curl (PF)',
    animation_key: 'leg_press',
    instructions: 'Ajusta la almohadilla sobre los muslos para fijar la cadera. Flexiona las piernas llevando los talones debajo del asiento y regresa lento.',
    tips: 'Clave para equilibrar la fuerza detrás de la pierna frente al cuádriceps.',
    is_bodyweight: 0,
    is_timed: 0
  },

  // === CARDIO & ACTION BLACK ===
  {
    slug: 'cardio-treadmill-incline',
    name: 'Caminata Inclinada en Cinta (12-3-30 / Zona 2)',
    garmin_name: 'Treadmill Running',
    garmin_category: 'Cardio',
    environment: 'cardio',
    muscle_group: 'Cardio',
    equipment: 'Caminadora (PF)',
    animation_key: 'treadmill',
    instructions: 'Ajusta inclinación entre 8% y 12% a 3.0 mph (4.8 km/h) sin sujetarte de los pasamanos. Ideal para quemar grasa sin fatigar la recuperación muscular.',
    tips: 'Registra la distancia en millas (mi) y verás automáticamente los km.',
    is_bodyweight: 1,
    is_timed: 1
  },
  {
    slug: 'cardio-stairmaster',
    name: 'Escaladora StairMaster',
    garmin_name: 'Stair Stepper',
    garmin_category: 'Cardio',
    environment: 'cardio',
    muscle_group: 'Cardio / Piernas',
    equipment: 'StairMaster (PF)',
    animation_key: 'stair_climber',
    instructions: 'Sube escalones con ritmo constante, postura erguida y sin recargar tu peso sobre los pasamanos.',
    tips: 'Excelente gasto calórico para bajar de 16.6% a 12% de grasa.',
    is_bodyweight: 1,
    is_timed: 1
  },
  {
    slug: 'cardio-rowing',
    name: 'Remo Ergómetro',
    garmin_name: 'Indoor Rowing',
    garmin_category: 'Cardio',
    environment: 'cardio',
    muscle_group: 'Cardio / Full Body',
    equipment: 'Máquina de Remo',
    animation_key: 'cable_row',
    instructions: 'Secuencia: empuja primero con piernas, inclina levemente el torso atrás y jala el maneral al pecho; regresa en orden inverso.',
    tips: 'Trabaja 85% de la musculatura con cero impacto articular.',
    is_bodyweight: 1,
    is_timed: 1
  },
  {
    slug: 'class-action-black',
    name: 'Circuito Híbrido Action Black (Cardio + Fuerza)',
    garmin_name: 'HIIT',
    garmin_category: 'Cardio',
    environment: 'action_black',
    muscle_group: 'Full Body / Cardio',
    equipment: 'Clase Grupal Action Black',
    animation_key: 'hiit',
    instructions: 'Sesión guiada de intervalos combinando bloques metabólicos de cardio y estaciones de fuerza funcional.',
    tips: 'Registra duración, calorías de tu Garmin Venu 2 y esfuerzo (RPE) para controlar la fatiga semanal.',
    is_bodyweight: 1,
    is_timed: 1
  }
];

const SEED_ROUTINES = [
  {
    slug: 'ppl-push-cal-pf',
    name: 'Día 1 y 4 — Empuje (Calistenia + Planet Fitness)',
    plan_group: 'plan_principal_6d',
    day_label: 'Días 1 & 4 · Pecho / Hombro / Tríceps',
    workout_type: 'gym',
    default_location: 'Planet Fitness',
    description: 'Empiezas fresco con técnica de empuje en calistenia y cierras con hipertrofia en máquinas y mancuernas de Planet Fitness.',
    sort_order: 1,
    exercises: [
      { slug: 'cal-push-incline', target_sets: 3, target_reps: '12-15', rest_seconds: 90, notes: 'Calistenia base (sube a Flexiones Estrictas al dominar)' },
      { slug: 'pf-incline-db-press', target_sets: 3, target_reps: '8-12', rest_seconds: 120 },
      { slug: 'pf-pec-deck', target_sets: 3, target_reps: '12-15', rest_seconds: 75 },
      { slug: 'pf-lateral-raise', target_sets: 4, target_reps: '12-15', rest_seconds: 60 },
      { slug: 'pf-assisted-dip', target_sets: 3, target_reps: '8-12', rest_seconds: 90, notes: 'Baja el contrapeso poco a poco hasta hacer fondos libres' },
      { slug: 'pf-triceps-pushdown', target_sets: 3, target_reps: '12-15', rest_seconds: 60 }
    ]
  },
  {
    slug: 'ppl-pull-cal-pf',
    name: 'Día 2 y 5 — Tirón (Calistenia + Planet Fitness)',
    plan_group: 'plan_principal_6d',
    day_label: 'Días 2 & 5 · Espalda / Bíceps / Agarre',
    workout_type: 'gym',
    default_location: 'Planet Fitness',
    description: 'Construye fuerza real de barra desde cero (Dead Hang + Remo Invertido) y gana amplitud/grosor en poleas.',
    sort_order: 2,
    exercises: [
      { slug: 'cal-pull-deadhang', target_sets: 3, target_reps: '30-45s', target_seconds: 40, rest_seconds: 60, notes: 'Activa agarre y descomprime hombros' },
      { slug: 'cal-pull-inverted-row', target_sets: 3, target_reps: '8-12', rest_seconds: 90, notes: 'Usa la barra Smith a la altura de tu cintura' },
      { slug: 'pf-lat-pulldown', target_sets: 3, target_reps: '10-12', rest_seconds: 90 },
      { slug: 'pf-seated-cable-row', target_sets: 3, target_reps: '10-12', rest_seconds: 90 },
      { slug: 'pf-face-pull', target_sets: 3, target_reps: '15', rest_seconds: 60 },
      { slug: 'pf-db-biceps-curl', target_sets: 3, target_reps: '10-12', rest_seconds: 60 }
    ]
  },
  {
    slug: 'ppl-legs-core-cardio',
    name: 'Día 3 y 6 — Pierna + Core + Cardio',
    plan_group: 'plan_principal_6d',
    day_label: 'Días 3 & 6 · Pierna / Abdomen / Quema Grasa',
    workout_type: 'gym',
    default_location: 'Planet Fitness',
    description: 'Fuerza e hipertrofia de tren inferior, progresión de Core calisténico y cierre cardiovascular en millas/km para bajar a 12% grasa.',
    sort_order: 3,
    exercises: [
      { slug: 'cal-legs-bulgarian', target_sets: 3, target_reps: '10/lado', rest_seconds: 90 },
      { slug: 'pf-leg-press', target_sets: 3, target_reps: '10-12', rest_seconds: 120 },
      { slug: 'pf-db-rdl', target_sets: 3, target_reps: '10-12', rest_seconds: 90 },
      { slug: 'pf-leg-extension', target_sets: 3, target_reps: '12-15', rest_seconds: 60 },
      { slug: 'pf-seated-leg-curl', target_sets: 3, target_reps: '12-15', rest_seconds: 60 },
      { slug: 'cal-core-plank', target_sets: 3, target_reps: '45-60s', target_seconds: 45, rest_seconds: 45 },
      { slug: 'cardio-treadmill-incline', target_sets: 1, target_reps: '20-30m', target_seconds: 1500, rest_seconds: 0, notes: 'Registra distancia en millas (mi) al terminar' }
    ]
  },
  {
    slug: 'fullbody-cal-a',
    name: 'Full Body Calistenia A (Base en Casa / Parque)',
    plan_group: 'plan_fullbody_calistenia',
    day_label: 'Plan 2 · Sesión Completa A',
    workout_type: 'calisthenics',
    default_location: 'Casa',
    description: 'Todo el cuerpo en una sesión con progresiones de nivel inicial. Ideal para entrenar en casa o alternar con Action Black.',
    sort_order: 4,
    exercises: [
      { slug: 'cal-push-incline', target_sets: 3, target_reps: '10-15', rest_seconds: 90 },
      { slug: 'cal-pull-deadhang', target_sets: 3, target_reps: '30-45s', target_seconds: 35, rest_seconds: 60 },
      { slug: 'cal-legs-squat', target_sets: 3, target_reps: '15-20', rest_seconds: 75 },
      { slug: 'cal-core-plank', target_sets: 3, target_reps: '45-60s', target_seconds: 45, rest_seconds: 45 }
    ]
  },
  {
    slug: 'fullbody-cal-b',
    name: 'Full Body Calistenia B (Progresión Intermedia)',
    plan_group: 'plan_fullbody_calistenia',
    day_label: 'Plan 2 · Sesión Completa B',
    workout_type: 'calisthenics',
    default_location: 'Casa / Parque',
    description: 'Segunda variación Full Body para trabajar todo el cuerpo con mayor reto en empuje, tirón horizontal, pierna unilateral y hollow hold.',
    sort_order: 5,
    exercises: [
      { slug: 'cal-push-standard', target_sets: 3, target_reps: '8-15', rest_seconds: 90 },
      { slug: 'cal-pull-inverted-row', target_sets: 3, target_reps: '8-12', rest_seconds: 90 },
      { slug: 'cal-legs-bulgarian', target_sets: 3, target_reps: '10/lado', rest_seconds: 90 },
      { slug: 'cal-core-hollow', target_sets: 3, target_reps: '30-40s', target_seconds: 35, rest_seconds: 45 }
    ]
  },
  {
    slug: 'action-black-hybrid',
    name: 'Clase Action Black (Cardio + Músculo)',
    plan_group: 'plan_hibrido',
    day_label: 'Clase Híbrida · Metabólico',
    workout_type: 'class',
    default_location: 'Action Black',
    description: 'Plantilla para registrar tus clases híbridas de cardio y fuerza junto con calorías, distancia y esfuerzo.',
    sort_order: 6,
    exercises: [
      { slug: 'class-action-black', target_sets: 1, target_reps: '45-50m', target_seconds: 2700, rest_seconds: 0 }
    ]
  }
];

export function seedDatabase(db) {
  // 1. Seed default admin user if no users exist
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get().count;
  if (userCount === 0) {
    const username = (process.env.ADMIN_USER || 'ddavalos').trim();
    const password = process.env.ADMIN_PASS || 'ejercicio2026';
    const passwordHash = bcrypt.hashSync(password, 10);
    const apiToken = crypto.randomBytes(24).toString('hex');
    db.prepare(
      'INSERT INTO users (username, password_hash, api_token) VALUES (?, ?, ?)'
    ).run(username, passwordHash, apiToken);
  }

  // 2. Seed default user goals
  db.prepare(`
    INSERT OR IGNORE INTO user_goals (
      id, start_bf_pct, target_bf_pct, weekly_workout_target, preferred_weight_unit, preferred_distance_unit
    ) VALUES (1, 16.6, 12.0, 6, 'lb', 'mi')
  `).run();

  // 3. Seed exercises idempotently
  const insertExercise = db.prepare(`
    INSERT OR IGNORE INTO exercises (
      slug, name, garmin_name, garmin_category, environment, muscle_group,
      equipment, animation_key, instructions, tips, is_bodyweight, is_timed,
      progression_track, progression_level, mastery_target
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertCalProgress = db.prepare(`
    INSERT OR IGNORE INTO calisthenics_progress (exercise_id, status)
    VALUES (?, ?)
  `);

  const getExBySlug = db.prepare('SELECT id, progression_track, progression_level FROM exercises WHERE slug = ?');

  for (const ex of SEED_EXERCISES) {
    insertExercise.run(
      ex.slug,
      ex.name,
      ex.garmin_name,
      ex.garmin_category || 'Strength',
      ex.environment,
      ex.muscle_group,
      ex.equipment || null,
      ex.animation_key,
      ex.instructions || null,
      ex.tips || null,
      ex.is_bodyweight ? 1 : 0,
      ex.is_timed ? 1 : 0,
      ex.progression_track || null,
      ex.progression_level || null,
      ex.mastery_target || null
    );

    if (ex.progression_track) {
      const row = getExBySlug.get(ex.slug);
      if (row) {
        const initialStatus = ex.progression_level === 1 ? 'in_progress' : 'locked';
        insertCalProgress.run(row.id, initialStatus);
      }
    }
  }

  // 4. Seed routines idempotently (only insert routine_exercises when routine is newly inserted)
  const findRoutine = db.prepare('SELECT id FROM routines WHERE slug = ?');
  const insertRoutine = db.prepare(`
    INSERT INTO routines (slug, name, plan_group, day_label, workout_type, default_location, description, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertRoutineEx = db.prepare(`
    INSERT INTO routine_exercises (
      routine_id, exercise_id, target_sets, target_reps, target_seconds, rest_seconds, notes, order_index
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const r of SEED_ROUTINES) {
    const existing = findRoutine.get(r.slug);
    if (!existing) {
      const res = insertRoutine.run(
        r.slug,
        r.name,
        r.plan_group,
        r.day_label || null,
        r.workout_type || 'gym',
        r.default_location || 'Planet Fitness',
        r.description || null,
        r.sort_order || 0
      );
      const routineId = Number(res.lastInsertRowid);
      r.exercises.forEach((item, idx) => {
        const exRow = getExBySlug.get(item.slug);
        if (exRow) {
          insertRoutineEx.run(
            routineId,
            exRow.id,
            item.target_sets ?? 3,
            item.target_reps ?? '10-12',
            item.target_seconds ?? null,
            item.rest_seconds ?? 90,
            item.notes ?? null,
            idx
          );
        }
      });
    }
  }
}
