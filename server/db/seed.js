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
    equipment: 'Barra Smith (altura media) / Banco PF / TRX Connexus',
    animation_key: 'incline_pushup',
    instructions: 'Apoya las manos en un banco o superficie elevada al ancho de los hombros. Mantén el abdomen firme, baja el pecho controlado hasta tocar y empuja fuerte.',
    tips: 'En Planet Fitness usa la barra de la Máquina Smith para ir bajando la altura poco a poco, o un banco ajustable. Codos a ~45°.',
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
    equipment: 'Colchonetas zona TRX / Peso corporal',
    animation_key: 'pushup',
    instructions: 'Cuerpo recto de cabeza a talones, glúteos y abdomen apretados. Baja hasta que el pecho roce el suelo y sube extendiendo por completo.',
    tips: 'Cuando domines 3×15 en colchoneta, sube dificultad con pies en banco PF (declinadas), pausa 2s abajo o TRX Chest Press en Connexus.',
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
    equipment: 'Colchonetas zona TRX / Peso corporal',
    animation_key: 'diamond_pushup',
    instructions: 'Junta los pulgares e índices formando un diamante bajo el pecho. Baja manteniendo los codos pegados al cuerpo y empuja.',
    tips: 'Puente ideal hacia fondos libres en la Torre Captain’s Chair; protege muñecas rotando ligeramente hacia afuera.',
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
    equipment: "Torre Libre (Captain's Chair) / Máquina Asistida PF",
    animation_key: 'dips',
    instructions: 'Sostente con brazos bloqueados sobre las barras, inclina ligeramente el torso adelante y baja hasta 90° de flexión en codos.',
    tips: "En Planet Fitness empieza en la Máquina Asistida bajando el contrapeso y pasa luego a la Torre Libre (Captain's Chair) sin asistencia.",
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
    equipment: 'Colchonetas zona TRX / Banco PF (pies elevados)',
    animation_key: 'pike_pushup',
    instructions: 'Forma una V invertida con la cadera alta. Lleva la coronilla hacia adelante (frente a tus manos, formando un triángulo) y empuja hacia arriba.',
    tips: 'Base del Handstand Push-Up; cuando ya salgan limpias, eleva los pies sobre un banco PF para mayor carga vertical.',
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
    equipment: "Barra Multiagarre Matrix Connexus / Torre Captain's Chair",
    animation_key: 'dead_hang',
    instructions: 'Cuélgate de la barra con agarre prono (palmas al frente), brazos estirados, hombros estables y cuerpo quieto sin balancearte.',
    tips: 'Usa las barras superiores de la estación amarilla Matrix Connexus para fortalecer agarre y descomprimir hombros.',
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
    equipment: "Barra Multiagarre Matrix Connexus / Torre Captain's Chair",
    animation_key: 'scapular_pull',
    instructions: 'Colgado con brazos totalmente rectos (sin doblar codos), baja y junta los omóplatos elevando el cuerpo unos centímetros. Pausa 1 segundo y baja.',
    tips: 'Activa la espalda desde la barra Connexus antes de doblar los brazos en cualquier dominada.',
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
    equipment: 'Máquina Smith (barra cintura) / TRX Matrix Connexus',
    animation_key: 'inverted_row',
    instructions: 'Coloca la barra de la Smith Machine a la altura de la cintura (o usa el TRX de Connexus). Cuélgate por debajo con cuerpo recto y jala el pecho hacia arriba.',
    tips: 'En Smith puedes bajar la barra agujero por agujero para hacerlo más difícil; con TRX ajustas la inclinación de tus pies.',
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
    equipment: 'Máquina Asistida PF / Barra Connexus + Banda',
    animation_key: 'assisted_pullup',
    instructions: 'Sube con asistencia (máquina PF o banda en Connexus) hasta pasar la barbilla y baja en 4–5 segundos controlando cada centímetro.',
    tips: 'Combina la Máquina Asistida PF (bajando contrapeso) con negativas lentas en la barra libre de Connexus.',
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
    equipment: 'Barra Multiagarre Matrix Connexus (libre)',
    animation_key: 'pullup',
    instructions: 'Desde colgado completo en barra Connexus (pausa 1s abajo), inicia con depresión escapular y sube hasta pasar la barbilla sin impulso de piernas.',
    tips: 'Aprieta glúteos y abdomen (posición hollow). Progresión siguiente: pecho a la barra (chest-to-bar).',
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
    equipment: 'Colchonetas zona TRX / Pelota Suiza PF',
    animation_key: 'plank',
    instructions: 'Apoya antebrazos bajo los hombros, empuja el suelo con los codos, mete ligeramente la pelvis (retroversión) y contrae abdomen y glúteos.',
    tips: 'Si ya es fácil en colchoneta, apoya antebrazos en pelota suiza o usa TRX/Ab Wheel.',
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
    equipment: 'Colchonetas zona TRX (PF)',
    animation_key: 'hollow_hold',
    instructions: 'Acostado boca arriba, pega por completo la zona lumbar al suelo. Eleva hombros y piernas estiradas a unos centímetros del piso formando una banana.',
    tips: 'Postura madre de la calistenia: empieza a 45° o una pierna recogida y progresa a Hollow Body Rocks.',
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
    equipment: "Torre Libre (Captain's Chair) / Barra Connexus",
    animation_key: 'hanging_raise',
    instructions: 'Sube rodillas hacia el pecho enrollando la pelvis al final y baja controlado sin balancearte.',
    tips: "En Planet Fitness puedes hacerlo en la Torre Captain's Chair (espalda apoyada) o colgado de la barra Connexus.",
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
    equipment: "Torre Libre de Fondos (Captain's Chair) / Colchoneta",
    animation_key: 'tuck_lsit',
    instructions: 'Empuja hacia abajo con brazos totalmente bloqueados elevando la cadera, y mantén las rodillas pegadas al pecho en el aire.',
    tips: 'Las barras paralelas de la Torre Libre PF te dan altura perfecta para practicarlo cómodo.',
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
    equipment: "Torre Libre de Fondos (Captain's Chair) / Colchoneta",
    animation_key: 'lsit',
    instructions: 'Con brazos bloqueados, extiende ambas piernas horizontales paralelas al suelo formando una L de 90 grados con el torso.',
    tips: 'Requiere fuerza de abdomen y flexibilidad de isquiotibiales; estira piernas al final de sesión.',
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
    equipment: 'Zona Funcional Connexus / Peso corporal',
    animation_key: 'squat',
    instructions: 'Pies al ancho de hombros con puntas ligeramente hacia afuera. Baja controlado rompiendo el paralelo con espalda neutra y talones pegados al suelo.',
    tips: 'Empuja rodillas hacia afuera siguiendo los dedos del pie. Puedes añadir kettlebell de Connexus.',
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
    equipment: 'Banco Ajustable PF / Kettlebell Connexus',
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
    equipment: 'TRX Matrix Connexus / Poste Smith PF',
    animation_key: 'assisted_pistol',
    instructions: 'Sujétate suavemente de las correas TRX de Connexus (o poste de la Smith), extiende una pierna al frente y baja profundo con la pierna de apoyo.',
    tips: 'El TRX de Matrix Connexus es ideal aquí: usa tus brazos solo para equilibrar.',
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
    equipment: 'Zona Funcional Connexus / Peso corporal',
    animation_key: 'pistol_squat',
    instructions: 'Extiende una pierna al frente sin que toque el piso, baja hasta sentadilla profunda en la pierna de apoyo y sube con control.',
    tips: 'La movilidad de tobillo es clave; puedes poner un disco pequeño de Smith bajo el talón al aprender.',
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
    animation_key: 'incline_db_press',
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
    animation_key: 'assisted_dip',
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
    animation_key: 'face_pull',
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
    animation_key: 'smith_squat',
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
    animation_key: 'leg_extension',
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
    animation_key: 'seated_leg_curl',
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
    animation_key: 'rowing_machine',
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
  },

  // === PLANET FITNESS MÉXICO (EQUIPAMIENTO CONFIRMADO) ===
  {
    slug: 'pf-incline-smith-press',
    name: 'Press Inclinado en Smith',
    garmin_name: 'Smith Machine Incline Bench Press',
    garmin_category: 'Bench Press',
    environment: 'planet_fitness',
    muscle_group: 'Pecho / Hombros',
    equipment: 'Máquina Smith (PF)',
    animation_key: 'incline_smith_press',
    instructions: 'Banco a 30–45° bajo la barra Smith. Retrae escápulas, baja controlado al pecho superior y empuja sin perder tensión.',
    tips: 'Principales: pectoral superior. Secundarios: deltoides anterior y tríceps. Alt: press inclinado con mancuernas.',
    is_bodyweight: 0,
    is_timed: 0
  },
  {
    slug: 'pf-flat-db-press',
    name: 'Press Plano con Mancuernas',
    garmin_name: 'Dumbbell Bench Press',
    garmin_category: 'Bench Press',
    environment: 'planet_fitness',
    muscle_group: 'Pecho',
    equipment: 'Mancuernas + Banco Plano',
    animation_key: 'db_bench_press',
    instructions: 'Acostado en banco plano, pies firmes al piso, codos a ~45° del torso. Baja a la línea media del pecho y empuja arriba.',
    tips: 'Alt: TRX Chest Press en estación Connexus o press plano en Smith.',
    is_bodyweight: 0,
    is_timed: 0
  },
  {
    slug: 'pf-cable-crossover',
    name: 'Cruces en Polea (Altura Media/Baja)',
    garmin_name: 'Cable Crossover',
    garmin_category: 'Flye',
    environment: 'planet_fitness',
    muscle_group: 'Pecho',
    equipment: 'Torres Multifunción de Poleas (PF)',
    animation_key: 'cable_crossover',
    instructions: 'Da un paso adelante para estabilizar, codos ligeramente flexionados y junta las manos al frente apretando el pectoral 1 segundo.',
    tips: 'Alt: aperturas con mancuernas en banco plano.',
    is_bodyweight: 0,
    is_timed: 0
  },
  {
    slug: 'pf-smith-row',
    name: 'Remo en Smith (Torso Inclinado)',
    garmin_name: 'Smith Machine Bent-Over Row',
    garmin_category: 'Row',
    environment: 'planet_fitness',
    muscle_group: 'Espalda',
    equipment: 'Máquina Smith (PF)',
    animation_key: 'bent_over_row',
    instructions: 'Inclina el torso ~45° con espalda neutra y abdomen firme. Jala la barra hacia el ombligo/abdomen bajo juntando escápulas.',
    tips: 'Alt: remo con mancuernas pecho apoyado en banco inclinado.',
    is_bodyweight: 0,
    is_timed: 0
  },
  {
    slug: 'pf-prone-leg-curl',
    name: 'Curl Femoral Tumbado (Prone Leg Curl)',
    garmin_name: 'Lying Leg Curl',
    garmin_category: 'Deadlift',
    environment: 'planet_fitness',
    muscle_group: 'Piernas',
    equipment: 'Máquina Prone Leg Curl (PF)',
    animation_key: 'prone_leg_curl',
    instructions: 'Alinea las rodillas con el eje de la máquina, mantén la cadera pegada al banco y flexiona llevando talones hacia glúteos.',
    tips: 'Alt: TRX Hamstring Curl en Connexus o peso muerto rumano con mancuernas.',
    is_bodyweight: 0,
    is_timed: 0
  },
  {
    slug: 'pf-back-extension',
    name: 'Banco Romano / Extensión de Espalda',
    garmin_name: 'Back Extension',
    garmin_category: 'Core',
    environment: 'planet_fitness',
    muscle_group: 'Espalda Baja / Glúteo',
    equipment: 'Banco Romano (PF)',
    animation_key: 'back_extension',
    instructions: 'Ajusta el apoyo bajo la cadera. Baja flexionando desde la cadera con espalda neutra y sube apretando glúteos e isquios sin hiperextender la lumbar.',
    tips: 'Alt: peso muerto rumano con mancuernas o hip thrust en Smith.',
    is_bodyweight: 1,
    is_timed: 0
  },
  {
    slug: 'pf-ab-bench-crunch',
    name: 'Banco Declinado de Abdomen / Máquina con Discos',
    garmin_name: 'Decline Crunch',
    garmin_category: 'Crunch',
    environment: 'planet_fitness',
    muscle_group: 'Core',
    equipment: 'Banco Declinado / Plate-Loaded Ab Crunch (PF)',
    animation_key: 'decline_crunch',
    instructions: 'Enfócate en enrollar la columna llevando las costillas hacia la pelvis (flexión espinal), evitando tirar del cuello o solo doblar la cadera.',
    tips: 'Alt: Ab wheel / TRX Rollout controlado.',
    is_bodyweight: 0,
    is_timed: 0
  },
  {
    slug: 'pf-smith-shoulder-press',
    name: 'Press de Hombro en Smith o Mancuernas',
    garmin_name: 'Smith Machine Overhead Press',
    garmin_category: 'Shoulder Press',
    environment: 'planet_fitness',
    muscle_group: 'Hombros',
    equipment: 'Máquina Smith / Mancuernas',
    animation_key: 'shoulder_press',
    instructions: 'Banco casi vertical (75–85°), abdomen apretado sin arquear la espalda baja. Empuja sobre la cabeza hasta extender sin encoger trapecios.',
    tips: 'Alt: Pike push-ups o press con banda/kettlebell en Connexus.',
    is_bodyweight: 0,
    is_timed: 0
  },
  {
    slug: 'pf-overhead-triceps-cable',
    name: 'Extensión de Tríceps Sobre Cabeza en Polea',
    garmin_name: 'Cable Overhead Triceps Extension',
    garmin_category: 'Triceps Extension',
    environment: 'planet_fitness',
    muscle_group: 'Tríceps',
    equipment: 'Polea con Cuerda (PF)',
    animation_key: 'overhead_triceps',
    instructions: 'De espaldas a la polea, codos apuntando al frente/arriba. Flexiona profundo detrás de la cabeza y extiende por completo.',
    tips: 'Enfatiza la cabeza larga del tríceps. Alt: extensión con banda anclada alta.',
    is_bodyweight: 0,
    is_timed: 0
  },
  {
    slug: 'pf-connexus-metcon',
    name: 'Acondicionamiento Metabólico (Cuerda de Batalla / HIIT)',
    garmin_name: 'Battle Rope',
    garmin_category: 'Cardio',
    environment: 'planet_fitness',
    muscle_group: 'Cardio / Full Body',
    equipment: 'Estación Matrix Connexus (PF)',
    animation_key: 'battle_rope',
    instructions: '4 rondas de 30 s trabajo intenso por 30 s pausa. Mantén postura atlética y abdomen firme moviendo la cuerda con ritmo continuo.',
    tips: 'Esfuerzo objetivo 7.5–8/10. Alt: burpees modificados, remadora o caminadora inclinada.',
    is_bodyweight: 1,
    is_timed: 1
  },
  {
    slug: 'pf-cable-pullover',
    name: 'Pull-Over en Polea Alta',
    garmin_name: 'Straight-Arm Pulldown',
    garmin_category: 'Pull-Up',
    environment: 'planet_fitness',
    muscle_group: 'Espalda',
    equipment: 'Polea Alta con Cuerda/Barra (PF)',
    animation_key: 'cable_pullover',
    instructions: 'Brazos casi rectos (codos bloqueados suavemente), inclina un poco el torso y lleva la barra/cuerda hacia los muslos apretando dorsales.',
    tips: 'Alt: pull-over con mancuerna en banco plano.',
    is_bodyweight: 0,
    is_timed: 0
  },
  {
    slug: 'pf-incline-biceps-curl',
    name: 'Curl de Bíceps en Banco Inclinado o Polea',
    garmin_name: 'Incline Dumbbell Curl',
    garmin_category: 'Curl',
    environment: 'planet_fitness',
    muscle_group: 'Bíceps',
    equipment: 'Banco Inclinado + Mancuernas / Polea',
    animation_key: 'incline_bicep_curl',
    instructions: 'Espalda pegada al banco a 45° dejando colgar los brazos atrás para máximo estiramiento del bíceps. Sube sin adelantar los codos.',
    tips: 'Alt: curl martillo con mancuernas.',
    is_bodyweight: 0,
    is_timed: 0
  },
  {
    slug: 'pf-connexus-pallof',
    name: 'Anti-Rotación con Banda (Pallof Press / Woodchop)',
    garmin_name: 'Pallof Press',
    garmin_category: 'Core',
    environment: 'planet_fitness',
    muscle_group: 'Core / Oblicuos',
    equipment: 'Bandas Ancladas en Matrix Connexus (PF)',
    animation_key: 'pallof_press',
    instructions: 'De lado al anclaje, sostén la banda al centro del pecho con tensión lateral y extiende los brazos al frente resistiendo que el torso gire.',
    tips: 'Alt: ab wheel o plancha con desplazamiento.',
    is_bodyweight: 1,
    is_timed: 0
  },
  {
    slug: 'pf-matrix-glute',
    name: 'Máquina de Glúteo (Matrix Glute) / Hip Thrust',
    garmin_name: 'Glute Kickback Machine',
    garmin_category: 'Hip Raise',
    environment: 'planet_fitness',
    muscle_group: 'Glúteo',
    equipment: 'Máquina Matrix Glute / Smith (PF)',
    animation_key: 'glute_kickback',
    instructions: 'Empuja la plataforma hacia atrás/arriba enfocando la contracción en el glúteo mayor sin arquear la espalda baja.',
    tips: 'Alt: hip thrust en Smith o puente de glúteo a una pierna en colchoneta.',
    is_bodyweight: 0,
    is_timed: 0
  },
  {
    slug: 'pf-trx-hamstring-curl',
    name: 'TRX Hamstring Curl (Connexus)',
    garmin_name: 'Suspended Hamstring Curl',
    garmin_category: 'Deadlift',
    environment: 'calisthenics',
    muscle_group: 'Piernas / Glúteo',
    equipment: 'TRX en Matrix Connexus (PF)',
    animation_key: 'trx_hamstring_curl',
    instructions: 'Acostado boca arriba con talones en los estribos TRX, eleva la cadera en puente y flexiona rodillas acercando talones a glúteos.',
    tips: 'Alt: curl femoral tumbado/sentado en máquina o RDL ligero con mancuernas.',
    is_bodyweight: 1,
    is_timed: 0
  },
  {
    slug: 'pf-captains-chair-raises',
    name: 'Elevaciones de Piernas en Torre / Barra',
    garmin_name: "Captain's Chair Leg Raise",
    garmin_category: 'Core',
    environment: 'calisthenics',
    muscle_group: 'Core',
    equipment: "Torre Libre Captain's Chair / Barra Connexus",
    animation_key: 'captains_chair_raise',
    instructions: 'Sube rodillas o piernas rectas enrollando la pelvis hacia arriba al final y baja controlado evitando cualquier balanceo.',
    tips: 'Alt: leg raises en colchoneta.',
    is_bodyweight: 1,
    is_timed: 0
  },
  {
    slug: 'pf-interval-cardio',
    name: 'Acondicionamiento Interválico (Cuerda / Correr / Bici)',
    garmin_name: 'HIIT',
    garmin_category: 'Cardio',
    environment: 'cardio',
    muscle_group: 'Cardio / Piernas',
    equipment: 'Cuerda / Caminadora / Bici Estática',
    animation_key: 'jump_rope',
    instructions: '8–10 intervalos de 25–30 s a ritmo rápido por 35–45 s de recuperación suave (esfuerzo 8–8.5/10). Descanso 2–3 min al final.',
    tips: 'Registra distancia en millas (mi) si usas caminadora o bici.',
    is_bodyweight: 1,
    is_timed: 1
  }
];

const SEED_ROUTINES = [
  {
    slug: 'pf-lun-empuje-a',
    name: 'Lunes — Empuje A (Carga y Poleas)',
    plan_group: 'plan_principal_6d',
    day_label: 'Lunes · Bloque A · Pecho / Hombro / Tríceps',
    workout_type: 'gym',
    default_location: 'Planet Fitness',
    description: 'Bloque A de fuerza e hipertrofia en Smith, mancuernas y poleas. Pectoral superior/medio, deltoides lateral y tríceps.',
    sort_order: 1,
    exercises: [
      { slug: 'pf-incline-smith-press', target_sets: 4, target_reps: '6-10', rest_seconds: 150, notes: 'RIR 2-3 · Alt: Press inclinado con mancuernas' },
      { slug: 'pf-flat-db-press', target_sets: 3, target_reps: '8-12', rest_seconds: 120, notes: 'RIR 2 · Alt: TRX Chest Press (Connexus) o Smith plano' },
      { slug: 'pf-cable-crossover', target_sets: 3, target_reps: '12-15', rest_seconds: 75, notes: 'RIR 1-2 · Alt: Aperturas con mancuernas en banco' },
      { slug: 'pf-lateral-raise', target_sets: 4, target_reps: '12-15', rest_seconds: 75, notes: 'RIR 1-2 · Polea o mancuerna · Alt: Banda anclada' },
      { slug: 'pf-triceps-pushdown', target_sets: 3, target_reps: '10-15', rest_seconds: 75, notes: 'RIR 1-2 · Cuerda/barra · Alt: Copa con mancuerna' }
    ]
  },
  {
    slug: 'pf-mar-tiron-a',
    name: 'Martes — Tirón A (Carga y Poleas)',
    plan_group: 'plan_principal_6d',
    day_label: 'Martes · Bloque A · Espalda / Bíceps / Hombro Post.',
    workout_type: 'gym',
    default_location: 'Planet Fitness',
    description: 'Bloque A de tracción con carga guiada y poleas: dorsal, espalda media, deltoides posterior y bíceps.',
    sort_order: 2,
    exercises: [
      { slug: 'pf-lat-pulldown', target_sets: 4, target_reps: '8-12', rest_seconds: 150, notes: 'RIR 2-3 · Prono/neutro · Alt: Dominadas asistidas' },
      { slug: 'pf-seated-cable-row', target_sets: 3, target_reps: '8-12', rest_seconds: 120, notes: 'RIR 2 · Alt: Remo con mancuerna apoyado en banco' },
      { slug: 'pf-smith-row', target_sets: 3, target_reps: '8-10', rest_seconds: 120, notes: 'RIR 2 · Torso inclinado · Alt: Remo pecho apoyado' },
      { slug: 'pf-face-pull', target_sets: 3, target_reps: '12-15', rest_seconds: 75, notes: 'RIR 1-2 · Polea alta · Alt: Pájaros con mancuerna' },
      { slug: 'pf-db-biceps-curl', target_sets: 3, target_reps: '10-15', rest_seconds: 75, notes: 'RIR 1-2 · Mancuernas o polea · Alt: Banda Connexus' }
    ]
  },
  {
    slug: 'pf-mie-pierna-a',
    name: 'Miércoles — Pierna y Core A',
    plan_group: 'plan_principal_6d',
    day_label: 'Miércoles · Bloque A · Prensa / Cadena Post. / Abdomen',
    workout_type: 'gym',
    default_location: 'Planet Fitness',
    description: 'Bloque A de tren inferior y estabilidad: prensa, curl femoral tumbado, banco romano y core anti-extensión.',
    sort_order: 3,
    exercises: [
      { slug: 'pf-leg-press', target_sets: 4, target_reps: '8-12', rest_seconds: 150, notes: 'RIR 2-3 · Pies colocación media · Alt: Sentadilla en Smith' },
      { slug: 'pf-prone-leg-curl', target_sets: 3, target_reps: '10-15', rest_seconds: 90, notes: 'RIR 1-2 · Alt: TRX Hamstring Curl o RDL mancuernas' },
      { slug: 'pf-back-extension', target_sets: 3, target_reps: '10-12', rest_seconds: 105, notes: 'RIR 2 · Banco romano o RDL · Alt: Hip thrust en Smith' },
      { slug: 'pf-ab-bench-crunch', target_sets: 3, target_reps: '10-15', rest_seconds: 75, notes: 'RIR 1-2 · Banco declinado o discos · Alt: Ab wheel / TRX' },
      { slug: 'cal-core-hollow', target_sets: 3, target_reps: '25-45s', target_seconds: 35, rest_seconds: 60, notes: 'RIR 2 · Lumbar pegada al suelo · Alt: Hollow body rocks' }
    ]
  },
  {
    slug: 'pf-jue-empuje-b',
    name: 'Jueves — Empuje B (Calisténico y Metabólico)',
    plan_group: 'plan_principal_6d',
    day_label: 'Jueves · Bloque B · Calistenia / Connexus / Metabólico',
    workout_type: 'calisthenics',
    default_location: 'Planet Fitness (Connexus)',
    description: 'Bloque B calisténico: fondos en torre libre/asistida, progresión de flexiones, hombro vertical y cierre metabólico.',
    sort_order: 4,
    exercises: [
      { slug: 'cal-push-dips', target_sets: 4, target_reps: '6-12', rest_seconds: 150, notes: 'RIR 2 · Torre libre o asistida · Alt: Press Smith' },
      { slug: 'cal-push-standard', target_sets: 4, target_reps: '10-25', rest_seconds: 105, notes: 'RIR 1-2 · Progresión asignada · Alt: Declinadas o TRX' },
      { slug: 'pf-smith-shoulder-press', target_sets: 3, target_reps: '8-12', rest_seconds: 105, notes: 'RIR 2 · Smith o mancuernas · Alt: Pike push-ups' },
      { slug: 'pf-overhead-triceps-cable', target_sets: 3, target_reps: '12-15', rest_seconds: 75, notes: 'RIR 1-2 · Cabeza larga en polea · Alt: Banda alta' },
      { slug: 'pf-connexus-metcon', target_sets: 4, target_reps: '30s/30s', target_seconds: 30, rest_seconds: 60, notes: 'Esfuerzo 7.5-8/10 · 4 rondas · Cuerda batalla / remadora / cinta' }
    ]
  },
  {
    slug: 'pf-vie-tiron-b',
    name: 'Viernes — Tirón B (Calisténico y Tracción)',
    plan_group: 'plan_principal_6d',
    day_label: 'Viernes · Bloque B · Barra Connexus / TRX / Anti-rotación',
    workout_type: 'calisthenics',
    default_location: 'Planet Fitness (Connexus)',
    description: 'Bloque B de calistenia en barra multiagarre Connexus, remo invertido/TRX, pull-over y core anti-rotación.',
    sort_order: 5,
    exercises: [
      { slug: 'cal-pull-strict', target_sets: 4, target_reps: '6-12', rest_seconds: 150, notes: 'RIR 2 · Barra Connexus o asistida · Alt: Jalón neutro' },
      { slug: 'cal-pull-inverted-row', target_sets: 3, target_reps: '8-15', rest_seconds: 105, notes: 'RIR 1-2 · En Smith o TRX · Alt: Remo con mancuernas' },
      { slug: 'pf-cable-pullover', target_sets: 3, target_reps: '12-15', rest_seconds: 75, notes: 'RIR 1-2 · Polea alta cuerda/barra · Alt: Pull-over mancuerna' },
      { slug: 'pf-incline-biceps-curl', target_sets: 3, target_reps: '10-15', rest_seconds: 75, notes: 'RIR 1-2 · Banco inclinado o polea · Alt: Curl martillo' },
      { slug: 'pf-connexus-pallof', target_sets: 3, target_reps: '10-14/lado', rest_seconds: 60, notes: 'RIR 2 · Pallof press / woodchop · Alt: Ab wheel o plancha' }
    ]
  },
  {
    slug: 'pf-sab-pierna-b',
    name: 'Sábado — Pierna, Core y Acondicionamiento B',
    plan_group: 'plan_principal_6d',
    day_label: 'Sábado · Bloque B · Glúteo / TRX / Intervalos',
    workout_type: 'gym',
    default_location: 'Planet Fitness (Connexus)',
    description: 'Bloque B: sentadilla Smith/kettlebell, Matrix Glute, TRX Hamstring Curl, elevaciones en torre y cardio interválico.',
    sort_order: 6,
    exercises: [
      { slug: 'pf-smith-squat', target_sets: 3, target_reps: '10-15', rest_seconds: 120, notes: 'RIR 2 · Sentadilla Smith o goblet kettlebell · Alt: Prensa' },
      { slug: 'pf-matrix-glute', target_sets: 3, target_reps: '12-15', rest_seconds: 90, notes: 'RIR 1-2 · Matrix Glute o hip thrust Smith · Alt: Puente 1 pierna' },
      { slug: 'pf-trx-hamstring-curl', target_sets: 3, target_reps: '10-15', rest_seconds: 75, notes: 'RIR 1-2 · TRX Connexus o curl femoral · Alt: RDL ligero' },
      { slug: 'pf-captains-chair-raises', target_sets: 4, target_reps: '8-15', rest_seconds: 75, notes: 'RIR 1-2 · Torre libre o barra · Alt: Leg raises colchoneta' },
      { slug: 'pf-interval-cardio', target_sets: 8, target_reps: '25-30s', target_seconds: 30, rest_seconds: 40, notes: '8-10 intervalos (8-8.5/10) · Cuerda, correr o bici' }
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
    sort_order: 7,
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
    sort_order: 8,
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
    sort_order: 9,
    exercises: [
      { slug: 'class-action-black', target_sets: 1, target_reps: '45-50m', target_seconds: 2700, rest_seconds: 0 }
    ]
  }
];

export function seedDatabase(db) {
  // 1. Seed default admin user if no users exist
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get().count;
  if (userCount === 0) {
    const username = (process.env.ADMIN_USER || 'admin').trim();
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
      id, start_bf_pct, target_bf_pct, start_weight_lb, weekly_workout_target, preferred_weight_unit, preferred_distance_unit
    ) VALUES (1, 16.6, 12.0, 143.3, 6, 'lb', 'mi')
  `).run();
  db.prepare(`
    UPDATE user_goals
    SET start_weight_lb = 143.3
    WHERE id = 1 AND start_weight_lb IS NULL
  `).run();

  // Upgrade path: remove only the 3 old generic PPL placeholder templates so existing DBs receive Lunes-Sábado PF México routines
  db.prepare(`
    DELETE FROM routines
    WHERE slug IN ('ppl-push-cal-pf', 'ppl-pull-cal-pf', 'ppl-legs-core-cardio')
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
  const syncCalStation = db.prepare('UPDATE exercises SET equipment = ?, tips = ? WHERE slug = ?');
  const syncAnimKey = db.prepare('UPDATE exercises SET animation_key = ? WHERE slug = ?');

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

    syncAnimKey.run(ex.animation_key, ex.slug);

    if (ex.slug.startsWith('cal-')) {
      syncCalStation.run(ex.equipment || null, ex.tips || null, ex.slug);
    }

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

  // 5. Seed nutrition plan & nutritionist appointment checklist idempotently
  const defaultMeals = [
    {
      id: 'desayuno',
      title: 'Desayuno',
      protein_target: '35–40 g proteína',
      current_habit:
        '2 huevos completos + pan pequeño + 2 quesadillas con frijoles (~22–28 g prot, alta carga de carbs/grasas).',
      adjustment:
        '2 huevos completos + 3–4 claras (literal solo lo blanco sin yema, o claras de cartón) + elegir O el pan pequeño O 1–2 quesadillas ligeras con queso panela/Oaxaca light y frijoles cocidos sin manteca.',
      tip: 'Cada huevo completo aporta ~6 g prot y ~70 kcal; cada clara sola aporta ~3.5–4 g prot y solo ~17 kcal.'
    },
    {
      id: 'comida',
      title: 'Comida principal',
      protein_target: '40–50 g proteína',
      current_habit:
        '1 taza de arroz blanco SIN cocer (~3 tazas cocidas, ~670–720 kcal) con mantequilla y sal + pollo/carne + verduras.',
      adjustment:
        'Bajar arroz a 1/2 taza en crudo (~340–360 kcal) o 1/3 taza en crudo (~230 kcal), medir mantequilla a 1 cdita (~35 kcal) o aerosol, asegurar 160–200 g de pollo/carne magra ya cocidos + verduras abundantes.',
      tip: 'El arroz blanco es excelente gasolina alrededor del entrenamiento; el ajuste de porción + mantequilla recorta ~350–450 kcal/día sin pasar hambre.'
    },
    {
      id: 'colacion',
      title: 'Entre comidas / Colación',
      protein_target: '15–25 g proteína',
      current_habit: '1 manzana sola (~85 kcal, 0 g proteína).',
      adjustment:
        'Mantén la manzana y acompáñala con 150–200 g de yogur griego natural sin azúcar, 1 scoop de proteína whey, 1 lata de atún en agua o requesón.',
      tip: 'Sumar proteína a la colación evita llegar con demasiada hambre a la cena y ayuda a cubrir los 120–145 g diarios.'
    },
    {
      id: 'cena',
      title: 'Cena',
      protein_target: '35–45 g proteína',
      current_habit:
        'Por definir / revisar con el nutriólogo (junto con bebidas y fines de semana).',
      adjustment:
        '35–45 g de proteína magra (pollo, pescado, claras, carne magra, atún o yogur griego) + verduras; carbohidrato moderado (1–2 tortillas o porción ligera) solo si entrenas en la tarde/noche.',
      tip: 'Evita cenas muy pesadas justo antes de dormir y procura pesarte siempre al despertar en ayunas.'
    }
  ];

  const riceNote =
    '1 taza de arroz blanco SIN cocer (~185–200 g) rinde ~3 tazas cocidas (~670–720 kcal, ~145–155 g carbs). Bajar a 1/2 taza cruda (~340–360 kcal) o 1/3 taza cruda (~230–240 kcal) y medir la mantequilla a 1 cdita (~35 kcal) o aceite en spray. La sal no aporta calorías (solo puede variar retención de agua temporal).';

  db.prepare(`
    INSERT OR IGNORE INTO nutrition_plan (
      id, phase_title, calories_min, calories_max, maintenance_kcal,
      protein_min_g, protein_max_g, carbs_min_g, carbs_max_g, fat_min_g, fat_max_g,
      daily_steps_min, daily_steps_max, water_liters, sleep_hours_target,
      rice_note, meals_json, nutritionist_summary
    ) VALUES (
      1, ?, 1850, 2000, 2300,
      120, 145, 180, 230, 50, 65,
      8000, 10000, 2.5, '7-9 h',
      ?, ?, ''
    )
  `).run(
    'Recomposición corporal / Definición limpia (16.8% → 12%)',
    riceNote,
    JSON.stringify(defaultMeals)
  );

  const defaultQuestions = [
    {
      slug: 'nq-antropometria',
      category: 'Evaluación',
      question: '¿Me puedes medir pliegues cutáneos (antropometría) y circunferencia de cintura?',
      context_note:
        'En VeSync pasé de 61.35 kg (13.5%, 53.06 kg magros) en ene a 67.35 kg (16.8%, 56.02 kg magros) en dic (+2.96 kg magros y +3.04 kg grasa), pero casi todos mis pesajes eran de noche (21:43–23:23), lo que mete ±0.8–1.5 kg de agua/comida.',
      sort_order: 1
    },
    {
      slug: 'nq-deficit',
      category: 'Calorías y Macros',
      question: '¿Cuál es mi déficit calórico ideal para bajar a ~12% sin perder músculo ni fuerza?',
      context_note:
        '30 años, 165 cm, ~67 kg, BMR báscula ~1,611 kcal, 6 días/sem de fuerza + calistenia. Estimado orientativo: ~1,850–2,000 kcal (déficit suave ~300–400 kcal) para bajar 0.25–0.35 kg/sem (~10–14 sem hacia ~63.5–64 kg).',
      sort_order: 2
    },
    {
      slug: 'nq-proteina',
      category: 'Calorías y Macros',
      question: '¿Cuántos gramos de proteína al día necesito y cómo repartirlos por comida?',
      context_note:
        'Estimación orientativa: 120–145 g/día (1.8–2.2 g/kg) repartidos en 3–4 tomas de 30–40 g.',
      sort_order: 3
    },
    {
      slug: 'nq-arroz',
      category: 'Menú actual',
      question:
        '¿Cuánta porción de arroz blanco (en crudo o cocido) debo comer y qué grasa usar en lugar de mantequilla a ojo?',
      context_note:
        'Actualmente cocino 1 taza de arroz blanco SIN cocer (~3 tazas cocidas, ~670–720 kcal) con mantequilla y sal; evaluar bajar a 1/2 o 1/3 taza en crudo y medir 1 cdita de mantequilla o aceite en spray.',
      sort_order: 4
    },
    {
      slug: 'nq-desayuno',
      category: 'Menú actual',
      question: '¿Cómo ajusto mi desayuno (2 huevos + pan pequeño + 2 quesadillas con frijoles)?',
      context_note:
        'Actualmente queda corto en proteína (~22–28 g). Preguntar por sumar 3–4 claras (sin yema) o pechuga de pavo/queso panela y elegir pan o quesadillas (no ambos).',
      sort_order: 5
    },
    {
      slug: 'nq-colacion-cena',
      category: 'Menú actual',
      question: '¿Con qué proteína acompaño la manzana entre comidas y cómo estructuro mi cena?',
      context_note:
        'La manzana sola aporta 0 g proteína (evaluar yogur griego sin azúcar, whey, atún o requesón) y definir cena con 35–45 g de proteína magra + verduras.',
      sort_order: 6
    },
    {
      slug: 'nq-creatina',
      category: 'Suplementos y Hábitos',
      question: '¿Me conviene tomar creatina monohidratada (5 g/día) y/o proteína whey?',
      context_note:
        'Para sostener fuerza en definición y progresar en dominadas/fondos (sabiendo que al inicio retiene ~0.5–1 kg de agua intramuscular útil).',
      sort_order: 7
    },
    {
      slug: 'nq-entreno-pasos',
      category: 'Entrenamiento',
      question:
        '¿Cómo ajusto carbohidratos alrededor de mis 6 días de gym y cuando empiece Action Black?',
      context_note:
        'Plan actual: 6 días Planet Fitness (Bloque A carga/poleas + Bloque B calistenia/Connexus) + 8,000–10,000 pasos acumulados al día (Garmin). Más adelante integraré clases híbridas de Action Black.',
      sort_order: 8
    },
    {
      slug: 'nq-seguimiento',
      category: 'Evaluación',
      question: '¿Cada cuánto revisamos avances y qué rango de peso objetivo fijamos?',
      context_note:
        'Empezaré pesajes consistentes por la mañana en ayunas (lunes) sincronizados a la app; confirmar meta de ~63.5–64 kg conservando ~56 kg de masa magra.',
      sort_order: 9
    }
  ];

  const insertQuestion = db.prepare(`
    INSERT OR IGNORE INTO nutritionist_questions (slug, category, question, context_note, sort_order)
    VALUES (?, ?, ?, ?, ?)
  `);
  for (const q of defaultQuestions) {
    insertQuestion.run(q.slug, q.category, q.question, q.context_note, q.sort_order);
  }
}
