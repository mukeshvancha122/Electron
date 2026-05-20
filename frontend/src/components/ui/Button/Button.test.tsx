import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Button } from './Button'

describe('Button', () => {
  it('should render button with children', () => {
    render(<Button>Click me</Button>)
    expect(screen.getByText('Click me')).toBeInTheDocument()
  })

  it('should call onClick when clicked', async () => {
    const handleClick = vi.fn()
    const user = userEvent.setup()
    
    render(<Button onClick={handleClick}>Click me</Button>)
    
    const button = screen.getByText('Click me')
    await user.click(button)
    
    expect(handleClick).toHaveBeenCalledTimes(1)
  })

  it('should not call onClick when disabled', async () => {
    const handleClick = vi.fn()
    const user = userEvent.setup()
    
    render(<Button onClick={handleClick} disabled>Click me</Button>)
    
    const button = screen.getByText('Click me')
    await user.click(button)
    
    expect(handleClick).not.toHaveBeenCalled()
  })

  it('should render with primary variant by default', () => {
    const { container } = render(<Button>Click me</Button>)
    const button = container.querySelector('.btn')
    expect(button).toHaveClass('btn--primary')
  })

  it('should render with secondary variant', () => {
    const { container } = render(<Button variant="secondary">Click me</Button>)
    const button = container.querySelector('.btn')
    expect(button).toHaveClass('btn--secondary')
  })

  it('should render with social variant', () => {
    const { container } = render(<Button variant="social">Click me</Button>)
    const button = container.querySelector('.btn')
    expect(button).toHaveClass('btn--social')
  })

  it('should render with fullWidth class when fullWidth is true', () => {
    const { container } = render(<Button fullWidth>Click me</Button>)
    const button = container.querySelector('.btn')
    expect(button).toHaveClass('btn--full-width')
  })

  it('should render with disabled class when disabled', () => {
    const { container } = render(<Button disabled>Click me</Button>)
    const button = container.querySelector('.btn')
    expect(button).toHaveClass('btn--disabled')
  })

  it('should render icon when provided', () => {
    const icon = <span data-testid="icon">Icon</span>
    render(<Button icon={icon}>Click me</Button>)
    
    expect(screen.getByTestId('icon')).toBeInTheDocument()
  })

  it('should have correct type attribute', () => {
    render(<Button type="submit">Submit</Button>)
    const button = screen.getByText('Submit')
    expect(button).toHaveAttribute('type', 'submit')
  })

  it('should have button type by default', () => {
    render(<Button>Click me</Button>)
    const button = screen.getByText('Click me')
    expect(button).toHaveAttribute('type', 'button')
  })

  it('should pass through additional props', () => {
    render(<Button data-testid="custom-button" aria-label="Custom">Click me</Button>)
    const button = screen.getByTestId('custom-button')
    expect(button).toHaveAttribute('aria-label', 'Custom')
  })
})

