import { InternetIdentityProvider } from "@caffeineai/core-infrastructure";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";

BigInt.prototype.toJSON = function () {
  return this.toString();
};

declare global {
  interface BigInt {
    toJSON(): string;
  }
}

const queryClient = new QueryClient();

// ── Service Worker Registration ──────────────────────────────
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/sw.js", { scope: "/" })
      .then((registration) => {
        console.log("[SW] Registered:", registration.scope);

        // When a new SW is found, send SKIP_WAITING so it activates immediately
        registration.addEventListener("updatefound", () => {
          const newWorker = registration.installing;
          if (newWorker) {
            newWorker.addEventListener("statechange", () => {
              if (
                newWorker.state === "installed" &&
                navigator.serviceWorker.controller
              ) {
                // Tell new SW to skip waiting — it will broadcast NEW_VERSION on activate
                newWorker.postMessage({ type: "SKIP_WAITING" });
              }
            });
          }
        });
      })
      .catch((err) => {
        console.warn("[SW] Registration failed:", err);
      });

    // Listen for NEW_VERSION message from the service worker.
    // When received, reload to get fresh assets from the new SW.
    let reloading = false;
    navigator.serviceWorker.addEventListener("message", (event) => {
      if (event.data && event.data.type === "NEW_VERSION" && !reloading) {
        reloading = true;
        console.log("[SW] New version active — reloading for fresh assets.");
        window.location.reload();
      }
    });

    // Also reload when a new SW takes control (controllerchange fires after skipWaiting)
    let controllerChanging = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!controllerChanging) {
        controllerChanging = true;
        window.location.reload();
      }
    });
  });
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={queryClient}>
    <InternetIdentityProvider>
      <App />
    </InternetIdentityProvider>
  </QueryClientProvider>,
);
