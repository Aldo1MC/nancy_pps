import { useState, useCallback } from "react";
import type { AppState } from "./logic/types";
import type { ResumenClinico } from "./logic/types";
import { startNancy, stopNancy } from "./logic/realtime";
import { descargarPDF } from "./logic/pdf";
import IdleScreen from "./screens/IdleScreen";
import ConversationScreen from "./screens/ConversationScreen";
import ProcessingScreen from "./screens/ProcessingScreen";
import DoneScreen from "./screens/DoneScreen";
import ErrorScreen from "./screens/ErrorScreen";

export default function App() {
  const [appState, setAppState] = useState<AppState>("idle");
  const [errorMsg, setErrorMsg] = useState("");
  // Nuevo estado para controlar la visibilidad del menú de patologías
  const [showPatologias, setShowPatologias] = useState(false);

  const handleStart = useCallback(async () => {
    console.log("▶️ handleStart — cambiando a listening");
    setAppState("listening");
    setShowPatologias(false); // Aseguramos que inicie oculto

    await startNancy({
      onSessionActive: (active) => {
        console.log("🔌 onSessionActive:", active);
      },
      onNoConsent: () => {
        console.log("🚫 Sin consentimiento — regresando a idle");
        setAppState("idle");
      },
      onTranscriptDone: async (resumen: ResumenClinico) => {
        console.log("📋 onTranscriptDone — resumen recibido:", resumen);
        setAppState("processing");
        try {
          console.log("📄 Generando PDF...");
          await descargarPDF(resumen);
          console.log("✅ PDF generado — cambiando a done");
          setAppState("done");
        } catch (err) {
          console.error("❌ Error generando PDF:", err);
          setErrorMsg("Error al generar el documento");
          setAppState("error");
        }
      },
      onError: (msg) => {
        console.error("❌ onError en startNancy:", msg);
        setErrorMsg(msg);
        setAppState("error");
      },
      // Atrapamos el evento desde realtime.ts
      onShowPatologias: () => {
        console.log("📲 onShowPatologias activado desde IA");
        setShowPatologias(true);
      }
    });
  }, []);

  const handleStop = useCallback(() => {
    console.log("⏹️ handleStop — cambiando a processing");
    setAppState("processing");
    setShowPatologias(false); // Ocultar si el usuario detiene manualmente
    
    stopNancy({
      // Mismos callbacks que en startNancy para manejo de errores post-stop
      onSessionActive: (active) => console.log("🔌 onSessionActive tras stop:", active),
      onNoConsent: () => { setAppState("idle"); },
      onTranscriptDone: async (resumen: ResumenClinico) => {
        try {
          await descargarPDF(resumen);
          setAppState("done");
        } catch (err) {
          setErrorMsg("Error al generar el documento");
          setAppState("error");
        }
      },
      onError: (msg) => {
        setErrorMsg(msg);
        setAppState("error");
      },
      onShowPatologias: () => setShowPatologias(true)
    });
  }, []);

  const handleComplete = useCallback(() => {
    console.log("🔄 handleComplete — regresando a idle");
    setAppState("idle");
    setErrorMsg("");
    setShowPatologias(false);
  }, []);

  return (
    <>
      {appState === "idle" && <IdleScreen onStart={handleStart} />}
      {appState === "listening" && (
        <ConversationScreen 
          onStop={handleStop} 
          showPatologiasModal={showPatologias}
          onHidePatologiasModal={() => setShowPatologias(false)}
        />
      )}
      {appState === "processing" && <ProcessingScreen />}
      {appState === "done" && <DoneScreen onComplete={handleComplete} />}
      {appState === "error" && <ErrorScreen message={errorMsg} onRetry={handleComplete} />}
    </>
  );
}