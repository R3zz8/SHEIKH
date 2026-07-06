'use client';

import React, { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback: ReactNode;
}

interface State {
  hasError: boolean;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
    };
  }

  public static getDerivedStateFromError(_: Error): State {
    // Update state so the next render will show the fallback UI.
    return { hasError: true };
  }

  public override componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  public override render() {
    if (this.state.hasError) {
      if (process.env.NODE_ENV === 'development') {
        return (
          <div className="p-4 bg-red-900/20 border border-red-500 rounded-lg text-white m-4">
            <h2 className="text-xl font-bold mb-2">Something went wrong (ErrorBoundary)</h2>
            <p className="text-sm opacity-80">Check the console for more details.</p>
          </div>
        );
      }
      return this.props.fallback;
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
