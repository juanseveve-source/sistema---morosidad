const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  AlignmentType, HeadingLevel, BorderStyle, WidthType, ShadingType,
  VerticalAlign, PageNumber, LevelFormat, Header, Footer, ImageRun,
  PageBreak
} = require('docx');
const fs = require('fs');

// ── Colors ──
const BLUE_DARK = '1A237E';
const BLUE_MED  = '283593';
const BLUE_LIGHT= 'E8EDF7';
const WHITE     = 'FFFFFF';
const GRAY      = 'F5F7FF';

// ── Helpers ──
const border = (color='CCCCCC') => ({ style: BorderStyle.SINGLE, size: 1, color });
const cellBorders = (c='CCCCCC') => ({ top:border(c), bottom:border(c), left:border(c), right:border(c) });
const hCell = (text, w, head=false) => new TableCell({
  borders: cellBorders(head ? BLUE_DARK : 'AAAAAA'),
  width: { size: w, type: WidthType.DXA },
  shading: { fill: head ? BLUE_DARK : WHITE, type: ShadingType.CLEAR },
  margins: { top:80, bottom:80, left:120, right:120 },
  verticalAlign: VerticalAlign.CENTER,
  children: [new Paragraph({
    alignment: AlignmentType.LEFT,
    children: [new TextRun({ text, bold: head, color: head ? WHITE : '333333', font:'Arial', size:20 })]
  })]
});
const row = (cells) => new TableRow({ children: cells });

const h1 = (text) => new Paragraph({
  heading: HeadingLevel.HEADING_1,
  spacing: { before: 360, after: 120 },
  children: [new TextRun({ text, bold:true, color: BLUE_DARK, font:'Arial', size:32 })]
});
const h2 = (text) => new Paragraph({
  heading: HeadingLevel.HEADING_2,
  spacing: { before: 240, after: 80 },
  children: [new TextRun({ text, bold:true, color: BLUE_MED, font:'Arial', size:26 })]
});
const h3 = (text) => new Paragraph({
  spacing: { before:180, after:60 },
  children: [new TextRun({ text, bold:true, color: BLUE_MED, font:'Arial', size:22 })]
});
const p = (text, opts={}) => new Paragraph({
  spacing: { before:60, after:100 },
  alignment: opts.center ? AlignmentType.CENTER : AlignmentType.JUSTIFIED,
  children: [new TextRun({ text, font:'Arial', size:21, bold: opts.bold||false, color: opts.color||'333333' })]
});
const bullet = (text, num=false) => new Paragraph({
  numbering: { reference: num ? 'numbers' : 'bullets', level:0 },
  spacing: { before:40, after:40 },
  children: [new TextRun({ text, font:'Arial', size:21, color:'333333' })]
});
const space = (n=1) => Array.from({length:n}, () => new Paragraph({ children:[new TextRun('')] }));
const pb = () => new Paragraph({ children:[new PageBreak()] });

// ── Cover page ──
const coverPage = [
  ...space(3),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing:{before:0,after:40},
    children:[new TextRun({ text:'UNIVERSIDAD TECNOLÓGICA DE BOLÍVAR', bold:true, font:'Arial', size:28, color: BLUE_DARK })]
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing:{before:0,after:240},
    children:[new TextRun({ text:'Facultad de Ingeniería — Ingeniería de Sistemas', font:'Arial', size:22, color:'555555' })]
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing:{before:0,after:80},
    border:{ bottom:{ style:BorderStyle.SINGLE, size:4, color:BLUE_DARK, space:8 } },
    children:[new TextRun({ text:'', font:'Arial', size:4 })]
  }),
  ...space(2),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing:{before:0,after:80},
    children:[new TextRun({ text:'SISTEMA PREDICTIVO DE MOROSIDAD CON', bold:true, font:'Arial', size:40, color: BLUE_DARK })]
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing:{before:0,after:80},
    children:[new TextRun({ text:'INTELIGENCIA ARTIFICIAL PARA', bold:true, font:'Arial', size:40, color: BLUE_DARK })]
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing:{before:0,after:120},
    children:[new TextRun({ text:'PROPIEDAD HORIZONTAL', bold:true, font:'Arial', size:40, color: BLUE_DARK })]
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing:{before:40,after:400},
    children:[new TextRun({ text:'Documento de Diseño Arquitectónico y Especificación Técnica', font:'Arial', size:24, color:'555555', italics:true })]
  }),
  ...space(2),
  new Paragraph({ alignment:AlignmentType.CENTER, spacing:{before:0,after:40}, children:[new TextRun({text:'Integrantes:',bold:true,font:'Arial',size:22,color:BLUE_DARK})] }),
  new Paragraph({ alignment:AlignmentType.CENTER, spacing:{before:0,after:20}, children:[new TextRun({text:'Juan David Villafañe Gómez  —  T00079106',font:'Arial',size:22,color:'333333'})] }),
  new Paragraph({ alignment:AlignmentType.CENTER, spacing:{before:0,after:20}, children:[new TextRun({text:'Juan Sebastián Vergara  —  T00079312',font:'Arial',size:22,color:'333333'})] }),
  new Paragraph({ alignment:AlignmentType.CENTER, spacing:{before:0,after:80}, children:[new TextRun({text:'Andrés Mauricio Buelvas Esquivel  —  T00068400',font:'Arial',size:22,color:'333333'})] }),
  ...space(1),
  new Paragraph({ alignment:AlignmentType.CENTER, spacing:{before:0,after:20}, children:[new TextRun({text:'Docente: Aisner José',font:'Arial',size:22,color:'333333'})] }),
  new Paragraph({ alignment:AlignmentType.CENTER, spacing:{before:0,after:20}, children:[new TextRun({text:'Asignatura: Ingeniería de Software',font:'Arial',size:22,color:'333333'})] }),
  new Paragraph({ alignment:AlignmentType.CENTER, spacing:{before:0,after:20}, children:[new TextRun({text:'Cartagena de Indias — Mayo 2026',font:'Arial',size:22,color:'333333'})] }),
  pb()
];

// ── Resumen ──
const resumenPage = [
  h1('Resumen Ejecutivo'),
  p('El presente documento especifica la arquitectura técnica, el diseño funcional y el modelo de datos de un sistema basado en Inteligencia Artificial (IA) diseñado para mitigar el riesgo de morosidad en conjuntos residenciales de propiedad horizontal.'),
  p('La solución propone la transición de un modelo de gestión reactivo —donde las acciones de cobro se inician únicamente tras 45 días de atraso— hacia un enfoque predictivo que identifica, con anticipación, los propietarios con mayor probabilidad de incumplimiento. El sistema emplea análisis del historial de pagos, modelos de Machine Learning implementados en Python y una interfaz web construida con React para facilitar la toma de decisiones preventivas por parte del administrador del conjunto.'),
  p('El proyecto fue desarrollado como trabajo integrador de la materia Ingeniería de Software en la Universidad Tecnológica de Bolívar, siguiendo los lineamientos del cliente simulado Administración Integral Convivir S.A.S.'),
  pb()
];

// ── Table of contents placeholder ──
const tocPage = [
  h1('Tabla de Contenido'),
  p('1. Planteamiento del Problema y Justificación'),
  p('2. Objetivos del Sistema'),
  p('   2.1 Objetivo General'),
  p('   2.2 Objetivos Específicos'),
  p('3. Actores y Requerimientos Funcionales'),
  p('   3.1 Perfiles de Usuario'),
  p('   3.2 Requerimientos Funcionales Principales'),
  p('4. Arquitectura del Sistema y Tecnologías'),
  p('   4.1 Backend y Lógica Central'),
  p('   4.2 Frontend'),
  p('   4.3 Base de Datos'),
  p('   4.4 Módulo de Inteligencia Artificial'),
  p('5. Modelo de Datos'),
  p('   5.1 Entidades'),
  p('   5.2 Relaciones'),
  p('   5.3 Flujo de Datos'),
  p('6. Especificación de la API REST'),
  p('7. Modelo Predictivo de IA'),
  p('8. Análisis de Riesgos y Consideraciones Éticas'),
  p('9. Plan de Pruebas'),
  p('10. Conclusiones'),
  pb()
];

// ── 1. Problema ──
const problemaSection = [
  h1('1. Planteamiento del Problema y Justificación'),
  p('La empresa Administración Integral Convivir S.A.S. gestiona más de quince conjuntos residenciales en distintas ciudades del país. En los últimos dos años ha enfrentado un fenómeno creciente de morosidad: en algunos conjuntos el porcentaje de cartera vencida supera el 20 %, generando tensiones internas, retrasos en pagos a proveedores y reducción en las inversiones de mejora locativa.'),
  p('El modelo operativo actual es de naturaleza puramente reactiva. Los administradores inician los protocolos de cobro únicamente cuando el propietario acumula entre 45 y 90 días de atraso. No existe ninguna herramienta que permita identificar con anticipación qué unidades residenciales presentan alto riesgo de impago.'),
  h2('1.1 Problema Organizacional'),
  p('Aunque la empresa dispone de información histórica detallada sobre pagos, fechas de vencimiento, acuerdos y sanciones, estos datos no se están utilizando para generar conocimiento predictivo. Cada administrador toma decisiones basadas en experiencia personal, sin indicadores dinámicos ni alertas tempranas.'),
  p('El sistema contable actual fue diseñado exclusivamente para registrar transacciones, no para analizarlas desde una perspectiva predictiva. Esto limita de manera significativa la capacidad estratégica de la administración.'),
  h2('1.2 Justificación de la Solución'),
  p('La implementación de un sistema predictivo basado en IA permite transformar datos históricos de pagos en inteligencia accionable. Al anticipar el incumplimiento, el administrador puede ejecutar acciones preventivas —como recordatorios personalizados o acuerdos de pago anticipados— antes de que el impacto financiero sea significativo.'),
  p('La solución es técnicamente viable con infraestructura de bajo costo, cumple con los lineamientos de la Ley 1581 de 2012 sobre protección de datos personales en Colombia, y representa un prototipo escalable para despliegue productivo.'),
];

// ── 2. Objetivos ──
const objetivosSection = [
  h1('2. Objetivos del Sistema'),
  h2('2.1 Objetivo General'),
  p('Garantizar la autosostenibilidad operativa del conjunto residencial mediante la proyección precisa del recaudo, logrando que los ingresos cubran de manera efectiva los costos y gastos proyectados, a través de la anticipación del riesgo de impago mediante inteligencia artificial.'),
  h2('2.2 Objetivos Específicos'),
  bullet('Automatizar la recolección y análisis del historial de pagos de los residentes del conjunto.'),
  bullet('Implementar un algoritmo predictivo capaz de calcular variables de riesgo basadas en la frecuencia de retrasos, los montos acumulados y el comportamiento histórico de cada unidad.'),
  bullet('Generar alertas tempranas clasificadas por nivel de riesgo (Bajo, Medio, Alto) para que el administrador pueda priorizar las acciones preventivas.'),
  bullet('Proveer un tablero de control e informes financieros que faciliten la toma de decisiones preventivas por parte de la administración y el Consejo de Copropiedad.'),
  bullet('Documentar técnicamente el sistema de manera que permita evaluar su escalabilidad y mantenibilidad futura.'),
];

// ── 3. Actores ──
const actoresSection = [
  h1('3. Actores y Requerimientos Funcionales'),
  h2('3.1 Perfiles de Usuario (Actores)'),
  p('El sistema interactúa con los siguientes actores:'),
  ...space(1),
  new Table({
    width:{ size:9360, type:WidthType.DXA },
    columnWidths:[2800, 6560],
    rows:[
      row([hCell('Actor',2800,true), hCell('Descripción',6560,true)]),
      row([hCell('Administrador',2800), hCell('Usuario principal. Gestiona la información, revisa alertas predictivas y toma decisiones operativas con base en los reportes del sistema.',6560)]),
      row([hCell('Consejo de Copropiedad',2800), hCell('Entidad supervisora que consume los reportes para aprobación de presupuestos y políticas de cobro.',6560)]),
      row([hCell('Sistema Contable',2800), hCell('Actor externo que provee la base de datos de transacciones financieras reales al sistema.',6560)]),
      row([hCell('Módulo de IA',2800), hCell('Actor autónomo del sistema que procesa datos históricos y ejecuta las predicciones de riesgo.',6560)]),
      row([hCell('Propietario',2800), hCell('Entidad de la cual se recaban los datos de pago y hacia quien se dirigen las acciones de cobro preventivo.',6560)]),
    ]
  }),
  ...space(1),
  h2('3.2 Requerimientos Funcionales Principales'),
  p('La plataforma debe cumplir los siguientes requerimientos:'),
  bullet('RF-01 Gestión de Datos Base: registrar y actualizar información de propietarios y unidades residenciales.'),
  bullet('RF-02 Registro de Transacciones: cargar información financiera e historial de pagos de cada unidad.'),
  bullet('RF-03 Análisis de Riesgo: ejecutar el modelo de IA para identificar patrones de comportamiento (frecuencia de retrasos, montos acumulados, acuerdos previos).'),
  bullet('RF-04 Sistema de Notificaciones: generar y clasificar alertas de riesgo por apartamento.'),
  bullet('RF-05 Reportería: construir tableros de control con métricas financieras y distribución de riesgo por torre.'),
  bullet('RF-06 Predicción bajo demanda: permitir al administrador calcular el riesgo de cualquier unidad en tiempo real.'),
];

// ── 4. Arquitectura ──
const arquitecturaSection = [
  h1('4. Arquitectura del Sistema y Tecnologías'),
  p('El sistema emplea una arquitectura cliente-servidor orientada a servicios, separando claramente la interfaz de usuario (Frontend) de la lógica de negocio y el procesamiento de datos (Backend). Esta separación facilita el mantenimiento, las pruebas independientes de cada capa y la escalabilidad horizontal del sistema.'),
  h2('4.1 Backend y Lógica Central'),
  p('El backend es desarrollado en Python y utiliza el framework Flask para exponer una API REST. Sus responsabilidades principales son:'),
  bullet('Validación de las reglas de negocio y autenticación de solicitudes HTTP.'),
  bullet('Orquestación de consultas y transacciones hacia la base de datos mediante SQLAlchemy ORM.'),
  bullet('Invocación del módulo de Machine Learning (Modelo Predictivo) ante nuevos registros de pago.'),
  bullet('Generación y almacenamiento de alertas según los umbrales de riesgo calculados.'),
  bullet('Exposición de endpoints REST para el consumo del frontend.'),
  ...space(1),
  new Table({
    width:{ size:9360, type:WidthType.DXA },
    columnWidths:[2400, 3500, 3460],
    rows:[
      row([hCell('Componente',2400,true), hCell('Tecnología',3500,true), hCell('Versión',3460,true)]),
      row([hCell('Servidor web',2400), hCell('Flask',3500), hCell('3.0.3',3460)]),
      row([hCell('ORM',2400), hCell('Flask-SQLAlchemy',3500), hCell('3.1.1',3460)]),
      row([hCell('CORS',2400), hCell('Flask-CORS',3500), hCell('4.0.1',3460)]),
      row([hCell('Base de datos',2400), hCell('SQLite (dev) / PostgreSQL (prod)',3500), hCell('3.x / 15.x',3460)]),
      row([hCell('Lenguaje',2400), hCell('Python',3500), hCell('3.9+',3460)]),
    ]
  }),
  ...space(1),
  h2('4.2 Frontend'),
  p('El frontend fue desarrollado con React 18, proporcionando una interfaz moderna, responsiva e intuitiva. Se comunica con el backend exclusivamente a través de peticiones HTTP utilizando la librería Axios.'),
  bullet('React Router DOM para navegación entre vistas sin recarga de página (SPA).'),
  bullet('Recharts para visualización de gráficas de distribución de pagos y niveles de riesgo.'),
  bullet('Diseño responsivo adaptable a escritorio y tablet.'),
  h2('4.3 Base de Datos'),
  p('Se utiliza SQLite en entorno de desarrollo por su simplicidad y ausencia de dependencias externas. Para producción se recomienda migrar a PostgreSQL. El esquema relacional es gestionado mediante SQLAlchemy, lo que facilita la migración entre motores de base de datos.'),
  h2('4.4 Módulo de Inteligencia Artificial'),
  p('El modelo predictivo está implementado directamente en Python como un módulo interno del backend, sin dependencias de librerías externas de ML. Esto reduce la complejidad de instalación y es apropiado para el alcance de un prototipo académico. El modelo aplica una función de regresión logística con cuatro variables predictoras.'),
];

// ── 5. Modelo de Datos ──
const modeloDatosSection = [
  h1('5. Modelo de Datos'),
  h2('5.1 Entidades'),
  h3('Propietario'),
  new Table({
    width:{ size:9360, type:WidthType.DXA },
    columnWidths:[2400,2400,4560],
    rows:[
      row([hCell('Campo',2400,true), hCell('Tipo',2400,true), hCell('Descripción',4560,true)]),
      row([hCell('id_propietario',2400), hCell('INTEGER (PK)',2400), hCell('Identificador único autoincremental',4560)]),
      row([hCell('nombre',2400), hCell('VARCHAR(120)',2400), hCell('Nombre completo del propietario',4560)]),
      row([hCell('cedula',2400), hCell('VARCHAR(20) UNIQUE',2400), hCell('Documento de identidad',4560)]),
      row([hCell('telefono',2400), hCell('VARCHAR(20)',2400), hCell('Número de contacto',4560)]),
      row([hCell('correo',2400), hCell('VARCHAR(120)',2400), hCell('Correo electrónico',4560)]),
    ]
  }),
  ...space(1),
  h3('Apartamento'),
  new Table({
    width:{ size:9360, type:WidthType.DXA },
    columnWidths:[2400,2400,4560],
    rows:[
      row([hCell('Campo',2400,true), hCell('Tipo',2400,true), hCell('Descripción',4560,true)]),
      row([hCell('id_apartamento',2400), hCell('INTEGER (PK)',2400), hCell('Identificador único',4560)]),
      row([hCell('numero',2400), hCell('VARCHAR(10)',2400), hCell('Número del apartamento',4560)]),
      row([hCell('torre',2400), hCell('VARCHAR(10)',2400), hCell('Torre o bloque',4560)]),
      row([hCell('id_propietario',2400), hCell('INTEGER (FK)',2400), hCell('Referencia a Propietario',4560)]),
    ]
  }),
  ...space(1),
  h3('Pago'),
  new Table({
    width:{ size:9360, type:WidthType.DXA },
    columnWidths:[2400,2400,4560],
    rows:[
      row([hCell('Campo',2400,true), hCell('Tipo',2400,true), hCell('Descripción',4560,true)]),
      row([hCell('id_pago',2400), hCell('INTEGER (PK)',2400), hCell('Identificador único',4560)]),
      row([hCell('id_apartamento',2400), hCell('INTEGER (FK)',2400), hCell('Referencia a Apartamento',4560)]),
      row([hCell('fecha_vencimiento',2400), hCell('DATE',2400), hCell('Fecha límite de pago',4560)]),
      row([hCell('fecha_pago',2400), hCell('DATE (nullable)',2400), hCell('Fecha efectiva de pago',4560)]),
      row([hCell('valor_pagado',2400), hCell('FLOAT',2400), hCell('Monto en pesos colombianos',4560)]),
      row([hCell('estado',2400), hCell('VARCHAR(20)',2400), hCell('Pagado, Pendiente o Atrasado',4560)]),
    ]
  }),
  ...space(1),
  h3('Prediccion'),
  new Table({
    width:{ size:9360, type:WidthType.DXA },
    columnWidths:[2800,2200,4360],
    rows:[
      row([hCell('Campo',2800,true), hCell('Tipo',2200,true), hCell('Descripción',4360,true)]),
      row([hCell('id_prediccion',2800), hCell('INTEGER (PK)',2200), hCell('Identificador único',4360)]),
      row([hCell('id_apartamento',2800), hCell('INTEGER (FK)',2200), hCell('Referencia a Apartamento',4360)]),
      row([hCell('probabilidad_morosidad',2800), hCell('FLOAT',2200), hCell('Valor entre 0 y 1',4360)]),
      row([hCell('nivel_riesgo',2800), hCell('VARCHAR(10)',2200), hCell('Bajo, Medio o Alto',4360)]),
      row([hCell('fecha_prediccion',2800), hCell('DATETIME',2200), hCell('Timestamp del cálculo',4360)]),
    ]
  }),
  ...space(1),
  h3('Alerta'),
  new Table({
    width:{ size:9360, type:WidthType.DXA },
    columnWidths:[2400,2200,4760],
    rows:[
      row([hCell('Campo',2400,true), hCell('Tipo',2200,true), hCell('Descripción',4760,true)]),
      row([hCell('id_alerta',2400), hCell('INTEGER (PK)',2200), hCell('Identificador único',4760)]),
      row([hCell('id_apartamento',2400), hCell('INTEGER (FK)',2200), hCell('Referencia a Apartamento',4760)]),
      row([hCell('tipo_alerta',2400), hCell('VARCHAR(60)',2200), hCell('Descripción de la alerta',4760)]),
      row([hCell('nivel_riesgo',2400), hCell('VARCHAR(10)',2200), hCell('Bajo, Medio o Alto',4760)]),
      row([hCell('fecha_generacion',2400), hCell('DATETIME',2200), hCell('Timestamp de generación',4760)]),
    ]
  }),
  ...space(1),
  h2('5.2 Relaciones'),
  bullet('Un Propietario puede tener múltiples Apartamentos (1:N).'),
  bullet('Un Apartamento puede tener múltiples Pagos (1:N).'),
  bullet('Un Apartamento puede tener múltiples Predicciones (1:N).'),
  bullet('Un Apartamento puede tener múltiples Alertas (1:N).'),
  h2('5.3 Flujo de Datos'),
  p('El ciclo de vida de la información sigue el siguiente flujo estandarizado:'),
  bullet('1. El administrador o sistema contable registra un nuevo pago mediante POST /pagos.', true),
  bullet('2. El backend valida la estructura del JSON y persiste el pago en la base de datos.', true),
  bullet('3. Automáticamente se invoca el Módulo de IA con el historial completo del apartamento.', true),
  bullet('4. La IA calcula las variables predictoras y determina el nivel de riesgo.', true),
  bullet('5. El resultado se almacena en la tabla Prediccion.', true),
  bullet('6. Si el riesgo es Medio o Alto, se genera automáticamente una Alerta.', true),
  bullet('7. El backend devuelve la respuesta JSON al frontend con el pago y la predicción.', true),
  bullet('8. El frontend renderiza los resultados y actualiza las alertas del administrador.', true),
];

// ── 6. API REST ──
const apiSection = [
  h1('6. Especificación de la API REST'),
  p('El sistema expone una API REST construida con Flask. Todas las transacciones se realizan mediante peticiones HTTP utilizando el formato JSON.'),
  ...space(1),
  new Table({
    width:{ size:9360, type:WidthType.DXA },
    columnWidths:[1400,3500,4460],
    rows:[
      row([hCell('Método',1400,true), hCell('Endpoint',3500,true), hCell('Descripción',4460,true)]),
      row([hCell('GET',1400), hCell('/',3500), hCell('Estado de la API',4460)]),
      row([hCell('POST',1400), hCell('/propietarios',3500), hCell('Registrar nuevo propietario',4460)]),
      row([hCell('GET',1400), hCell('/propietarios',3500), hCell('Listar todos los propietarios',4460)]),
      row([hCell('GET',1400), hCell('/propietarios/{id}',3500), hCell('Obtener propietario específico',4460)]),
      row([hCell('POST',1400), hCell('/apartamentos',3500), hCell('Registrar nuevo apartamento',4460)]),
      row([hCell('GET',1400), hCell('/apartamentos',3500), hCell('Listar apartamentos',4460)]),
      row([hCell('POST',1400), hCell('/pagos',3500), hCell('Registrar pago (recalcula predicción automáticamente)',4460)]),
      row([hCell('GET',1400), hCell('/pagos?id_apartamento=X',3500), hCell('Historial de pagos',4460)]),
      row([hCell('GET',1400), hCell('/predicciones',3500), hCell('Historial de predicciones',4460)]),
      row([hCell('POST',1400), hCell('/predicciones/calcular/{id}',3500), hCell('Calcular predicción manual por apartamento',4460)]),
      row([hCell('GET',1400), hCell('/alertas?nivel=Alto',3500), hCell('Consultar alertas (filtrable por nivel)',4460)]),
      row([hCell('GET',1400), hCell('/dashboard',3500), hCell('Métricas consolidadas del conjunto',4460)]),
    ]
  }),
];

// ── 7. Modelo IA ──
const iaSection = [
  h1('7. Modelo Predictivo de Inteligencia Artificial'),
  h2('7.1 Descripción del Algoritmo'),
  p('El sistema implementa una regresión logística simplificada. Este tipo de modelo es apropiado para clasificación binaria (moroso / no moroso) y ofrece resultados interpretables, lo cual es fundamental para que la administración pueda justificar las clasificaciones ante el Consejo de Copropiedad y los propietarios.'),
  h2('7.2 Variables Predictoras'),
  ...space(1),
  new Table({
    width:{ size:9360, type:WidthType.DXA },
    columnWidths:[2600,1400,5360],
    rows:[
      row([hCell('Variable',2600,true), hCell('Peso',1400,true), hCell('Descripción',5360,true)]),
      row([hCell('Frecuencia de retrasos',2600), hCell('45%',1400), hCell('Proporción de pagos en estado Atrasado sobre el total de pagos registrados.',5360)]),
      row([hCell('Días promedio de atraso',2600), hCell('25%',1400), hCell('Promedio de días entre fecha de vencimiento y fecha de pago efectivo, normalizado a 90 días.',5360)]),
      row([hCell('Deuda acumulada',2600), hCell('20%',1400), hCell('Suma total de pagos en estado Atrasado o Pendiente, normalizada a $1.000.000 COP.',5360)]),
      row([hCell('Acuerdos previos (proxy)',2600), hCell('10%',1400), hCell('Indica si el apartamento tiene más de 2 pagos atrasados, como indicador indirecto de acuerdos de pago previos.',5360)]),
    ]
  }),
  ...space(1),
  h2('7.3 Función de Clasificación'),
  p('La puntuación ponderada (score) se transforma a probabilidad mediante la función logística (sigmoide):'),
  new Paragraph({
    alignment: AlignmentType.CENTER, spacing:{before:120,after:120},
    children:[new TextRun({ text:'P(morosidad) = 1 / (1 + e^(-10 × (score - 0.5)))', font:'Courier New', size:22, bold:true, color:BLUE_DARK })]
  }),
  p('La clasificación final se asigna según los siguientes umbrales:'),
  bullet('Riesgo Bajo: P < 0.35'),
  bullet('Riesgo Medio: 0.35 ≤ P < 0.65'),
  bullet('Riesgo Alto: P ≥ 0.65'),
  h2('7.4 Justificación del Modelo'),
  p('Se optó por regresión logística sobre otros algoritmos (árboles de decisión, redes neuronales) por las siguientes razones:'),
  bullet('Interpretabilidad: cada variable tiene un peso explícito que puede ser explicado al administrador.'),
  bullet('Bajo costo computacional: se ejecuta en tiempo real por solicitud sin necesidad de GPU ni librerías especializadas.'),
  bullet('Sin dependencias externas: la implementación en Python puro reduce la complejidad de instalación.'),
  bullet('Adecuado para datos limitados: un prototipo académico no dispone de miles de registros para entrenar modelos complejos.'),
];

// ── 8. Riesgos ──
const riesgosSection = [
  h1('8. Análisis de Riesgos y Consideraciones Éticas'),
  h2('8.1 Riesgos Identificados'),
  ...space(1),
  new Table({
    width:{ size:9360, type:WidthType.DXA },
    columnWidths:[3000,2000,4360],
    rows:[
      row([hCell('Riesgo',3000,true), hCell('Probabilidad',2000,true), hCell('Mitigación',4360,true)]),
      row([hCell('Percepción negativa de propietarios',3000), hCell('Media',2000), hCell('Comunicar criterios de clasificación. El sistema es de apoyo, no punitivo.',4360)]),
      row([hCell('Sesgos en el modelo',3000), hCell('Media',2000), hCell('Validar con datos limpios. Revisar periódicamente los umbrales de clasificación.',4360)]),
      row([hCell('Baja calidad de datos históricos',3000), hCell('Alta',2000), hCell('Proceso de limpieza y normalización de datos antes del entrenamiento.',4360)]),
      row([hCell('Expectativas sobredimensionadas',3000), hCell('Media',2000), hCell('Comunicar claramente que se trata de un prototipo académico con limitaciones.',4360)]),
      row([hCell('Violación de datos personales',3000), hCell('Baja',2000), hCell('Cumplir Ley 1581 de 2012. Anonimizar datos en fase de desarrollo.',4360)]),
    ]
  }),
  ...space(1),
  h2('8.2 Consideraciones Éticas'),
  p('El tratamiento de datos financieros de personas naturales implica responsabilidades legales y éticas que el equipo consultor debe abordar con rigurosidad:'),
  bullet('Los datos de propietarios están protegidos por la Ley 1581 de 2012 (Habeas Data) en Colombia. Se debe solicitar autorización para su tratamiento.'),
  bullet('El sistema no debe utilizarse para discriminar, sancionar ni exponer públicamente a los propietarios. Es exclusivamente una herramienta de gestión interna.'),
  bullet('Los criterios de clasificación deben ser transparentes y auditables. El administrador debe poder explicar por qué un apartamento fue clasificado con determinado nivel de riesgo.'),
  bullet('Se recomienda notificar a los residentes sobre la existencia y el propósito del sistema predictivo.'),
];

// ── 9. Pruebas ──
const pruebasSection = [
  h1('9. Plan de Pruebas'),
  h2('9.1 Pruebas Unitarias (Backend)'),
  bullet('Verificar que POST /propietarios retorna 201 con datos válidos y 400 sin cédula.'),
  bullet('Verificar que POST /pagos retorna 400 si falta algún campo obligatorio.'),
  bullet('Verificar que el estado del pago solo acepta: Pagado, Pendiente, Atrasado.'),
  bullet('Verificar que calcular_riesgo() retorna (0.0, "Bajo") para un apartamento sin pagos.'),
  bullet('Verificar que un apartamento con 3 pagos atrasados consecutivos obtiene nivel "Alto".'),
  h2('9.2 Pruebas de Integración'),
  bullet('Registrar un pago atrasado y verificar que se genera automáticamente una Prediccion y una Alerta.'),
  bullet('Consultar GET /dashboard y verificar que la tasa de morosidad se calcula correctamente.'),
  bullet('Verificar que GET /alertas?nivel=Alto retorna únicamente alertas de nivel Alto.'),
  h2('9.3 Pruebas de Usabilidad (Frontend)'),
  bullet('Verificar que el formulario de registro de pagos muestra mensaje de éxito y limpia los campos tras el envío.'),
  bullet('Verificar que la página de Predicciones muestra el resultado con el color correcto según el nivel.'),
  bullet('Verificar que el Dashboard carga correctamente las métricas al iniciar la aplicación.'),
  h2('9.4 Escenarios de Prueba con Datos Seed'),
  p('El sistema incluye 5 apartamentos preconfigurados con diferentes perfiles de riesgo para facilitar la validación:'),
  ...space(1),
  new Table({
    width:{ size:9360, type:WidthType.DXA },
    columnWidths:[1500,1800,2200,3860],
    rows:[
      row([hCell('Torre',1500,true), hCell('Apto',1800,true), hCell('Perfil',2200,true), hCell('Resultado esperado',3860,true)]),
      row([hCell('A',1500), hCell('101',1800), hCell('Pagos al día',2200), hCell('Riesgo Bajo (P < 35%)',3860)]),
      row([hCell('A',1500), hCell('202',1800), hCell('Un atraso',2200), hCell('Riesgo Medio (35-65%)',3860)]),
      row([hCell('B',1500), hCell('301',1800), hCell('Múltiples atrasos',2200), hCell('Riesgo Alto (P ≥ 65%)',3860)]),
      row([hCell('B',1500), hCell('102',1800), hCell('Pagos puntuales',2200), hCell('Riesgo Bajo (P < 35%)',3860)]),
      row([hCell('C',1500), hCell('403',1800), hCell('Atraso reciente',2200), hCell('Riesgo Medio (35-65%)',3860)]),
    ]
  }),
];

// ── 10. Conclusiones ──
const conclusionesSection = [
  h1('10. Conclusiones'),
  p('El Sistema Predictivo de Morosidad representa un avance cualitativo en la gestión financiera de conjuntos residenciales. Al transformar datos históricos de pagos en inteligencia accionable mediante modelos predictivos, las administraciones recuperan el control proactivo de su flujo de caja y establecen un canal de comunicación preventiva con los residentes.'),
  p('La arquitectura implementada —cliente-servidor con separación clara de responsabilidades, API REST y módulo de IA desacoplado— garantiza mantenibilidad, escalabilidad y la posibilidad de reemplazar el modelo de regresión logística por algoritmos más sofisticados (Random Forest, Gradient Boosting) en una fase productiva con mayor volumen de datos.'),
  p('El proyecto demostró que es posible construir un prototipo funcional sin inversión en infraestructura empresarial, utilizando exclusivamente herramientas de código abierto: Python, Flask, SQLite y React. La solución cumple con los lineamientos éticos de la Ley 1581 de 2012 y puede ser escalada para producción mediante un despliegue en plataformas de bajo costo como Render o Railway.'),
  p('Como trabajo futuro se recomienda: (1) reentrenar el modelo con datos reales de la administración, (2) implementar autenticación JWT, (3) agregar módulo de exportación de reportes en PDF, y (4) integrar notificaciones por correo electrónico o WhatsApp para los propietarios en riesgo alto.'),
];

// ── Build document ──
const allChildren = [
  ...coverPage,
  ...resumenPage,
  ...tocPage,
  ...problemaSection, pb(),
  ...objetivosSection, pb(),
  ...actoresSection, pb(),
  ...arquitecturaSection, pb(),
  ...modeloDatosSection, pb(),
  ...apiSection, pb(),
  ...iaSection, pb(),
  ...riesgosSection, pb(),
  ...pruebasSection, pb(),
  ...conclusionesSection,
];

const doc = new Document({
  numbering: {
    config: [
      { reference:'bullets', levels:[{ level:0, format:LevelFormat.BULLET, text:'•', alignment:AlignmentType.LEFT,
        style:{ paragraph:{ indent:{ left:720, hanging:360 } } } }] },
      { reference:'numbers', levels:[{ level:0, format:LevelFormat.DECIMAL, text:'%1.', alignment:AlignmentType.LEFT,
        style:{ paragraph:{ indent:{ left:720, hanging:360 } } } }] },
    ]
  },
  styles:{
    default:{ document:{ run:{ font:'Arial', size:21 } } },
    paragraphStyles:[
      { id:'Heading1', name:'Heading 1', basedOn:'Normal', next:'Normal', quickFormat:true,
        run:{ size:32, bold:true, font:'Arial', color:BLUE_DARK },
        paragraph:{ spacing:{ before:360, after:120 }, outlineLevel:0,
          border:{ bottom:{ style:BorderStyle.SINGLE, size:4, color:BLUE_DARK, space:4 } } } },
      { id:'Heading2', name:'Heading 2', basedOn:'Normal', next:'Normal', quickFormat:true,
        run:{ size:26, bold:true, font:'Arial', color:BLUE_MED },
        paragraph:{ spacing:{ before:240, after:80 }, outlineLevel:1 } },
    ]
  },
  sections:[{
    properties:{
      page:{
        size:{ width:12240, height:15840 },
        margin:{ top:1080, right:1080, bottom:1080, left:1440 }
      }
    },
    headers:{
      default: new Header({
        children:[new Paragraph({
          border:{ bottom:{ style:BorderStyle.SINGLE, size:4, color:BLUE_DARK, space:4 } },
          spacing:{ after:80 },
          children:[new TextRun({ text:'Sistema Predictivo de Morosidad — UTB 2026', font:'Arial', size:18, color:'888888' })]
        })]
      })
    },
    footers:{
      default: new Footer({
        children:[new Paragraph({
          border:{ top:{ style:BorderStyle.SINGLE, size:4, color:BLUE_DARK, space:4 } },
          spacing:{ before:60 },
          alignment: AlignmentType.RIGHT,
          children:[
            new TextRun({ text:'Página ', font:'Arial', size:18, color:'888888' }),
            new TextRun({ children:[PageNumber.CURRENT], font:'Arial', size:18, color:'888888' }),
          ]
        })]
      })
    },
    children: allChildren
  }]
});

Packer.toBuffer(doc).then(buffer => {
  fs.writeFileSync('/mnt/user-data/outputs/Informe_Sistema_Predictivo_Morosidad_UTB.docx', buffer);
  console.log('✅ Documento generado correctamente');
}).catch(err => { console.error('Error:', err); process.exit(1); });
