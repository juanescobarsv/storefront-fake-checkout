import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Hero from "./Hero";

describe("Hero", () => {
  it("renders the headline, the calls to action and the image", () => {
    render(<Hero />);
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Discover the Best Deals on Top Products",
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Shop Now" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Shop Now" })).toHaveAttribute(
      "href",
      "#products",
    );
    expect(
      screen.getByRole("link", { name: "About this demo" }),
    ).toHaveAttribute("href", "#about");
    expect(document.body.textContent).not.toMatch(/lorem ipsum/i);
    expect(screen.getByRole("img")).toBeInTheDocument();
  });

  it("loads the hero image eagerly with high priority and explicit dimensions", () => {
    render(<Hero />);
    const img = screen.getByRole("img");
    expect(img).not.toHaveAttribute("loading", "lazy");
    expect(img).toHaveAttribute("fetchpriority", "high");
    expect(img).toHaveAttribute("width");
    expect(img).toHaveAttribute("height");
  });
});
