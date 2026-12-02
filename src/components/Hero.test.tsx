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
    expect(
      screen.getByRole("link", { name: "View Offers" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("img")).toBeInTheDocument();
  });
});
