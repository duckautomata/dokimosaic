import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import ProcessingStatus from "./ProcessingStatus";

describe("ProcessingStatus", () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it("shows the stage and how long it has been running", () => {
        render(<ProcessingStatus stage="matching tiles" startedAt={Date.now()} onCancel={vi.fn()} />);
        expect(screen.getByText("matching tiles")).toBeInTheDocument();

        act(() => vi.advanceTimersByTime(3000));
        expect(screen.getByText("matching tiles · 3s")).toBeInTheDocument();
    });

    it("offers to cancel after 10 seconds", () => {
        const onCancel = vi.fn();
        render(<ProcessingStatus stage="rendering" startedAt={Date.now()} onCancel={onCancel} />);

        act(() => vi.advanceTimersByTime(9000));
        expect(screen.queryByRole("button", { name: "Cancel" })).not.toBeInTheDocument();

        act(() => vi.advanceTimersByTime(1000));
        fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
        expect(onCancel).toHaveBeenCalled();
    });
});
