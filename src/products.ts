import product1 from "./assets/products/1.webp";
import product2 from "./assets/products/2.webp";
import product3 from "./assets/products/3.webp";
import product4 from "./assets/products/4.webp";
import product5 from "./assets/products/5.webp";
import product6 from "./assets/products/6.webp";
import product7 from "./assets/products/7.webp";
import product8 from "./assets/products/8.webp";

export interface Product {
  id: number;
  name: string;
  listPriceInCents: number;
  rating: number;
  image: string;
  discount: number;
}

export const products: Product[] = [
  {
    id: 1,
    name: "Smartphone",
    listPriceInCents: 9999,
    rating: 4.2,
    image: product1,
    discount: 20,
  },
  {
    id: 2,
    name: "Laptop",
    listPriceInCents: 19999,
    rating: 4.5,
    image: product2,
    discount: 15,
  },
  {
    id: 3,
    name: "Mirrorless Camera",
    listPriceInCents: 7999,
    rating: 4.7,
    image: product3,
    discount: 10,
  },
  {
    id: 4,
    name: "Denim Jacket",
    listPriceInCents: 4999,
    rating: 4.6,
    image: product4,
    discount: 0,
  },
  {
    id: 5,
    name: "LED Strip Lights",
    listPriceInCents: 12999,
    rating: 4.5,
    image: product5,
    discount: 25,
  },
  {
    id: 6,
    name: "Graphic Long Sleeve Tee",
    listPriceInCents: 5999,
    rating: 4.8,
    image: product6,
    discount: 5,
  },
  {
    id: 7,
    name: "Work Shirt",
    listPriceInCents: 6999,
    rating: 4.1,
    image: product7,
    discount: 5,
  },
  {
    id: 8,
    name: "Snapback Cap",
    listPriceInCents: 5999,
    rating: 4.3,
    image: product8,
    discount: 5,
  },
];

export const priceInCents = ({ listPriceInCents, discount }: Product) =>
  Math.round((listPriceInCents * (100 - discount)) / 100);

export const formatCents = (cents: number) => `$${(cents / 100).toFixed(2)}`;
