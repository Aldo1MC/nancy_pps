export type AppState = 'idle' | 'listening' | 'processing' | 'done' | 'error';

export type ResumenClinico = {
  nombre_completo: string;
  numero_cuenta: string;
  edad: string;
  motivo_consulta: string;
  sintomas: string;
  alergias: string;
  medicamentos_actuales: string;
  enfermedades_previas: string;
  cirugias_previas: string;
  antecedentes_familiares: string;
  habitos_de_vida: string;
  informacion_adicional: string;
  fecha_elaboracion: string;
};

export const resumenMock: ResumenClinico = {
  nombre_completo: 'María González Pérez',
  numero_cuenta: '412056789',
  edad: '34 años',
  motivo_consulta: 'Dolor de cabeza persistente y mareos frecuentes desde hace una semana',
  sintomas: 'Cefalea frontal intensa, mareos al levantarse, náuseas ocasionales, sensibilidad a la luz',
  alergias: 'Penicilina (erupción cutánea), Polen (rinitis estacional)',
  medicamentos_actuales: 'Paracetamol 500mg (ocasional), Anticonceptivos orales (diario)',
  enfermedades_previas: 'Migraña diagnosticada en 2018, Anemia ferropénica (2020)',
  cirugias_previas: 'Apendicectomía (2015)',
  antecedentes_familiares: 'Madre: hipertensión arterial. Padre: diabetes tipo 2. Abuela materna: migraña crónica',
  habitos_de_vida: 'No fuma, consumo ocasional de alcohol (fines de semana), ejercicio moderado 2 veces por semana, duerme 6-7 horas',
  informacion_adicional: 'Trabaja en oficina con pantalla de computadora 8 horas diarias. Alto nivel de estrés laboral reciente.',
  fecha_elaboracion: new Date().toLocaleDateString('es-MX', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }),
};
