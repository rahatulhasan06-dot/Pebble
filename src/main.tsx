import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return {
      hasError: true,
      message: error instanceof Error ? error.message : String(error),
    };
  }

  componentDidCatch(error: unknown) {
    console.error('[Pebble] Uncaught render error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="min-h-screen bg-[#FFF8F3] text-[#30251F] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-[24px] bg-[#FFFFFF] border border-[#EBD6C8] p-6 space-y-4 shadow-sm">
            <h1 className="font-heading font-bold text-[20px] text-[#30251F]">
              Unable to render workspace
            </h1>
            <p className="text-[13px] text-[#6E584E] leading-relaxed">
              An unexpected error occurred while starting Pebble Studio.
            </p>
            {this.state.message && (
              <pre className="p-3 rounded-[12px] bg-[#FFF2E9] border border-[#EBD6C8] text-[12px] font-mono text-[#783D28] overflow-x-auto whitespace-pre-wrap break-words">
                {this.state.message}
              </pre>
            )}
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full py-2.5 px-4 rounded-[12px] bg-[#F47F55] hover:bg-[#DF6842] text-[#30251F] font-semibold text-[14px]"
            >
              Reload page
            </button>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}

document.getElementById('pebble-boot-fallback')?.remove();

createRoot(document.getElementById('root')!).render(
  <AppErrorBoundary>
    <App />
  </AppErrorBoundary>
);
