import { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

/**
 * ErrorBoundary Component
 * Catches JavaScript errors anywhere in the child component tree and displays a fallback UI
 * Prevents the entire app from crashing due to unhandled errors
 *
 * @component
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  /**
   * Updates state when an error is caught
   */
  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return {
      hasError: true,
      error,
    };
  }

  /**
   * Logs error information and calls optional error callback
   */
  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    // Log error to console in development
    console.error('Error caught by ErrorBoundary:', error);
    console.error('Error info:', errorInfo);

    // Update state with error info
    this.setState({
      errorInfo,
    });

    // Call optional error callback (for error tracking services like Sentry)
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }

    // In production, you would send this to an error tracking service:
    // Example: Sentry.captureException(error, { extra: errorInfo });
  }

  /**
   * Resets the error boundary state
   */
  handleReset = (): void => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  };

  render(): ReactNode {
    if (this.state.hasError) {
      // Use custom fallback if provided
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Default fallback UI
      return (
        <div className="error-boundary">
          <div className="error-boundary-content">
            <h1>Oops! Something went wrong</h1>
            <p className="error-message">
              We encountered an unexpected error. Please try reloading the page.
            </p>

            {process.env.NODE_ENV === 'development' && this.state.error && (
              <details className="error-details">
                <summary>Error Details (Development Only)</summary>
                <div className="error-stack">
                  <h3>{this.state.error.toString()}</h3>
                  <pre>{this.state.errorInfo?.componentStack}</pre>
                </div>
              </details>
            )}

            <div className="error-actions">
              <button onClick={this.handleReset} className="error-button">
                Try Again
              </button>
              <button
                onClick={() => window.location.reload()}
                className="error-button error-button-secondary"
              >
                Reload Page
              </button>
            </div>
          </div>

          <style>{`
            .error-boundary {
              min-height: 100vh;
              display: flex;
              align-items: center;
              justify-content: center;
              padding: 2rem;
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            }

            .error-boundary-content {
              background: white;
              padding: 3rem;
              border-radius: 12px;
              box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
              max-width: 600px;
              width: 100%;
              text-align: center;
            }

            .error-boundary h1 {
              color: #f44336;
              margin-bottom: 1rem;
              font-size: 2rem;
            }

            .error-message {
              color: #666;
              margin-bottom: 2rem;
              font-size: 1.1rem;
              line-height: 1.6;
            }

            .error-details {
              text-align: left;
              background: #f5f5f5;
              padding: 1rem;
              border-radius: 8px;
              margin-bottom: 2rem;
              border: 1px solid #ddd;
            }

            .error-details summary {
              cursor: pointer;
              font-weight: 600;
              color: #333;
              margin-bottom: 1rem;
            }

            .error-stack {
              margin-top: 1rem;
            }

            .error-stack h3 {
              color: #f44336;
              font-size: 1rem;
              margin-bottom: 0.5rem;
            }

            .error-stack pre {
              background: white;
              padding: 1rem;
              border-radius: 4px;
              overflow-x: auto;
              font-size: 0.85rem;
              line-height: 1.4;
              color: #333;
            }

            .error-actions {
              display: flex;
              gap: 1rem;
              justify-content: center;
            }

            .error-button {
              padding: 0.75rem 2rem;
              border: none;
              border-radius: 8px;
              font-size: 1rem;
              font-weight: 600;
              cursor: pointer;
              transition: all 0.2s;
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              color: white;
            }

            .error-button:hover {
              transform: translateY(-2px);
              box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
            }

            .error-button-secondary {
              background: #666;
            }

            .error-button-secondary:hover {
              background: #555;
              box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
            }

            @media (max-width: 640px) {
              .error-boundary-content {
                padding: 2rem 1.5rem;
              }

              .error-boundary h1 {
                font-size: 1.5rem;
              }

              .error-actions {
                flex-direction: column;
              }

              .error-button {
                width: 100%;
              }
            }
          `}</style>
        </div>
      );
    }

    return this.props.children;
  }
}
