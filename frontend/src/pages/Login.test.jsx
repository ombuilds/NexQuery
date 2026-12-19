import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";

import Login from "./Login";
import { AuthProvider } from "../context/AuthProvider";
import { ThemeProvider } from "../context/ThemeProvider";
import api from "../services/api";

vi.mock("../services/api", () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

const renderLogin = () => {
  return render(
    <MemoryRouter>
      <ThemeProvider>
        <AuthProvider>
          <Login />
        </AuthProvider>
      </ThemeProvider>
    </MemoryRouter>
  );
};

describe("Login", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    api.get.mockResolvedValue({
      data: { user: { id: "1", name: "Ada", email: "ada@example.com" } },
    });
  });

  it("renders the sign-in form", () => {
    renderLogin();

    expect(
      screen.getByRole("heading", { name: /sign in/i })
    ).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText("you@example.com")
    ).toBeInTheDocument();
  });

  it("stores the token after a successful login", async () => {
    api.post.mockResolvedValue({
      data: {
        token: "test-token",
        user: { id: "1", name: "Ada", email: "ada@example.com" },
      },
    });

    const user = userEvent.setup();
    renderLogin();

    await user.type(
      screen.getByPlaceholderText("you@example.com"),
      "ada@example.com"
    );
    await user.type(
      screen.getByPlaceholderText("Enter your password"),
      "password123"
    );
    await user.click(
      screen.getByRole("button", { name: /sign in/i })
    );

    expect(api.post).toHaveBeenCalledWith("/auth/login", {
      email: "ada@example.com",
      password: "password123",
    });
    expect(localStorage.getItem("nexquery_token")).toBe("test-token");
  });

  it("shows the API error message when login fails", async () => {
    api.post.mockRejectedValue({
      response: { data: { message: "Invalid email or password" } },
    });

    const user = userEvent.setup();
    renderLogin();

    await user.type(
      screen.getByPlaceholderText("you@example.com"),
      "ada@example.com"
    );
    await user.type(
      screen.getByPlaceholderText("Enter your password"),
      "wrong-password"
    );
    await user.click(
      screen.getByRole("button", { name: /sign in/i })
    );

    expect(
      await screen.findByText("Invalid email or password")
    ).toBeInTheDocument();
  });
});
