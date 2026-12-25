import { describe, expect, it } from "vitest";
import {
  cartCount,
  cartLines,
  cartTotal,
  sampleDetails,
  validateDetails,
} from "./checkout";
import { priceInCents, products } from "./products";

describe("cart maths", () => {
  it("totals whole cents, so the lines always add up to the total", () => {
    const lines = cartLines({ 1: 3, 2: 1, 4: 0 });
    expect(lines.map((l) => [l.product.name, l.totalInCents])).toEqual([
      ["Smartphone", 23997],
      ["Laptop", 16999],
    ]);
    expect(cartTotal(lines)).toBe(40996);
    expect(cartCount({ 1: 3, 2: 1, 4: 0 })).toBe(4);
  });

  it("rounds a discounted price to the nearest cent, half cents up", () => {
    const at = (listPriceInCents: number, discount: number) =>
      priceInCents({ ...products[0], listPriceInCents, discount });
    expect(at(70, 15)).toBe(60); // 59.5
    expect(at(9999, 20)).toBe(7999); // 7999.2
    expect(at(5999, 5)).toBe(5699); // 5699.05
    expect(at(4999, 0)).toBe(4999);
  });
});

describe("validateDetails", () => {
  it("accepts the sample details", () => {
    expect(validateDetails(sampleDetails)).toEqual({});
  });

  it.each([
    ["name", "   "],
    ["email", "sam@example"],
    ["email", "sam example.com"],
    ["address", ""],
    ["city", " "],
    ["postcode", "1"],
    ["postcode", "12#45"],
  ])("rejects %s %j and nothing else", (field, value) => {
    expect(
      Object.keys(validateDetails({ ...sampleDetails, [field]: value })),
    ).toEqual([field]);
  });

  it.each(["SW1A 1AA", "110111", "K1A-0B1"])(
    "accepts postal code %s",
    (postcode) => {
      expect(validateDetails({ ...sampleDetails, postcode })).toEqual({});
    },
  );
});
