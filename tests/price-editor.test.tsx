import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
vi.mock("@/app/actions/repair", () => ({ updatePartPriceAction: vi.fn() }));
import { PriceEditor } from "@/components/workspace/price-editor";

const props = { partId: "part-1", partName: "Phone battery", priceCents: 7900, costCents: 3200 };
describe("PriceEditor", () => {
  it("focuses the inline field and restores the edit button on Escape", async () => {
    const user = userEvent.setup(); render(<PriceEditor {...props} />);
    await user.click(screen.getByRole("button", { name: "Edit the price of Phone battery" }));
    const input = screen.getByRole("textbox");
    await waitFor(() => expect(input).toHaveFocus());
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.getByRole("button", { name: "Edit the price of Phone battery" })).toHaveFocus());
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });
  it("allows an under-cost price with a warning and blocks an invalid price", async () => {
    const user = userEvent.setup(); render(<PriceEditor {...props} />);
    await user.click(screen.getByRole("button", { name: "Edit the price of Phone battery" }));
    const input = screen.getByRole("textbox"); await user.clear(input); await user.type(input, "10.00");
    expect(input).toHaveAttribute("aria-invalid", "false");
    expect(screen.getByRole("button", { name: /Save/ })).not.toBeDisabled();
    expect(screen.getByText(/below cost|under cost/i)).toBeInTheDocument();
    await user.clear(input); await user.type(input, "0");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("button", { name: /Save/ })).toBeDisabled();
    expect(screen.getByText("Enter a price, for example 79.00.")).toHaveAttribute("aria-live", "polite");
  });
});
