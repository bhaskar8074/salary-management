import { render, screen } from '@testing-library/react'

import App from './App'

describe('App', () => {
  it('renders shadcn Button smoke test', () => {
    render(<App />)
    expect(
      screen.getByRole('button', { name: /shadcn button/i }),
    ).toBeInTheDocument()
  })
})
