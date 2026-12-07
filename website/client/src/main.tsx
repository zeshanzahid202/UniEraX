import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Component, StrictMode, type ErrorInfo, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { api } from "./api";
import { App, preloadAdminView, preloadPageView } from "./App";
import { DIRECT_PAGE_KEYS, preloadQSafeLabsHub } from "./direct-pages";
import { preloadProductDetailSections } from "./site";
import { parseRoutePath } from "./seo";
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

queryClient.setQueryDefaults(["admin-gate"], {
  placeholderData: {
    passcode_set: true,
    reset_pending: false,
    reset_effective_at: 0,
    founder_name: "Zeshan Zahid",
  },
});

const rootEl = document.querySelector<HTMLElement>("[data-generated-space-root]");
if (!rootEl) {
  throw new Error("missing generated space root element");
}

/* Pre-resolve code-split chunks without blocking initial first paint on /admin or /qsafe,
   so React mounts the visible shell immediately while chunks hydrate in parallel. */
function preloadInitialRoute(pathname: string): Promise<unknown> | null {
  if (pathname === "/admin") {
    void preloadAdminView();
    void queryClient.prefetchQuery({
      queryKey: ["admin-gate"],
      queryFn: () => api.getAdminGate({}),
    });
    return null;
  }
  const parsed = parseRoutePath(pathname);
  if (parsed.notFound) return null;
  if (parsed.productSlug) {
    const jobs: Promise<unknown>[] = [preloadProductDetailSections()];
    if (parsed.productSlug === "q-safe-research") {
      void preloadQSafeLabsHub();
    }
    return Promise.all(jobs);
  }
  if (parsed.page === "qsafe") {
    void preloadQSafeLabsHub();
    return null;
  }
  if (parsed.page && !DIRECT_PAGE_KEYS.has(parsed.page)) {
    const p = parsed.page;
    return preloadPageView().then(async () => {
      if (p === "services") {
        const m = await import("./pages");
        await m.preloadServicesSection();
      } else if (p === "strategy") {
        const m = await import("./pages");
        await m.preloadStrategyPage();
      } else if (p === "brain") {
        const m = await import("./pages");
        await m.preloadBrainPage();
      }
    });
  }
  return null;
}

function mountApp() {
  createRoot(rootEl!).render(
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
}

const initialPreload = preloadInitialRoute(window.location.pathname);
if (initialPreload) {
  initialPreload.catch(() => undefined).finally(mountApp);
} else {
  mountApp();
}
