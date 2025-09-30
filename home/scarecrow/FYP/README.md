# Farm Sentinel: AI-Powered Agricultural Monitoring System

Farm Sentinel is a modern, web-based platform designed to help farmers remotely monitor their fields using a network of smart scarecrow nodes. It leverages AI to provide actionable insights, from pest identification to activity prediction, all within a responsive and intuitive interface.

This project is built with a cutting-edge tech stack, including Next.js, Firebase, and Google's Generative AI, showcasing the power of combining modern web development with artificial intelligence.

## ✨ Key Features

-   **Real-Time Dashboard**: A central hub displaying key metrics like node health, recent alerts, and an AI-generated daily briefing on weather, bird activity, and system status.
-   **Activity & Environment**: Visualizes historical data through interactive charts, showing bird detection frequency, node activations, and a 7-day weather forecast.
-   **Node Management**: Provides a live view of all sensor nodes, showing their status, battery life, health, and location. Includes both a grid and table view for easy monitoring.
-   **Alerts History**: A filterable table of all detection alerts from the nodes, complete with timestamps, severity levels, and captured images.
-   **AI Pest Identification**: Allows users to upload a photo of a potential pest and receive an AI-powered analysis, including identification, potential impact, and management recommendations.
-   **AI Farm Assistant**: A conversational chat interface where users can ask questions about their farm's status or the weather and receive both text and spoken audio responses.
-   **Live Event Logs**: A detailed log of all system and node events, filterable by node, event type, and date.
-   **User & Farm Management (Admin)**: An admin-only section for managing users and their assigned farms. (Currently uses mock data for demonstration).
-   **User Settings**: A dedicated page for users to manage their personal and farm details, preferences, and account settings.

## 🚀 Tech Stack

-   **Framework**: **Next.js 15** (with App Router, Server Components & Actions)
-   **Language**: **TypeScript**
-   **Styling**: **Tailwind CSS** with **ShadCN UI** for a modern, component-based design system.
-   **Generative AI**: **Google AI** via **Genkit**, used for:
    -   Daily Briefings (`gemini-2.5-flash`)
    -   Pest Identification (`gemini-2.5-flash`)
    -   Conversational AI Assistant (`gemini-2.5-flash`)
    -   Text-to-Speech (`gemini-2.5-flash-preview-tts`)
-   **Backend & Database**: **Firebase**
    -   **Firestore**: For all application data (users, farms, nodes, alerts, logs).
    -   **Firebase Authentication**: For user sign-up, sign-in, and session management.
    -   **Cloud Functions for Firebase**: For backend logic, including triggers and callable functions.
    -   **Cloud Storage for Firebase**: For storing images captured by nodes.
-   **Deployment**: **Firebase App Hosting**

## 🏁 Getting Started

### Prerequisites

-   Node.js (v18 or later)
-   npm or yarn
-   A Firebase project with Firestore, Authentication, and Cloud Functions enabled.
-   A Google AI API key with the Gemini models enabled.

### 1. Environment Configuration

Create a `.env.local` file in the root of the project and add your Firebase project credentials and Google AI API key. You can find your Firebase config in your project settings.

```bash
# .env.local

# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY="AIzaSy..."
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN="your-project-id.firebaseapp.com"
NEXT_PUBLIC_FIREBASE_PROJECT_ID="your-project-id"
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET="your-project-id.appspot.com"
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID="..."
NEXT_PUBLIC_FIREBASE_APP_ID="1:..."

# Google AI API Key
GEMINI_API_KEY="your-gemini-api-key"
```

### 2. Install Dependencies

Install the project dependencies using npm:

```bash
npm install
```

### 3. Run the Development Server

Start the Next.js development server:

```bash
npm run dev
```

The application will be available at `http://localhost:3000`.

### 4. Run the Genkit AI Server (Optional)

To inspect and test your AI flows separately, you can run the Genkit development server in a separate terminal:

```bash
npm run genkit:watch
```

This starts the Genkit developer UI, typically at `http://localhost:4000`.

## ⚙️ Project Structure

-   `src/app/`: Main application routes (pages) using the Next.js App Router.
-   `src/components/`: Reusable React components, organized by feature.
-   `src/ai/`: Contains all AI-related logic.
    -   `flows/`: Genkit flows that orchestrate calls to the AI models.
    -   `tools/`: Genkit tools that provide the AI with access to data (e.g., weather, system status).
    -   `genkit.ts`: Genkit initialization and configuration.
-   `src/lib/`: Core utilities, Firebase configuration, server-side actions, and mock data.
-   `src/context/`: React context providers, such as the `AuthContext`.
-   `firebase/`: Firebase backend configuration.
    -   `functions/`: Source code for Cloud Functions.
    -   `firestore.rules`: Security rules for the database.
-   `home/`: Contains the Python script (`main.py`) for the physical scarecrow node.

## 🐍 Scarecrow Node Simulation

The `home/scarecrow/FYP/main.py` script simulates a physical IoT device. It authenticates with Firebase and sends periodic status pings and mock alerts to your Firestore database, allowing you to test the web application's real-time capabilities.

To run it, configure the `firebaseConfig`, `DEVICE_EMAIL`, and `FARM_ID` variables in the script, and then run:

```bash
python3 home/scarecrow/FYP/main.py
```
