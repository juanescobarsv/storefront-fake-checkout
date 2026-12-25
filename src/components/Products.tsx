import { useEffect, useState } from "react";
import {
  FiChevronLeft,
  FiChevronRight,
  FiHeart,
  FiShoppingCart,
  FiStar,
} from "react-icons/fi";
import { formatCents, priceInCents, products } from "../products";

interface ProductsProps {
  onAddToCart?: (id: number) => void;
  onToggleWishlist?: (id: number) => void;
  query?: string;
  wishlist?: number[];
}

const Products = ({
  onAddToCart,
  onToggleWishlist,
  query = "",
  wishlist = [],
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
  // A search or a rotation can leave fewer pages than the stored one.
  const slide = Math.min(currentSlide, totalSlides - 1);
  const nextSlide = () => setCurrentSlide((slide + 1) % totalSlides);
  const prevSlide = () =>
    setCurrentSlide((slide - 1 + totalSlides) % totalSlides);

  const visibleProducts = matches.slice(
    slide * productsPerPage,
    (slide + 1) * productsPerPage,
  );

  return (
    <section id="products" className="py-12 scroll-mt-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center mb-8">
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
                    aria-label={`Add ${product.name} to wishlist`}
                    aria-pressed={wishlist.includes(product.id)}
                    onClick={() => onToggleWishlist?.(product.id)}
                    className="absolute top-3 left-3 p-2 bg-white rounded-full shadow-md hover:bg-red-100 text-gray-700 aria-pressed:text-red-700"
                  >
                    <FiHeart
                      size={18}
                      className={
                        wishlist.includes(product.id) ? "fill-current" : ""
                      }
                    />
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
                        {formatCents(priceInCents(product))}
                      </span>
                      {product.discount > 0 && (
                        <span className="text-sm text-gray-500 line-through ml-2">
                          {formatCents(product.listPriceInCents)}
                        </span>
                      )}
                    </div>

                    <button
                      aria-label={`Add ${product.name} to cart`}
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
