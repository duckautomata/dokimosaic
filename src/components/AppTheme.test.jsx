import { act, render, screen } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { useTheme } from "@mui/material/styles";
import AppTheme from "./AppTheme";

const CurrentMode = () => <p>{useTheme().palette.mode}</p>;

describe("AppTheme", () => {
    const { matchMedia } = window;
    let prefersDark;
    let listeners;

    beforeEach(() => {
        prefersDark = true;
        listeners = new Set();
        window.matchMedia = vi.fn((query) => ({
            get matches() {
                return query === "(prefers-color-scheme: dark)" && prefersDark;
            },
            addEventListener: (_type, listener) => listeners.add(listener),
            removeEventListener: (_type, listener) => listeners.delete(listener),
        }));
    });

    afterEach(() => {
        window.matchMedia = matchMedia;
    });

    const renderTheme = () =>
        render(
            <AppTheme>
                <CurrentMode />
            </AppTheme>,
        );

    it("uses the dark theme when the system prefers dark", () => {
        renderTheme();
        expect(screen.getByText("dark")).toBeInTheDocument();
    });

    it("uses the light theme when the system prefers light", () => {
        prefersDark = false;
        renderTheme();
        expect(screen.getByText("light")).toBeInTheDocument();
    });

    it("follows the system when it changes, and stops on unmount", () => {
        const { unmount } = renderTheme();

        prefersDark = false;
        act(() => listeners.forEach((listener) => listener()));
        expect(screen.getByText("light")).toBeInTheDocument();

        unmount();
        expect(listeners.size).toBe(0);
    });
});
