import { Component, Suspense } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { lazyPage } from "./lazyPage";

class ErrorBoundary extends Component {
    state = { error: null };

    static getDerivedStateFromError(error) {
        return { error };
    }

    render() {
        return this.state.error ? <p>{this.state.error.message}</p> : this.props.children;
    }
}

const renderPage = (load) => {
    const Page = lazyPage(load);
    render(
        <ErrorBoundary>
            <Suspense fallback="Loading">
                <Page />
            </Suspense>
        </ErrorBoundary>,
    );
};

describe("lazyPage", () => {
    const { location } = window;
    let reload;

    beforeEach(() => {
        reload = vi.fn();
        Object.defineProperty(window, "location", { writable: true, value: { reload } });
        // React logs the error the boundary catches.
        vi.spyOn(console, "error").mockImplementation(() => {});
    });

    afterEach(() => {
        Object.defineProperty(window, "location", { writable: true, value: location });
        vi.restoreAllMocks();
    });

    it("renders the page once it has loaded", async () => {
        renderPage(() => Promise.resolve({ default: () => <p>The page</p> }));

        expect(await screen.findByText("The page")).toBeInTheDocument();
        expect(reload).not.toHaveBeenCalled();
    });

    it("reloads the site when a tab from before a deploy can't load the page", async () => {
        vi.spyOn(performance, "now").mockReturnValue(60_000);
        renderPage(() => Promise.reject(new Error("File is gone")));

        await waitFor(() => expect(reload).toHaveBeenCalledTimes(1));
        expect(screen.queryByText("File is gone")).not.toBeInTheDocument();
    });

    // Otherwise a page that never loads would reload forever.
    it("shows the error when the site was only just opened", async () => {
        vi.spyOn(performance, "now").mockReturnValue(1_000);
        renderPage(() => Promise.reject(new Error("File is gone")));

        expect(await screen.findByText("File is gone")).toBeInTheDocument();
        expect(reload).not.toHaveBeenCalled();
    });
});
