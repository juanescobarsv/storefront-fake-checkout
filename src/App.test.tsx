import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import App from "./App";

describe("App", () => {
  it("composes the header, hero, products and footer sections", () => {
    render(<App />);
    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "Featured Products" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
  });

  it("every in-page link points at a section that exists", () => {
    const { container } = render(<App />);
    const hrefs = [...container.querySelectorAll('a[href^="#"]')].map((a) =>
      a.getAttribute("href"),
    );
    expect(hrefs.length).toBeGreaterThan(4);
    for (const href of hrefs) {
      expect(
        container.querySelector(href as string),
        String(href),
      ).not.toBeNull();
    }
  });

  it("counts cart additions and wishlist toggles", async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(
      screen.getByRole("button", { name: "Cart, 0 items" }),
    ).toBeInTheDocument();
    const add = screen.getAllByRole("button", { name: "Add to cart" });
    await user.click(add[0]);
    await user.click(add[1]);
    expect(
      screen.getByRole("button", { name: "Cart, 2 items" }),
    ).toBeInTheDocument();
    const heart = screen.getAllByRole("button", { name: "Add to wishlist" })[0];
    await user.click(heart);
    expect(
      screen.getByRole("button", { name: "Wishlist, 1 items" }),
    ).toBeInTheDocument();
    await user.click(heart);
    expect(
      screen.getByRole("button", { name: "Wishlist, 0 items" }),
    ).toBeInTheDocument();
  });

  it("filters the products by the search text and says when nothing matches", async () => {
    const user = userEvent.setup();
    render(<App />);
    const box = screen.getByRole("textbox", { name: "Search products" });
    await user.type(box, "laptop");
    expect(
      screen.getByRole("heading", { level: 3, name: "Laptop" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { level: 3, name: "Smartphone" }),
    ).toBeNull();
    await user.clear(box);
    await user.type(box, "zzz");
    expect(screen.getByRole("status")).toHaveTextContent(
      'No products match "zzz".',
    );
  });

  it("describes the page as a demo without a checkout", () => {
    render(<App />);
    const footer = screen.getByRole("contentinfo");
    expect(within(footer).getByText(/no checkout/i)).toBeInTheDocument();
  });
});
