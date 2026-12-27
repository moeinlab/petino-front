import React from "react";
import ReactDOM from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "react-router-dom";
import { queryClient } from "./lib/queryClient";
import { router } from "./routes";
import { AuthProvider } from "./features/auth/AuthContext";
import { ToastProvider } from "./hooks/useToast";
import BackendStartupGate from "./components/BackendStartupGate";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <BackendStartupGate>
          <AuthProvider>
            <RouterProvider router={router} />
          </AuthProvider>
        </BackendStartupGate>
      </ToastProvider>
    </QueryClientProvider>
  </React.StrictMode>
);
