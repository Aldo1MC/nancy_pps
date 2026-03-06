import { Player } from '@lottiefiles/react-lottie-player';

type IdleScreenProps = {
  onStart: () => void;
};

export default function IdleScreen({ onStart }: IdleScreenProps) {
  return (
    <div className="h-screen w-screen overflow-hidden bg-white flex flex-col">
      {/* Header con logos */}
      <div className="flex items-center justify-between p-8">
        <img src="/unam_logo.png" alt="UNAM" className="h-40 object-contain" />
        <img src="/dgas_logo.png" alt="DGAS" className="h-40 object-contain" />
      </div>

      {/* Contenido centrado */}
      <div className="flex-1 flex flex-col items-center justify-center gap-10 py-16">
        <h1 className="text-5xl font-bold text-center px-8" style={{ color: '#003C71' }}>
          Bienvenido al Centro Médico Universitario
        </h1>
        <p className="text-2xl text-gray-500 text-center">
          Tu asistente preclínica está lista
        </p>

        {/* Animación clickeable */}
        <button
          onClick={onStart}
          className="focus:outline-none cursor-pointer"
          aria-label="Toca para comenzar"
        >
          <Player
            src="/animations/play-button.json"
            autoplay
            loop
            style={{ width: 320, height: 320 }}
          />
        </button>

        <p className="text-2xl font-semibold" style={{ color: '#B1903B' }}>
          Toca para comenzar
        </p>
      </div>
    </div>
  );
}
