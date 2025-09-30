# Farm Sentinel: AI-Powered Agricultural Monitoring

Farm Sentinel is a web platform for remote field monitoring using smart scarecrow nodes. It leverages AI to provide actionable insights like pest identification and activity prediction through a responsive interface.

Built with Next.js, Firebase, and Google's Generative AI, this project showcases the power of combining modern web development with artificial intelligence.

## ✨ Key Features

-   **Real-Time Dashboard**: Displays key metrics like node health, recent alerts, and an AI-generated daily briefing.
-   **Activity & Environment**: Visualizes historical data with charts for bird detection, node activations, and weather.
-   **Node Management**: A live view of sensor nodes, showing status, battery, health, and location in grid or table formats.
-   **Alerts History**: A filterable table of all detection alerts with timestamps, severity, and images.
-   **AI Pest Identification**: Upload a photo for AI analysis of potential pests, including impact and management advice.
-   **AI Farm Assistant**: A chat interface for asking questions about your farm and receiving text and audio responses.
-   **Live Event Logs**: A detailed, filterable log of all system and node events.
-   **User & Farm Management (Admin)**: An admin-only section for managing users and their assigned farms (currently uses mock data).
-   **User Settings**: A page for users to manage their personal and farm details, preferences, and account settings.

## 🚀 Tech Stack

-   **Framework**: **Next.js 15** (App Router, Server Components & Actions)
-   **Language**: **TypeScript**
-   **Styling**: **Tailwind CSS** with **ShadCN UI**.
-   **Generative AI**: **Google AI** via **Genkit** for:
    -   Daily Briefings, Pest ID, & Farm Assistant (`gemini-2.5-flash`)
    -   Text-to-Speech (`gemini-2.5-flash-preview-tts`)
-   **Backend & Database**: **Firebase**
    -   **Firestore**: For all application data.
    -   **Firebase Authentication**: For user management.
    -   **Cloud Functions for Firebase**: For backend logic.
    -   **Cloud Storage for Firebase**: For storing node images.
-   **Deployment**: **Firebase App Hosting**

## 🏁 Getting Started

### Prerequisites

-   Node.js (v18 or later)
-   A Firebase project with Firestore, Authentication, and Cloud Functions enabled.
-   A Google AI API key with the Gemini models enabled.

### 1. Environment Configuration

Create a `.env.local` file in the project root and add your Firebase and Google AI credentials.

```bash
# .env.local

# Firebase Configuration (from your Firebase project settings)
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

```bash
npm install
```

### 3. Run the Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:3000`.

### 4. Run the Genkit AI Server (Optional)

To inspect and test AI flows, run the Genkit development server in a separate terminal:

```bash
npm run genkit:watch
```

This starts the Genkit developer UI, typically at `http://localhost:4000`.

## ⚙️ Project Structure

-   `src/app/`: Next.js App Router pages.
-   `src/components/`: Reusable React components.
-   `src/ai/`: AI logic, including Genkit flows and tools.
-   `src/lib/`: Utilities, Firebase config, server actions, and mock data.
-   `src/context/`: React context providers (`AuthContext`).
-   `firebase/`: Firebase backend configuration (Cloud Functions, rules).
-   `home/`: Contains the Python script (`main.py`) for the physical scarecrow node.

## 🐍 Scarecrow Node Simulation

The `home/scarecrow/FYP/main.py` script simulates an IoT device. It sends periodic status pings and mock alerts to Firestore, allowing you to test the web app's real-time capabilities.

To run it, configure the `firebaseConfig`, `DEVICE_EMAIL`, and `FARM_ID` variables in the script, then execute:

```bash
python3 home/scarecrow/FYP/main.py
```
