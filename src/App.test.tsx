import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App";

beforeEach(() => {
  window.history.replaceState(null, "", "/");
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
});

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
    await user.click(
      screen.getByRole("button", { name: "Add Smartphone to cart" }),
    );
    expect(
      screen.getByRole("button", { name: "Cart, 1 item" }),
    ).toBeInTheDocument();
    await user.click(
      screen.getByRole("button", { name: "Add Laptop to cart" }),
    );
    expect(
      screen.getByRole("button", { name: "Cart, 2 items" }),
    ).toBeInTheDocument();
    const heart = screen.getByRole("button", {
      name: "Add Smartphone to wishlist",
    });
    expect(heart).toHaveAttribute("aria-pressed", "false");
    await user.click(heart);
    expect(heart).toHaveAttribute("aria-pressed", "true");
    expect(
      screen.getByRole("img", { name: "Wishlist, 1 item" }),
    ).toBeInTheDocument();
    await user.click(heart);
    expect(heart).toHaveAttribute("aria-pressed", "false");
    expect(
      screen.getByRole("img", { name: "Wishlist, 0 items" }),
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

  it("says in the footer that the checkout is fake", () => {
    render(<App />);
    const footer = screen.getByRole("contentinfo");
    expect(
      within(footer).getByText(/the checkout is fake: no payment is taken/i),
    ).toBeInTheDocument();
  });

  it("submitting the search returns to the shop and scrolls to the products", async () => {
    const user = userEvent.setup();
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Cart, 0 items" }));
    await user.type(
      screen.getByRole("textbox", { name: "Search products" }),
      "cap{Enter}",
    );
    expect(
      screen.getByRole("heading", { level: 3, name: "Snapback Cap" }),
    ).toBeInTheDocument();
    expect(scrollIntoView.mock.instances[0]).toHaveAttribute("id", "products");
    // A second search, from the shop, scrolls again without a new history entry.
    const entries = window.history.length;
    await user.click(screen.getByRole("button", { name: "Search" }));
    expect(scrollIntoView).toHaveBeenCalledTimes(2);
    expect(window.history).toHaveLength(entries);
  });
});

describe("cart and fake checkout", () => {
  async function openCheckout() {
    const user = userEvent.setup();
    render(<App />);
    await user.click(
      screen.getByRole("button", { name: "Add Smartphone to cart" }),
    );
    await user.click(screen.getByRole("button", { name: "Cart, 1 item" }));
    await user.click(
      screen.getByRole("button", { name: "Go to the fake checkout" }),
    );
    return user;
  }

  it("shows an empty cart without a way to check out", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Cart, 0 items" }));
    expect(screen.getByText("Your cart is empty.")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Your cart" })).toHaveFocus();
    expect(
      screen.queryByRole("button", { name: "Go to the fake checkout" }),
    ).toBeNull();
    await user.click(screen.getByRole("button", { name: "Continue shopping" }));
    expect(
      screen.getByRole("heading", { name: "Featured Products" }),
    ).toBeInTheDocument();
  });

  it("shows the shop when a page link is followed from the cart", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Cart, 0 items" }));
    await user.click(screen.getByRole("link", { name: "Products" }));
    expect(
      screen.getByRole("heading", { name: "Featured Products" }),
    ).toBeInTheDocument();
  });

  it("opens the cart again after a page link opened in a new tab", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Cart, 0 items" }));
    // A Ctrl-click shows the shop here, but the URL of this tab stays at #cart.
    const link = screen.getByRole("link", { name: "Products" });
    link.addEventListener("click", (event) => event.preventDefault());
    await user.click(link);
    await user.click(screen.getByRole("button", { name: "Cart, 0 items" }));
    expect(
      screen.getByRole("heading", { name: "Your cart" }),
    ).toBeInTheDocument();
  });

  it("changes quantities and removes products", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(
      screen.getByRole("button", { name: "Add Smartphone to cart" }),
    );
    await user.click(
      screen.getByRole("button", { name: "Add Laptop to cart" }),
    );
    await user.click(screen.getByRole("button", { name: "Cart, 2 items" }));
    const total = () => screen.getByText("Total").parentElement;
    expect(total()).toHaveTextContent("$249.98");
    await user.click(screen.getByRole("button", { name: "Add one Laptop" }));
    expect(total()).toHaveTextContent("$419.97");
    await user.click(
      screen.getByRole("button", { name: "Remove one Smartphone" }),
    );
    expect(screen.queryByRole("heading", { name: "Smartphone" })).toBeNull();
    expect(total()).toHaveTextContent("$339.98");
    await user.click(
      screen.getByRole("button", { name: "Remove Laptop from the cart" }),
    );
    expect(screen.getByText("Your cart is empty.")).toBeInTheDocument();
  });

  it("labels the checkout as fake and asks for no card number", async () => {
    await openCheckout();
    expect(
      screen.getByRole("heading", { level: 1, name: "Fake checkout" }),
    ).toHaveFocus();
    expect(screen.getByText(/nothing you type leaves/i)).toBeInTheDocument();
    expect(
      screen.getAllByRole("textbox").map((box) => box.id || "search"),
    ).toEqual(["search", "name", "email", "address", "city", "postcode"]);
  });

  it("rejects an empty form, focuses the first error and places no order", async () => {
    const user = await openCheckout();
    await user.click(screen.getByRole("button", { name: "Place fake order" }));
    const name = screen.getByLabelText("Full name");
    expect(name).toHaveFocus();
    expect(name).toHaveAttribute("aria-invalid", "true");
    expect(name).toHaveAccessibleDescription("Enter a name.");
    expect(screen.getByText("Enter a city.")).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "Fake order confirmed" }),
    ).toBeNull();
  });

  it("keeps the cart when the test card is declined, then confirms with the approved one", async () => {
    const user = await openCheckout();
    await user.click(
      screen.getByRole("button", { name: "Fill in sample details" }),
    );
    await user.click(
      screen.getByRole("radio", { name: "Test card that is declined" }),
    );
    await user.click(screen.getByRole("button", { name: "Place fake order" }));
    expect(screen.getByRole("alert")).toHaveTextContent("declined");
    expect(
      screen.getByRole("button", { name: "Cart, 1 item" }),
    ).toBeInTheDocument();
    await user.click(
      screen.getByRole("radio", { name: "Test card that is approved" }),
    );
    await user.click(screen.getByRole("button", { name: "Place fake order" }));
    expect(
      screen.getByRole("heading", { name: "Fake order confirmed" }),
    ).toHaveFocus();
    expect(screen.getByText("DEMO-0001")).toBeInTheDocument();
    expect(screen.getByText("Total").parentElement).toHaveTextContent("$79.99");
    expect(
      screen.getByRole("button", { name: "Cart, 0 items" }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Back to the shop" }));
    expect(
      screen.getByRole("heading", { name: "Featured Products" }),
    ).toBeInTheDocument();
  });

  it("shows every product again after an order that started from a search", async () => {
    const user = userEvent.setup();
    render(<App />);
    const box = () => screen.getByRole("textbox", { name: "Search products" });
    await user.type(box(), "laptop");
    await user.click(
      screen.getByRole("button", { name: "Add Laptop to cart" }),
    );
    await user.click(screen.getByRole("button", { name: "Cart, 1 item" }));
    expect(box()).toHaveValue("laptop");
    await user.click(
      screen.getByRole("button", { name: "Go to the fake checkout" }),
    );
    await user.click(
      screen.getByRole("button", { name: "Fill in sample details" }),
    );
    await user.click(screen.getByRole("button", { name: "Place fake order" }));
    await user.click(screen.getByRole("button", { name: "Back to the shop" }));
    expect(box()).toHaveValue("");
    expect(
      screen.getByRole("heading", { level: 3, name: "Smartphone" }),
    ).toBeInTheDocument();
  });

  it("goes back to the cart from the checkout", async () => {
    const user = await openCheckout();
    await user.type(screen.getByLabelText("City"), "Exampleville");
    await user.click(screen.getByRole("button", { name: "Back to the cart" }));
    expect(
      screen.getByRole("heading", { name: "Your cart" }),
    ).toBeInTheDocument();
    await user.click(
      screen.getByRole("button", { name: "Go to the fake checkout" }),
    );
    expect(screen.getByLabelText("City")).toHaveValue("Exampleville");
  });

  it("goes back one step at a time with the browser and keeps the cart and the form", async () => {
    const user = await openCheckout();
    await user.type(screen.getByLabelText("City"), "Exampleville");
    window.history.back();
    expect(
      await screen.findByRole("heading", { name: "Your cart" }),
    ).toBeInTheDocument();
    window.history.back();
    expect(
      await screen.findByRole("heading", { name: "Featured Products" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Cart, 1 item" }),
    ).toBeInTheDocument();
    window.history.go(2);
    expect(await screen.findByLabelText("City")).toHaveValue("Exampleville");
  });

  it("does not go back into the checkout of a finished order", async () => {
    const user = await openCheckout();
    await user.click(
      screen.getByRole("button", { name: "Fill in sample details" }),
    );
    await user.click(screen.getByRole("button", { name: "Place fake order" }));
    window.history.back();
    expect(await screen.findByText("Your cart is empty.")).toBeInTheDocument();
  });

  it.each([
    ["#cart", "Your cart"],
    ["#checkout", "Your cart"],
    ["#confirmation", "Featured Products"],
    ["#about", "Featured Products"],
  ])("opened at %s with an empty cart it shows %s", (hash, heading) => {
    window.history.replaceState(null, "", hash);
    render(<App />);
    expect(screen.getByRole("heading", { name: heading })).toBeInTheDocument();
  });

  it("numbers the second order DEMO-0002 and starts it with an empty form", async () => {
    const user = await openCheckout();
    await user.click(
      screen.getByRole("button", { name: "Fill in sample details" }),
    );
    await user.click(screen.getByRole("button", { name: "Place fake order" }));
    await user.click(screen.getByRole("button", { name: "Back to the shop" }));
    await user.click(
      screen.getByRole("button", { name: "Add Laptop to cart" }),
    );
    await user.click(screen.getByRole("button", { name: "Cart, 1 item" }));
    await user.click(
      screen.getByRole("button", { name: "Go to the fake checkout" }),
    );
    expect(screen.getByLabelText("Full name")).toHaveValue("");
    await user.click(
      screen.getByRole("button", { name: "Fill in sample details" }),
    );
    await user.click(screen.getByRole("button", { name: "Place fake order" }));
    expect(screen.getByText("DEMO-0002")).toBeInTheDocument();
  });

  it("clears a message once its cause is fixed", async () => {
    const user = await openCheckout();
    await user.click(screen.getByRole("button", { name: "Place fake order" }));
    await user.type(screen.getByLabelText("Full name"), "Sam");
    expect(screen.queryByText("Enter a name.")).toBeNull();
    expect(screen.getByText("Enter a city.")).toBeInTheDocument();
    await user.click(
      screen.getByRole("button", { name: "Fill in sample details" }),
    );
    await user.click(
      screen.getByRole("radio", { name: "Test card that is declined" }),
    );
    await user.click(screen.getByRole("button", { name: "Place fake order" }));
    await user.click(
      screen.getByRole("radio", { name: "Test card that is approved" }),
    );
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("moves focus to the heading when a product is removed", async () => {
    const user = userEvent.setup();
    render(<App />);
    for (const name of ["Laptop", "Smartphone"])
      await user.click(
        screen.getByRole("button", { name: `Add ${name} to cart` }),
      );
    await user.click(screen.getByRole("button", { name: "Cart, 2 items" }));
    const heading = screen.getByRole("heading", { name: "Your cart" });
    await user.click(
      screen.getByRole("button", { name: "Remove Laptop from the cart" }),
    );
    expect(heading).toHaveFocus();
    await user.click(
      screen.getByRole("button", { name: "Remove one Smartphone" }),
    );
    expect(heading).toHaveFocus();
  });
});
