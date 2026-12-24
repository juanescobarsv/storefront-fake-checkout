import { priceInCents, products, type Product } from "./products";

/** Product id to quantity. */
export type Cart = Record<number, number>;

export interface CartLine {
  product: Product;
  quantity: number;
  totalInCents: number;
}

export const cartLines = (cart: Cart): CartLine[] =>
  products
    .filter((product) => cart[product.id] > 0)
    .map((product) => ({
      product,
      quantity: cart[product.id],
      totalInCents: priceInCents(product) * cart[product.id],
    }));

export const cartTotal = (lines: CartLine[]) =>
  lines.reduce((sum, line) => sum + line.totalInCents, 0);

export const cartCount = (cart: Cart) =>
  Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);

export const FIELDS = ["name", "email", "address", "city", "postcode"] as const;
export type Field = (typeof FIELDS)[number];
export type Details = Record<Field, string>;

export const emptyDetails: Details = {
  name: "",
  email: "",
  address: "",
  city: "",
  postcode: "",
};

export const sampleDetails: Details = {
  name: "Sam Sample",
  email: "sam@example.com",
  address: "1 Example Street",
  city: "Exampleville",
  postcode: "00000",
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const POSTCODE = /^[a-z0-9][a-z0-9 -]{1,8}[a-z0-9]$/i;

export function validateDetails(
  details: Details,
): Partial<Record<Field, string>> {
  const errors: Partial<Record<Field, string>> = {};
  if (!details.name.trim()) errors.name = "Enter a name.";
  if (!EMAIL.test(details.email.trim()))
    errors.email = "Enter an email address like sam@example.com.";
  if (!details.address.trim()) errors.address = "Enter an address.";
  if (!details.city.trim()) errors.city = "Enter a city.";
  if (!POSTCODE.test(details.postcode.trim()))
    errors.postcode =
      "Enter a postal code of 3 to 10 letters, digits, spaces or hyphens.";
  return errors;
}

export interface Order {
  number: string;
  details: Details;
  lines: CartLine[];
}
