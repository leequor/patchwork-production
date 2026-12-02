import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { RepairTree } from "@/components/landing/repair-tree";

vi.mock("@/lib/use-reduced-motion", () => ({ usePrefersReducedMotion: () => false }));

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe("garden playback control", () => {
  it("announces pause when autoplay started before React attached its listeners", () => {
    vi.spyOn(HTMLMediaElement.prototype, "paused", "get").mockReturnValue(false);
    render(<RepairTree className="film" controlPosition="playback" />);
    expect(screen.getByRole("button", { name: "Pause garden film" })).toBeInTheDocument();
  });

  it("announces play while the video is paused and follows later media events", () => {
    vi.spyOn(HTMLMediaElement.prototype, "paused", "get").mockReturnValue(true);
    const { container } = render(<RepairTree className="film" controlPosition="playback" />);
    expect(screen.getByRole("button", { name: "Play garden film" })).toBeInTheDocument();
    const video = container.querySelector("video")!;
    fireEvent.play(video);
    expect(screen.getByRole("button", { name: "Pause garden film" })).toBeInTheDocument();
    fireEvent.pause(video);
    expect(screen.getByRole("button", { name: "Play garden film" })).toBeInTheDocument();
  });
});
