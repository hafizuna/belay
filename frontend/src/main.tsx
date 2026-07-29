import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { BrandThemeProvider } from "@/components/BrandThemeProvider";
import { App } from "./App";
import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <BrandThemeProvider>
        <App />
        <Toaster position="top-right" richColors />
      </BrandThemeProvider>
    </BrowserRouter>
  </StrictMode>,
);
