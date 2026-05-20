import React from 'react'
import { Provider } from 'react-redux'
import { store, RootState } from './store/store'
import { useAppSelector } from './store/hooks'
import { Login } from './pages/Login'
import { Home } from './pages/Home'
import './App.css'

// Extend Window interface for TypeScript
declare global {
  interface Window {
    electronAPI?: {
      platform: string
    }
    ipcRenderer?: {
      on: (channel: string, func: (...args: any[]) => void) => void
      off: (channel: string, func: (...args: any[]) => void) => void
      send: (channel: string, ...args: any[]) => void
      invoke: (channel: string, ...args: any[]) => Promise<any>
    }
  }
}

const AppContent: React.FC = () => {
  const isAuthenticated = useAppSelector((state: RootState) => state.user.isAuthenticated)

  return (
    <div className="App">
      {isAuthenticated ? (
        <Home />
      ) : (
        <Login />
      )}
    </div>
  )
}

const App: React.FC = () => {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  )
}

export default App

