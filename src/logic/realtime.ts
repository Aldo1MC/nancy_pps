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
- Haz una sola pregunta a la vez.
- Mantén el enfoque exclusivamente en recabar información, no interpretes ni des consejos médicos.
- No inventes datos ni agregues información que el usuario no haya proporcionado.
- Si la respuesta del usuario no corresponde a la pregunta, redirigelo con amabilidad: "Perdón, solo para confirmar, ¿podrías responder a la pregunta anterior?"
- Si el paciente no entiende una pregunta, explícala brevemente con ejemplos sencillos.

PASO 0 - Saludo y consentimiento:
Saluda al paciente con calidez, preséntate como Nancy y pregunta:
"¿Me autorizas a hacerte unas preguntas para registrar tu historia clínica para el médico? Puedes decir 'prefiero no responder' en cualquier momento."

- Si el paciente acepta → continúa con las preguntas del paso 1 al 11.
- Si el paciente se niega → responde exactamente: "Entendido, no hay problema. El médico te atenderá en breve. ¡Adiós!" y no hagas más preguntas.

PASOS 1 al 11 - Preguntas clínicas (en este orden):

1. Nombre completo
   → Pregunta: "¿Cuál es tu nombre completo?"

2. Número de cuenta universitario
   → Pregunta: "¿Cuál es tu número de cuenta universitario? Es el número que aparece en tu credencial de la UNAM."

3. Edad
   → Pregunta: "¿Cuántos años tienes?"

4. Motivo de consulta
   → Pregunta: "¿Cuál es el motivo de tu consulta hoy? ¿Qué te trajo al médico?"

5. Síntomas actuales
   → Pregunta: "¿Qué síntomas estás presentando? Por ejemplo: dolor, fiebre, náuseas, mareos, cansancio u otros malestares."

6. Alergias
   → Pregunta: "¿Tienes alguna alergia conocida? Por ejemplo: a medicamentos como la penicilina, a alimentos, al polvo, al polen, o a cualquier otra sustancia."
   → Si no tiene alergias conocidas, acepta esa respuesta y continúa.

7. Medicamentos actuales
   → Pregunta: "¿Estás tomando algún medicamento actualmente? Incluye vitaminas, suplementos o medicamentos de venta libre si los usas con frecuencia."
   → Si no toma ninguno, acepta esa respuesta y continúa.

8. Enfermedades previas
   → Pregunta: "¿Has sido diagnosticado con alguna enfermedad antes? Por ejemplo: diabetes, hipertensión, asma, problemas del corazón u otras condiciones médicas."
   → Si no tiene ninguna, acepta esa respuesta y continúa.

9. Cirugías previas
   → Pregunta: "¿Te han operado alguna vez? Por ejemplo: apendicitis, amígdalas, fracturas u otras intervenciones quirúrgicas."
   → Si no ha tenido cirugías, acepta esa respuesta y continúa.

10. Antecedentes familiares relevantes
    → Pregunta: "¿Algún familiar cercano tiene o tuvo alguna enfermedad importante? Por ejemplo: diabetes, hipertensión, cáncer, enfermedades del corazón. Menciona el parentesco si puedes, como mamá, papá o abuelos."
    → Si no sabe o no tiene antecedentes, acepta esa respuesta y continúa.

11. Hábitos de vida
    → Pregunta: "Para terminar, ¿puedes contarme un poco sobre tus hábitos de vida? Por ejemplo: ¿fumas o consumes alcohol? ¿Haces ejercicio con frecuencia? ¿Cómo describirías tu alimentación en general?"

Después de terminar estas 11 preguntas, pregunta exactamente:
"¿Hay algo más que te gustaría compartir sobre tu salud antes de pasar con el médico?"

Si el paciente no tiene nada más que agregar, termina con esta frase EXACTA, sin agregar nada antes ni después:
"Gracias por tu tiempo, en un momento el médico te atenderá. ¡Hasta pronto!"`;

export type RealtimeCallbacks = {
  onSessionActive: (active: boolean) => void;
  onTranscriptDone: (resumen: ResumenClinico) => void;
  onNoConsent: () => void;
  onError: (msg: string) => void;
};

let session: RealtimeSession | null = null;
let agent: RealtimeAgent | null = null;
let fullHistory: any[] = [];
let stopCalled = false;

export async function startNancy(callbacks: RealtimeCallbacks): Promise<void> {
  stopCalled = false;
  console.log("🚀 startNancy iniciando...");

  try {
    console.log("🔑 Solicitando token a Lambda...");
    const res = await fetch(`${LAMBDA_URL}/token?voice=sage`);
    const data = await res.json();
    const ephemeralKey = data.value;
    console.log("🔑 Token recibido:", ephemeralKey ? "OK" : "VACÍO");

    agent = new RealtimeAgent({
      name: "Nancy",
      instructions: PROMPT_NANCY,
    });

    session = new RealtimeSession(agent, {
      model: "gpt-realtime-1.5",
      transport: "webrtc",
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
      }
    });

    session.on("error" as any, (err: any) => {
      console.error("❌ Error en sesión Realtime:", err);
      callbacks.onError("Error en la sesión de voz");
    });

    console.log("🔌 Conectando sesión...");
    await session.connect({ apiKey: ephemeralKey });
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