# Testing Guide

This directory contains test utilities and setup files for the Shelter PR frontend application.

## Test Structure

Tests are co-located with their source files:
- **Redux slices**: `src/store/*.test.ts`
- **API services**: `src/services/api/*.test.ts`
- **UI components**: `src/components/**/*.test.tsx`
- **Page components**: `src/pages/**/*.test.tsx`

## Running Tests

```bash
# Run tests in watch mode
npm test

# Run tests once
npm run test:run

# Run tests with UI
npm run test:ui

# Run tests with coverage
npm run test:coverage
```

## Test Utilities

### `renderWithProviders`

Helper function to render React components with Redux Provider:

```tsx
import { renderWithProviders } from '../../__tests__/utils'

const { store } = renderWithProviders(<Component />, {
  preloadedState: {
    user: { user: mockUser, isAuthenticated: true },
  },
})
```

### Test Store

Create a test store with custom initial state:

```tsx
import { createTestStore } from '../../__tests__/utils'

const store = createTestStore({
  user: { user: mockUser },
  navigation: { currentPage: 'home' },
})
```

## Writing Tests

### Redux Slice Tests

Test actions and reducers:

```tsx
import { describe, it, expect } from 'vitest'
import reducer, { setPage } from './navigationSlice'

describe('navigationSlice', () => {
  it('should handle setPage', () => {
    const state = reducer(initialState, setPage('home'))
    expect(state.currentPage).toBe('home')
  })
})
```

### Component Tests

Test component rendering and interactions:

```tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Button } from './Button'

describe('Button', () => {
  it('should call onClick when clicked', async () => {
    const handleClick = vi.fn()
    const user = userEvent.setup()
    
    render(<Button onClick={handleClick}>Click me</Button>)
    await user.click(screen.getByText('Click me'))
    
    expect(handleClick).toHaveBeenCalled()
  })
})
```

### API Service Tests

Test API functions with mocked data:

```tsx
import { describe, it, expect, vi } from 'vitest'
import { login } from './auth'

describe('auth API', () => {
  it('should login successfully', async () => {
    vi.useFakeTimers()
    const result = await login({ email: 'test@example.com', password: 'pass' })
    expect(result.success).toBe(true)
  })
})
```

## Mocking

### localStorage/sessionStorage

Already mocked in `setup.ts`. Use `vi.fn()` to customize behavior:

```tsx
localStorageMock.getItem.mockReturnValue('value')
```

### Timers

Use Vitest's fake timers for async operations:

```tsx
vi.useFakeTimers()
const promise = asyncFunction()
await vi.runAllTimersAsync()
const result = await promise
```

## Best Practices

1. **Test behavior, not implementation** - Focus on what the component does, not how
2. **Use descriptive test names** - "should do X when Y" format
3. **Keep tests isolated** - Each test should be independent
4. **Mock external dependencies** - API calls, localStorage, etc.
5. **Test user interactions** - Use `@testing-library/user-event` for realistic interactions

