import { createBrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import Home from "./pages/Home";
import RouteErrorBoundary from "./components/RouteErrorBoundary";
import { lazyPage } from "./utils/lazyPage";

const Feedback = lazyPage(() => import("./pages/Feedback"));

export const router = createBrowserRouter(
    [
        {
            path: "/",
            element: <App />,
            errorElement: <RouteErrorBoundary />,
            children: [
                { index: true, element: <Home />, errorElement: <RouteErrorBoundary /> },
                { path: "feedback", element: <Feedback />, errorElement: <RouteErrorBoundary /> },
            ],
        },
    ],
    { basename: import.meta.env.BASE_URL },
);
