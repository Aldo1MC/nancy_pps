# Nancy Kiosko 🏥

Aplicación kiosco hospitalario para recolección de historia clínica mediante voz, desarrollada para el **Centro Médico Universitario de la UNAM / DGAS**.

---

## ¿Qué es Nancy?

Nancy es una asistente virtual de voz que se despliega en tabletas o pantallas de la sala de espera del Centro Médico Universitario. Antes de que el paciente pase con el médico, Nancy le hace una serie de preguntas clínicas en lenguaje natural, genera un resumen estructurado y lo descarga automáticamente como PDF institucional de la UNAM.

---

## Flujo de la aplicación

```
IDLE → [paciente toca la pantalla]
     → LISTENING (Nancy saluda y hace preguntas vía voz)
     → PROCESSING (se genera el resumen clínico con IA)
     → DONE (se descarga el PDF automáticamente)
     → IDLE (regresa al inicio en 5 segundos)
```

Si el paciente no da consentimiento → Nancy se despide y regresa al inicio sin generar PDF.

---

## Stack tecnológico

| Capa | Tecnología |
|------|-----------|
| Frontend | React 18 + TypeScript + Vite |
| Estilos | Tailwind CSS v4 |
| Voz | OpenAI Realtime API (`gpt-realtime-1.5`) vía WebRTC |
| Animaciones | Lottie (`@lottiefiles/react-lottie-player`) |
| PDF | jsPDF con fuente Roboto y logos institucionales UNAM |
| Backend | AWS Lambda (Node.js 22) + API Gateway REST |
| Hosting | AWS S3 + CloudFront (`mx-central-1`) |
| IA Resumen | OpenAI Responses API (`gpt-4.1-mini`) |

---

## Estructura del proyecto

```
nancy-kiosko/
├── public/
│   ├── unam_logo.png
│   ├── dgas_logo.png
│   ├── favicon.ico
│   └── animations/
│       ├── ai-talk.json         # Animación principal de conversación
│       ├── play-button.json     # Botón de inicio
│       ├── stop-button.json     # Botón de terminar
│       ├── processing.json      # Pantalla de procesamiento
│       └── success.json         # Pantalla de éxito
├── src/
│   ├── fonts/
│   │   └── roboto-base64.ts     # Fuente Roboto embebida para jsPDF
│   ├── logic/
│   │   ├── types.ts             # Tipos TypeScript (AppState, ResumenClinico)
│   │   ├── realtime.ts          # Integración OpenAI Realtime API
│   │   └── pdf.ts               # Generación de PDF institucional UNAM
│   ├── screens/
│   │   ├── IdleScreen.tsx       # Pantalla de espera
│   │   ├── ConversationScreen.tsx # Pantalla de conversación activa
│   │   ├── ProcessingScreen.tsx # Pantalla de procesamiento
│   │   ├── DoneScreen.tsx       # Pantalla de éxito
│   │   └── ErrorScreen.tsx      # Pantalla de error
│   ├── App.tsx                  # Máquina de estados principal
│   └── main.tsx
├── CLAUDE.md                    # Contexto del proyecto para Claude Code
└── README.md
```

---

## Infraestructura AWS (`mx-central-1`)

```
CloudFront (d39rk973s4dj8y.cloudfront.net)
    └── S3 Bucket (nancy-kiosko-unam)
            └── dist/ (build de Vite)

API Gateway REST (x1bppq5w99)
    ├── GET  /prod/token    → Lambda nancy-api
    └── POST /prod/summary  → Lambda nancy-api

Lambda (nancy-api) - Node.js 22
    ├── GET  /token   → OpenAI Realtime client_secrets
    └── POST /summary → OpenAI Responses API (gpt-4.1-mini)
```

---

## Variables de entorno

La Lambda requiere:

| Variable | Descripción |
|----------|-------------|
| `OPENAI_API_KEY` | API Key de OpenAI |

---

## Instalación y desarrollo local

```bash
# Instalar dependencias
npm install

# Servidor de desarrollo
npm run dev
# → http://localhost:5173

# Build de producción
npm run build
```

---

## Deploy

### Frontend (S3 + CloudFront)

```powershell
# Build
npm run build

# Subir a S3
aws s3 sync dist/ s3://nancy-kiosko-unam --region mx-central-1

# Invalidar caché de CloudFront
aws cloudfront create-invalidation `
  --distribution-id E168URUA9EWZC5 `
  --paths "/*" `
  --region us-east-1
```

### Backend (Lambda)

```powershell
cd nancy-lambda

# Generar ZIP
Compress-Archive -Path * -DestinationPath lambda.zip -Force

# Actualizar Lambda
aws lambda update-function-code `
  --function-name nancy-api `
  --zip-file fileb://lambda.zip `
  --region mx-central-1
```

---

## Preguntas clínicas que hace Nancy

0. Consentimiento del paciente
1. Nombre completo
2. Número de cuenta universitario
3. Edad
4. Motivo de consulta
5. Síntomas actuales
6. Alergias
7. Medicamentos actuales
8. Enfermedades previas
9. Cirugías previas
10. Antecedentes familiares relevantes
11. Hábitos de vida

---

## Detección de fin de conversación

Nancy termina la conversación con la frase:
> *"Gracias por tu tiempo, en un momento el médico te atenderá. ¡Hasta pronto!"*

El frontend detecta `"hasta pronto"` en el transcript y dispara automáticamente el flujo de generación de PDF.

---

## Desarrollado por

Departamento de Biomédicas — Facultad de Ingeniería, UNAM  
Miguel Serrano Reyes