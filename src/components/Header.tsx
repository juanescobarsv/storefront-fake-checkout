import { useEffect, useState } from "react";
import { FiHeart, FiMenu, FiSearch, FiShoppingCart } from "react-icons/fi";

interface HeaderProps {
  viewName?: string;
  cartCount?: number;
  wishlistCount?: number;
  query?: string;
  onQueryChange?: (value: string) => void;
  onSearch?: () => void;
  onOpenCart?: () => void;
  onOpenShop?: () => void;
}

const countLabel = (name: string, count: number) =>
  `${name}, ${count} ${count === 1 ? "item" : "items"}`;

const Header = ({
  viewName,
  cartCount = 0,
  wishlistCount = 0,
  query,
  onQueryChange,
  onSearch,
  onOpenCart,
  onOpenShop,
}: HeaderProps) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Also close on a view change that starts outside the header, such as "Go to the fake checkout".
  const [lastViewName, setLastViewName] = useState(viewName);
  if (viewName !== lastViewName) {
    setLastViewName(viewName);
    setIsMobileMenuOpen(false);
  }

  const followLink = () => {
    setIsMobileMenuOpen(false);
    onOpenShop?.();
  };

  const navItems = [
    { id: 1, name: "Home", link: "#home" },
    { id: 2, name: "Products", link: "#products" },
    { id: 3, name: "About", link: "#about" },
    { id: 4, name: "Contact", link: "#contact" },
  ];

  return (
    <header className={`sticky top-0 z-50 transition-all duration-300`}>
      <div
        className={`w-full ${
          isScrolled
            ? "bg-gray-100/95 backdrop-blur shadow-md py-2"
            : "bg-gray-100 py-4"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-3 md:gap-6">
            <div className="flex justify-between items-center w-full md:w-auto">
              <a
                href="#home"
                onClick={followLink}
                className="text-2xl font-bold text-red-600"
              >
                ShopHere
              </a>
              <button
                className="md:hidden text-gray-700 hover:text-indigo-600"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                aria-label="Toggle mobile menu"
                aria-expanded={isMobileMenuOpen}
              >
                <FiMenu size={24} />
              </button>
            </div>
            <div className="w-full md:flex-1 max-w-sm">
              <form
                role="search"
                className="relative w-full"
                onSubmit={(e) => {
                  e.preventDefault();
                  setIsMobileMenuOpen(false);
                  onSearch?.();
                }}
              >
                <input
                  type="text"
                  aria-label="Search products"
                  placeholder="Search..."
                  value={query}
                  onChange={(e) => onQueryChange?.(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-amber-950"
                />
                <button
                  type="submit"
                  className="absolute right-1 top-1/2 -translate-y-1/2 p-1 text-gray-500 hover:text-red-600"
                  aria-label="Search"
                >
                  <FiSearch size={16} />
                </button>
              </form>
            </div>
            <div className="flex items-center justify-end space-x-4 w-full md:w-auto">
              <span
                role="img"
                className="relative p-2 text-gray-700"
                aria-label={countLabel("Wishlist", wishlistCount)}
              >
                <FiHeart size={20} />
                <span className="opacity-85 absolute -top-1 -right-1 bg-red-700 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {wishlistCount}
                </span>
              </span>
              <button
                className="relative p-2 text-gray-700 hover:text-red-600"
                aria-label={countLabel("Cart", cartCount)}
                onClick={onOpenCart}
              >
                <FiShoppingCart size={20} />
                <span className="opacity-85 absolute -top-1 -right-1 bg-red-700 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {cartCount}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-red-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="hidden md:flex justify-center py-3">
            <ul className="flex flex-wrap gap-x-6 text-sm font-medium text-white">
              {navItems.map((item) => (
                <li key={item.id}>
                  <a
                    href={item.link}
                    onClick={followLink}
                    className="hover:text-red-300 transition-colors"
                  >
                    {item.name}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          {isMobileMenuOpen && (
            <div className="md:hidden mt-2 bg-white rounded-lg shadow-md p-4 space-y-3 text-amber-950 text-center">
              {navItems.map((item) => (
                <a
                  key={item.id}
                  href={item.link}
                  onClick={followLink}
                  className="block hover:text-amber-600 text-sm font-medium"
                >
                  {item.name}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
