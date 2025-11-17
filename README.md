# Reservation Management System - Coworking

Reservation management system for coworking spaces with Next.js, React, and TypeScript. Features space visualization, reservation management, and real-time IoT telemetry monitoring.

## 📋 Features

- **Space Management**: View and explore available spaces
- **Reservation System**: Create, view, and manage reservations with pagination
- **Admin Dashboard**: Real-time IoT telemetry monitoring (temperature, humidity, CO₂, occupancy, power)
- **Device Configuration**: Update device parameters (sampling interval, CO₂ threshold)

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and pnpm (or npm/yarn)
- Docker and Docker Compose (optional)

### Local Installation

1. **Install dependencies**
   ```bash
   pnpm install
   ```

2. **Configure environment variables**
   
   Create a `.env` file:
   ```env
   NEXT_PUBLIC_API_BASE_URL=http://localhost:3009/api
   API_KEY=your_api_key_here
   NEXT_PUBLIC_WS_BASE_URL=ws://localhost:3009/telemetry
   ```
   
   **Note**: Use `API_KEY` (without `NEXT_PUBLIC_`) to keep the API key server-side only. The key is never exposed to the client bundle.

3. **Run development server**
   ```bash
   pnpm dev
   ```

4. **Open** `http://localhost:3000`

### Docker

1. **Create `.env` file** (same as above)

2. **Run with Docker Compose**
   ```bash
   docker-compose up --build
   ```

3. **Open** `http://localhost:3000`

**Useful commands:**
- Stop: `docker-compose down`
- Background: `docker-compose up -d`
- Logs: `docker-compose logs -f web`

Hot reload is enabled by default with Docker Compose Watch.

## 🔧 Configuration

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_BASE_URL` | Backend API URL | `http://localhost:3009/api` |
| `API_KEY` | API Key (required, server-side only) | - |
| `NEXT_PUBLIC_WS_BASE_URL` | WebSocket URL | `ws://localhost:3009/telemetry` |

**Security**: The `API_KEY` is kept server-side only (no `NEXT_PUBLIC_` prefix). All API operations use Next.js Server Actions to prevent key exposure in the client bundle.

## 🏗️ Project Structure

```
app/              # Next.js routes (spaces, reservations, admin)
components/       # React components
lib/             # API client and utilities
types/           # TypeScript definitions
```

## 🎨 Technologies

- Next.js 16, React 19, TypeScript
- Tailwind CSS, Lucide React
- React Hook Form, Zod
- Docker, Docker Compose

## 🔍 Troubleshooting

**API Connection Error:**
- Verify backend is running on port 3009
- Check API key in `.env`

**Docker Issues:**
```bash
docker-compose down -v
docker-compose up --build
```

**Dependencies:**
```bash
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

---

**Note**: Ensure the backend API is running before starting the frontend.
