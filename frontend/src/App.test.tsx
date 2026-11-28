import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import './i18n'
import App from './App'

describe('App', () => {
  it('renders without crashing', () => {
    render(<App />)

    expect(screen.getByRole('main')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument()
  })
})
