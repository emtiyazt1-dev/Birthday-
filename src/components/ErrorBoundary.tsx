import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    let message = error.message || 'Something went wrong.';
    try {
      const parsed = JSON.parse(message) as { error?: string; operationType?: string; path?: string | null };
      if (parsed && typeof parsed.error === 'string') {
        message = parsed.path
          ? `${parsed.error} (${parsed.operationType ?? 'operation'} on ${parsed.path})`
          : parsed.error;
      }
    } catch {
      // Plain error message
    }
    return { hasError: true, message };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('ErrorBoundary caught:', error, info.componentStack);
  }

  render(): ReactNode {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="min-h-screen bg-[#22101f] text-[#f7f0ee] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-[#2f172b] border border-[#f0ac3c]/25 rounded-2xl p-7 text-center space-y-4">
          <h1 className="font-display text-2xl text-[#f7f0ee]">A small pause</h1>
          <p className="text-sm text-[#f7f0ee]/75 leading-relaxed">{this.state.message}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-full bg-[#f0ac3c] text-[#22101f] text-sm font-semibold hover:bg-[#f6c978] transition-colors cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            Reload
          </button>
        </div>
      </div>
    );
  }
}
