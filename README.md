# Sistema de Gestión de Reservas - Coworking

Sistema de gestión de reservas para espacios de coworking desarrollado con Next.js, React y TypeScript. Permite a los usuarios ver espacios disponibles, crear y gestionar reservas, y a los administradores monitorear telemetría en tiempo real de dispositivos IoT.

## 📋 Características

### Funcionalidades Principales

- **Visualización de Espacios**: Lista de espacios disponibles (GET /espacios)
- **Gestión de Reservas**: 
  - Visualización de reservas existentes con paginación (GET /reservas)
  - Creación de nuevas reservas (POST /reservas)
  - Eliminación de reservas
- **Detalles de Espacios**: Visualización completa de información de cada espacio
- **Dashboard de Administración** (Bonus): Panel en tiempo real con telemetría IoT
  - Monitoreo de temperatura, humedad, ocupación, luminosidad y ruido
  - Actualización automática cada 5 segundos
  - Filtrado por espacio

### Características Técnicas

- ✅ Autenticación mediante API Key
- ✅ Manejo completo de errores con feedback al usuario
- ✅ Validaciones en formularios
- ✅ Componentes React reutilizables
- ✅ Hooks personalizados para gestión de estado
- ✅ Interfaz responsive y moderna
- ✅ Docker y Docker Compose para deployment
- ✅ TypeScript para type safety

## 🚀 Requisitos Previos

- Node.js 18+ o superior
- pnpm (recomendado) o npm/yarn
- Docker y Docker Compose (opcional, para deployment con contenedores)

## 📦 Instalación

### Opción 1: Instalación Local

1. **Clonar el repositorio**
   ```bash
   git clone <url-del-repositorio>
   cd challenge
   ```

2. **Instalar dependencias**
   ```bash
   pnpm install
   # o
   npm install
   ```

3. **Configurar variables de entorno**
   ```bash
   cp .env.example .env
   ```
   
   Editar el archivo `.env` y configurar:
   ```env
   NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
   NEXT_PUBLIC_API_KEY=tu_api_key_aqui
   ```

4. **Ejecutar en modo desarrollo**
   ```bash
   pnpm dev
   # o
   npm run dev
   ```

5. **Abrir en el navegador**
   ```
   http://localhost:3000
   ```

### Opción 2: Usando Docker (Recomendado)

1. **Configurar variables de entorno**
   ```bash
   cp .env.example .env
   ```
   
   Editar el archivo `.env` con tus configuraciones.

2. **Construir y ejecutar con Docker Compose**
   ```bash
   docker-compose up --build
   ```

3. **Abrir en el navegador**
   ```
   http://localhost:3000
   ```

Para detener los contenedores:
```bash
docker-compose down
```

#### Hot Reload con Docker Compose Watch

El proyecto está configurado con **Docker Compose Watch** para habilitar hot reload automático. Los cambios en los archivos se sincronizan automáticamente con el contenedor.

**Para usar hot reload:**

1. **Asegúrate de tener Docker Compose v2.22+** (incluido en Docker Desktop)
   ```bash
   docker compose version
   ```

2. **Ejecutar con watch habilitado:**
   ```bash
   docker compose watch
   # o
   docker compose up --watch
   ```

3. **Habilitar watch en Docker Desktop:**
   - Abre Docker Desktop
   - Ve a la sección de contenedores
   - Encuentra el contenedor `coworking_front`
   - Haz clic en el botón "Enable Watch" o "Watch"

**Archivos monitoreados automáticamente:**
- `./app` - Páginas y rutas
- `./components` - Componentes React
- `./lib` - Utilidades y lógica
- `./types` - Definiciones TypeScript
- `./public` - Archivos estáticos
- Archivos de configuración (next.config.ts, tsconfig.json, etc.)

**Nota:** Si cambias `package.json` o `pnpm-lock.yaml`, el contenedor se reconstruirá automáticamente.

## 🏗️ Estructura del Proyecto

```
challenge/
├── app/                      # Rutas de Next.js App Router
│   ├── espacios/            # Páginas de espacios
│   │   ├── page.tsx         # Lista de espacios
│   │   └── [id]/            # Detalles de espacio
│   ├── reservas/            # Páginas de reservas
│   │   ├── page.tsx         # Lista de reservas
│   │   └── nueva/           # Crear nueva reserva
│   ├── admin/               # Dashboard de administración
│   ├── layout.tsx           # Layout principal
│   └── page.tsx             # Página de inicio
├── components/              # Componentes React reutilizables
│   ├── ErrorAlert.tsx       # Componente de errores
│   ├── LoadingSpinner.tsx   # Spinner de carga
│   ├── Navigation.tsx       # Barra de navegación
│   ├── SpaceCard.tsx        # Tarjeta de espacio
│   ├── ReservationCard.tsx  # Tarjeta de reserva
│   └── CreateReservationForm.tsx  # Formulario de reserva
├── lib/                     # Utilidades y lógica
│   ├── api.ts               # Cliente API con autenticación
│   └── hooks/
│       └── useApi.ts        # Hook personalizado para llamadas API
├── types/                   # Definiciones TypeScript
│   └── index.ts             # Tipos e interfaces
├── public/                  # Archivos estáticos
├── docker-compose.yml       # Configuración Docker Compose
├── Dockerfile              # Imagen Docker
├── .env.example            # Plantilla de variables de entorno
└── README.md               # Este archivo
```

## 🔧 Configuración

### Variables de Entorno

| Variable | Descripción | Valor por Defecto |
|----------|-------------|-------------------|
| `NEXT_PUBLIC_API_BASE_URL` | URL base del backend API | `http://localhost:8000` |
| `NEXT_PUBLIC_API_KEY` | API Key para autenticación | Requerido |

### Endpoints de API Esperados

El sistema espera los siguientes endpoints en el backend:

- `GET /espacios` - Obtener lista de espacios
- `GET /espacios/:id` - Obtener detalles de un espacio
- `GET /reservas?page={page}&page_size={size}` - Obtener reservas paginadas
- `GET /reservas/:id` - Obtener detalles de una reserva
- `POST /reservas` - Crear nueva reserva
- `DELETE /reservas/:id` - Eliminar una reserva
- `GET /telemetry?espacio_id={id}` - Obtener telemetría IoT (opcional)

Todos los endpoints requieren el header `X-API-Key` con la API Key configurada.

## 📱 Uso

### Para Usuarios

1. **Ver Espacios Disponibles**
   - Navegar a "Espacios" en el menú
   - Explorar los espacios disponibles
   - Hacer clic en un espacio para ver detalles

2. **Crear una Reserva**
   - Ir a "Nueva Reserva" o hacer clic en "Reservar este espacio" desde los detalles
   - Completar el formulario con:
     - Espacio a reservar
     - Nombre y email
     - Fecha y hora de inicio y fin
     - Notas opcionales
   - Hacer clic en "Crear Reserva"

3. **Gestionar Reservas**
   - Ir a "Reservas" en el menú
   - Ver todas las reservas con paginación
   - Eliminar reservas haciendo clic en el icono de basura

### Para Administradores

1. **Dashboard IoT**
   - Navegar a "Admin" en el menú
   - Ver telemetría en tiempo real de todos los espacios
   - Filtrar por espacio específico usando el dropdown
   - Los datos se actualizan automáticamente cada 5 segundos

## 🧪 Testing

Para ejecutar el linter:

```bash
pnpm lint
# o
npm run lint
```

## 🐳 Docker

### Construcción de la Imagen

```bash
docker build -t coworking-frontend .
```

### Ejecución con Docker

```bash
docker run -p 3000:3000 \
  -e NEXT_PUBLIC_API_BASE_URL=http://localhost:8000 \
  -e NEXT_PUBLIC_API_KEY=tu_api_key \
  coworking-frontend
```

### Docker Compose

El archivo `docker-compose.yml` incluye configuración para desarrollo con hot-reload:

```bash
# Iniciar
docker-compose up

# Iniciar en background
docker-compose up -d

# Detener
docker-compose down

# Reconstruir
docker-compose up --build
```

## 📝 Validaciones Implementadas

El formulario de creación de reservas incluye las siguientes validaciones:

- ✅ Espacio es requerido
- ✅ Nombre es requerido
- ✅ Email es requerido y debe tener formato válido
- ✅ Fecha de inicio es requerida y no puede ser en el pasado
- ✅ Fecha de fin es requerida y debe ser posterior a la fecha de inicio

## 🎨 Tecnologías Utilizadas

- **Next.js 16** - Framework React con App Router
- **React 19** - Biblioteca de UI
- **TypeScript** - Type safety
- **Tailwind CSS** - Estilos
- **Lucide React** - Iconos
- **Docker** - Containerización
- **Docker Compose** - Orquestación de contenedores

## 📄 Licencia

Este proyecto fue desarrollado como parte de un challenge técnico.

## 🔍 Solución de Problemas

### Error de conexión con la API

- Verificar que `NEXT_PUBLIC_API_BASE_URL` esté configurado correctamente
- Verificar que el backend esté ejecutándose
- Verificar que la API Key sea válida

### Error al instalar dependencias

```bash
# Limpiar cache e instalar de nuevo
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

### Problemas con Docker

```bash
# Limpiar y reconstruir
docker-compose down -v
docker-compose up --build
```

## 👨‍💻 Desarrollo

### Agregar Nuevos Componentes

Los componentes reutilizables deben ir en la carpeta `components/`.

### Agregar Nuevas Rutas

Las rutas se crean agregando carpetas en `app/` siguiendo la estructura del App Router de Next.js.

### Modificar Estilos

Los estilos utilizan Tailwind CSS. Los estilos globales están en `app/globals.css`.

## 📞 Contacto

Para preguntas o soporte, por favor contactar al equipo de desarrollo.

---

**Nota**: Asegúrate de que el backend API esté configurado y ejecutándose antes de iniciar la aplicación frontend.
