import { app, BrowserWindow } from 'electron'
import { join } from 'path'
import './env' // Load environment variables
import { env } from './env'

function getBasePath(): string {
  if (app.isPackaged) {
    return app.getAppPath()
  }
  return process.cwd()
}

const basePath = getBasePath()
const isDev = !app.isPackaged

process.env.DIST = join(basePath, isDev ? 'dist' : 'dist')
process.env.VITE_PUBLIC = app.isPackaged
  ? process.env.DIST
  : join(basePath, 'public')

let win: BrowserWindow | null = null

// Preload script - after compilation it's in dist-electron/
const preload = join(basePath, 'dist-electron/preload.js')

// Dev server URL - use env configuration
const url = env.VITE_DEV_SERVER_URL || (isDev ? 'http://localhost:5173' : undefined)

function createWindow() {
  win = new BrowserWindow({
    icon: join(process.env.VITE_PUBLIC || basePath, 'favicon.ico'),
    webPreferences: {
      preload,
      nodeIntegration: false,
      contextIsolation: true,
    },
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
  })

  // Test active push message to Renderer-process.
  win.webContents.on('did-finish-load', () => {
    win?.webContents.send('main-process-message', new Date().toLocaleString())
  })

  if (url && isDev) {
    win.loadURL(url)
    // Open devTool if the app is not packaged
    win.webContents.openDevTools()
  } else {
    win.loadFile(join(process.env.DIST || basePath, 'index.html'))
  }
}

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
    win = null
  }
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})

app.whenReady().then(createWindow)
