import { useEffect, useState } from "react";
import product1 from "../assets/products/1.webp";
import product2 from "../assets/products/2.webp";
import product3 from "../assets/products/3.webp";
import product4 from "../assets/products/4.webp";
import product5 from "../assets/products/5.webp";
import product6 from "../assets/products/6.webp";
import product7 from "../assets/products/7.webp";
import product8 from "../assets/products/8.webp";

import {
  FiChevronLeft,
  FiChevronRight,
  FiHeart,
  FiShoppingCart,
  FiStar,
} from "react-icons/fi";

interface Product {
  id: number;
  name: string;
  price: number;
  rating: number;
  image: string;
  discount: number;
}

const products: Product[] = [
  {
    id: 1,
    name: "Smartphone",
    price: 99.99,
    rating: 4.2,
    image: product1,
    discount: 20,
  },
  {
    id: 2,
    name: "Laptop",
    price: 199.99,
    rating: 4.5,
    image: product2,
    discount: 15,
  },
  {
    id: 3,
    name: "Mirrorless Camera",
    price: 79.99,
    rating: 4.7,
    image: product3,
    discount: 10,
  },
  {
    id: 4,
    name: "Denim Jacket",
    price: 49.99,
    rating: 4.6,
    image: product4,
    discount: 0,
  },
  {
    id: 5,
    name: "LED Strip Lights",
    price: 129.99,
    rating: 4.5,
    image: product5,
    discount: 25,
  },
  {
    id: 6,
    name: "Graphic Long Sleeve Tee",
    price: 59.99,
    rating: 4.8,
    image: product6,
    discount: 5,
  },
  {
    id: 7,
    name: "Work Shirt",
    price: 69.99,
    rating: 4.1,
    image: product7,
    discount: 5,
  },
  {
    id: 8,
    name: "Snapback Cap",
    price: 59.99,
    rating: 4.3,
    image: product8,
    discount: 5,
  },
];

interface ProductsProps {
  onAddToCart?: (id: number) => void;
  onToggleWishlist?: (id: number) => void;
  query?: string;
}

const Products = ({
  onAddToCart,
  onToggleWishlist,
  query = "",
}: ProductsProps) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [productsPerPage, setProductsPerPage] = useState(4);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 640) {
        setProductsPerPage(1);
      } else if (window.innerWidth < 768) {
        setProductsPerPage(2);
      } else if (window.innerWidth < 1024) {
        setProductsPerPage(3);
      } else {
        setProductsPerPage(4);
      }
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const needle = query.trim().toLowerCase();
  const matches = needle
    ? products.filter((p) => p.name.toLowerCase().includes(needle))
    : products;
  const totalSlides = Math.max(1, Math.ceil(matches.length / productsPerPage));
  const nextSlide = () => {
    setCurrentSlide((prev) => (prev === totalSlides - 1 ? 0 : prev + 1));
  };
  const prevSlide = () => {
    setCurrentSlide((prev) => (prev === 0 ? totalSlides - 1 : prev - 1));
  };

  const slide = Math.min(currentSlide, totalSlides - 1);
  const visibleProducts = matches.slice(
    slide * productsPerPage,
    (slide + 1) * productsPerPage,
  );

  return (
    <section id="products" className="py-12 scroll-mt-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="flex justify between items-center mb-8">
          <h2 className="md:text-3xl text-2xl font-bold text-amber-900">
            Featured Products
          </h2>
          <div className="flex space-x-4">
            <button
              onClick={prevSlide}
              className="p-2 rounded-full bg-white shadow-md hover:bg-red-100 text-red-600 transition-colors"
              aria-label="Previous slide"
            >
              <FiChevronLeft size={24} />
            </button>

            <button
              onClick={nextSlide}
              className="p-2 rounded-full bg-white shadow-md hover:bg-red-100 text-red-600 transition-colors"
              aria-label="Next slide"
            >
              <FiChevronRight size={24} />
            </button>
          </div>
        </div>

        <div className="relative overflow-hidden">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {visibleProducts.length === 0 && (
              <p role="status" className="col-span-full text-gray-600">
                No products match "{query}".
              </p>
            )}
            {visibleProducts.map((product) => (
              <div
                key={product.id}
                className="bg-white rounded-lg shadow-md overflow-hidden transition-all duration-300 hover:scale-105"
              >
                <div className="relative">
                  <img
                    src={product.image}
                    alt={product.name}
                    width={600}
                    height={256}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-64 object-cover"
                  />
                  {product.discount > 0 && (
                    <span className="absolute top-3 right-3 bg-red-700 text-white text-xs font-bold px-2 py-1 rounded-full">
                      -{product.discount}%
                    </span>
                  )}
                  <button
                    aria-label="Add to wishlist"
                    onClick={() => onToggleWishlist?.(product.id)}
                    className="absolute top-3 left-3 p-2 bg-white rounded-full shadow-md hover:bg-red-100 text-gray-700"
                  >
                    <FiHeart size={18} />
                  </button>
                </div>

                <div className="p-4">
                  <div className="flex items-center mb-2">
                    {[...Array(5)].map((_, i) => (
                      <FiStar
                        key={i}
                        size={16}
                        className={
                          i < Math.floor(product.rating)
                            ? "text-yellow-400 fill-current"
                            : "text-gray-300"
                        }
                      />
                    ))}
                    <span className="text-sm text-gray-500 ml-1">
                      ({product.rating})
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-1">
                    {product.name}
                  </h3>
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-lg font-bold text-red-600">
                        $
                        {(product.price * (1 - product.discount / 100)).toFixed(
                          2,
                        )}
                      </span>
                      {product.discount > 0 && (
                        <span className="text-sm text-gray-500 line-through ml-2">
                          ${product.price.toFixed(2)}
                        </span>
                      )}
                    </div>

                    <button
                      aria-label="Add to cart"
                      onClick={() => onAddToCart?.(product.id)}
                      className="p-2 bg-red-900 rounded-full text-white hover:bg-red-700 transition-colors"
                    >
                      <FiShoppingCart size={18} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-center mt-6">
          {[...Array(totalSlides)].map((_, index) => (
            <button
              key={index}
              type="button"
              aria-label={`Go to page ${index + 1}`}
              aria-current={slide === index ? "true" : undefined}
              onClick={() => setCurrentSlide(index)}
              className="w-6 h-6 flex items-center justify-center"
            >
              <span
                className={`block w-3 h-3 rounded-full ${
                  slide === index ? "bg-red-950" : "bg-gray-400"
                }`}
              />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Products;
