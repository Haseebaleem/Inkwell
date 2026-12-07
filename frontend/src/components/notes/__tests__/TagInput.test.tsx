import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TagInput } from "@/components/notes/TagInput";

describe("TagInput", () => {
  it("adds a lowercase tag on Enter and ignores duplicates", async () => {
    const onChange = vi.fn();
    render(<TagInput value={["work"]} onChange={onChange} />);
    const input = screen.getByLabelText("Add tag");
    await userEvent.type(input, "Ideas{Enter}");
    expect(onChange).toHaveBeenLastCalledWith(["work", "ideas"]);
    onChange.mockClear();
    await userEvent.type(input, "WORK{Enter}");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("rejects invalid characters", async () => {
    const onChange = vi.fn();
    render(<TagInput value={[]} onChange={onChange} />);
    await userEvent.type(screen.getByLabelText("Add tag"), "#bad!{Enter}");
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByText(/letters, numbers/i)).toBeInTheDocument();
  });

  it("removes the last tag with Backspace", async () => {
    const onChange = vi.fn();
    render(<TagInput value={["a", "b"]} onChange={onChange} />);
    await userEvent.type(screen.getByLabelText("Add tag"), "{Backspace}");
    expect(onChange).toHaveBeenCalledWith(["a"]);
  });
});
