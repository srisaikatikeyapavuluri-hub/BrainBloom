import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertCircle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): State {
    let readable = 'Something unexpected happened. Please reload the page and try again.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string };
      if (parsed && typeof parsed.error === 'string') {
        readable = parsed.error;
      }
    } catch {
      if (error.message && error.message.length < 240) {
        readable = error.message;
      }
    }
    return { hasError: true, message: readable };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, info.componentStack);
  }

  handleReload = () => {
    this.setState({ hasError: false, message: '' });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <main className="min-h-screen bg-[#F3F5FF] flex items-center justify-center px-6 py-12">
          <div className="w-full max-w-md bg-white border border-[#DCE1F7] rounded-2xl p-8 text-center shadow-card">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <AlertCircle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="text-xl font-bold text-[#183B73]">Unable to display this page</h1>
            <p className="mt-2 text-sm text-[#1E293B]/80 leading-relaxed">{this.state.message}</p>
            <button
              type="button"
              onClick={this.handleReload}
              className="mt-6 inline-flex items-center justify-center gap-2 rounded-lg bg-[#3159C9] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#183B73] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7955C7] whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reload Portal
            </button>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
