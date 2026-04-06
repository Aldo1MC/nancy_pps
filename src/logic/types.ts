// 1. Estados visuales de la aplicación
export type AppState = 'idle' | 'listening' | 'processing' | 'done' | 'error';

// 2. Estructura estricta para las casillas de Sí/No
export type AntecedentesPatologicos = {
  cardiopatias: boolean;
  hipertension_arterial: boolean;
  diabetes: boolean;
  endocrinologicos: boolean;
  obesidad: boolean;
  respiratorios: boolean;
  neurologicos: boolean;
  psiquiatricos: boolean;
  hepatitis: boolean;
  artropatias: boolean;
  alcoholismo: boolean;
  tabaquismo: boolean;
  drogas_ilegales: boolean;
  otras: boolean;
};

// 3. Estructura principal del documento
export type ResumenClinico = {
  nombre: string;
  sexo: string;
  edad: string;
  telefono: string;
  facultad_escuela: string;
  numero_cuenta: string;
  motivo_solicitud: string;
  antecedentes_patologicos: AntecedentesPatologicos;
  detalles_tratamiento: string; // Para el recuadro de texto inferior
  alergias: string;
  inmunizaciones: string;
  tipo_sangre: string;
  fecha_elaboracion: string;
};

// 4. Datos simulados para pruebas de UI
export const resumenMock: ResumenClinico = {
  nombre: 'Carlos Ramírez Silva',
  sexo: 'Masculino',
  edad: '22 años',
  telefono: '55-1234-5678',
  facultad_escuela: 'Facultad de Ciencias',
  numero_cuenta: '318056789',
  motivo_solicitud: 'Revisión general para certificado médico de ingreso a prácticas deportivas.',
  antecedentes_patologicos: {
    cardiopatias: false,
    hipertension_arterial: false,
    diabetes: false,
    endocrinologicos: false,
    obesidad: false,
    respiratorios: true, // Ejemplo: asma
    neurologicos: false,
    psiquiatricos: false,
    hepatitis: false,
    artropatias: false,
    alcoholismo: false,
    tabaquismo: false,
    drogas_ilegales: false,
    otras: false
  },
  detalles_tratamiento: 'Paciente refiere diagnóstico de asma leve diagnosticado a los 10 años. Tratamiento actual con Salbutamol en aerosol solo en caso de crisis.',
  alergias: 'Ninguna conocida.',
  inmunizaciones: 'Esquema completo, incluye vacuna contra Influenza estacional reciente.',
  tipo_sangre: 'O Positivo',
  fecha_elaboracion: new Date().toLocaleDateString('es-MX', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }),
};