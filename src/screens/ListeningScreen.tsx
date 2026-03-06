import { useEffect, useState } from 'react';
import { Player } from '@lottiefiles/react-lottie-player';

type ListeningScreenProps = {
  onStop: () => void;
  nancyTalking: boolean;
};

export default function ListeningScreen({ onStop, nancyTalking }: ListeningScreenProps) {
  const [mockTalking, setMockTalking] = useState(true);

  // En mock: alterna entre Nancy hablando y usuario hablando cada 3 segundos
  useEffect(() => {
    const interval = setInterval(() => {
      setMockTalking((prev) => !prev);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const isNancyTalking = nancyTalking || mockTalking;

  return (
    <div className="h-screen w-screen overflow-hidden bg-white flex flex-col">
      {/* Header con logos */}
      <div className="flex items-center justify-between p-8">
        <img src="/unam_logo.png" alt="UNAM" className="h-40 object-contain" />
        <img src="/dgas_logo.png" alt="DGAS" className="h-40 object-contain" />
      </div>

      {/* Contenido centrado — padding inferior para no quedar tapado por el botón fijo */}
      <div className="flex-1 flex flex-col items-center justify-center gap-8 pb-40">
        <h1 className="text-5xl font-bold" style={{ color: '#003C71' }}>
          Hola, soy Nancy
        </h1>

        {/* Animación según estado */}
        <div>
          {isNancyTalking ? (
            <Player
              src="/animations/audio-wave.json"
              autoplay
              loop
              style={{ width: 500, height: 200 }}
            />
          ) : (
            <Player
              src="/animations/mic-pulse.json"
              autoplay
              loop
              style={{ width: 320, height: 320 }}
            />
          )}
        </div>

        {/* Texto de estado */}
        <p className="text-2xl text-gray-500">
          {isNancyTalking ? 'Nancy está hablando...' : 'Escuchándote...'}
        </p>
      </div>

      {/* Botón de detener — posición fija en la parte inferior */}
      <div className="fixed bottom-8 left-0 right-0 flex flex-col items-center gap-1">
        <button
          onClick={onStop}
          className="w-24 h-24 focus:outline-none cursor-pointer"
          aria-label="Detener sesión"
        >
          <Player
            src="/animations/stop-button.json"
            autoplay
            loop
            style={{ width: 96, height: 96 }}
          />
        </button>
        <span className="text-sm text-gray-400">Terminar</span>
      </div>
    </div>
  );
}
