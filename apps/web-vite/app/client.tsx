import { StrictMode, startTransition } from "react";
import { hydrateRoot } from "react-dom/client";
import { StartClient } from "@tanstack/react-start/client";
import "@khanect/ui/fonts";
import "./globals.css";

// Note: JWT injection is handled by jwtInterceptorMiddleware in server functions

startTransition(() => {
  hydrateRoot(
    document,
    <StrictMode>
      <StartClient />
    </StrictMode>,
  );
});
