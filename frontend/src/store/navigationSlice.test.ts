import { describe, it, expect, beforeEach, vi } from 'vitest'
import navigationReducer, { setPage } from './navigationSlice'
import type { Page } from './navigationSlice'

describe('navigationSlice', () => {
  const initialState = {
    currentPage: 'pitch-generation' as Page,
  }

  beforeEach(() => {
    // Reset state before each test
  })

  it('should return the initial state', () => {
    expect(navigationReducer(undefined, { type: 'unknown' })).toEqual({
      currentPage: 'pitch-generation',
    })
  })

  it('should handle setPage action', () => {
    const previousState = initialState
    const newPage: Page = 'client-profiles'

    expect(navigationReducer(previousState, setPage(newPage))).toEqual({
      currentPage: 'client-profiles',
    })
  })

  it('should handle setPage to client-profiles', () => {
    const previousState = initialState
    const newPage: Page = 'client-profiles'

    expect(navigationReducer(previousState, setPage(newPage))).toEqual({
      currentPage: 'client-profiles',
    })
  })

  it('should handle setPage to editorial-review-hub', () => {
    const previousState = initialState
    const newPage: Page = 'editorial-review-hub'

    expect(navigationReducer(previousState, setPage(newPage))).toEqual({
      currentPage: 'editorial-review-hub',
    })
  })

  it('should handle setPage to home', () => {
    const previousState = { currentPage: 'pitch-generation' as Page }
    const newPage: Page = 'home'

    expect(navigationReducer(previousState, setPage(newPage))).toEqual({
      currentPage: 'home',
    })
  })

  it('should handle multiple page changes', () => {
    let state = initialState

    state = navigationReducer(state, setPage('client-profiles'))
    expect(state.currentPage).toBe('client-profiles')

    state = navigationReducer(state, setPage('pitch-history'))
    expect(state.currentPage).toBe('pitch-history')

    state = navigationReducer(state, setPage('home'))
    expect(state.currentPage).toBe('home')
  })
})

