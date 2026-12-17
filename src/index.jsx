// One variable font file per subset covers every weight (300-700) MUI uses
import "@fontsource-variable/roboto";
import "./index.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import AppTheme from "./components/AppTheme";
import { router } from "./router.jsx";

createRoot(document.getElementById("root")).render(
    <StrictMode>
        <AppTheme>
            <RouterProvider router={router} />
        </AppTheme>
    </StrictMode>,
);
