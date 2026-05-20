import React from 'react'
import { render } from '@testing-library/react'
import { Provider } from 'react-redux'
import { configureStore } from '@reduxjs/toolkit'
import userReducer from '../store/userSlice'
import navigationReducer from '../store/navigationSlice'

// Helper to create a test store with initial state
export const createTestStore = (initialState?: {
  user?: any
  navigation?: any
}) => {
  return configureStore({
    reducer: {
      user: userReducer,
      navigation: navigationReducer,
    },
    preloadedState: initialState,
  })
}

// Helper to render components with Redux Provider
export const renderWithProviders = (
  ui: React.ReactElement,
  {
    preloadedState,
    store = createTestStore(preloadedState),
    ...renderOptions
  }: any = {}
) => {
  const Wrapper = ({ children }: { children: React.ReactNode }) => {
    return <Provider store={store}>{children}</Provider>
  }

  return { store, ...render(ui, { wrapper: Wrapper, ...renderOptions }) }
}

