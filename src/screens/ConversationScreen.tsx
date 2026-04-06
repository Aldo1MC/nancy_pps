import { useEffect, useState } from 'react';
import { Player } from '@lottiefiles/react-lottie-player';
import PatologiasSelector from './PatologiasSelector';

const ROTATING_TEXTS = [
  'Estoy escuchándote...',
  'Habla con calma y claridad',
  'Puedes decir "prefiero no responder" en cualquier momento',
  'Tómate el tiempo que necesites',
];

type ConversationScreenProps = {
  onStop: () => void;
  showPatologiasModal: boolean;
  onHidePatologiasModal: () => void;
};

export default function ConversationScreen({ onStop, showPatologiasModal, onHidePatologiasModal }: ConversationScreenProps) {
  const [textIndex, setTextIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setTextIndex((prev) => (prev + 1) % ROTATING_TEXTS.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="h-screen w-screen overflow-hidden bg-white flex flex-col relative">
      {/* Header con logos */}
      <div className="flex items-center justify-between p-8">
        <img src="/unam_logo.png" alt="UNAM" className="h-40 object-contain" />
        <img src="/dgas_logo.png" alt="DGAS" className="h-40 object-contain" />
      </div>

      {/* Contenido centrado */}
      <div className="flex-1 flex flex-col items-center justify-center gap-6 pb-44">
        <h1 className="text-5xl font-bold" style={{ color: '#003C71' }}>
          Hola, soy Nancy
        </h1>
        <p className="text-2xl text-gray-500">Tu asistente preclínica</p>

        <Player
          src="/animations/ai-talk.json"
          autoplay
          loop
          style={{ width: 400, height: 400 }}
        />

        <p className="text-xl text-gray-400 text-center px-12">
          {ROTATING_TEXTS[textIndex]}
        </p>
      </div>

      {/* Banda fija inferior */}
      <div className="fixed bottom-0 left-0 w-full bg-white py-6 flex flex-col items-center gap-1">
        <button
          onClick={onStop}
          className="w-24 h-24 focus:outline-none cursor-pointer"
          aria-label="Terminar sesión"
        >
          <Player
            src="/animations/stop-button.json"
            autoplay
            loop
            style={{ width: 96, height: 96 }}
          />
        </button>
        <span className="text-lg text-gray-400">Terminar</span>
      </div>

      {/* Modal interactivo de patologías */}
      {showPatologiasModal && (
        <PatologiasSelector onContinuar={onHidePatologiasModal} />
      )}
    </div>
  );
}