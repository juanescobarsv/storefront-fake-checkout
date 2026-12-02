import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import Header from "./Header";

describe("Header", () => {
  it("renders the brand and the six navigation anchors", () => {
    render(<Header />);
    expect(screen.getByRole("link", { name: "ShopHere" })).toHaveAttribute("href", "/");
    const nav = screen.getByRole("navigation");
    const links = nav.querySelectorAll("a");
    expect([...links].map((a) => a.getAttribute("href"))).toEqual([
      "#home",
      "#products",
      "#categories",
      "#offers",
      "#about",
      "#contact",
    ]);
  });

  it("toggles the mobile menu", async () => {
    const user = userEvent.setup();
    render(<Header />);
    expect(screen.getAllByRole("link", { name: "Contact" })).toHaveLength(1);
    await user.click(screen.getByRole("button", { name: "Toggle mobile menu" }));
    expect(screen.getAllByRole("link", { name: "Contact" })).toHaveLength(2);
    await user.click(screen.getByRole("button", { name: "Toggle mobile menu" }));
    expect(screen.getAllByRole("link", { name: "Contact" })).toHaveLength(1);
  });

  it("renders the search field and the icon buttons", () => {
    render(<Header />);
    expect(screen.getByPlaceholderText("Search...")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Search Button" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "User" })).toBeInTheDocument();
  });
});
