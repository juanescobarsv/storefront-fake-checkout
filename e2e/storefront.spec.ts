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

test("the mobile menu closes when a link is followed or the view changes", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Toggle mobile menu" });
  // The desktop links are in the page too, but hidden at this width.
  const productsLink = page
    .getByRole("link", { name: "Products", exact: true })
    .filter({ visible: true });

  await toggle.click();
  await productsLink.click();
  await expect(productsLink).toHaveCount(0);
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(
    page.getByRole("heading", { name: "Featured Products" }),
  ).toBeInViewport();

  await page.getByRole("button", { name: "Add Smartphone to cart" }).click();
  await toggle.click();
  await expect(productsLink).toBeVisible();
  await page.getByRole("button", { name: "Cart, 1 item" }).click();
  await expect(productsLink).toHaveCount(0);

  await toggle.click();
  await expect(productsLink).toBeVisible();
  await page.getByRole("button", { name: "Go to the fake checkout" }).click();
  await expect(productsLink).toHaveCount(0);
});

test("a long unbroken name and city stay inside a phone screen", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Add Smartphone to cart" }).click();
  await page.getByRole("button", { name: "Cart, 1 item" }).click();
  await page.getByRole("button", { name: "Go to the fake checkout" }).click();
  await page.getByRole("button", { name: "Fill in sample details" }).click();
  const name = "N".repeat(80);
  const city = "C".repeat(80);
  await page.getByLabel("Full name").fill(name);
  await page.getByLabel("City").fill(city);
  await page.getByRole("button", { name: "Place fake order" }).click();
  await expect(
    page.getByRole("heading", { name: "Fake order confirmed" }),
  ).toBeVisible();
  await expect(page.getByText(name)).toBeVisible();
  await expect(page.getByText(city)).toBeVisible();
  // A string, because the e2e files are type-checked without the DOM library.
  expect(
    await page.evaluate<number>("document.documentElement.scrollWidth"),
  ).toBe(390);
});

test("the browser Back button steps through the checkout and keeps cart and form", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Add Laptop to cart" }).click();
  await page.getByRole("button", { name: "Cart, 1 item" }).click();
  await page.getByRole("button", { name: "Go to the fake checkout" }).click();
  await page.getByLabel("Full name").fill("Sam Sample");

  // The page links also leave the checkout; Back returns to the form.
  await page.getByRole("link", { name: "About", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "About this demo", exact: true }),
  ).toBeInViewport();
  await page.goBack();
  await expect(page.getByLabel("Full name")).toHaveValue("Sam Sample");

  await page.goBack();
  await expect(page.getByRole("heading", { name: "Your cart" })).toBeVisible();
  await page.goBack();
  await expect(
    page.getByRole("heading", { name: "Featured Products" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Cart, 1 item" }),
  ).toBeVisible();
});

test("the phone carousel keeps moving after a search shortens it", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Previous slide" }).click();
  await expect(
    page.getByRole("heading", { name: "Snapback Cap" }),
  ).toBeVisible();
  await page.getByLabel("Search products").fill("s");
  await page.getByRole("button", { name: "Next slide" }).click();
  await expect(page.getByRole("heading", { name: "Smartphone" })).toBeVisible();
});
