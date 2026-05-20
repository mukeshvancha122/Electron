import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Home } from './Home'
import { renderWithProviders } from '../../__tests__/utils'

// Mock child components to focus on Home component logic
vi.mock('../PitchGeneration', () => ({
  PitchGeneration: () => <div>Pitch Generation Page</div>,
}))

vi.mock('../Profile', () => ({
  Profile: () => <div>Profile Page</div>,
}))


vi.mock('../EditorialReviewHub', () => ({
  EditorialReviewHub: () => <div>Editorial Review Hub Page</div>,
}))

vi.mock('../../components/DashboardTour', () => ({
  DashboardTour: ({ isOpen }: { isOpen: boolean }) => (
    <div data-testid="dashboard-tour">{isOpen ? 'Tour Open' : 'Tour Closed'}</div>
  ),
}))

describe('Home', () => {
  it('should render Sidebar', () => {
    renderWithProviders(<Home />)
    // Sidebar should be rendered (check for sidebar class)
    const sidebar = document.querySelector('.sidebar')
    expect(sidebar).toBeInTheDocument()
  })

  it('should render Pitch Generation page by default', () => {
    renderWithProviders(<Home />, {
      preloadedState: {
        navigation: { currentPage: 'pitch-generation' },
      },
    })
    
    expect(screen.getByText('Pitch Generation Page')).toBeInTheDocument()
  })

  it('should render Editorial Review Hub page when selected', () => {
    renderWithProviders(<Home />, {
      preloadedState: {
        navigation: { currentPage: 'editorial-review-hub' },
      },
    })
    
    expect(screen.getByText('Editorial Review Hub Page')).toBeInTheDocument()
  })

  it('should render Profile page when selected', () => {
    renderWithProviders(<Home />, {
      preloadedState: {
        navigation: { currentPage: 'profile' },
      },
    })
    
    expect(screen.getByText('Profile Page')).toBeInTheDocument()
  })

  it('should render DashboardTour component', () => {
    renderWithProviders(<Home />)
    
    const tour = screen.getByTestId('dashboard-tour')
    expect(tour).toBeInTheDocument()
  })

  it('should have home-page-content container', () => {
    const { container } = renderWithProviders(<Home />)
    
    const contentContainer = container.querySelector('.home-page-content')
    expect(contentContainer).toBeInTheDocument()
  })
})

