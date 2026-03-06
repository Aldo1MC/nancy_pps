import { useEffect, useState } from 'react';

type ErrorScreenProps = {
  onRetry: () => void;
  message?: string;
};

export default function ErrorScreen({ onRetry, message }: ErrorScreenProps) {
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    if (countdown <= 0) {
      onRetry();
      return;
    }
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown, onRetry]);

  return (
    <div className="h-screen w-screen overflow-hidden bg-white flex flex-col">
      {/* Header con logos */}
      <div className="flex items-center justify-between p-8">
        <img src="/unam_logo.png" alt="UNAM" className="h-40 object-contain" />
        <img src="/dgas_logo.png" alt="DGAS" className="h-40 object-contain" />
      </div>

      {/* Contenido centrado */}
      <div className="flex-1 flex flex-col items-center justify-center gap-10 py-16">
        {/* Ícono de advertencia SVG */}
        <svg
          width="120"
          height="120"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-label="Advertencia"
        >
          <path
            d="M12 2L1 21h22L12 2z"
            fill="#FF1744"
            stroke="#FF1744"
            strokeWidth="0.5"
            strokeLinejoin="round"
          />
          <rect x="11" y="9" width="2" height="6" rx="1" fill="white" />
          <rect x="11" y="17" width="2" height="2" rx="1" fill="white" />
        </svg>

        <h2 className="text-5xl font-bold" style={{ color: '#003C71' }}>
          Algo salió mal
        </h2>

        <p className="text-2xl text-gray-500 text-center px-8">
          {message ?? 'Por favor acude a recepción'}
        </p>

        <p className="text-xl" style={{ color: '#B1903B' }}>
          Regresando al inicio en {countdown}s...
        </p>
      </div>
    </div>
  );
}
