import React from "react";
import ReactDOM from "react-dom/client";

import { AppErrorBoundary } from "./app/providers/AppErrorBoundary";
import { AppProviders } from "./app/providers/AppProviders";
import App from "./App";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <AppProviders>
      <AppErrorBoundary>
        <App />
      </AppErrorBoundary>
    </AppProviders>
  </React.StrictMode>,
);