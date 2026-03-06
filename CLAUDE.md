# nancy-kiosko — Contexto para Claude Code

## ¿Qué es este proyecto?

Aplicación kiosco hospitalario para la **UNAM / DGAS (Dirección General de Atención a la Salud)**.
Se despliega en tablets/pantallas en la sala de espera del Centro Médico Universitario.
Su función es recolectar la historia clínica del paciente mediante voz **antes** de que entre al consultorio.

---

## Stack tecnológico

- **Framework:** React 18 + TypeScript
- **Build tool:** Vite
- **Estilos:** Tailwind CSS v4
- **Lógica de voz:** `@openai/agents/realtime` (RealtimeAgent + RealtimeSession)
- **PDF:** jsPDF (generación de historia clínica institucional UNAM)
- **Backend:** AWS Lambda + API Gateway (ya desplegado)
  - `GET /token?voice=sage|alloy` → retorna ephemeral key de OpenAI
  - `POST /summary` → recibe transcripción y retorna resumen clínico estructurado

---

## Flujo de la aplicación (pantallas)

```
IDLE → LISTENING → PROCESSING → SUMMARY → DONE → (vuelve a IDLE)
```

| Pantalla | Descripción |
|---|---|
| `IdleScreen` | Pantalla de espera. Texto grande. Botón para iniciar. Auto-retorno si hay inactividad. |
| `ListeningScreen` | Indicador visual de que el micrófono está activo. Animación de voz. |
| `ProcessingScreen` | Spinner mientras se llama a `/summary`. |
| `SummaryScreen` | Muestra los datos clínicos capturados para que el paciente confirme. |
| `DoneScreen` | Mensaje de cierre. Genera PDF. Vuelve a IDLE automáticamente. |

---

## Estructura del proyecto

```
src/
├── logic/
│   ├── realtime.ts       # Lógica de RealtimeAgent + RealtimeSession
│   ├── pdf.ts            # Generación de PDF institucional UNAM con jsPDF
│   └── types.ts          # Tipos compartidos (ResumenClinico, AppliedConfig, etc.)
├── screens/
│   ├── IdleScreen.tsx
│   ├── ListeningScreen.tsx
│   ├── ProcessingScreen.tsx
│   ├── SummaryScreen.tsx
│   └── DoneScreen.tsx
├── components/           # Componentes reutilizables (botones, badges, etc.)
├── App.tsx               # Estado global: qué pantalla mostrar
└── main.tsx
```

---

## Datos clínicos (tipo ResumenClinico)

```typescript
type ResumenClinico = {
  nombre_completo: string;
  numero_cuenta: string;
  edad: string;
  motivo_consulta: string;
  sintomas: string;
  alergias: string;
  medicamentos_actuales: string;
  enfermedades_previas: string;
  cirugias_previas: string;
  antecedentes_familiares: string;
  habitos_de_vida: string;
  informacion_adicional: string;
  fecha_elaboracion: string;
};
```

---

## Diseño — Reglas del kiosco

- **Pantalla completa siempre** (`h-screen w-screen overflow-hidden`)
- **Texto grande** — mínimo `text-2xl` para instrucciones, `text-4xl` para títulos
- **Un solo foco por pantalla** — no hay menús, no hay tabs, no hay navegación visible
- **Colores institucionales UNAM:**
  - Azul UNAM: `#003C71`
  - Oro UNAM: `#B1903B`
  - Fondo claro: `#F5F7FA`
- **Fuente:** sistema (sans-serif), no se requiere importar
- **Sin scroll** en pantallas principales
- **Logos:** `/unam_logo.png` y `/dgas_logo.png` (disponibles en `/public`)
- **Botones grandes** con área de toque amplia (mínimo `py-4 px-8 text-xl`)

---

## Comportamiento del agente de voz

El agente se llama **Nancy** y sigue el preset `clinic-intake`:

- Hace exactamente 11 preguntas en orden fijo
- Una pregunta a la vez, sin interrumpir
- Termina con la frase exacta: *"Gracias por tu tiempo, ahora tenemos toda la información completa que necesitamos. En un momento el médico te atenderá."*
- Voz: `sage` (femenino) o `alloy` (masculino) según configuración

---

## URLs del backend (producción)

```
GET  https://ijbe8jlsx0.execute-api.us-east-1.amazonaws.com/token?voice=sage
POST https://ijbe8jlsx0.execute-api.us-east-1.amazonaws.com/summary
```

---

## Convenciones de código

- TypeScript estricto — no usar `any` salvo en respuestas de API externa
- Componentes funcionales con hooks
- Estado global en `App.tsx` con `useState`
- Pasar callbacks como props hacia las pantallas (no context por ahora)
- Nombres de archivos: PascalCase para componentes, camelCase para lógica
- PowerShell para todos los comandos de terminal (entorno Windows)

---

## Assets disponibles

### Logos (en /public)
- `/public/unam_logo.png` — logo UNAM, esquina superior izquierda
- `/public/dgas_logo.png` — logo DGAS, esquina superior derecha

### Animaciones Lottie (en /public/animations)
- `play-button.json` — botón de inicio azul, pantalla IDLE
- `audio-wave.json` — onda de audio roja, cuando Nancy habla
- `mic-pulse.json` — micrófono con pulso azul/verde, cuando el usuario habla
- `processing.json` — carpeta procesando, estado PROCESSING
- `success.json` — checkmark verde con confeti, estado DONE
- `stop-button.json` — botón de detener rojo, visible en LISTENING

### Librería para Lottie
```bash
npm install @lottiefiles/react-lottie-player
```
Usar el componente `<Player>` con prop `play={true/false}` para controlar cuándo se reproduce.

---

## Diseño de pantallas

### Reglas generales
- Fondo blanco `bg-white`
- Logos UNAM y DGAS siempre visibles en esquinas superiores, tamaño `h-12`
- Todo centrado verticalmente en el espacio restante
- Textos grandes: títulos `text-4xl font-bold`, subtítulos `text-xl`, estados `text-lg text-gray-500`
- Animaciones Lottie centradas, tamaño aprox `200x200px`
- Paleta: azul UNAM `#003C71`, oro UNAM `#B1903B`, rojo `#FF1744`, verde `#00C853`

### IDLE
- Logos arriba
- Título: "Bienvenido al Centro Médico Universitario"
- Subtítulo: "Tu asistente preclínica está lista"
- Animación: `play-button.json` centrada, clickeable para iniciar
- Texto abajo: "Toca para comenzar"

### LISTENING (subestados internos, misma pantalla)
- Logos arriba
- Título: "Hola, soy Nancy" 
- Cuando Nancy habla: animación `audio-wave.json`
- Cuando usuario habla: animación `mic-pulse.json`
- Texto de estado debajo de la animación
- Botón de terminar con `stop-button.json` abajo (por si necesitan interrumpir)
- La pantalla detecta automáticamente la frase final de Nancy y avanza sola

### PROCESSING
- Logos arriba
- Animación: `processing.json` centrada
- Texto: "Generando tu historia clínica..."
- Barra de progreso animada debajo (CSS puro, no indica progreso real, solo animación)

### DONE
- Logos arriba
- Animación: `success.json` centrada, se reproduce una vez
- Texto: "¡Tu historia clínica fue generada con éxito!"
- Subtexto: "Descargando documento..."
- Contador regresivo: "Regresando al inicio en 5s..."
- Auto-descarga del PDF y auto-retorno a IDLE

### ERROR
- Logos arriba
- Ícono de advertencia grande (emoji ⚠️ o SVG simple, sin Lottie)
- Texto: "Algo salió mal"
- Subtexto: "Por favor acude a recepción"
- Contador regresivo: "Regresando al inicio en 5s..."
- Auto-retorno a IDLE

---

## Lo que YA EXISTE y no se debe reescribir

La lógica funcional está en el proyecto anterior (`main.ts`). Al migrarla:
- `startNancy()` → va a `logic/realtime.ts`
- `stopNancy()` → va a `logic/realtime.ts`
- `descargarPDF()` → va a `logic/pdf.ts`
- `behaviorPresets` → va a `logic/realtime.ts`
- `resumenClinico` mock → va a `logic/types.ts`