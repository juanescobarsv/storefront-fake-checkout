import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Header from "./Header";

describe("Header", () => {
  it("renders the brand and the navigation anchors", () => {
    render(<Header />);
    expect(screen.getByRole("link", { name: "ShopHere" })).toHaveAttribute(
      "href",
      "#home",
    );
    const nav = screen.getByRole("navigation");
    const links = nav.querySelectorAll("a");
    expect([...links].map((a) => a.getAttribute("href"))).toEqual([
      "#home",
      "#products",
      "#about",
      "#contact",
    ]);
  });

  it("toggles the mobile menu", async () => {
    const user = userEvent.setup();
    render(<Header />);
    expect(screen.getAllByRole("link", { name: "Contact" })).toHaveLength(1);
    await user.click(
      screen.getByRole("button", { name: "Toggle mobile menu" }),
    );
    expect(screen.getAllByRole("link", { name: "Contact" })).toHaveLength(2);
    await user.click(
      screen.getByRole("button", { name: "Toggle mobile menu" }),
    );
    expect(screen.getAllByRole("link", { name: "Contact" })).toHaveLength(1);
  });

  it("closes the mobile menu when one of its links is followed", async () => {
    const user = userEvent.setup();
    const onOpenShop = vi.fn();
    render(<Header onOpenShop={onOpenShop} />);
    await user.click(
      screen.getByRole("button", { name: "Toggle mobile menu" }),
    );
    const [, menuLink] = screen.getAllByRole("link", { name: "Contact" });
    await user.click(menuLink);
    expect(onOpenShop).toHaveBeenCalledTimes(1);
    expect(screen.getAllByRole("link", { name: "Contact" })).toHaveLength(1);
  });

  it("closes the mobile menu when a search is submitted or the view changes", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Header viewName="shop" />);
    const toggle = screen.getByRole("button", { name: "Toggle mobile menu" });
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    await user.click(screen.getByRole("button", { name: "Search" }));
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    rerender(<Header viewName="cart" />);
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });

  it("renders the search field and its button", () => {
    render(<Header />);
    expect(screen.getByPlaceholderText("Search...")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Search" })).toBeInTheDocument();
  });

  it("labels the search field and the cart button", () => {
    render(<Header cartCount={5} wishlistCount={3} />);
    expect(
      screen.getByRole("textbox", { name: "Search products" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Cart, 5 items" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: "Wishlist, 3 items" }),
    ).toBeInTheDocument();
  });

  it("starts the counters at zero", () => {
    render(<Header />);
    expect(
      screen.getByRole("button", { name: "Cart, 0 items" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: "Wishlist, 0 items" }),
    ).toBeInTheDocument();
  });

  it("reports the mobile menu state with aria-expanded", async () => {
    const user = userEvent.setup();
    render(<Header />);
    const toggle = screen.getByRole("button", { name: "Toggle mobile menu" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
  });

  it("compacts the bar once the page is scrolled and restores it at the top", () => {
    const { container } = render(<Header />);
    const bar = container.querySelector("header > div") as HTMLElement;
    expect(bar).toHaveClass("py-4");
    act(() => {
      window.scrollY = 100;
      window.dispatchEvent(new Event("scroll"));
    });
    expect(bar).toHaveClass("py-2");
    act(() => {
      window.scrollY = 0;
      window.dispatchEvent(new Event("scroll"));
    });
    expect(bar).toHaveClass("py-4");
  });
});
