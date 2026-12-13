"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";

interface ErrorBoundaryProps {
  children: ReactNode;
  title: string;
  description: string;
  retryLabel: string;
  onRetry?: () => void;
}

interface ErrorBoundaryState {
  error: Error | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Dashboard section failed to render", error, info.componentStack);
  }

  reset = () => {
    this.setState({ error: null });
    this.props.onRetry?.();
  };

  render() {
    if (this.state.error) {
      return (
        <section
          role="alert"
          className="rounded-xl border border-danger/40 bg-surface p-6"
        >
          <h2 className="font-semibold text-ink">{this.props.title}</h2>
          <p className="mt-2 text-sm text-muted">{this.props.description}</p>
          <button
            type="button"
            onClick={this.reset}
            className="mt-4 min-h-11 rounded-lg border border-line px-4 text-sm font-medium text-ink hover:bg-canvas focus-visible:outline"
          >
            {this.props.retryLabel}
          </button>
        </section>
      );
    }

    return this.props.children;
  }
}
