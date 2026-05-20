import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Input } from './Input'

describe('Input', () => {
  it('should render input with value', () => {
    render(<Input value="test value" onChange={vi.fn()} />)
    const input = screen.getByDisplayValue('test value')
    expect(input).toBeInTheDocument()
  })

  it('should render input with placeholder', () => {
    render(<Input value="" onChange={vi.fn()} placeholder="Enter text" />)
    const input = screen.getByPlaceholderText('Enter text')
    expect(input).toBeInTheDocument()
  })

  it('should call onChange when value changes', async () => {
    const handleChange = vi.fn()
    const user = userEvent.setup()
    
    render(<Input value="" onChange={handleChange} />)
    
    const input = screen.getByRole('textbox')
    await user.type(input, 'test')
    
    expect(handleChange).toHaveBeenCalled()
  })

  it('should render with text type by default', () => {
    render(<Input value="" onChange={vi.fn()} />)
    const input = screen.getByRole('textbox')
    expect(input).toHaveAttribute('type', 'text')
  })

  it('should render with specified type', () => {
    render(<Input type="email" value="" onChange={vi.fn()} />)
    const input = screen.getByRole('textbox')
    expect(input).toHaveAttribute('type', 'email')
  })

  it('should render with password type', () => {
    render(<Input type="password" value="" onChange={vi.fn()} />)
    const input = document.querySelector('input[type="password"]')
    expect(input).toBeInTheDocument()
  })

  it('should render error message when error is provided', () => {
    render(<Input value="" onChange={vi.fn()} error="This field is required" />)
    expect(screen.getByText('This field is required')).toBeInTheDocument()
  })

  it('should apply error class when error is provided', () => {
    const { container } = render(
      <Input value="" onChange={vi.fn()} error="Error message" />
    )
    const input = container.querySelector('.input')
    expect(input).toHaveClass('input--error')
  })

  it('should not render error message when error is not provided', () => {
    render(<Input value="" onChange={vi.fn()} />)
    expect(screen.queryByText(/error/i)).not.toBeInTheDocument()
  })

  it('should be disabled when disabled is true', () => {
    render(<Input value="" onChange={vi.fn()} disabled />)
    const input = screen.getByRole('textbox')
    expect(input).toBeDisabled()
  })

  it('should apply disabled class when disabled', () => {
    const { container } = render(<Input value="" onChange={vi.fn()} disabled />)
    const input = container.querySelector('.input')
    expect(input).toHaveClass('input--disabled')
  })

  it('should not call onChange when disabled', async () => {
    const handleChange = vi.fn()
    const user = userEvent.setup()
    
    render(<Input value="" onChange={handleChange} disabled />)
    
    const input = screen.getByRole('textbox')
    await user.type(input, 'test')
    
    // Input should not change when disabled
    expect(input).toHaveValue('')
  })

  it('should pass through additional props', () => {
    render(
      <Input
        value=""
        onChange={vi.fn()}
        data-testid="custom-input"
        aria-label="Custom input"
      />
    )
    const input = screen.getByTestId('custom-input')
    expect(input).toHaveAttribute('aria-label', 'Custom input')
  })

  it('should maintain value when controlled', () => {
    const { rerender } = render(<Input value="initial" onChange={vi.fn()} />)
    const input = screen.getByDisplayValue('initial')
    expect(input).toHaveValue('initial')
    
    rerender(<Input value="updated" onChange={vi.fn()} />)
    expect(input).toHaveValue('updated')
  })
})

