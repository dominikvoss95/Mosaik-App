import { Component, type ReactNode } from 'react'
import { de } from '@/content/de'

interface State {
  error: Error | null
}

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  render() {
    if (!this.state.error) return this.props.children
    return (
      <div className="grid h-full place-items-center px-6 text-center">
        <div>
          <h1 className="display text-3xl">{de.appName}</h1>
          <p className="mt-3 text-soft">{de.crash}</p>
          <button className="btn btn-primary mt-6" type="button" onClick={() => window.location.reload()}>
            {de.reload}
          </button>
        </div>
      </div>
    )
  }
}
