import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { AuthProvider, PortfolioProvider } from './context'
import App from './App'

describe('App', () => {
  it('renders StockTracker heading on auth page', () => {
    render(
      <MemoryRouter initialEntries={['/auth']}>
        <AuthProvider>
          <PortfolioProvider>
            <App />
          </PortfolioProvider>
        </AuthProvider>
      </MemoryRouter>
    )
    expect(screen.getByText('StockTracker')).toBeInTheDocument()
  })
})
