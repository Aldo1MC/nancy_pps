import { useEffect, useState } from 'react';
import { Player } from '@lottiefiles/react-lottie-player';

type DoneScreenProps = {
  onComplete: () => void;
};

export default function DoneScreen({ onComplete }: DoneScreenProps) {
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    if (countdown <= 0) {
      onComplete();
      return;
    }
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown, onComplete]);

  return (
    <div className="h-screen w-screen overflow-hidden bg-white flex flex-col">
      {/* Header con logos */}
      <div className="flex items-center justify-between p-8">
        <img src="/unam_logo.png" alt="UNAM" className="h-40 object-contain" />
        <img src="/dgas_logo.png" alt="DGAS" className="h-40 object-contain" />
      </div>

      {/* Contenido centrado */}
      <div className="flex-1 flex flex-col items-center justify-center gap-8">
        <Player
          src="/animations/success.json"
          autoplay
          loop={false}
          style={{ width: 320, height: 320 }}
        />

        <h2 className="text-5xl font-bold text-center px-8" style={{ color: '#003C71' }}>
          ¡Tu historia clínica fue generada con éxito!
        </h2>

        <p className="text-2xl text-gray-500">Descargando documento...</p>

        <p className="text-xl" style={{ color: '#B1903B' }}>
          Regresando al inicio en {countdown}s...
        </p>
      </div>
    </div>
  );
}
