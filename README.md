# Reservation Management System - Coworking

Reservation management system for coworking spaces developed with Next.js, React, and TypeScript. Allows users to view available spaces, create and manage reservations, and administrators to monitor real-time IoT device telemetry.

## 📋 Features

### Main Functionalities

- **Space Visualization**: List of available spaces (GET /spaces)
- **Reservation Management**: 
  - View existing reservations with pagination (GET /reservations)
  - Create new reservations (POST /reservations)
  - Delete reservations
- **Space Details**: Complete information display for each space
- **Administration Dashboard** (Bonus): Real-time panel with IoT telemetry
  - Monitor temperature, humidity, occupancy, luminosity, and noise
  - Automatic updates every 5 seconds
  - Filter by space

### Technical Features

- ✅ Authentication via API Key
- ✅ Complete error handling with user feedback
- ✅ Form validations
- ✅ Reusable React components
- ✅ Custom hooks for state management
- ✅ Responsive and modern interface
- ✅ Docker and Docker Compose for deployment
- ✅ TypeScript for type safety

## 🚀 Prerequisites

- Node.js 18+ or higher
- pnpm (recommended) or npm/yarn
- Docker and Docker Compose (optional, for containerized deployment)

## 📦 Installation

### Option 1: Local Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd challenge
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   # or
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit the `.env` file and configure:
   ```env
   NEXT_PUBLIC_API_BASE_URL=http://localhost:3009/api
   NEXT_PUBLIC_API_KEY=your_api_key_here
   ```

4. **Run in development mode**
   ```bash
   pnpm dev
   # or
   npm run dev
   ```

5. **Open in browser**
   ```
   http://localhost:3000
   ```

### Option 2: Using Docker (Recommended)

1. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit the `.env` file with your configurations.

2. **Build and run with Docker Compose**
   ```bash
   docker-compose up --build
   ```

3. **Open in browser**
   ```
   http://localhost:3000
   ```

To stop containers:
```bash
docker-compose down
```

#### Hot Reload with Docker Compose Watch

The project is configured with **Docker Compose Watch** to enable automatic hot reload. File changes are automatically synced with the container.

**To use hot reload:**

1. **Make sure you have Docker Compose v2.22+** (included in Docker Desktop)
   ```bash
   docker compose version
   ```

2. **Run with watch enabled:**
   ```bash
   docker compose watch
   # or
   docker compose up --watch
   ```

3. **Enable watch in Docker Desktop:**
   - Open Docker Desktop
   - Go to the containers section
   - Find the `coworking_front` container
   - Click the "Enable Watch" or "Watch" button

**Files automatically monitored:**
- `./app` - Pages and routes
- `./components` - React components
- `./lib` - Utilities and logic
- `./types` - TypeScript definitions
- `./public` - Static files
- Configuration files (next.config.ts, tsconfig.json, etc.)

**Note:** If you change `package.json` or `pnpm-lock.yaml`, the container will automatically rebuild.

## 🏗️ Project Structure

```
challenge/
├── app/                      # Next.js App Router routes
│   ├── espacios/            # Space pages
│   │   ├── page.tsx         # Space list
│   │   └── [id]/            # Space details
│   ├── reservas/            # Reservation pages
│   │   ├── page.tsx         # Reservation list
│   │   └── nueva/           # Create new reservation
│   ├── admin/               # Administration dashboard
│   ├── layout.tsx           # Main layout
│   └── page.tsx             # Home page
├── components/              # Reusable React components
│   ├── ErrorAlert.tsx       # Error component
│   ├── LoadingSpinner.tsx   # Loading spinner
│   ├── Navigation.tsx       # Navigation bar
│   ├── SpaceCard.tsx        # Space card
│   ├── ReservationCard.tsx  # Reservation card
│   └── CreateReservationForm.tsx  # Reservation form
├── lib/                     # Utilities and logic
│   ├── api.ts               # API client with authentication
│   ├── api-server.ts        # Server-side API functions
│   └── utils.ts             # Utility functions
├── types/                   # TypeScript definitions
│   └── index.ts             # Types and interfaces
├── public/                  # Static files
├── docker-compose.yml       # Docker Compose configuration
├── Dockerfile              # Docker image
├── .env.example            # Environment variables template
└── README.md               # This file
```

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default Value |
|----------|-------------|---------------|
| `NEXT_PUBLIC_API_BASE_URL` | Backend API base URL | `http://localhost:3009/api` |
| `NEXT_PUBLIC_API_KEY` | API Key for authentication | Required |
| `NEXT_PUBLIC_WS_BASE_URL` | WebSocket base URL for real-time telemetry | `ws://localhost:3009/telemetry` |

### Expected API Endpoints

The system expects the following endpoints in the backend:

- `GET /spaces` - Get list of spaces
- `GET /spaces/:id` - Get space details
- `GET /reservations?page={page}&pageSize={size}` - Get paginated reservations
- `GET /reservations/:id` - Get reservation details
- `POST /reservations` - Create new reservation
- `DELETE /reservations/:id` - Delete a reservation
- `GET /telemetry?espacio_id={id}` - Get IoT telemetry (optional)
- `PUT /device/:officeId/desired?siteId={siteId}` - Update device desired parameters (admin)

All endpoints require the `x-api-key` header with the configured API Key.

## 📱 Usage

### For Users

1. **View Available Spaces**
   - Navigate to "Spaces" in the menu
   - Explore available spaces
   - Click on a space to view details

2. **Create a Reservation**
   - Go to "New Reservation" or click "Reserve this space" from details
   - Complete the form with:
     - Space to reserve
     - Client email
     - Start date and time
     - End date and time
   - Click "Create Reservation"

3. **Manage Reservations**
   - Go to "Reservations" in the menu
   - View all reservations with pagination
   - Delete reservations by clicking the trash icon

### For Administrators

1. **IoT Dashboard**
   - Navigate to "Admin" in the menu
   - View real-time telemetry from all spaces
   - Filter by Site and Office using the dropdowns
   - Data updates automatically via WebSocket
   - Configure device parameters (sampling interval, CO₂ threshold)

## 🧪 Testing

To run the linter:

```bash
pnpm lint
# or
npm run lint
```

## 🐳 Docker

### Building the Image

```bash
docker build -t coworking-frontend .
```

### Running with Docker

```bash
docker run -p 3000:3000 \
  -e NEXT_PUBLIC_API_BASE_URL=http://localhost:3009/api \
  -e NEXT_PUBLIC_API_KEY=your_api_key \
  coworking-frontend
```

### Docker Compose

The `docker-compose.yml` file includes configuration for development with hot-reload:

```bash
# Start
docker-compose up

# Start in background
docker-compose up -d

# Stop
docker-compose down

# Rebuild
docker-compose up --build
```

## 📝 Implemented Validations

The reservation creation form includes the following validations:

- ✅ Space is required
- ✅ Email is required and must be valid format
- ✅ Start date and time is required and cannot be in the past
- ✅ End date and time is required and must be after start date and time

## 🎨 Technologies Used

- **Next.js 16** - React framework with App Router
- **React 19** - UI library
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Lucide React** - Icons
- **React Hook Form** - Form management
- **Zod** - Schema validation
- **Docker** - Containerization
- **Docker Compose** - Container orchestration

## 📄 License

This project was developed as part of a technical challenge.

## 🔍 Troubleshooting

### API Connection Error

- Verify that `NEXT_PUBLIC_API_BASE_URL` is configured correctly
- Verify that the backend is running
- Verify that the API Key is valid

### Error Installing Dependencies

```bash
# Clear cache and reinstall
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

### Docker Issues

```bash
# Clean and rebuild
docker-compose down -v
docker-compose up --build
```

## 👨‍💻 Development

### Adding New Components

Reusable components should go in the `components/` folder.

### Adding New Routes

Routes are created by adding folders in `app/` following the Next.js App Router structure.

### Modifying Styles

Styles use Tailwind CSS. Global styles are in `app/globals.css`.

## 📞 Contact

For questions or support, please contact the development team.

---

**Note**: Make sure the backend API is configured and running before starting the frontend application.
