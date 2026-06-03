# 🌿 Aftercare Companion (Empathy Builder)

> Supporting the ones holding everything together. A deeply empathetic AI companion and care planner built for family caregivers—the invisible second patients.

---

<p align="center">
  <img src="artifacts/aftercare/assets/images/icon.png" alt="Aftercare Companion Logo" width="120" style="border-radius: 24%;" />
</p>

<p align="center">
  <b>React Native (Expo) App</b> • <b>Express API Server</b> • <b>Vite Mockup Sandbox</b> • <b>PostgreSQL + Drizzle ORM</b>
</p>

<p align="center">
  <a href="#-architecture--monorepo-structure"><img src="https://img.shields.io/badge/Monorepo-pnpm%20workspaces-brightgreen?style=flat-square" alt="Monorepo" /></a>
  <a href="#-tech-stack"><img src="https://img.shields.io/badge/Frontend-Expo%20v54-blue?style=flat-square" alt="Expo" /></a>
  <a href="#-tech-stack"><img src="https://img.shields.io/badge/Database-PostgreSQL%20%2B%20Drizzle-blueviolet?style=flat-square" alt="Database" /></a>
  <a href="#-tech-stack"><img src="https://img.shields.io/badge/AI-OpenAI%20Streaming-orange?style=flat-square" alt="AI Integration" /></a>
</p>

---

## 📖 Overview

**Aftercare Companion** is a mobile application built specifically to support family caregivers who are looking after loved ones dealing with serious illnesses. Recognizing that caregiving can be emotionally exhausting, overwhelming, and isolating, the app acts as a supportive second patient companion.

Instead of jumping straight into clinical or robotic advice, the core AI companion is programmed with deep emotional presence—focusing on validation, reflection, and acknowledging feelings first. It pairs this conversational support with personalized care plans, security options (PIN and biometrics), and insights trackable over time.

---

## ✨ Features

- 🌿 **Emotionally Present AI Companion**: A conversational assistant configured with dedicated guidance prompts designed to listen, validate caregiver emotions, and only suggest practical guidance when they are ready. Includes real-time event streaming (`text/event-stream`).
- 📋 **Personalized Onboarding Flow**: Multi-step setup gathering the caregiver's name, their relationship (spouse, child, sibling, etc.), the patient's diagnosis (cancer, diabetes, dementia, heart disease, etc.), and the current stage of the journey (new diagnosis, active treatment, recovery, palliative care) to customize the app's responses and care plan.
- 🔐 **Privacy-First Security Vault**: Offers optional 4-digit PIN setup and biometric validation (Face ID / Touch ID) on startup using `expo-local-authentication` and `expo-secure-store` to keep personal logs secure.
- 📅 **Interactive Care Plans & Tasks**: Tailored scheduling tools to help caregivers manage treatments, appointments, and critically—their own self-care goals.
- 📈 **Insights & Emotional Tracking**: Track and reflect on the caregiver's emotional and physical state over time.
- 🎨 **Vite component Sandbox**: A local React component library sandbox built with Vite, Tailwind CSS v4, Lucide, and Radix UI to preview and experiment with UI design before bringing it to the mobile codebase.

---

## 📐 Architecture & Monorepo Structure

This project is built as a **TypeScript pnpm monorepo** where each package handles its own scope:

```text
├── artifacts/
│   ├── aftercare/           # Main mobile app (Expo, React Native, TypeScript)
│   ├── api-server/          # Backend server (Express 5, Node.js 24)
│   └── mockup-sandbox/      # Vite-based UI component catalog / preview environment
├── lib/
│   ├── db/                  # PostgreSQL Database schema, migrations, and Drizzle client
│   ├── api-spec/            # OpenAPI YAML specification & Orval client configuration
│   ├── api-zod/             # Zod validation schemas (auto-generated from OpenAPI spec)
│   ├── api-client-react/    # React-Query hooks for client-server communication (auto-generated)
│   ├── integrations/        # Shared core helper libraries
│   ├── integrations-openai-ai-server/ # Server-side helpers for OpenAI APIs
│   └── integrations-openai-ai-react/  # React-specific AI frontend utilities
├── scripts/                 # System orchestration scripts
├── package.json             # Root workspace definitions & lifecycle hooks
└── pnpm-workspace.yaml      # Monorepo packages & global catalog configurations
```

---

## 🛠️ Tech Stack

### Frontend Mobile App
- **Expo (v54)** with React Native (0.81)
- **Expo Router** (file-based navigation with typed routes support)
- **React Native Reanimated & Haptics** (fluid animations and tactile responses)
- **React Native Keyboard Controller** (smooth keyboard handling)

### Component Sandbox
- **React 19** & **Vite 7**
- **Tailwind CSS v4** (modern utility styling engine)
- **Radix UI Primitives** (accessible headless components)
- **Framer Motion & Lucide React**

### Backend API Server
- **Express 5**
- **OpenAI Node Client** (with streaming response support)
- **Orval** (OpenAPI spec-driven codegen for React Query & Zod validation)

### Database Layer
- **PostgreSQL**
- **Drizzle ORM & Drizzle-Kit**

---

## 🚀 Getting Started

Follow these instructions to run the application suite locally.

### 📋 Prerequisites
- **Node.js**: v24.x recommended
- **pnpm**: Fast package manager configured for workspace catalogs (`corepack enable pnpm`)
- **PostgreSQL**: A running instance with database access
- **OpenAI API Key**: Required for the conversational AI features

### 💻 Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/AmanShafeek/empathy.git
   cd empathy
   ```

2. **Install dependencies:**
   ```bash
   pnpm install
   ```

### 🛢️ Database Configuration

Set up your PostgreSQL database URL in a `.env` file inside the `lib/db/` directory, or use global environment variables.

1. **Push schema to your database:**
   ```bash
   pnpm --filter @workspace/db run push
   ```

### 📡 API Server Launch

1. Configure environment variables in `artifacts/api-server/.env` (or pass directly):
   ```env
   PORT=3000
   AI_INTEGRATIONS_OPENAI_API_KEY=your_openai_api_key
   AI_INTEGRATIONS_OPENAI_BASE_URL=https://api.openai.com/v1
   ```
2. Run the development server:
   ```bash
   pnpm --filter @workspace/api-server run dev
   ```

### 📱 Running the Mobile App (Expo)

Start the Expo bundler for iOS, Android, or Web:
```bash
pnpm --filter @workspace/aftercare run dev
```
- Press `w` to open in your web browser.
- Press `i` to open in an iOS simulator (requires macOS and Xcode).
- Press `a` to open in an Android emulator (requires Android Studio).

### 🎨 Running the Vite Component Sandbox

If you are developing UI components or iterating on design before integrating into the Expo app, run the Vite mockup sandbox:
```bash
pnpm --filter @workspace/mockup-sandbox run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🤖 API & Codegen

The workspace supports schema-driven development. If you update the API specifications in `lib/api-spec/openapi.yaml`, you can regenerate Zod validators and React Query hooks automatically:

```bash
pnpm --filter @workspace/api-spec run codegen
```

---

## 🩺 Diagnostics and Typechecking

To run static typechecks across all monorepo packages:
```bash
pnpm run typecheck
```

To build all packages for production:
```bash
pnpm run build
```

---

## 📄 License
This project is licensed under the MIT License. See [package.json](file:///d:/AMAN%20APPS/Empathy-Builder/package.json) for details.
