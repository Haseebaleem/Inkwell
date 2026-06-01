import { describe, expect, test } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RegisterPage } from "../RegisterPage";
import { renderWithProviders } from "@/test/utils";

describe("RegisterPage", () => {
  test("shows password strength meter when typing a password", async () => {
    const user = userEvent.setup();
    renderWithProviders(<RegisterPage />);

    const meter = screen.getByTestId("password-strength");
    expect(meter).toBeInTheDocument();

    const passwordInput = screen.getByLabelText(/password/i);
    await user.type(passwordInput, "Sup3rSecret!");

    expect(screen.getByText(/strong|good/i)).toBeInTheDocument();
  });
});
