import type { CompetencyId, SenaBadgeId, SensitizationCapsule } from '../types';

export interface IdentitySymbol {
  id: 'escudo' | 'bandera' | 'logosimbolo' | 'himno' | 'historia';
  name: string;
  subtitle: string;
  summary: string;
  videoUrl?: string;
  elements: { label: string; meaning: string }[];
  stanzas?: { title: string; lines: string[]; sense: string }[];
}

export interface SenaPrinciple {
  id: string;
  type: 'Principio' | 'Valor';
  title: string;
  description: string;
  practiceInEnvironment: string;
}

export interface RegulationArticle {
  id: string;
  chapter: string;
  articleNumber: string;
  category: 'Derechos' | 'Deberes' | 'Prohibiciones' | 'Faltas' | 'Medidas y Sanciones' | 'Debido Proceso';
  title: string;
  summary: string;
  keyPoints: string[];
  practicalExample: string;
}

export interface RegulationCaseScenario {
  id: string;
  title: string;
  environment: string;
  apprenticeProfile: string;
  situation: string;
  faultTypeAnswer: 'Académica' | 'Disciplinaria';
  severityAnswer: 'Leve' | 'Grave' | 'Gravísima';
  measureAnswer: string;
  measureOptions: string[];
  articleRef: string;
  explanation: string;
}

export interface EvaluationQuestion {
  id: string;
  competency: CompetencyId;
  competencyLabel: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  articleRef: string;
  feedback: string;
}

export const SENA_MISSION_VISION = {
  mission:
    'El SENA está encargado de cumplir la función que corresponde al Estado de invertir en el desarrollo social y técnico de los trabajadores colombianos, ofreciendo y ejecutando la formación profesional integral, para la incorporación y el desarrollo de las personas en actividades productivas que contribuyan al desarrollo social, económico y tecnológico del país.',
  vision:
    'Ser una entidad de clase mundial en formación profesional integral y en el uso y apropiación de tecnología e innovación al servicio de personas y empresas; haber contribuido decisivamente a incrementar la competitividad de Colombia a través de los relevantes aportes a la productividad de las empresas y la equidad social.',
  fpiPillars: [
    {
      title: 'Aprender a Conocer',
      detail: 'Apropiación de fundamentos científicos, técnicos y tecnológicos propios del programa de formación.',
    },
    {
      title: 'Aprender a Hacer',
      detail: 'Desarrollo de destrezas prácticas en ambientes reales de aprendizaje, talleres y laboratorios.',
    },
    {
      title: 'Aprender a Ser y Convivir',
      detail: 'Construcción ética, responsabilidad ciudadana, trabajo en equipo y respeto en comunidad educativa.',
    },
  ],
  stages: [
    {
      stage: 'Etapa Lectiva',
      focus: 'Desarrollo de competencias técnicas y transversales en el Centro de Formación mediante proyectos formativos.',
    },
    {
      stage: 'Etapa Productiva',
      focus: 'Aplicación de conocimientos en contexto real mediante Contrato de Aprendizaje, vínculo laboral, pasantía o proyecto productivo.',
    },
  ],
};

export const SENA_SYMBOLS: IdentitySymbol[] = [
  {
    id: 'escudo',
    name: 'Escudo del SENA',
    subtitle: 'Representación de los tres sectores económicos de Colombia',
    summary:
      'Diseñado al fundarse la institución en 1957, refleja los ámbitos productivos donde el aprendiz transforma el país con su trabajo técnico y ético.',
    elements: [
      {
        label: 'El Piñón',
        meaning: 'Representa el sector industria, la transformación manufacturera, la ingeniería y la tecnología.',
      },
      {
        label: 'El Caduceo',
        meaning: 'Simboliza el sector comercio y servicios, el intercambio transparente y la gestión administrativa.',
      },
      {
        label: 'El Café',
        meaning: 'Evoca el sector primario y extractivo, la vocación agropecuaria, ambiental y rural de Colombia.',
      },
    ],
  },
  {
    id: 'bandera',
    name: 'Bandera Institucional',
    subtitle: 'Fondo blanco con el Escudo del SENA en el centro',
    summary:
      'Representa la tranquilidad, la paz y la libertad como condiciones esenciales para construir conocimiento y convivencia en los centros de formación.',
    elements: [
      {
        label: 'Fondo Blanco',
        meaning: 'Simboliza paz, transparencia, equidad y ambiente sereno para el diálogo formativo.',
      },
      {
        label: 'Escudo Central',
        meaning: 'Reafirma la unidad de los sectores productivos al servicio del desarrollo nacional.',
      },
    ],
  },
  {
    id: 'logosimbolo',
    name: 'Logosímbolo',
    subtitle: 'El aprendiz como protagonista de su propio aprendizaje',
    summary:
      'Muestra de forma gráfica los enfoques de la formación profesional integral donde la figura humana en el centro traza su camino de vida y trabajo.',
    elements: [
      {
        label: 'Figura Humana Central',
        meaning: 'El aprendiz es el centro y gestor responsable de su proceso formativo y proyecto de vida.',
      },
      {
        label: 'Los Tres Caminos',
        meaning: 'Representan el equilibrio entre técnica, ética ciudadana y proyección productiva.',
      },
      {
        label: 'Color Verde Institucional',
        meaning: 'Expresa esperanza, sostenibilidad ambiental, crecimiento continuo y compromiso social.',
      },
    ],
  },
  {
    id: 'himno',
    name: 'Himno del SENA',
    subtitle: 'Letra: Luis Alfredo Sarmiento · Música: Daniel Marlez',
    summary:
      'Exalta el valor del trabajo digno, el estudio responsable y la contribución de la juventud colombiana hacia una sociedad en paz.',
    elements: [
      {
        label: 'Sentido Central',
        meaning: 'Une la formación técnica con la conciencia ética: estudiar y trabajar con orgullo para transformar la comunidad.',
      },
    ],
    stanzas: [
      {
        title: 'Coro',
        lines: [
          'Estudiantes del SENA adelante,',
          'por Colombia luchad con amor,',
          'con el ánimo noble y radiante,',
          'transformémosla en mundo mejor.',
        ],
        sense: 'Convoca al aprendiz a asumir su formación como un acto de servicio y transformación social.',
      },
      {
        title: 'Estrofa I',
        lines: [
          'De la patria el futuro destino,',
          'en las manos del joven está,',
          'el trabajo es seguro camino,',
          'que el progreso a Colombia dará.',
        ],
        sense: 'Destaca el trabajo técnico y honesto como motor de progreso y autonomía personal.',
      },
      {
        title: 'Estrofa II',
        lines: [
          'En la forja del SENA se forman,',
          'hombres libres que anhelan triunfar,',
          'con la ciencia y la técnica unidas,',
          'nuevos rumbos de paz trazarán.',
        ],
        sense: 'Integra el conocimiento científico y la destreza técnica para construir convivencia pacífica.',
      },
      {
        title: 'Estrofa III',
        lines: [
          'Hoy la patria nos grita sentida,',
          'estudiantes del SENA triunfad,',
          'solo así lograréis en la vida,',
          'más justicia, mayor libertad.',
        ],
        sense: 'Recuerda que la excelencia académica abre puertas hacia la equidad y la libertad responsable.',
      },
    ],
  },
  {
    id: 'historia',
    name: 'Historia del SENA',
    subtitle: 'Decreto Ley 118 de 1957 · Más de seis décadas transformando vidas',
    summary:
      'Nacido el 21 de junio de 1957 por iniciativa de Rodolfo Martínez Tono y el apoyo de trabajadores, empresarios y el Estado, el SENA se consolidó como el pilar de la formación técnica y tecnológica gratuita en Colombia.',
    videoUrl: 'https://www.youtube.com/watch?v=PvwEJWhSjYE',
    elements: [
      {
        label: '1957 · Fundación',
        meaning:
          'Creado mediante el Decreto Ley 118 del 21 de junio de 1957 bajo el liderazgo de su primer director, Rodolfo Martínez Tono.',
      },
      {
        label: 'Alianza Tripartita',
        meaning:
          'Estructurado desde su origen con la participación conjunta del Estado, los empleadores y los trabajadores organizados.',
      },
      {
        label: 'Cobertura y Gratuidad',
        meaning:
          'Expansión a las 33 regionales del país con formación profesional integral gratuita, pertinente y orientada al empleo digno.',
      },
      {
        label: 'Innovación y Futuro',
        meaning:
          'Incorporación de ambientes tecnológicos, emprendimiento (Fondo Emprender), investigación aplicada (SENNOVA) y transformación digital.',
      },
    ],
  },
];

export const SENA_PRINCIPLES: SenaPrinciple[] = [
  {
    id: 'p1',
    type: 'Principio',
    title: 'Primero la vida',
    description: 'El cuidado integral de la persona y la seguridad en cada ambiente prevalecen sobre cualquier tarea.',
    practiceInEnvironment: 'Usar elementos de protección personal y reportar riesgos antes de operar maquinaria.',
  },
  {
    id: 'p2',
    type: 'Principio',
    title: 'Dignidad del ser humano',
    description: 'Trato respetuoso, incluyente y libre de discriminación para toda la comunidad educativa.',
    practiceInEnvironment: 'Escuchar con respeto las ideas de compañeros e instructores sin burlas ni exclusiones.',
  },
  {
    id: 'p3',
    type: 'Principio',
    title: 'Libertad con responsabilidad',
    description: 'Autonomía para decidir y gestionar el aprendizaje asumiendo las consecuencias de cada acto.',
    practiceInEnvironment: 'Cumplir puntualmente con horarios, evidencias y acuerdos sin requerir supervisión permanente.',
  },
  {
    id: 'p4',
    type: 'Principio',
    title: 'Prevalencia del bien común',
    description: 'El interés colectivo de la ficha y el centro está por encima del beneficio individual indebido.',
    practiceInEnvironment: 'Cuidar los equipos de cómputo y herramientas para que la siguiente ficha los encuentre en buen estado.',
  },
  {
    id: 'v1',
    type: 'Valor',
    title: 'Honestidad',
    description: 'Actuar siempre con verdad, transparencia y autoría propia en todas las evidencias de aprendizaje.',
    practiceInEnvironment: 'Citar fuentes y presentar trabajos originales sin copiar código, textos ni evaluaciones.',
  },
  {
    id: 'v2',
    type: 'Valor',
    title: 'Compromiso y Diligencia',
    description: 'Asumir con rigor las metas del proyecto formativo y aprovechar los recursos públicos invertidos en la formación.',
    practiceInEnvironment: 'Preparar las sesiones, justificar oportunamente cualquier ausencia y apoyar activamente al equipo.',
  },
];

export const REGULATION_ARTICLES: RegulationArticle[] = [
  {
    id: 'art-derechos',
    chapter: 'Capítulo II · Derechos del Aprendiz',
    articleNumber: 'Artículos 5 y 38',
    category: 'Derechos',
    title: 'Formación integral, bienestar, ajustes razonables y revisión de evaluaciones',
    summary:
      'Todo aprendiz SENA tiene derecho a recibir inducción completa, formación profesional integral con infraestructura y EPP oportunos, trato digno sin discriminación, debido proceso y revisión objetiva de sus evaluaciones.',
    keyPoints: [
      'Recibir inducción sobre el Reglamento, Plan Nacional Integral de Bienestar al Aprendiz y requisitos de certificación (Art. 5, num. 1 y 6).',
      'Disponer oportunamente de ambientes, recursos tecnológicos y Elementos de Protección Personal (EPP) para prácticas seguras (Art. 5, num. 4 y 5).',
      'Solicitar ajustes razonables mediante autorreconocimiento voluntario en caso de discapacidad, en condiciones de respeto e inclusión (Art. 5, num. 8).',
      'Solicitar revisión de resultados al instructor dentro de los 2 días hábiles siguientes y segundo evaluador ante Coordinación en 2 días hábiles si persiste desacuerdo (Art. 38).',
    ],
    practicalExample:
      'Si no estás de acuerdo con un juicio evaluativo, radicas solicitud escrita ante el instructor dentro de los 2 días hábiles siguientes; si no responde o persiste el desacuerdo, puedes pedir segundo evaluador en Coordinación Académica.',
  },
  {
    id: 'art-deberes',
    chapter: 'Capítulo III · Deberes del Aprendiz',
    articleNumber: 'Artículos 8, 28 y 29',
    category: 'Deberes',
    title: 'Cumplimiento académico, justificación en 5 días hábiles, autoría y seguridad',
    summary:
      'El aprendiz es responsable de cumplir las actividades formativas, respetar derechos de autor, cuidar los ambientes públicos, usar los EPP y justificar oportunamente sus inasistencias.',
    keyPoints: [
      'Asistir con puntualidad y justificar inasistencias o incumplimientos previamente o dentro de los 5 días hábiles siguientes con soportes válidos (Art. 8 num. 7, Art. 28 y 29).',
      'Realizar personalmente las evaluaciones y evidencias respetando derechos de autor y autoría propia (Art. 8, num. 12 y 13).',
      'Usar los EPP y cumplir protocolos de seguridad, además de atender la identificación institucional y prendas de trabajo asociadas al programa (Art. 8, num. 15, 19 y 20).',
      'Mantener actualizados sus datos en el sistema de gestión académica y gestionar oportunamente novedades y etapa productiva (Art. 8, num. 4, 10 y 17).',
    ],
    practicalExample:
      'Ante una incapacidad médica o calamidad doméstica (Art. 28), debes informar y adjuntar el soporte válido ante tu instructor dentro de los 5 días hábiles siguientes para evitar incumplimiento injustificado.',
  },
  {
    id: 'art-prohibiciones',
    chapter: 'Capítulo III · Prohibiciones',
    articleNumber: 'Artículo 9',
    category: 'Prohibiciones',
    title: 'Conductas prohibidas contra la integridad académica, convivencia y patrimonio',
    summary:
      'El Artículo 9 del Acuerdo 0009 de 2024 prohíbe todo acto de fraude, plagio, suplantación, violencia, discriminación, consumo de sustancias o uso indebido de recursos y nombre del SENA.',
    keyPoints: [
      'Aportar documentos falsos, suplantar identidad, alterar registros o plagiar trabajos, materiales o evaluaciones (Art. 9, num. 1 a 4).',
      'Usar internet o TIC del SENA para agresiones, insultos, acoso, material ilegal o actividades particulares ajenas a la formación (Art. 9, num. 5 y 8).',
      'Ingerir, ingresar, comercializar o presentarse bajo efecto de alcohol o sustancias psicoactivas, o portar armas en sedes o ambientes (Art. 9, num. 6 y 7).',
      'Destruir o sustraer bienes, saltar muros o porterías y discriminar a cualquier miembro de la comunidad educativa (Art. 9, num. 10, 12 y 14).',
    ],
    practicalExample:
      'Entregar una evidencia copiada de un compañero o usar las redes y plataformas del SENA para agredir o acosar a otro aprendiz vulnera directamente el Artículo 9.',
  },
  {
    id: 'art-faltas',
    chapter: 'Capítulo V · Régimen de Faltas y Deserción',
    articleNumber: 'Artículos 30, 31 y 41 - 43',
    category: 'Faltas',
    title: 'Faltas académicas y disciplinarias, calificación y causales de deserción',
    summary:
      'Las faltas se clasifican en académicas o disciplinarias y se califican como Leves, Graves o Gravísimas según los criterios del Artículo 43; la deserción confirmada por el Comité se califica como falta grave.',
    keyPoints: [
      'Faltas Académicas: Omisiones o incumplimientos directamente ligados al deber académico y resultados de aprendizaje (Art. 41, num. 1).',
      'Faltas Disciplinarias: Factores comportamentales que incumplen deberes o incurren en prohibiciones del reglamento (Art. 41, num. 2).',
      'Calificación (Art. 42-43): Leves (sin riesgo significativo), Graves (comprometen convivencia, vida, salud, ambiente o principios) y Gravísimas (con dolo contra derechos humanos o integridad).',
      'Deserción (Art. 30-31): 3 días continuos o 5 no continuos sin justificación en presencial (o 3 citaciones / 20 días sin ingreso a LMS en virtual). Confirmada por el Comité, se califica como falta grave.',
    ],
    practicalExample:
      'Si un aprendiz falta 3 días continuos sin excusa válida en los 5 días hábiles siguientes (Art. 29-30), el Equipo Ejecutor reporta al Comité, quien verifica causas y califica la deserción confirmada como falta grave.',
  },
  {
    id: 'art-medidas',
    chapter: 'Capítulo V · Medidas Formativas y Sanciones',
    articleNumber: 'Artículos 45 - 47',
    category: 'Medidas y Sanciones',
    title: 'Escala de medidas formativas (académicas/disciplinarias) y sanciones',
    summary:
      'El Acuerdo 0009 de 2024 diferencia claramente entre medidas formativas pedagógicas (llamados de atención escritos y planes de mejoramiento) y sanciones administrativas formales.',
    keyPoints: [
      'Medidas Formativas Académicas (Art. 46.1): Hasta 2 llamados de atención escritos por fase (el segundo con orientaciones académicas) y luego Plan de Mejoramiento Académico (máx. 20 días calendario; hasta 2 por fase).',
      'Medidas Formativas Disciplinarias (Art. 46.2): Hasta 2 llamados de atención escritos durante el programa y luego Plan de Mejoramiento Disciplinario mediante acta (máx. 1 en lectiva y 1 en productiva).',
      'Condicionamiento de Matrícula (Art. 47.1): Sanción por acto administrativo previo agotamiento de medidas formativas; un aprendiz puede superar máximo 2 durante su formación.',
      'Cancelación de Matrícula (Art. 47.2): Por persistencia tras condicionamiento, faltas graves/gravísimas o deserción; implica espera de 6 meses para reingresar a formación laboral o tecnológica (3 meses en complementaria).',
    ],
    practicalExample:
      'Antes de remitir a Comité por bajo desempeño, el instructor aplica hasta 2 llamados de atención académicos escritos y luego concierta un Plan de Mejoramiento Académico de máximo 20 días calendario.',
  },
  {
    id: 'art-debido-proceso',
    chapter: 'Capítulo V · Debido Proceso y Doble Instancia',
    articleNumber: 'Artículos 48 - 51',
    category: 'Debido Proceso',
    title: 'Equipo Ejecutor, Comité de Evaluación, descargos y doble instancia',
    summary:
      'Todo proceso garantiza publicidad, presunción de inocencia, contradicción, valoración integral de pruebas, motivación de la decisión y doble instancia.',
    keyPoints: [
      'Equipos de valoración (Art. 48): El Equipo Ejecutor aplica medidas formativas; el Comité de Evaluación y Seguimiento recomienda sanciones a la Subdirección de Centro.',
      'Términos procesales (Art. 51): Citación formal dentro de los 3 días hábiles siguientes a la queja; sesión de Comité con descargos dentro de los 10 días hábiles siguientes.',
      'Decisión motivada (Art. 51.4): El expediente se remite en 2 días hábiles y la Subdirección de Centro (primera instancia) expide acto administrativo motivado dentro de 15 días hábiles.',
      'Doble instancia y recursos (Art. 49 y 51.6): Procede recurso de reposición ante la Subdirección de Centro y, en subsidio, apelación ante la Dirección Regional (sin agravar la sanción).',
    ],
    practicalExample:
      'Ninguna sanción es válida sin expediente, indagación preliminar en faltas disciplinarias, citación con anexos en 3 días hábiles, audiencia de descargos y posibilidad de reposición y apelación.',
  },
];

export const REGULATION_CASES: RegulationCaseScenario[] = [
  {
    id: 'case-1',
    title: 'Caso 1 · Evidencia copiada en plataforma',
    environment: 'Ambiente de Desarrollo de Software · Ficha 2904512',
    apprenticeProfile: 'Aprendiz de segundo trimestre con entregas previas al día.',
    situation:
      'Al revisar el proyecto de base de datos en Zajuna, el instructor detecta que dos aprendices subieron exactamente el mismo script SQL con los mismos comentarios y errores de sintaxis, aunque la actividad era individual.',
    faultTypeAnswer: 'Disciplinaria',
    severityAnswer: 'Grave',
    measureAnswer: 'Informe a Coordinación, indagación preliminar y citación a Comité de Evaluación (Art. 9 num. 4 y Art. 51)',
    measureOptions: [
      'Cancelación inmediata de matrícula por el instructor sin citación ni descargos',
      'Informe a Coordinación, indagación preliminar y citación a Comité de Evaluación (Art. 9 num. 4 y Art. 51)',
      'Aprobar la evidencia con calificación mínima por haberla entregado en la fecha',
    ],
    articleRef: 'Acuerdo 0009 de 2024 · Art. 8 (num. 12-13), Art. 9 (num. 4), Art. 41.2, Art. 42.2 y Art. 51',
    explanation:
      'Conforme al Acuerdo 0009 de 2024, plagiar trabajos o actividades evaluativas es una prohibición expresa (Art. 9, num. 4) que configura falta disciplinaria (Art. 41.2) de carácter grave por vulnerar los principios y valores institucionales (Art. 42.2). Requiere informe, indagación preliminar y citación a Comité dentro de 3 días hábiles (Art. 51).',
  },
  {
    id: 'case-2',
    title: 'Caso 2 · Tres días continuos sin asistir ni justificar',
    environment: 'Centro de Manufactura · Jornada Mañana',
    apprenticeProfile: 'Aprendiz de formación tecnológica presencial.',
    situation:
      'Un aprendiz falta lunes, martes y miércoles continuos sin aviso previo. Ya transcurrieron los 5 días hábiles siguientes sin que reportara ni adjuntara soporte válido de incapacidad, calamidad doméstica o fuerza mayor.',
    faultTypeAnswer: 'Académica',
    severityAnswer: 'Grave',
    measureAnswer: 'Reporte del Equipo Ejecutor al Comité para verificar causas y recomendar cancelación por deserción (Art. 30-31)',
    measureOptions: [
      'Impedirle la entrada a portería sin informe ni revisión del Comité de Evaluación',
      'Reporte del Equipo Ejecutor al Comité para verificar causas y recomendar cancelación por deserción (Art. 30-31)',
      'Aplicar únicamente un llamado de atención verbal sin dejar registro en el sistema',
    ],
    articleRef: 'Acuerdo 0009 de 2024 · Art. 8 (num. 5 y 7), Art. 28, Art. 29, Art. 30 (num. 1.a) y Art. 31 (Parágrafo 1)',
    explanation:
      'Según los Artículos 29 y 30.1.a, no justificar dentro de los 5 días hábiles siguientes y acumular 3 días continuos de inasistencia injustificada en presencial configura deserción. El Equipo Ejecutor reporta al Comité de Evaluación y Seguimiento (Art. 31), el cual al confirmar la deserción la califica como falta grave y recomienda la cancelación a la Subdirección.',
  },
  {
    id: 'case-3',
    title: 'Caso 3 · Operación de torno sin EPP de seguridad',
    environment: 'Taller de Mecanizado Industrial',
    apprenticeProfile: 'Aprendiz que olvidó sus EPP en el casillero y no tiene llamados previos.',
    situation:
      'Durante la práctica de torno paralelo, el aprendiz enciende el equipo usando tenis de tela y sin gafas de protección visual suministradas por el Centro, argumentando que "solo será un corte rápido de dos minutos".',
    faultTypeAnswer: 'Disciplinaria',
    severityAnswer: 'Grave',
    measureAnswer: 'Suspender maniobra por seguridad, aplicar medida formativa disciplinaria o remitir a Comité según riesgo (Art. 42.2 y 46.2)',
    measureOptions: [
      'Permitirle terminar los dos minutos de corte para no retrasar el cronograma del grupo',
      'Suspender maniobra por seguridad, aplicar medida formativa disciplinaria o remitir a Comité según riesgo (Art. 42.2 y 46.2)',
      'Expulsarlo definitivamente del Centro en ese instante sin acta ni debido proceso',
    ],
    articleRef: 'Acuerdo 0009 de 2024 · Art. 3 (Principios), Art. 8 (num. 15), Art. 42 (num. 2) y Art. 46 (num. 2)',
    explanation:
      'El Artículo 8 (num. 15) obliga a usar los EPP para cuidar la vida y la salud, y el Artículo 42.2 califica como grave toda actuación que ponga en peligro la vida o integridad física propia o ajena. El instructor debe detener la práctica, dejar soporte escrito (Art. 46.2) o remitir a Comité (Art. 51) si el riesgo o reincidencia amerita sanción.',
  },
  {
    id: 'case-4',
    title: 'Caso 4 · Consumo de alcohol y agresiones en sede con distintivos',
    environment: 'Portería y zonas comunes del Centro de Formación',
    apprenticeProfile: 'Aprendiz con camiseta institucional al cierre de jornada.',
    situation:
      'Luego de consumir bebidas alcohólicas fuera de la sede, un aprendiz portando la camiseta del SENA intenta ingresar en estado de embriaguez, fuerza el acceso y profiere amenazas e insultos graves contra un compañero y el personal del Centro.',
    faultTypeAnswer: 'Disciplinaria',
    severityAnswer: 'Gravísima',
    measureAnswer: 'Informe con pruebas a Coordinación, indagación preliminar, citación a Comité y posible sanción motivada (Art. 47 y 51)',
    measureOptions: [
      'No iniciar proceso porque ocurrió al finalizar la jornada académica del día',
      'Informe con pruebas a Coordinación, indagación preliminar, citación a Comité y posible sanción motivada (Art. 47 y 51)',
      'Limitarse a una charla informal en la siguiente clase sin apertura de expediente',
    ],
    articleRef: 'Acuerdo 0009 de 2024 · Art. 9 (num. 6 y 12), Art. 42 (num. 3), Art. 47 (num. 2) y Art. 51',
    explanation:
      'Ingresar bajo efecto de alcohol (Art. 9 num. 6) y ejercer amenazas o violencia intencional atentando contra la integridad física, psicológica o moral de las personas constituye falta gravísima (Art. 42.3). Exige apertura de expediente, indagación preliminar, citación a Comité en 3 días hábiles y acto administrativo motivado con derecho a reposición y apelación (Art. 51).',
  },
];

export const EVALUATION_QUESTIONS: EvaluationQuestion[] = [
  {
    id: 'q1',
    competency: 'identidad',
    competencyLabel: 'Identidad y Cultura SENA',
    prompt: 'En el Escudo del SENA, ¿qué representan conjuntamente el piñón, el caduceo y el ramo de café?',
    options: [
      'Las tres etapas de la evaluación académica en plataforma',
      'Los sectores económicos industria, comercio/servicios y primario/extractivo',
      'Los tres niveles de mando administrativo de un Centro de Formación',
      'Las jornadas diurna, nocturna y fin de semana de formación',
    ],
    correctIndex: 1,
    articleRef: 'Símbolos Institucionales · Escudo SENA',
    feedback: 'El piñón simboliza la industria, el caduceo el comercio y los servicios, y el café el sector primario y extractivo.',
  },
  {
    id: 'q2',
    competency: 'identidad',
    competencyLabel: 'Identidad y Cultura SENA',
    prompt: '¿Qué representa la figura humana ubicada en el centro del Logosímbolo del SENA?',
    options: [
      'Al instructor líder que dirige las sesiones técnicas',
      'Al aprendiz como protagonista y responsable de su propio proceso formativo',
      'Al empresario que patrocina el contrato de aprendizaje',
      'Al fundador histórico de la entidad en 1957',
    ],
    correctIndex: 1,
    articleRef: 'Identidad Institucional · Logosímbolo',
    feedback: 'El logosímbolo ubica al aprendiz en el centro como gestor activo de su aprendizaje y proyecto de vida.',
  },
  {
    id: 'q3',
    competency: 'identidad',
    competencyLabel: 'Identidad y Cultura SENA',
    prompt: '¿Cuál es el propósito central de la Formación Profesional Integral (FPI) que imparte el SENA?',
    options: [
      'Memorizar contenidos teóricos para aprobar exámenes nacionales',
      'Integrar el aprender a conocer, aprender a hacer y aprender a ser para el trabajo y la vida',
      'Emitir certificados laborales sin etapa práctica en empresas',
      'Reemplazar exclusivamente la educación básica secundaria',
    ],
    correctIndex: 1,
    articleRef: 'Identidad SENA · Modelo Pedagógico FPI',
    feedback: 'La FPI articula saberes técnicos, práctica productiva y desarrollo humano integral.',
  },
  {
    id: 'q4',
    competency: 'identidad',
    competencyLabel: 'Identidad y Cultura SENA',
    prompt: 'Según los principios institucionales del SENA, ¿cuál criterio debe prevalecer ante un dilema en el taller?',
    options: [
      'Entregar la producción a tiempo aunque falte protección personal',
      'El beneficio individual del aprendiz más rápido',
      'Primero la vida y la dignidad del ser humano por encima de cualquier actividad',
      'La competencia individual sin compartir conocimientos con la ficha',
    ],
    correctIndex: 2,
    articleRef: 'Acuerdo 0009 de 2024 · Art. 3 (Principios Orientadores)',
    feedback: 'La vida digna y segura y el respeto a la dignidad humana son principios rectores de toda acción formativa en el SENA.',
  },
  {
    id: 'q5',
    competency: 'reglamento_derechos',
    competencyLabel: 'Derechos, Deberes y Prohibiciones',
    prompt: 'Según el Acuerdo 0009 de 2024, ¿en qué plazo máximo debe el aprendiz reportar y justificar con soportes una inasistencia no programada o incapacidad?',
    options: [
      'Esperar hasta el final del trimestre para comentarlo al instructor',
      'Previamente o dentro de los 5 días hábiles siguientes a su ocurrencia',
      'Pedirle a un compañero que firme la asistencia por él ese día',
      'Cambiar de jornada unilateralmente sin informar a coordinación',
    ],
    correctIndex: 1,
    articleRef: 'Acuerdo 0009 de 2024 · Art. 8 (num. 7), Art. 28 y Art. 29',
    feedback: 'El Artículo 29 establece que el incumplimiento es injustificado si no se reporta y justifica previamente o dentro de los 5 días hábiles siguientes con evidencias válidas.',
  },
  {
    id: 'q6',
    competency: 'reglamento_derechos',
    competencyLabel: 'Derechos, Deberes y Prohibiciones',
    prompt: '¿Cuál de las siguientes situaciones corresponde a un DERECHO del aprendiz SENA en el Acuerdo 0009 de 2024?',
    options: [
      'Omitir el uso de elementos de protección cuando realiza prácticas breves',
      'Recibir EPP para sus prácticas, acceder a bienestar y solicitar revisión de evaluación o segundo evaluador',
      'Utilizar los equipos del taller para trabajos comerciales particulares sin permiso',
      'Entregar trabajos copiados de internet si cita solo la página principal',
    ],
    correctIndex: 1,
    articleRef: 'Acuerdo 0009 de 2024 · Art. 5 (Derechos) y Art. 38 (Revisión)',
    feedback: 'El Artículo 5 garantiza recibir EPP oportunamente y bienestar al aprendiz, y el Artículo 38 permite pedir revisión en 2 días hábiles y segundo evaluador.',
  },
  {
    id: 'q7',
    competency: 'reglamento_derechos',
    competencyLabel: 'Derechos, Deberes y Prohibiciones',
    prompt: 'Suplantar identidad en trámites, alterar documentos o plagiar trabajos y evaluaciones se clasifica en el Artículo 9 como:',
    options: [
      'Un gesto solidario permitido entre integrantes del mismo grupo proyecto',
      'Una falta académica menor que no requiere registro',
      'Una prohibición expresa que constituye falta disciplinaria',
      'Un derecho de colaboración entre aprendices de etapa lectiva',
    ],
    correctIndex: 2,
    articleRef: 'Acuerdo 0009 de 2024 · Art. 9 (num. 2, 3 y 4)',
    feedback: 'Suplantar identidad, alterar documentos y plagiar están expresamente prohibidos en el Artículo 9.',
  },
  {
    id: 'q8',
    competency: 'reglamento_derechos',
    competencyLabel: 'Derechos, Deberes y Prohibiciones',
    prompt: '¿Por qué es un deber verificar y mantener actualizados sus datos y novedades en el sistema de gestión académica?',
    options: [
      'Porque el aprendiz puede modificar directamente sus notas aprobadas',
      'Para garantizar información veraz y gestionar oportunamente trámites, novedades y etapa productiva',
      'Para descargar el contrato de aprendizaje antes de iniciar la etapa lectiva',
      'Porque reemplaza la asistencia presencial en los talleres',
    ],
    correctIndex: 1,
    articleRef: 'Acuerdo 0009 de 2024 · Art. 8 (num. 4, 10 y 17)',
    feedback: 'El aprendiz debe mantener sus datos actualizados y gestionar oportunamente novedades y etapa productiva según el Artículo 8.',
  },
  {
    id: 'q9',
    competency: 'faltas_proceso',
    competencyLabel: 'Faltas y Debido Proceso',
    prompt: 'Según el Artículo 41 del Acuerdo 0009 de 2024, ¿cuál es la diferencia entre una falta académica y una falta disciplinaria?',
    options: [
      'La académica ocurre solo en virtualidad y la disciplinaria solo en presencialidad',
      'La académica se relaciona con el cumplimiento de deberes de índole académico; la disciplinaria con factores comportamentales frente a deberes o prohibiciones',
      'Las faltas académicas siempre terminan en cancelación y las disciplinarias no',
      'No existe diferencia en el Reglamento del Aprendiz',
    ],
    correctIndex: 1,
    articleRef: 'Acuerdo 0009 de 2024 · Art. 41',
    feedback: 'Las faltas académicas atienden al incumplimiento del proceso formativo y las disciplinarias a factores comportamentales y prohibiciones.',
  },
  {
    id: 'q10',
    competency: 'faltas_proceso',
    competencyLabel: 'Faltas y Debido Proceso',
    prompt: 'Antes de imponer un Plan de Mejoramiento Académico como medida formativa (Art. 46.1), ¿qué debe agotarse previamente?',
    options: [
      'Solicitar la cancelación inmediata de matrícula en la primera clase',
      'Hasta dos (2) llamados de atención académicos por escrito (el segundo con orientaciones académicas escritas)',
      'Publicar el nombre del aprendiz en cartelera como advertencia',
      'Imponer una multa económica a favor del centro',
    ],
    correctIndex: 1,
    articleRef: 'Acuerdo 0009 de 2024 · Art. 46 (num. 1)',
    feedback: 'El Artículo 46.1 establece hasta 2 llamados de atención académicos por escrito por fase antes de concertar un Plan de Mejoramiento Académico (máx. 20 días calendario).',
  },
  {
    id: 'q11',
    competency: 'faltas_proceso',
    competencyLabel: 'Faltas y Debido Proceso',
    prompt: 'En el debido proceso sancionatorio (Art. 48 a 51), ¿qué órgano recomienda la sanción, quién decide en primera instancia y qué recurso procede en segunda instancia?',
    options: [
      'El vocero sanciona directamente sin derecho a recursos',
      'El Comité de Evaluación y Seguimiento recomienda, la Subdirección de Centro decide en 1ª instancia y procede reposición y en subsidio apelación ante la Dirección Regional',
      'El personal de vigilancia en portería archiva el caso sin acta',
      'La empresa patrocinadora cancela la matrícula en el SENA unilateralmente',
    ],
    correctIndex: 1,
    articleRef: 'Acuerdo 0009 de 2024 · Art. 48, 49 y 51 (num. 6)',
    feedback: 'El Acuerdo 0009 de 2024 garantiza la doble instancia: Subdirección de Centro (1ª) y Dirección Regional en apelación (2ª).',
  },
  {
    id: 'q12',
    competency: 'faltas_proceso',
    competencyLabel: 'Faltas y Debido Proceso',
    prompt: '¿Cómo se configura y califica la deserción por inasistencia en formación presencial (excepto complementaria) según los Artículos 30 y 31?',
    options: [
      'Se aprueba automáticamente el resultado de aprendizaje',
      'Por 3 días continuos o 5 no continuos de inasistencia injustificada; al confirmarla, el Comité la califica como falta grave y recomienda cancelación',
      'Se pierde de por vida el derecho a estudiar en cualquier institución',
      'Se traslada automáticamente a modalidad virtual sin consulta',
    ],
    correctIndex: 1,
    articleRef: 'Acuerdo 0009 de 2024 · Art. 30 (num. 1.a) y Art. 31 (Parágrafo 1)',
    feedback: 'El Artículo 30.1.a define 3 días continuos o 5 no continuos sin justificación en presencial; el Comité revisa el caso y, si confirma deserción, la califica como falta grave (Art. 31).',
  },
];

export const SENSITIZATION_CAPSULES: SensitizationCapsule[] = [
  {
    id: 'cap-plagio',
    title: 'Integridad en evidencias digitales',
    category: 'Ética y Honestidad',
    scenario:
      'Faltan 20 minutos para el cierre de una evidencia en plataforma. Un compañero te ofrece enviarte su documento ya resuelto para que solo cambies el nombre y la portada y no pierdas el juicio evaluativo.',
    question: '¿Cuál decisión refleja mejor la identidad y el reglamento del aprendiz SENA?',
    options: [
      { id: 'opt-a', label: 'Usar el archivo del compañero y prometer compensarlo después' },
      { id: 'opt-b', label: 'Pedir orientación sobre la ruta técnica y entregar trabajo propio aunque requiera ajuste' },
      { id: 'opt-c', label: 'Cambiar solo los títulos y párrafos iniciales para que no parezca igual' },
    ],
    correctOptionId: 'opt-b',
    articleReference: 'Acuerdo 0009 de 2024 · Art. 8 (num. 12-13) y Art. 9 (num. 4)',
    pedagogicalReflection:
      'En el mundo laboral un certificado sin competencia real se convierte en riesgo. Un "No Aprobado" temporal se acompaña con orientaciones y Plan de Mejoramiento (Art. 46.1); el plagio es prohibición expresa (Art. 9.4) y abre proceso disciplinario.',
    commitmentPrompt: 'Escribe en una frase cómo cuidarás la originalidad de tus evidencias en esta ficha:',
  },
  {
    id: 'cap-uniforme',
    title: 'Porte de distintivos e imagen SENA',
    category: 'Identidad Institucional',
    scenario:
      'Al terminar la jornada, un grupo de aprendices sale con el uniforme institucional visible hacia un parque cercano donde algunos empiezan a hacer bromas pesadas a transeúntes y a fumar.',
    question: '¿Por qué esta conducta impacta el compromiso de toda la comunidad SENA?',
    options: [
      { id: 'opt-a', label: 'No tiene impacto porque ya salieron de las instalaciones del centro' },
      { id: 'opt-b', label: 'Los distintivos identifican al SENA ante la sociedad y exigen comportamiento acorde a sus principios' },
      { id: 'opt-c', label: 'Solo afecta al vocero de la ficha si alguien toma una fotografía' },
    ],
    correctOptionId: 'opt-b',
    articleReference: 'Acuerdo 0009 de 2024 · Art. 3 y Art. 8 (num. 3 y 20)',
    pedagogicalReflection:
      'Cada aprendiz representa los principios y valores del SENA (Art. 3 y 8.3) ante las empresas y la ciudadanía. La confianza que los empleadores depositan en tu futura etapa productiva nace del respeto que proyectas hoy.',
    commitmentPrompt: '¿Qué significa para ti representar al SENA fuera del ambiente de formación?',
  },
  {
    id: 'cap-convivencia',
    title: 'Respeto y manejo de conflictos en equipo',
    category: 'Convivencia y Bien Común',
    scenario:
      'En el equipo de proyecto formativo, un integrante no entregó su parte a tiempo. Otro compañero reacciona con gritos e insultos en el chat grupal de la ficha y amenaza con sacarlo sin hablar con el instructor.',
    question: '¿Cuál es el conducto correcto conforme al Reglamento del Aprendiz?',
    options: [
      { id: 'opt-a', label: 'Responder en el mismo tono para defender la nota del grupo' },
      { id: 'opt-b', label: 'Dialogar respetuosamente, registrar acuerdos y reportar al instructor como primera instancia si persiste' },
      { id: 'opt-c', label: 'Eliminarlo del grupo sin avisar ni dejar registro del acuerdo' },
    ],
    correctOptionId: 'opt-b',
    articleReference: 'Acuerdo 0009 de 2024 · Art. 5, Art. 8 (num. 8) y Art. 9 (num. 5)',
    pedagogicalReflection:
      'El Artículo 9 numeral 5 prohíbe usar medios electrónicos para agresiones o insultos, y el Artículo 8 numeral 8 fija al instructor como primera instancia de reporte. La comunicación asertiva resuelve conflictos sin vulnerar la dignidad.',
    commitmentPrompt: 'Propón un acuerdo de convivencia clave para trabajar en equipo dentro de esta ficha:',
  },
  {
    id: 'cap-seguridad',
    title: 'Seguridad y cuidado de bienes públicos',
    category: 'Primero la Vida',
    scenario:
      'En el laboratorio encuentras que un equipo tiene un cable pelado y un compañero sugiere conectarlo igual "para no perder la práctica de hoy" y no reportarlo para evitar demoras.',
    question: '¿Qué principio y deber deben guiar la acción inmediata?',
    options: [
      { id: 'opt-a', label: 'Usarlo con cuidado rápido para cumplir con la guía de hoy' },
      { id: 'opt-b', label: 'Priorizar la vida y seguridad, no encender el equipo y reportar la falla al instructor de inmediato' },
      { id: 'opt-c', label: 'Dejarlo así y cambiarse de puesto sin avisar a nadie' },
    ],
    correctOptionId: 'opt-b',
    articleReference: 'Acuerdo 0009 de 2024 · Art. 3 y Art. 8 (num. 11 y 15)',
    pedagogicalReflection:
      'Reportar una falla protege tu vida e integridad física (Art. 3 y 8.15) y cuida los ambientes y equipos públicos del SENA (Art. 8.11) para la siguiente jornada.',
    commitmentPrompt: '¿Qué hábito preventivo adoptarás desde hoy en tu ambiente de formación?',
  },
  {
    id: 'cap-desercion',
    title: 'Comunicación temprana ante dificultades',
    category: 'Permanencia y Bienestar',
    scenario:
      'Llevas dos días sin poder asistir por una situación económica y familiar compleja, y piensas en dejar de venir sin avisar por pena a que te regañen o te cancelen el proceso.',
    question: '¿Cuál ruta institucional te protege y evita la deserción?',
    options: [
      { id: 'opt-a', label: 'Dejar de conectarte hasta que el sistema registre deserción automática' },
      { id: 'opt-b', label: 'Reportar dentro de los 5 días hábiles al instructor con soporte y acudir a Bienestar al Aprendiz' },
      { id: 'opt-c', label: 'Volver después de dos semanas sin explicación previa' },
    ],
    correctOptionId: 'opt-b',
    articleReference: 'Acuerdo 0009 de 2024 · Art. 5 (num. 6), Art. 28, Art. 29 y Art. 30',
    pedagogicalReflection:
      'El Plan Nacional Integral de Bienestar al Aprendiz (Art. 5.6) promueve tu permanencia y certificación, y el Artículo 29 te da hasta 5 días hábiles para justificar con soportes una inasistencia por fuerza mayor o calamidad antes de configurar deserción (3 días continuos o 5 no continuos, Art. 30).',
    commitmentPrompt: '¿A quién acudirías primero si enfrentaras una dificultad que ponga en riesgo tu continuidad?',
  },
];

export interface SenaBadgeDefinition {
  id: SenaBadgeId;
  title: string;
  criteria: string;
  description: string;
}

export const SENA_BADGES: SenaBadgeDefinition[] = [
  {
    id: 'identidad_sena',
    title: 'Identidad SENA',
    criteria: '≥ 75% en Identidad y Cultura SENA',
    description: 'Domina los símbolos institucionales, principios y pilares de la Formación Profesional Integral.',
  },
  {
    id: 'guardian_reglamento',
    title: 'Guardián del Reglamento',
    criteria: '≥ 75% en Derechos, Deberes y Prohibiciones',
    description: 'Reconoce con claridad los derechos, deberes y prohibiciones del Acuerdo 0009 de 2024.',
  },
  {
    id: 'debido_proceso',
    title: 'Cultura y Debido Proceso',
    criteria: '≥ 75% en Faltas y Debido Proceso',
    description: 'Comprende las medidas formativas, el Comité de Evaluación, las sanciones y la doble instancia.',
  },
  {
    id: 'racha_imparable',
    title: 'Racha Imparable',
    criteria: '4 o más aciertos consecutivos',
    description: 'Mantiene precisión sostenida y concentración durante la evaluación diagnóstica.',
  },
];

export interface PresentationScene {
  id: string;
  chapter: string;
  title: string;
  narrative: string;
  keyFact: string;
}

export const INSTITUTIONAL_PRESENTATION_SCENES: PresentationScene[] = [
  {
    id: 'scene-1',
    chapter: '01 · Origen y Propósito',
    title: 'Más de seis décadas formando talento colombiano desde 1957',
    narrative:
      'El Servicio Nacional de Aprendizaje nació por iniciativa de Rodolfo Martínez Tono para brindar formación técnica gratuita y pertinente a los trabajadores y jóvenes de todo el país.',
    keyFact: 'Presencia en los 32 departamentos con 118 centros de formación.',
  },
  {
    id: 'scene-2',
    chapter: '02 · Formación Profesional Integral',
    title: 'Aprender haciendo en ambientes reales y proyectos productivos',
    narrative:
      'Cada programa combina fundamentos teóricos, práctica intensiva en talleres y laboratorios, competencias transversales y ética ciudadana bajo el proyecto formativo.',
    keyFact: 'Etapa Lectiva en centro + Etapa Productiva en sector real.',
  },
  {
    id: 'scene-3',
    chapter: '03 · Oportunidades para el Aprendiz',
    title: 'Bienestar al Aprendiz, bilingüismo, emprendimiento y empleo',
    narrative:
      'Durante tu ruta cuentas con acompañamiento psicosocial, apoyo de sostenimiento, Fondo Emprender, Agencia Pública de Empleo y contrato de aprendizaje.',
    keyFact: 'Formación 100% gratuita y orientada a la inserción productiva.',
  },
  {
    id: 'scene-4',
    chapter: '04 · Compromiso Ético',
    title: 'El aprendiz como protagonista y embajador de la institución',
    narrative:
      'Cuidar el ambiente de formación, respetar a la comunidad educativa y actuar con honestidad honra la inversión social que hace Colombia en tu futuro profesional.',
    keyFact: 'Principio rector: Primero la vida y la dignidad humana.',
  },
];

