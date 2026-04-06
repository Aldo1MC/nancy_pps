import { useState } from 'react';
import { enviarPatologiasVisuales } from '../logic/realtime';

const PATOLOGIAS_LISTA = [
  "Cardiopatías", "Hipertensión arterial", "Diabetes", 
  "Problemas endocrinológicos", "Obesidad", "Enfermedades respiratorias", 
  "Problemas neurológicos", "Padecimientos Psiquiátricos", "Hepatitis", 
  "Problemas en articulaciones", "Alcoholismo", "Tabaquismo", 
  "Uso de drogas ilegales"
];

type PatologiasSelectorProps = {
  onContinuar: () => void;
};

export default function PatologiasSelector({ onContinuar }: PatologiasSelectorProps) {
  const [seleccionadas, setSeleccionadas] = useState<string[]>([]);

  const togglePatologia = (patologia: string) => {
    setSeleccionadas(prev => 
      prev.includes(patologia) 
        ? prev.filter(p => p !== patologia) 
        : [...prev, patologia]              
    );
  };

  const handleGuardar = () => {
    enviarPatologiasVisuales(seleccionadas);
    onContinuar(); 
  };

  return (
    <div className="absolute inset-0 bg-white/95 flex flex-col items-center justify-center z-50 p-8">
      <div className="max-w-5xl w-full">
        <h2 className="text-4xl font-bold text-center mb-4" style={{ color: '#003C71' }}>
          Historial Médico
        </h2>
        <p className="text-gray-600 text-center mb-10 text-xl">
          Toca las opciones que correspondan a tu estado de salud actual o pasado.
        </p>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-6 mb-12">
          {PATOLOGIAS_LISTA.map((patologia) => {
            const isSelected = seleccionadas.includes(patologia);
            return (
              <button
                key={patologia}
                onClick={() => togglePatologia(patologia)}
                className={`
                  p-6 rounded-2xl text-xl font-semibold transition-all duration-200
                  border-2 flex items-center justify-center min-h-[120px] text-center
                  ${isSelected 
                    ? 'bg-[#003C71] text-white border-[#003C71] shadow-lg scale-105' 
                    : 'bg-gray-50 text-gray-700 border-gray-200 hover:border-[#003C71]/50'
                  }
                `}
              >
                {patologia}
              </button>
            );
          })}
        </div>

        <div className="flex justify-center">
          <button 
            onClick={handleGuardar}
            className="text-white text-3xl font-bold py-5 px-20 rounded-full shadow-lg transition-colors"
            style={{ backgroundColor: '#D59F0F' }}
          >
            Confirmar y Continuar
          </button>
        </div>
      </div>
    </div>
  );
}