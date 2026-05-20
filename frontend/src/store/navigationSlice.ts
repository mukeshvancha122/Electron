import { createSlice, PayloadAction } from '@reduxjs/toolkit'

type Page = 'home' | 'pitch-generation' | 'client-profiles' | 'reports-analytics' | 'data-importer' | 'security-status' | 'model-support' | 'help-support' | 'profile' | 'pitch-history' | 'opportunity-tracker' | 'multi-client-workspace' | 'editorial-review-hub' | 'notifications'

interface NavigationState {
  currentPage: Page
}

const initialState: NavigationState = {
  currentPage: 'pitch-generation',
}

const navigationSlice = createSlice({
  name: 'navigation',
  initialState,
  reducers: {
    setPage: (state, action: PayloadAction<Page>) => {
      state.currentPage = action.payload
    },
  },
})

export const { setPage } = navigationSlice.actions
export default navigationSlice.reducer

