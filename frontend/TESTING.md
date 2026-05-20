# Testing Documentation

## Overview

This project uses **Vitest** as the test runner with **React Testing Library** for component testing. All tests are written in TypeScript and follow best practices for testing React applications.

## Test Coverage

### High Priority Tests (Completed)

#### Redux Slices
- `src/store/navigationSlice.test.ts` - Tests navigation state management
- `src/store/userSlice.test.ts` - Tests user authentication state management

#### API Services
- `src/services/api/auth.test.ts` - Tests authentication API functions
  - Email checking
  - Login/logout
  - Signup
  - Social login
  - OTP request/verification
- `src/services/api/pitch.test.ts` - Tests pitch generation API functions
  - Client fetching
  - Model execution
  - Draft management
  - Media opportunity saving

### Medium Priority Tests (Completed)

#### UI Components
- `src/components/ui/Button/Button.test.tsx` - Button component tests
- `src/components/ui/Modal/Modal.test.tsx` - Modal component tests
- `src/components/ui/Input/Input.test.tsx` - Input component tests

#### Complex Components
- `src/components/Sidebar/Sidebar.test.tsx` - Sidebar navigation tests

### Lower Priority Tests (Completed)

#### Page Components (Integration Tests)
- `src/pages/Home/Home.test.tsx` - Home page integration tests
- `src/pages/Login/Login.test.tsx` - Login page integration tests

## Running Tests

```bash
npm test

# Run tests once
npm run test:run

# Run tests with interactive UI
npm run test:ui

# Run tests with coverage report
npm run test:coverage
```

## Test Structure

```
frontend/
├── src/
│   ├── __tests__/
│   │   ├── setup.ts          # Test setup and global mocks
│   │   ├── utils.tsx         # Test utilities (renderWithProviders, etc.)
│   │   └── README.md         # Testing guide
│   ├── store/
│   │   ├── navigationSlice.test.ts
│   │   └── userSlice.test.ts
│   ├── services/
│   │   └── api/
│   │       ├── auth.test.ts
│   │       └── pitch.test.ts
│   ├── components/
│   │   ├── ui/
│   │   │   ├── Button/
│   │   │   │   └── Button.test.tsx
│   │   │   ├── Modal/
│   │   │   │   └── Modal.test.tsx
│   │   │   └── Input/
│   │   │       └── Input.test.tsx
│   │   └── Sidebar/
│   │       └── Sidebar.test.tsx
│   └── pages/
│       ├── Home/
│       │   └── Home.test.tsx
│       └── Login/
│           └── Login.test.tsx
├── vitest.config.ts          # Vitest configuration
```

## Test Utilities

### `renderWithProviders`

Helper function to render components with Redux Provider:

```tsx
import { renderWithProviders } from '../../__tests__/utils'

const { store } = renderWithProviders(<Component />, {
  preloadedState: {
    user: { user: mockUser, isAuthenticated: true },
    navigation: { currentPage: 'home' },
  },
})
```

### `createTestStore`

Create a test store with custom initial state:

```tsx
import { createTestStore } from '../../__tests__/utils'

const store = createTestStore({
  user: { user: mockUser },
  navigation: { currentPage: 'home' },
})
```

## Writing New Tests

### Example: Testing a Redux Slice

```tsx
import { describe, it, expect } from 'vitest'
import reducer, { setPage } from './navigationSlice'

describe('navigationSlice', () => {
  it('should handle setPage action', () => {
    const initialState = { currentPage: 'home' }
    const state = reducer(initialState, setPage('client-profiles'))
    expect(state.currentPage).toBe('client-profiles')
  })
})
```

### Example: Testing a Component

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

## Mocking

### localStorage/sessionStorage

Already mocked in `setup.ts`. Customize behavior:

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

1. **Test behavior, not implementation** - Focus on what the component does
2. **Use descriptive test names** - "should do X when Y" format
3. **Keep tests isolated** - Each test should be independent
4. **Mock external dependencies** - API calls, localStorage, etc.
5. **Test user interactions** - Use `@testing-library/user-event`

## Coverage Goals

- **High Priority**: 90%+ coverage
- **Medium Priority**: 80%+ coverage
- **Lower Priority**: 70%+ coverage

## Next Steps

To add more tests:

1. **Utility Functions**: Create tests for any utility functions in `src/utils/` (if any)
2. **More Page Components**: Add integration tests for other pages
3. **Component Edge Cases**: Add tests for error states, loading states, etc.
4. **E2E Tests**: Consider adding Playwright or Cypress for end-to-end testing

## Troubleshooting

### Tests not running?

1. Make sure dependencies are installed: `npm install`
2. Check `vitest.config.ts` is configured correctly
3. Verify test files end with `.test.ts` or `.test.tsx`

### Mocking issues?

1. Check `src/__tests__/setup.ts` for global mocks
2. Use `vi.mock()` for module-level mocks
3. Use `vi.fn()` for function mocks

## Resources

- [Vitest Documentation](https://vitest.dev/)
- [React Testing Library](https://testing-library.com/react)
- [Testing Best Practices](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)

