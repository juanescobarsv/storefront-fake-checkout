// Regenerates docs/demo.gif and docs/screenshots/*.png from the production build.
// Usage: npm run demo:gif   (needs `npx playwright install chromium` once)
import { spawn, execSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import gifenc from "gifenc";

const { GIFEncoder, quantize, applyPalette } = gifenc;
import { PNG } from "pngjs";

const PORT = 4174;
const ORIGIN = `http://127.0.0.1:${PORT}`;
const WIDTH = 960;
const HEIGHT = 540;
const FRAME_MS = 580;

execSync("npm run build", { stdio: "inherit" });
const server = spawn(
  "npx",
  [
    "vite",
    "preview",
    "--host",
    "127.0.0.1",
    "--port",
    String(PORT),
    "--strictPort",
  ],
  { stdio: "ignore" },
);

async function waitForServer() {
  for (let i = 0; i < 50; i++) {
    try {
      if ((await fetch(ORIGIN)).ok) return;
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error("preview server did not start");
}

try {
  await waitForServer();
  const browser = await chromium.launch();
  const page = await browser.newPage({
    viewport: { width: WIDTH, height: HEIGHT },
  });
  await page.route("**/*", (route) =>
    new URL(route.request().url()).origin === ORIGIN
      ? route.continue()
      : route.abort(),
  );
  await page.goto(ORIGIN);
  await page.waitForLoadState("networkidle");

  const frames = [];
  const grab = async () => frames.push(await page.screenshot());

  await grab();
  writeFileSync("docs/screenshots/home.png", frames[0]);
  await grab();
  await page.evaluate(() => window.scrollTo({ top: 0 }));
  await page.locator("#products").scrollIntoViewIfNeeded();
  await page.evaluate(() =>
    document.getElementById("products")?.scrollIntoView(),
  );
  await page.waitForTimeout(300);
  await grab();
  writeFileSync("docs/screenshots/products.png", frames[frames.length - 1]);
  for (let i = 0; i < 3; i++) {
    await page.getByRole("button", { name: "Next slide" }).click();
    await page.waitForTimeout(250);
    await grab();
    await grab();
  }
  await page.getByRole("button", { name: "Go to page 1" }).click();
  await page.getByRole("button", { name: "Add Smartphone to cart" }).click();
  await page.getByRole("button", { name: "Add Laptop to cart" }).click();
  await page.waitForTimeout(250);
  await grab();
  await page.getByRole("button", { name: "Cart, 2 items" }).click();
  await page.waitForTimeout(250);
  await grab();
  await grab();
  await page.getByRole("button", { name: "Go to the fake checkout" }).click();
  await page.getByRole("button", { name: "Fill in sample details" }).click();
  await page.waitForTimeout(250);
  await grab();
  await grab();
  await page.screenshot({
    path: "docs/screenshots/checkout.png",
    fullPage: true,
  });
  await page.getByRole("button", { name: "Place fake order" }).click();
  await page.waitForTimeout(250);
  await grab();
  await grab();
  await grab();
  await browser.close();

  const gif = GIFEncoder();
  for (const buf of frames) {
    const { data, width, height } = PNG.sync.read(buf);
    const palette = quantize(data, 128);
    gif.writeFrame(applyPalette(data, palette), width, height, {
      palette,
      delay: FRAME_MS,
    });
  }
  gif.finish();
  writeFileSync("docs/demo.gif", gif.bytes());
  console.log(
    `frames: ${frames.length}, duration: ${(frames.length * FRAME_MS) / 1000}s`,
  );
} finally {
  server.kill();
}
