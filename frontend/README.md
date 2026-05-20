# Shelter PR - Electron App

An Electron application built with React and TypeScript.

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

```bash
npm install
```

### Environment Variables

The app uses environment variables for configuration. Create a `.env` file in the `frontend` directory (or copy from `.env.example`):

```bash
cp .env.example .env
```

Available environment files:
- `.env.example` - Template with all available variables
- `.env.development` - Development defaults (committed to repo)
- `.env.production` - Production defaults (committed to repo)
- `.env` - Local overrides (gitignored, create this for local development)

**Available Environment Variables:**
- `VITE_DEV_SERVER_URL` - Vite dev server URL (default: `http://localhost:5173`)
- `NODE_ENV` - Environment mode (`development` or `production`)

The environment variables are automatically loaded by the Electron main process using `dotenv`.

## Running the Application

### Development Mode

Run the app in development mode with hot-reload and dev tools:

```bash
npm run electron:dev
```

This command will:
1. Compile the Electron main process TypeScript files
2. Start the Vite dev server for the React app (with HMR)
3. Launch Electron when the dev server is ready
4. Automatically open DevTools for debugging

**Development Features:**
- Hot Module Replacement (HMR) for React components
- DevTools enabled by default
- Source maps for debugging
- Fast refresh on file changes
- Uses `.env.development` or `.env` for configuration

**Environment Setup:**
- The app automatically loads `.env.development` file
- You can override with a local `.env` file (gitignored)
- Default dev server URL: `http://localhost:5173`

### Production Mode

#### Building for Production

Build the application for production:

```bash
npm run build
```

This will:
1. Compile TypeScript files (both React and Electron)
2. Build the React app with optimizations
3. Package the Electron app using electron-builder

**Production Build Steps:**
```bash
# Step 1: Build Electron main process
npm run build:main

# Step 2: Build React renderer
npm run build:renderer

# Step 3: Package the app (optional, included in npm run build)
npm run electron:pack
```

#### Running Production Build Locally

After building, you can test the production build:

```bash
# Build the app first
npm run electron:build

# Then run the packaged app
# On macOS:
open release/mac/Shelter\ PR.app

# Or run directly with Electron
NODE_ENV=production electron .
```

**Production Features:**
- Optimized and minified code
- No DevTools (unless explicitly enabled)
- Uses `.env.production` for configuration
- Packaged as a distributable application

#### Environment Configuration for Production

Set `NODE_ENV=production` to use production environment:

```bash
# Using environment variable
NODE_ENV=production npm run build

# Or set in .env.production file
NODE_ENV=production
```

**Production Environment Files:**
- Uses `.env.production` by default
- Can be overridden with `.env` file
- Environment variables are bundled at build time

### Environment-Specific Commands

| Command | Environment | Description |
|---------|------------|-------------|
| `npm run electron:dev` | Development | Run with dev server and HMR |
| `npm run build` | Production | Build and package the app |
| `npm run electron:build` | Production | Build only (no packaging) |
| `npm run electron:pack` | Production | Build and package |

### Switching Between Environments

1. **Development Mode:**
   ```bash
   # Uses .env.development or .env
   npm run electron:dev
   ```

2. **Production Mode:**
   ```bash
   # Uses .env.production or .env
   NODE_ENV=production npm run build
   ```

3. **Custom Environment:**
   ```bash
   # Create .env file with custom values
   cp .env.example .env
   # Edit .env with your settings
   # Then run normally
   npm run electron:dev
   ```

### Available Scripts

**Development Scripts:**
- `npm run dev` - Start Vite dev server only (for React development)
- `npm run electron:dev` - Run full app in development mode (compiles Electron + starts dev server + launches Electron)
- `npm run build:main` - Compile Electron main process TypeScript files only

**Production Scripts:**
- `npm run build` - Full production build (compiles TypeScript + builds React + packages app)
- `npm run build:renderer` - Build React app only (production optimized)
- `npm run electron:build` - Build Electron app (compiles main process + builds renderer, no packaging)
- `npm run electron:pack` - Build and package the app for distribution

**Utility Scripts:**
- `npm run preview` - Preview the built React app (Vite preview server)

## Project Structure

```
frontend/
├── electron/          # Electron main process files
│   ├── main.ts       # Main Electron process
│   ├── preload.ts    # Preload script for secure IPC
│   └── env.ts        # Environment variable configuration
├── src/              # React application source
│   ├── App.tsx       # Main React component
│   ├── App.css       # App styles
│   ├── main.tsx      # React entry point
│   └── index.css     # Global styles
├── dist/             # Built React app (generated)
├── dist-electron/    # Built Electron files (generated)
├── index.html        # HTML template
├── package.json      # Dependencies and scripts
├── tsconfig.json     # TypeScript config for React
├── tsconfig.electron.json  # TypeScript config for Electron
└── vite.config.ts    # Vite configuration
```

## Technologies

- **Electron** - Desktop app framework
- **React** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **electron-builder** - App packaging
- **dotenv** - Environment variable management

## License

MIT

