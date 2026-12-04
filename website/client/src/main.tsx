import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Component, StrictMode, type ErrorInfo, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "./theme.css";

class RootErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error?.message || "Unexpected application error." };
  }

  override componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Error captured by UI boundary for safe user recovery.
  }

  override render() {
    if (this.state.hasError) {
      return (
        <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-6 py-16 text-center text-[#f4f7fa]">
          <p className="font-mono text-xs tracking-widest text-[#d4af37] uppercase">
            UniEraX Recovery
          </p>
          <h1 className="mt-3 text-2xl font-bold">Something interrupted rendering</h1>
          <p className="mt-3 text-sm text-[#cbd5e1]">{this.state.message}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 rounded-xl bg-[#d4af37] px-5 py-2.5 text-sm font-bold text-[#080a0f]"
          >
            Reload UniEraX
          </button>
        </main>
      );
    }
    return this.props.children;
  }
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 15_000,
      retry: 1,
    },
  },
});

const rootEl = document.querySelector<HTMLElement>("[data-generated-space-root]");
if (!rootEl) {
  throw new Error("missing generated space root element");
}

createRoot(rootEl).render(
  <StrictMode>
    <RootErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <div className="hatch-space-root" data-hatch-space-root>
          <App />
        </div>
      </QueryClientProvider>
    </RootErrorBoundary>
  </StrictMode>,
);
