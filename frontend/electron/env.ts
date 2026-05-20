import { config } from 'dotenv'
import { join } from 'path'
import { app } from 'electron'

function getProjectRoot(): string {
  if (app.isPackaged) {
    return app.getAppPath()
  }
  return process.cwd()
}

const projectRoot = getProjectRoot()

const nodeEnv = process.env.NODE_ENV || 'development'
const envFile = nodeEnv === 'production' 
  ? '.env.production' 
  : '.env.development'

config({ path: join(projectRoot, envFile) }) // Environment-specific
config({ path: join(projectRoot, '.env') }) // Local override (gitignored)

export const env = {
  NODE_ENV: nodeEnv,
  VITE_DEV_SERVER_URL: process.env.VITE_DEV_SERVER_URL || 'http://localhost:5173',
} as const

