import { Player } from '@lottiefiles/react-lottie-player';

export default function ProcessingScreen() {
  return (
    <div className="h-screen w-screen overflow-hidden bg-white flex flex-col">
      {/* Header con logos */}
      <div className="flex items-center justify-between p-8">
        <img src="/unam_logo.png" alt="UNAM" className="h-40 object-contain" />
        <img src="/dgas_logo.png" alt="DGAS" className="h-40 object-contain" />
      </div>

      {/* Contenido centrado */}
      <div className="flex-1 flex flex-col items-center justify-center gap-10 py-16">
        <Player
          src="/animations/processing.json"
          autoplay
          loop
          style={{ width: 320, height: 320 }}
        />

        <h2 className="text-5xl font-bold" style={{ color: '#003C71' }}>
          Generando tu historia clínica...
        </h2>

        <p className="text-2xl text-gray-500">Por favor espera un momento</p>
      </div>
    </div>
  );
}
