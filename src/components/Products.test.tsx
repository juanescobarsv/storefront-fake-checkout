import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { products } from "../products";
import Products from "./Products";

const originalWidth = window.innerWidth;

function setWidth(width: number) {
  act(() => {
    window.innerWidth = width;
    window.dispatchEvent(new Event("resize"));
  });
}

afterEach(() => {
  window.innerWidth = originalWidth;
});

const dots = () =>
  screen.queryAllByRole("button", { name: /^go to page \d+$/i });
const cards = () => screen.getAllByRole("heading", { level: 3 });

describe("Products", () => {
  it("shows four products per page on a wide screen", () => {
    setWidth(1280);
    render(<Products />);
    expect(cards()).toHaveLength(4);
    expect(dots()).toHaveLength(2);
  });

  it("applies the discount to the sale price and strikes the list price", () => {
    setWidth(1280);
    render(<Products />);
    expect(
      screen.getByText("$79.99", { selector: ".text-red-600" }),
    ).toBeInTheDocument();
    expect(screen.getByText("$99.99")).toHaveClass("line-through");
    expect(screen.getByText("-20%")).toBeInTheDocument();
  });

  it("omits the discount badge and list price when there is no discount", () => {
    setWidth(1280);
    render(<Products />);
    expect(screen.getByText("$49.99")).toBeInTheDocument();
    expect(
      screen.queryByText("$49.99", { selector: ".line-through" }),
    ).toBeNull();
    expect(screen.getAllByText(/^-\d+%$/)).toHaveLength(3);
  });

  it("renders the star rating from the product rating", () => {
    setWidth(1280);
    render(<Products />);
    const row = screen.getByText("(4.2)").parentElement as HTMLElement;
    expect(row.querySelectorAll("svg")).toHaveLength(5);
    expect(row.querySelectorAll("svg.fill-current")).toHaveLength(4);
  });

  it("visits every page in order on a phone and wraps after the last", async () => {
    setWidth(390);
    const user = userEvent.setup();
    render(<Products />);
    const names = products.map((p) => p.name);
    for (const name of [...names, names[0]]) {
      expect(cards().map((card) => card.textContent)).toEqual([name]);
      await user.click(screen.getByRole("button", { name: "Next slide" }));
    }
  });

  it.each([
    ["Next slide", "1"],
    ["Previous slide", "5"],
  ])(
    "%s works at once when a search leaves fewer pages than the current one",
    async (button, page) => {
      setWidth(390);
      const user = userEvent.setup();
      const { rerender } = render(<Products />);
      await user.click(dots()[7]);
      rerender(<Products query="s" />);
      expect(dots()).toHaveLength(6);
      expect(dots()[5]).toHaveAttribute("aria-current", "true");
      await user.click(screen.getByRole("button", { name: button }));
      expect(
        screen.getByRole("button", { name: `Go to page ${page}` }),
      ).toHaveAttribute("aria-current", "true");
    },
  );

  it("Next works at once after a rotation leaves fewer pages", async () => {
    setWidth(390);
    const user = userEvent.setup();
    render(<Products />);
    await user.click(dots()[7]);
    setWidth(844);
    expect(dots()[2]).toHaveAttribute("aria-current", "true");
    await user.click(screen.getByRole("button", { name: "Next slide" }));
    expect(dots()[0]).toHaveAttribute("aria-current", "true");
  });

  it("moves forward and wraps around with the arrow buttons", async () => {
    setWidth(1280);
    const user = userEvent.setup();
    render(<Products />);
    await user.click(screen.getByRole("button", { name: "Next slide" }));
    expect(screen.getByText("$97.49")).toBeInTheDocument();
    expect(screen.queryByText("$169.99")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Next slide" }));
    expect(screen.getByText("$169.99")).toBeInTheDocument();
  });

  it("moves backward and wraps to the last page", async () => {
    setWidth(1280);
    const user = userEvent.setup();
    render(<Products />);
    await user.click(screen.getByRole("button", { name: "Previous slide" }));
    expect(screen.getByText("$97.49")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Previous slide" }));
    expect(screen.getByText("$169.99")).toBeInTheDocument();
  });

  it("jumps to a page with the pagination dots", async () => {
    setWidth(1280);
    const user = userEvent.setup();
    render(<Products />);
    await user.click(dots()[1]);
    expect(screen.getByText("$97.49")).toBeInTheDocument();
  });

  it.each([
    [500, 1, 8],
    [700, 2, 4],
    [900, 3, 3],
    [1100, 4, 2],
  ])(
    "at %ipx wide it shows %i per page over %i pages",
    (width, perPage, pages) => {
      setWidth(width);
      render(<Products />);
      expect(cards()).toHaveLength(perPage);
      expect(dots()).toHaveLength(pages);
    },
  );

  it("labels the icon buttons and marks the current page", async () => {
    setWidth(1280);
    const user = userEvent.setup();
    render(<Products />);
    expect(
      screen.getAllByRole("button", { name: /^Add .+ to cart$/ }),
    ).toHaveLength(4);
    expect(
      screen.getAllByRole("button", { name: /^Add .+ to wishlist$/ }),
    ).toHaveLength(4);
    expect(dots()[0]).toHaveAttribute("aria-current", "true");
    expect(dots()[1]).not.toHaveAttribute("aria-current");
    await user.click(dots()[1]);
    expect(dots()[1]).toHaveAttribute("aria-current", "true");
  });

  it("keeps the product section anchor", () => {
    const { container } = render(<Products />);
    const section = container.querySelector("section#products");
    expect(section).not.toBeNull();
    expect(
      within(section as HTMLElement).getByRole("heading", { level: 2 }),
    ).toHaveTextContent("Featured Products");
  });

  it("lazy-loads every product image and reserves its size", () => {
    setWidth(1280);
    render(<Products />);
    const images = screen.getAllByRole("img");
    expect(images.length).toBeGreaterThan(0);
    for (const img of images) {
      expect(img).toHaveAttribute("loading", "lazy");
      expect(img).toHaveAttribute("width");
      expect(img).toHaveAttribute("height");
    }
  });
});
