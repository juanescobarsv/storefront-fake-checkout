import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page, baseURL }) => {
  const origin = new URL(baseURL ?? "http://127.0.0.1:4173").origin;
  await page.route("**/*", (route) =>
    new URL(route.request().url()).origin === origin
      ? route.continue()
      : route.abort(),
  );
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
  await page.getByRole("button", { name: "Add to cart" }).first().click();
  await expect(
    page.getByRole("button", { name: "Cart, 1 items" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "About" }).first().click();
  await expect(
    page.getByRole("heading", { name: "About this demo", exact: true }),
  ).toBeInViewport();
});
