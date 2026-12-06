import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ConvexProvider, ConvexReactClient } from "convex/react";
import { MotionConfig } from "framer-motion";
import { BrowserRouter } from "react-router-dom";
import { App } from "./App";
import { LangProvider } from "./i18n";
import { DraftProvider } from "./lib/draft";
import { LollipopProvider } from "./components/Lollipops";
import { ToastProvider } from "./components/Toast";
import "./index.css";

const root = createRoot(document.getElementById("root")!);
const url = import.meta.env.VITE_CONVEX_URL as string | undefined;

if (!url) {
  root.render(
    <p style={{ padding: 40, fontFamily: "system-ui", textAlign: "center" }}>
      The backend isn't connected yet. Set <code>VITE_CONVEX_URL</code> and reload.
    </p>,
  );
} else {
  const convex = new ConvexReactClient(url);
  root.render(
    <StrictMode>
      <ConvexProvider client={convex}>
        <MotionConfig reducedMotion="user">
          <BrowserRouter>
            <LangProvider>
              <ToastProvider>
                <LollipopProvider>
                  <DraftProvider>
                    <App />
                  </DraftProvider>
                </LollipopProvider>
              </ToastProvider>
            </LangProvider>
          </BrowserRouter>
        </MotionConfig>
      </ConvexProvider>
    </StrictMode>,
  );
}
