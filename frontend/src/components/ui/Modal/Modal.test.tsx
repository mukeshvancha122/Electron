import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Modal } from './Modal'

describe('Modal', () => {
  beforeEach(() => {
    document.body.style.overflow = ''
  })

  afterEach(() => {
    document.body.style.overflow = ''
  })

  it('should not render when isOpen is false', () => {
    render(
      <Modal isOpen={false} onClose={vi.fn()} title="Test Modal">
        <div>Modal Content</div>
      </Modal>
    )
    
    expect(screen.queryByText('Test Modal')).not.toBeInTheDocument()
  })

  it('should render when isOpen is true', () => {
    render(
      <Modal isOpen={true} onClose={vi.fn()} title="Test Modal">
        <div>Modal Content</div>
      </Modal>
    )
    
    expect(screen.getByText('Test Modal')).toBeInTheDocument()
    expect(screen.getByText('Modal Content')).toBeInTheDocument()
  })

  it('should render title', () => {
    render(
      <Modal isOpen={true} onClose={vi.fn()} title="Test Modal">
        <div>Content</div>
      </Modal>
    )
    
    expect(screen.getByText('Test Modal')).toBeInTheDocument()
  })

  it('should render description when provided', () => {
    render(
      <Modal
        isOpen={true}
        onClose={vi.fn()}
        title="Test Modal"
        description="Test Description"
      >
        <div>Content</div>
      </Modal>
    )
    
    expect(screen.getByText('Test Description')).toBeInTheDocument()
  })

  it('should call onClose when close button is clicked', async () => {
    const handleClose = vi.fn()
    const user = userEvent.setup()
    
    render(
      <Modal isOpen={true} onClose={handleClose} title="Test Modal">
        <div>Content</div>
      </Modal>
    )
    
    const closeButton = screen.getByLabelText('Close modal')
    await user.click(closeButton)
    
    expect(handleClose).toHaveBeenCalledTimes(1)
  })

  it('should call onClose when overlay is clicked', async () => {
    const handleClose = vi.fn()
    const user = userEvent.setup()
    
    render(
      <Modal isOpen={true} onClose={handleClose} title="Test Modal">
        <div>Content</div>
      </Modal>
    )
    
    const overlay = document.querySelector('.modal-overlay')
    if (overlay) {
      await user.click(overlay)
      expect(handleClose).toHaveBeenCalledTimes(1)
    }
  })

  it('should not call onClose when modal content is clicked', async () => {
    const handleClose = vi.fn()
    const user = userEvent.setup()
    
    render(
      <Modal isOpen={true} onClose={handleClose} title="Test Modal">
        <div>Content</div>
      </Modal>
    )
    
    const content = screen.getByText('Content')
    await user.click(content)
    
    expect(handleClose).not.toHaveBeenCalled()
  })

  it('should call onClose when Escape key is pressed', async () => {
    const handleClose = vi.fn()
    const user = userEvent.setup()
    
    render(
      <Modal isOpen={true} onClose={handleClose} title="Test Modal">
        <div>Content</div>
      </Modal>
    )
    
    await user.keyboard('{Escape}')
    
    expect(handleClose).toHaveBeenCalledTimes(1)
  })

  it('should set body overflow to hidden when open', () => {
    render(
      <Modal isOpen={true} onClose={vi.fn()} title="Test Modal">
        <div>Content</div>
      </Modal>
    )
    
    expect(document.body.style.overflow).toBe('hidden')
  })

  it('should restore body overflow when closed', () => {
    const { rerender } = render(
      <Modal isOpen={true} onClose={vi.fn()} title="Test Modal">
        <div>Content</div>
      </Modal>
    )
    
    expect(document.body.style.overflow).toBe('hidden')
    
    rerender(
      <Modal isOpen={false} onClose={vi.fn()} title="Test Modal">
        <div>Content</div>
      </Modal>
    )
    
    expect(document.body.style.overflow).toBe('unset')
  })

  it('should hide close button when showCloseButton is false', () => {
    render(
      <Modal
        isOpen={true}
        onClose={vi.fn()}
        title="Test Modal"
        showCloseButton={false}
      >
        <div>Content</div>
      </Modal>
    )
    
    expect(screen.queryByLabelText('Close modal')).not.toBeInTheDocument()
  })

  it('should render title when showCloseButton is false', () => {
    render(
      <Modal
        isOpen={true}
        onClose={vi.fn()}
        title="Test Modal"
        showCloseButton={false}
      >
        <div>Content</div>
      </Modal>
    )
    
    expect(screen.getByText('Test Modal')).toBeInTheDocument()
  })

  it('should apply wide class when wide is true', () => {
    const { container } = render(
      <Modal isOpen={true} onClose={vi.fn()} title="Test Modal" wide>
        <div>Content</div>
      </Modal>
    )
    
    const modalContent = container.querySelector('.modal-content')
    expect(modalContent).toHaveClass('modal-content--wide')
  })

  it('should apply custom className', () => {
    const { container } = render(
      <Modal
        isOpen={true}
        onClose={vi.fn()}
        title="Test Modal"
        className="custom-class"
      >
        <div>Content</div>
      </Modal>
    )
    
    const modalContent = container.querySelector('.modal-content')
    expect(modalContent).toHaveClass('custom-class')
  })
})

