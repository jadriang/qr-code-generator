import { Component } from 'react'
import type { ErrorInfo, ReactNode } from 'react'

interface ErrorBoundaryProps {
  children: ReactNode
}

interface ErrorBoundaryState {
  error: Error | null
}

// Catches render errors (e.g. from QRCodeStyling) so the app shows a recovery
// message instead of a blank screen.
export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Unhandled error in QR Generator:', error, info)
  }

  handleReset = () => {
    this.setState({ error: null })
  }

  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-gray-100 dark:bg-gray-950 px-6 text-center">
          <h1 className="text-lg font-bold text-gray-900 dark:text-white">Something went wrong</h1>
          <p className="text-sm text-gray-600 dark:text-gray-400 max-w-md">
            The QR generator hit an unexpected error. Your data is safe — try resetting, or reload the page.
          </p>
          <button
            onClick={this.handleReset}
            className="px-4 py-2 text-sm font-medium rounded-xl bg-indigo-500 text-white hover:bg-indigo-600 transition-colors"
          >
            Reset
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
