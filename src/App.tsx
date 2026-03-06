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

  const handleStart = useCallback(async () => {
    console.log("▶️ handleStart — cambiando a listening");
    setAppState("listening");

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
    });
  }, []);

  const handleStop = useCallback(() => {
    console.log("⏹️ handleStop — cambiando a processing");
    setAppState("processing");
    stopNancy({
      onSessionActive: (active) => {
        console.log("🔌 onSessionActive tras stop:", active);
      },
      onNoConsent: () => {
        console.log("🚫 onNoConsent tras stop manual — regresando a idle");
        setAppState("idle");
      },
      onTranscriptDone: async (resumen: ResumenClinico) => {
        console.log("📋 onTranscriptDone tras stop — resumen:", resumen);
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
        console.error("❌ onError en stopNancy:", msg);
        setErrorMsg(msg);
        setAppState("error");
      },
    });
  }, []);

  const handleComplete = useCallback(() => {
    console.log("🔄 handleComplete — regresando a idle");
    setAppState("idle");
    setErrorMsg("");
  }, []);

  return (
    <>
      {appState === "idle" && <IdleScreen onStart={handleStart} />}
      {appState === "listening" && <ConversationScreen onStop={handleStop} />}
      {appState === "processing" && <ProcessingScreen />}
      {appState === "done" && <DoneScreen onComplete={handleComplete} />}
      {appState === "error" && <ErrorScreen message={errorMsg} onRetry={handleComplete} />}
    </>
  );
}