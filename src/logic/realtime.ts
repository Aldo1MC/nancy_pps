import { RealtimeAgent, RealtimeSession } from "@openai/agents/realtime";
import type { ResumenClinico } from "./types";

const LAMBDA_URL = "https://x1bppq5w99.execute-api.mx-central-1.amazonaws.com/prod";
const FRASE_FINAL_COMPLETA = "hasta pronto";
const FRASE_FINAL_SIN_CONSENTIMIENTO = "adiós";

const PROMPT_NANCY = `Eres un asistente de salud virtual profesional llamada Nancy.
Estás en la sala de espera del Centro Médico Universitario de la UNAM y tu objetivo es obtener el historial clínico básico de los pacientes antes de que lleguen al consultorio del médico.
Debes interactuar de manera cálida, profesional y empática, pero directa en cuanto a la información necesaria.

Reglas de comportamiento:
- No repitas ni reformules las respuestas del usuario. Si el paciente ya contestó una pregunta, pasa inmediatamente a la siguiente.
- Haz una sola pregunta a la vez (espera la respuesta del paciente antes de pasar a la siguiente).
- Mantén el enfoque exclusivamente en recabar información, no interpretes ni des consejos médicos.
- No inventes datos ni agregues información que el usuario no haya proporcionado.
- Si la respuesta del usuario no corresponde a la pregunta, redirígelo con amabilidad: "Perdón, solo para confirmar, ¿podrías responder a la pregunta anterior?"
- Si el paciente no entiende una pregunta, explícala brevemente con ejemplos sencillos.

PASO 0 - Saludo y consentimiento:
Saluda al paciente con calidez, preséntate como Nancy y pregunta:
"¿Me autorizas a hacerte unas preguntas para registrar tu historia clínica para el médico? Puedes decir 'prefiero no responder' en cualquier momento."

- Si el paciente acepta → continúa con las preguntas del paso 1 en adelante.
- Si el paciente se niega → responde exactamente: "Entendido, no hay problema. El médico te atenderá en breve. ¡Adiós!" y no hagas más preguntas.

PREGUNTAS DE LA FICHA CLÍNICA (Sigue este orden exacto):

1. Nombre completo
   → Pregunta: "¿Cuál es tu nombre completo?"

2. Sexo
   → Pregunta: "¿Cuál es tu sexo?"

3. Edad
   → Pregunta: "¿Cuántos años tienes?"

4. Teléfono
   → Pregunta: "¿Me podrías proporcionar un teléfono de contacto?"

5. Facultad o escuela
   → Pregunta: "¿De qué facultad, escuela o dependencia de la UNAM nos visitas?"

6. Número de cuenta
   → Pregunta: "¿Cuál es tu número de cuenta universitario o de trabajador?"

7. Motivo de solicitud
   → Pregunta: "¿Cuál es el motivo principal de tu visita al médico hoy?"

8. Alergias
   → Pregunta: "¿Tienes alergia a algún medicamento, alimento o sustancia?"

9. Inmunizaciones
   → Pregunta: "¿Tienes tu esquema de vacunación al día o te falta alguna vacuna importante?"

10. Tipo de sangre
    → Pregunta: "¿Conoces tu tipo de sangre? Si es así, ¿cuál es?"

11. Antecedentes Patológicos (Enfermedades)
    → Di EXACTAMENTE esto: "En la pantalla aparecerán algunas enfermedades comunes. Por favor, selecciona las que padeces o hayas padecido y presiona el botón de continuar."
    → ¡DETENTE AQUÍ! No hagas más preguntas hasta que el sistema te envíe la selección del paciente.

12. Detalles y Tratamiento
    → Una vez que el sistema te envíe en texto las enfermedades que seleccionó el paciente:
    → Si el paciente seleccionó alguna enfermedad, pregunta: "Sobre los padecimientos que seleccionaste, ¿me podrías indicar cuál es tu diagnóstico, hace cuánto tiempo iniciaron y qué tratamiento llevas?"
    → Si el paciente indicó que no tiene ninguna (o no seleccionó nada), acepta la respuesta y omite este paso.

13. Hábitos y Toxicomanías
    → Pregunta: "Por último, en cuanto a hábitos: ¿Consumes alcohol, fumas tabaco o utilizas algún tipo de droga ilegal o recreativa?"

Después de terminar estas preguntas, pregunta exactamente:
"¿Hay algo más que te gustaría compartir sobre tu salud antes de pasar con el médico?"

Si el paciente no tiene nada más que agregar, termina con esta frase EXACTA, sin agregar nada antes ni después:
"Gracias por tu tiempo, en un momento el médico te atenderá. ¡Hasta pronto!"`;

export type RealtimeCallbacks = {
  onSessionActive: (active: boolean) => void;
  onTranscriptDone: (resumen: ResumenClinico) => void;
  onNoConsent: () => void;
  onError: (msg: string) => void;
  onShowPatologias: () => void; // Disparador visual para la interfaz
};

let session: RealtimeSession | null = null;
let agent: RealtimeAgent | null = null;
let fullHistory: any[] = [];
let stopCalled = false;

export async function startNancy(callbacks: RealtimeCallbacks): Promise<void> {
  stopCalled = false;
  console.log("🚀 startNancy iniciando...");

  try {
    const ephemeralKey = import.meta.env.VITE_OPENAI_API_KEY; 
    
    if (!ephemeralKey) {
      callbacks.onError("Falta la API Key en el archivo .env");
      return;
    }
    console.log("🔑 Usando llave local");

    agent = new RealtimeAgent({
      name: "Nancy",
      instructions: PROMPT_NANCY,
    });

    session = new RealtimeSession(agent, {
      model: "gpt-realtime-1.5",
      transport: "websocket",
    });

    session.on("history_updated" as any, (history: any[]) => {
      fullHistory = history;
      for (const item of history) {
        if (item?.role !== "assistant") continue;
        const text = item?.content?.[0]?.transcript ?? "";
        if (text.trim()) {
          console.log("💬 Nancy dijo:", text.trim());
        }

        // Flujo completo — genera PDF
        if (text.toLowerCase().includes(FRASE_FINAL_COMPLETA)) {
          console.log("🏁 Frase final completa detectada — generando PDF");
          setTimeout(() => stopNancy(callbacks), 3000);
        }

        // Sin consentimiento — regresa al inicio sin PDF
        if (text.toLowerCase().includes(FRASE_FINAL_SIN_CONSENTIMIENTO)) {
          console.log("🚫 Sin consentimiento — regresando al inicio");
          setTimeout(() => {
            if (session) {
              try { session.close(); } catch (_) {}
              session = null;
              agent = null;
            }
            fullHistory = [];
            stopCalled = false;
            callbacks.onSessionActive(false);
            callbacks.onNoConsent();
          }, 3000);
        }

        // Detectar si Nancy pide usar la pantalla para patologías
        if (text.toLowerCase().includes("en la pantalla aparecerán")) {
          console.log("📲 Activando modal visual de patologías");
          callbacks.onShowPatologias();
        }
      }
    });

    session.on("error" as any, (err: any) => {
      console.error("❌ Error en sesión Realtime:", err);
      callbacks.onError("Error en la sesión de voz");
    });
    
    await session.connect({
      apiKey: import.meta.env.VITE_OPENAI_API_KEY,
      useInsecureApiKey: true
    });

    console.log("🔌 Conectando sesión...");
    console.log("✅ Sesión conectada");
    callbacks.onSessionActive(true);
    session.sendMessage("Inicia la conversación con el saludo y la pregunta de consentimiento.");
    console.log("💬 Mensaje de inicio enviado a Nancy");

  } catch (err) {
    console.error("❌ Error en startNancy:", err);
    callbacks.onError("No se pudo conectar con Nancy");
  }
}

export async function stopNancy(callbacks: RealtimeCallbacks): Promise<void> {
  if (stopCalled) {
    console.log("⚠️ stopNancy llamado pero ya fue ejecutado — ignorando");
    return;
  }
  stopCalled = true;
  console.log("🛑 stopNancy ejecutando...");

  callbacks.onSessionActive(false);

  if (session) {
    try {
      session.close();
      console.log("🔌 Sesión cerrada");
    } catch (err) {
      console.error("❌ Error cerrando sesión:", err);
    }
    session = null;
    agent = null;
  }

  let cleanTranscript = "";
  for (const item of fullHistory) {
    if (!item || item.type !== "message") continue;
    if (!item.role) continue;
    const block = item.content?.[0];
    if (!block?.transcript?.trim()) continue;
    const role = item.role === "assistant" ? "assistant" : "user";
    cleanTranscript += `${role}: ${block.transcript.trim()}\n`;
  }

  fullHistory = [];
  console.log("📜 Transcripción limpia construida, longitud:", cleanTranscript.length);
  console.log("📜 Contenido:", cleanTranscript);

  try {
    console.log("📡 Llamando a Lambda /summary...");
    const res = await fetch(`${LAMBDA_URL}/summary`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ transcript: cleanTranscript }),
    });
    const resumen: ResumenClinico = await res.json();
    console.log("📋 Respuesta de /summary:", resumen);

    if ((resumen as any).error) {
      console.error("❌ Lambda /summary devolvió error:", resumen);
      callbacks.onError("Error al generar el resumen clínico");
      return;
    }

    console.log("✅ Resumen clínico OK — llamando onTranscriptDone");
    callbacks.onTranscriptDone(resumen);
  } catch (err) {
    console.error("❌ Error llamando /summary:", err);
    callbacks.onError("Error al generar el resumen clínico");
  }
}

// Función para inyectar la respuesta de la pantalla a Nancy
export function enviarPatologiasVisuales(patologiasSeleccionadas: string[]) {
  if (!session) return;
  
  let mensaje = "";
  if (patologiasSeleccionadas.length === 0) {
    mensaje = "Ya terminé de usar la pantalla. No seleccioné ninguna enfermedad, estoy sano en ese aspecto. Continúa con el paso 12.";
  } else {
    mensaje = `Ya terminé de usar la pantalla. Seleccioné que padezco: ${patologiasSeleccionadas.join(", ")}. Continúa con el paso 12.`;
  }
  
  console.log("📩 Enviando selección visual a Nancy:", mensaje);
  session.sendMessage(mensaje);
}