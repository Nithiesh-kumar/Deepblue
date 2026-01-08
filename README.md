# Reef-Watch Cold Chain Monitor

Reef-Watch is an offline-first web application designed for monitoring temperature-sensitive logistics. It features real-time dashboards, alerts, and cryptographic data integrity verification.

## Features

*   **Real-time Dashboard**: Monitor temperature and humidity across multiple zones.
*   **Offline-First**: Functionality continues without internet; data syncs automatically when online.
*   **Data Integrity**: Blockchain-lite hash chaining ensures logs cannot be tampered with.
*   **Role-Based Access**: Admin, Operator, and Viewer roles.
*   **Alert System**: Configurable thresholds with email/SMS notifications (simulated).

## Technology Stack

*   **Frontend**: React 18, TypeScript, Tailwind CSS
*   **Storage**: IndexedDB (via native API)
*   **Charts**: Recharts
*   **Icons**: Lucide React
*   **Build Tool**: Vite (implied by file structure)

## Setup & Installation

1.  Clone the repository.
2.  Install dependencies: `npm install`
3.  Run development server: `npm run dev`
4.  Build for production: `npm run build`

## Docker Deployment

To build and run the container:

```bash
docker build -t reef-watch .
docker run -p 8080:80 reef-watch
```

## Testing

Access the **Settings > System Health** tab within the application to run runtime integration tests and diagnostics for Database, Storage, and Network connectivity.

## Documentation

A built-in User Guide is available at `/help` within the application after logging in.
