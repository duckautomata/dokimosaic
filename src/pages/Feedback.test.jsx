import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import Feedback from "./Feedback";

const mockConfig = vi.fn();
const mockSubmit = vi.fn();

vi.mock("../utils/contentApi", () => ({
    fetchPublicConfig: () => mockConfig(),
    submitSuggestion: (...args) => mockSubmit(...args),
}));

vi.mock("../components/TurnstileWidget", () => ({
    default: () => <div data-testid="turnstile" />,
}));

// useBlocker requires a data router, so wrap the page in one.
const renderPage = () => {
    const router = createMemoryRouter(
        [
            { path: "/", element: <h1>Home page</h1> },
            { path: "/feedback", element: <Feedback /> },
        ],
        { initialEntries: ["/feedback"] },
    );
    render(<RouterProvider router={router} />);
};

describe("Feedback", () => {
    it("renders the form once config is loaded", async () => {
        mockConfig.mockResolvedValue({ turnstile_site_key: "test-key", turnstile_enabled: true });
        renderPage();

        expect(screen.getByText(/loading feedback form/i)).toBeInTheDocument();
        await waitFor(() => expect(screen.getByRole("heading", { name: "Feedback" })).toBeInTheDocument());

        expect(screen.getByLabelText(/Message/i)).toBeInTheDocument();
        expect(screen.getByTestId("turnstile")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: /Submit Feedback/i })).toBeDisabled();
    });

    it("hides the turnstile widget when the server disables it", async () => {
        mockConfig.mockResolvedValue({ turnstile_site_key: "", turnstile_enabled: false });
        renderPage();

        await waitFor(() => expect(screen.getByRole("heading", { name: "Feedback" })).toBeInTheDocument());
        expect(screen.queryByTestId("turnstile")).not.toBeInTheDocument();
    });

    it("sends the feedback and shows its reference ID", async () => {
        mockConfig.mockResolvedValue({ turnstile_site_key: "", turnstile_enabled: false });
        mockSubmit.mockResolvedValue({ id: "sug_123" });
        renderPage();

        fireEvent.change(await screen.findByLabelText(/Subject/i), { target: { value: " Bug " } });
        fireEvent.change(screen.getByLabelText(/Message/i), { target: { value: " It broke " } });
        fireEvent.click(screen.getByRole("button", { name: "Submit Feedback" }));

        expect(await screen.findByText("sug_123")).toBeInTheDocument();
        expect(mockSubmit).toHaveBeenCalledWith({
            token: "",
            kind: "new",
            payload: { suggestion_type: "general", subject: "Bug", message: "It broke" },
        });
    });

    it("asks before leaving with unsent feedback", async () => {
        mockConfig.mockResolvedValue({ turnstile_site_key: "", turnstile_enabled: false });
        renderPage();

        fireEvent.change(await screen.findByLabelText(/Message/i), { target: { value: "Half a thought" } });
        fireEvent.click(screen.getByRole("link", { name: "Back to Home" }));
        expect(await screen.findByRole("dialog", { name: "Discard changes?" })).toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "Stay on page" }));
        await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
        expect(screen.getByLabelText(/Message/i)).toHaveValue("Half a thought");

        fireEvent.click(screen.getByRole("link", { name: "Back to Home" }));
        fireEvent.click(await screen.findByRole("button", { name: /Discard & leave/ }));
        expect(await screen.findByRole("heading", { name: "Home page" })).toBeInTheDocument();
    });

    it("shows an error when config fails to load", async () => {
        mockConfig.mockRejectedValue(new Error("boom"));
        renderPage();

        await waitFor(() => expect(screen.getByText(/Failed to load feedback config: boom/i)).toBeInTheDocument());
    });
});
