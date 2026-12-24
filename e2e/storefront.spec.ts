import { expect, test } from "@playwright/test";

let blocked: string[];

test.beforeEach(async ({ page, baseURL }) => {
  blocked = [];
  const origin = new URL(baseURL ?? "http://127.0.0.1:4173").origin;
  await page.route("**/*", (route) => {
    if (new URL(route.request().url()).origin === origin)
      return route.continue();
    blocked.push(route.request().url());
    return route.abort();
  });
});

test.afterEach(() => {
  expect(blocked).toEqual([]);
});

test("browsing the featured products carousel", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", {
      name: "Discover the Best Deals on Top Products",
    }),
  ).toBeVisible();
  for (const name of [
    "Smartphone",
    "Laptop",
    "Mirrorless Camera",
    "Denim Jacket",
  ]) {
    await expect(
      page.getByRole("heading", { name, exact: true }),
    ).toBeVisible();
  }
  await expect(page.getByText("$169.99", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Next slide" }).click();
  await expect(page.getByText("$97.49", { exact: true })).toBeVisible();
  await expect(page.getByText("$169.99", { exact: true })).toHaveCount(0);

  await page.getByRole("button", { name: "Next slide" }).click();
  await expect(page.getByText("$169.99", { exact: true })).toBeVisible();
});

test("mobile menu opens and lists the navigation", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Contact" })).toBeHidden();
  await page.getByRole("button", { name: "Toggle mobile menu" }).click();
  await expect(page.getByRole("link", { name: "Contact" })).toBeVisible();
});

test("adding to the cart updates the counter and the nav reaches the demo notes", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("button", { name: "Cart, 0 items" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Add Smartphone to cart" }).click();
  await expect(
    page.getByRole("button", { name: "Cart, 1 item" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "About" }).first().click();
  await expect(
    page.getByRole("heading", { name: "About this demo", exact: true }),
  ).toBeInViewport();
});

test("buying a product through the fake checkout sends nothing", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Add Smartphone to cart" }).click();
  await page.getByRole("button", { name: "Add Laptop to cart" }).click();
  await page.getByRole("button", { name: "Cart, 2 items" }).click();
  await page.getByRole("button", { name: "Add one Smartphone" }).click();
  await expect(page.getByText("$329.97", { exact: true })).toBeVisible();

  const requests: string[] = [];
  page.on("request", (request) => requests.push(request.url()));
  await page.getByRole("button", { name: "Go to the fake checkout" }).click();
  await expect(page.getByText("This is a demo.")).toBeVisible();
  await page.getByRole("button", { name: "Place fake order" }).click();
  await expect(page.getByLabel("Full name")).toBeFocused();
  await expect(page.getByText("Enter a name.")).toBeVisible();

  await page.getByLabel("Full name").fill("Sam Sample");
  await page.getByLabel("Email").fill("sam@example.com");
  await page.getByLabel("Address").fill("1 Example Street");
  await page.getByLabel("City").fill("Exampleville");
  await page.getByLabel("Postal code").fill("00000");
  await page.getByLabel("Test card that is declined").check();
  await page.getByRole("button", { name: "Place fake order" }).click();
  await expect(page.getByRole("alert")).toContainText("declined");
  await page.getByLabel("Test card that is approved").check();
  await page.getByRole("button", { name: "Place fake order" }).click();

  await expect(
    page.getByRole("heading", { name: "Fake order confirmed" }),
  ).toBeFocused();
  await expect(page.getByText("DEMO-0001")).toBeVisible();
  await expect(page.getByText("$329.97", { exact: true })).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Cart, 0 items" }),
  ).toBeVisible();
  expect(requests).toEqual([]);
  expect(
    await page.evaluate(() => localStorage.length + sessionStorage.length),
  ).toBe(0);
});

test("the navigation leaves the cart and reaches the section", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Cart, 0 items" }).click();
  await expect(page.getByText("Your cart is empty.")).toBeVisible();
  await page.getByRole("link", { name: "Products" }).click();
  await expect(
    page.getByRole("heading", { name: "Featured Products" }),
  ).toBeInViewport();
});
