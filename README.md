# Workspace Reservation System — Frontend

> **Next.js + React frontend built as part of a 2-day full-stack + IoT technical assessment.**

Frontend for a coworking workspace reservation system developed as part of a **Darien Technology technical assessment**.

The application provides workspace discovery, reservation management, validation and error handling, plus an admin dashboard that receives IoT telemetry in real time.

**Backend:** [Practical-Test-Darien-Technology-Backend](https://github.com/ismaelrodino2/Practical-Test-Darien-Technology-Backend)

---

## Tech Stack

* Next.js 16
* React 19
* TypeScript
* Tailwind CSS
* React Hook Form
* Zod
* Lucide React
* WebSockets
* Docker
* Docker Compose

---

## Features

### Workspace Management

Browse and inspect the coworking spaces available through the backend API.

### Reservation Management

Users can:

* View existing reservations
* Navigate reservations with pagination
* Create new reservations
* Delete reservations
* Receive feedback when API operations fail

Forms are implemented with **React Hook Form** and **Zod** for validation.

---

## Real-Time IoT Dashboard

The administrator dashboard monitors IoT telemetry from coworking spaces in real time.

Telemetry includes:

* Temperature
* Humidity
* CO₂
* Occupancy
* Power

The application also supports updating device configuration parameters such as:

* Sampling interval
* CO₂ threshold

Instead of continuously polling the backend, the dashboard receives telemetry through a **WebSocket connection**.

```text
IoT Device / Simulator
        │
        │ MQTT
        ▼
┌─────────────────────┐
│       Backend       │
│   MQTT Subscriber   │
└──────────┬──────────┘
           │
           │ WebSocket
           ▼
┌─────────────────────┐
│   Next.js Admin     │
│     Dashboard       │
└─────────────────────┘
```

---

## API Key Security

The backend API requires authentication through an API key.

Rather than exposing this key through a `NEXT_PUBLIC_*` environment variable, the application keeps it **server-side only**:

```env
API_KEY=your_api_key_here
```

API operations are executed through **Next.js Server Actions**, preventing the API key from being included in the browser bundle.

The browser only receives the data required to render the application.

---

## Configuration

Create a `.env` file:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:3009/api
API_KEY=your_api_key_here
NEXT_PUBLIC_WS_BASE_URL=ws://localhost:3009/telemetry
```

| Variable                   | Purpose                        | Default                         |
| -------------------------- | ------------------------------ | ------------------------------- |
| `NEXT_PUBLIC_API_BASE_URL` | Backend REST API               | `http://localhost:3009/api`     |
| `API_KEY`                  | Server-side API authentication | Required                        |
| `NEXT_PUBLIC_WS_BASE_URL`  | Telemetry WebSocket            | `ws://localhost:3009/telemetry` |

---

## Running Locally

### Prerequisites

* Node.js 18+
* pnpm
* Running backend API

### 1. Install dependencies

```bash
pnpm install
```

### 2. Configure environment

Create the `.env` file using the configuration above.

### 3. Start the application

```bash
pnpm dev
```

Open:

```text
http://localhost:3000
```

---

## Running with Docker

The frontend can also run in a containerized environment.

```bash
docker compose up --build
```

Then open:

```text
http://localhost:3000
```

Useful commands:

```bash
# Stop containers
docker compose down

# Run in background
docker compose up -d

# Follow logs
docker compose logs -f web
```

Hot reload is supported through Docker Compose Watch.

---

## Project Structure

```text
app/              # Next.js routes
                   # spaces, reservations, admin

components/       # Reusable React components

lib/              # API client and utilities

types/            # TypeScript definitions
```

---

## Full-Stack Architecture

The frontend and backend are maintained as separate repositories but form a single system.

```text
┌─────────────────────────────┐
│       Next.js Frontend      │
│                             │
│  Spaces                     │
│  Reservations               │
│  Admin IoT Dashboard        │
│  Server Actions             │
└──────────────┬──────────────┘
               │
        REST + WebSocket
               │
               ▼
┌─────────────────────────────┐
│       Express Backend       │
│                             │
│  REST API                   │
│  Business Rules             │
│  MQTT                       │
│  WebSockets                 │
│  Prisma                     │
└──────────────┬──────────────┘
               │
               ▼
          PostgreSQL
```

---

## Technical Assessment Context

This application was built against a **written external specification as part of a technical assessment with a maximum duration of 2 days**.

The core frontend requirements included workspace visualization, reservation management with pagination, form validation, API authentication, error handling, and state management.

The specification also included a **bonus administrator dashboard with real-time IoT telemetry**, while Docker/containerization was an **optional requirement worth extra points**.

The corresponding backend implements the REST API, PostgreSQL persistence, reservation business rules, MQTT integration, WebSocket broadcasting, automated testing, and multi-environment Docker setup.

👉 [View the Backend Repository](https://github.com/ismaelrodino2/Practical-Test-Darien-Technology-Backend)