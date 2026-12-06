import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";

import QueryEditor from "./QueryEditor";
import api from "../services/api";

vi.mock("../services/api", () => ({
  default: {
    post: vi.fn(),
  },
}));

const renderEditor = () => {
  return render(
    <MemoryRouter>
      <QueryEditor />
    </MemoryRouter>
  );
};

describe("QueryEditor", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("asks a question and renders generated SQL plus rows", async () => {
    api.post.mockResolvedValue({
      data: {
        data: {
          generatedSQL: "SELECT * FROM products",
          results: [{ product_name: "Laptop" }],
          rowCount: 1,
          executionTimeMs: 5,
        },
      },
    });

    const user = userEvent.setup();
    renderEditor();

    await user.type(
      screen.getByPlaceholderText(/Ask anything about your data/i),
      "show products"
    );
    await user.click(
      screen.getByRole("button", { name: /generate sql/i })
    );

    expect(
      await screen.findByText("SELECT * FROM products")
    ).toBeInTheDocument();
    expect(screen.getByText("Laptop")).toBeInTheDocument();
    expect(api.post).toHaveBeenCalledWith("/query", {
      question: "show products",
    });
  });

  it("shows a friendly error when generation fails", async () => {
    api.post.mockRejectedValue({
      response: { data: { message: "Generated SQL was rejected" } },
    });

    const user = userEvent.setup();
    renderEditor();

    await user.type(
      screen.getByPlaceholderText(/Ask anything about your data/i),
      "drop the users table"
    );
    await user.click(
      screen.getByRole("button", { name: /generate sql/i })
    );

    expect(
      await screen.findByText("Generated SQL was rejected")
    ).toBeInTheDocument();
  });
});
