# MarketPulse Frontend

React-based frontend application for the MarketPulse retail analytics platform.

## Features

- **Dashboard**: Interactive analytics dashboard with charts
- **Sales Analytics**: Visual sales trends and data insights
- **Inventory Management**: Stock level monitoring and alerts
- **Feedback System**: Customer review management
- **Authentication**: Secure user login and registration
- **Responsive Design**: Optimized for desktop and mobile

## Tech Stack

- **React 19** - Modern UI library with hooks
- **Vite** - Fast build tool and development server
- **React Router DOM** - Client-side routing
- **Chart.js** - Interactive data visualization
- **Axios** - HTTP client for API communication
- **CSS3** - Custom styling and responsive design

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start development server:**
   ```bash
   npm run dev
   ```

3. **Open in browser:**
   Navigate to `http://localhost:5173`

## Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build optimized production bundle
- `npm run preview` - Preview production build locally
- `npm run lint` - Run ESLint code analysis

## API Configuration

The frontend automatically connects to the backend API:
- **Development**: `http://localhost:8000/api`
- **Production**: `/api` (relative URL)

Configuration is handled in `src/api.js` with automatic environment detection.
