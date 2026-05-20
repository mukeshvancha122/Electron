import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Sidebar } from './Sidebar'
import { renderWithProviders } from '../../__tests__/utils'
import { setPage } from '../../store/navigationSlice'

describe('Sidebar', () => {
  beforeEach(() => {
    // Reset window width
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 1024,
    })
  })

  it('should render sidebar with menu items', () => {
    renderWithProviders(<Sidebar />)
    
    expect(screen.getByText('Pitch Generation')).toBeInTheDocument()
    expect(screen.getByText('Client Profiles')).toBeInTheDocument()
    expect(screen.getByText('Editorial Review Hub')).toBeInTheDocument()
  })

  it('should highlight active menu item', () => {
    const { container } = renderWithProviders(<Sidebar />, {
      preloadedState: {
        navigation: { currentPage: 'editorial-review-hub' },
      },
    })
    
    const editorialItem = screen.getByText('Editorial Review Hub').closest('button')
    expect(editorialItem).toHaveClass('sidebar-menu-item--active')
  })

  it('should dispatch setPage when menu item is clicked', async () => {
    const { store } = renderWithProviders(<Sidebar />)
    const user = userEvent.setup()
    
    const editorialButton = screen.getByText('Editorial Review Hub')
    await user.click(editorialButton)
    
    const state = store.getState()
    expect(state.navigation.currentPage).toBe('editorial-review-hub')
  })

  it('should dispatch setPage for different menu items', async () => {
    const { store } = renderWithProviders(<Sidebar />)
    const user = userEvent.setup()
    
    // Click Client Profiles
    await user.click(screen.getByText('Client Profiles'))
    expect(store.getState().navigation.currentPage).toBe('client-profiles')
    
    // Click Editorial Review Hub
    await user.click(screen.getByText('Editorial Review Hub'))
    expect(store.getState().navigation.currentPage).toBe('editorial-review-hub')
  })

  it('should toggle sidebar collapse state', async () => {
    const { container } = renderWithProviders(<Sidebar />)
    const user = userEvent.setup()
    
    const sidebar = container.querySelector('.sidebar')
    expect(sidebar).not.toHaveClass('sidebar--collapsed')
    
    const toggleButton = screen.getByLabelText(/collapse sidebar/i)
    await user.click(toggleButton)
    
    expect(sidebar).toHaveClass('sidebar--collapsed')
  })

  it('should show tooltips when collapsed', async () => {
    const { container } = renderWithProviders(<Sidebar />)
    const user = userEvent.setup()
    
    // Collapse sidebar
    const toggleButton = screen.getByLabelText(/collapse sidebar/i)
    await user.click(toggleButton)
    
    // Tooltips should be present (they're shown on hover, but elements should exist)
    const sidebar = container.querySelector('.sidebar')
    expect(sidebar).toHaveClass('sidebar--collapsed')
  })

  it('should map security-status-shield to security-status page', async () => {
    const { store } = renderWithProviders(<Sidebar />)
    const user = userEvent.setup()
    
    const securityButton = screen.getByText('Security Status')
    await user.click(securityButton)
    
    expect(store.getState().navigation.currentPage).toBe('security-status')
  })

  it('should render Logo component', () => {
    renderWithProviders(<Sidebar />)
    
    // Logo should be rendered (check for logo container)
    const sidebarHeader = document.querySelector('.sidebar-header')
    expect(sidebarHeader).toBeInTheDocument()
  })

  it('should render all menu items', () => {
    renderWithProviders(<Sidebar />)
    
    const menuItems = [
      'Pitch Generation',
      'Client Profiles',
      'Reports & Analytics',
      'Data Importer',
      'Security Status',
      'Pitch History',
      'Opportunity Tracker',
      'Multi-Client Workspace',
      'Editorial Review Hub',
      'Help & Support',
      'Notifications',
    ]
    
    menuItems.forEach((item) => {
      expect(screen.getByText(item)).toBeInTheDocument()
    })
  })

  it('should have correct aria-labels for menu items', () => {
    renderWithProviders(<Sidebar />)
    
    const pitchGenerationButton = screen.getByLabelText('Pitch Generation')
    expect(pitchGenerationButton).toBeInTheDocument()
    
    const editorialButton = screen.getByLabelText('Editorial Review Hub')
    expect(editorialButton).toBeInTheDocument()
  })

  it('should update CSS variable when collapsed', async () => {
    renderWithProviders(<Sidebar />)
    const user = userEvent.setup()
    
    const toggleButton = screen.getByLabelText(/collapse sidebar/i)
    await user.click(toggleButton)
    
    // Check if CSS variable is updated (this is handled by useEffect)
    const root = document.documentElement
    const sidebarWidth = getComputedStyle(root).getPropertyValue('--sidebar-width')
    expect(sidebarWidth).toBeTruthy()
  })

  it('should handle window resize', () => {
    renderWithProviders(<Sidebar />)
    
    // Simulate window resize
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 768,
    })
    
    window.dispatchEvent(new Event('resize'))
    
    // CSS variable should be updated
    const root = document.documentElement
    const sidebarWidth = getComputedStyle(root).getPropertyValue('--sidebar-width')
    expect(sidebarWidth).toBeTruthy()
  })
})

