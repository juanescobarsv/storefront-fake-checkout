import { useState } from "react";
import Footer from "./components/Footer";
import Header from "./components/Header";
import Hero from "./components/Hero";
import Products from "./components/Products";

const App = () => {
  const [cartCount, setCartCount] = useState(0);
  const [query, setQuery] = useState("");
  const [wishlist, setWishlist] = useState<number[]>([]);

  const toggleWishlist = (id: number) =>
    setWishlist((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );

  return (
    <>
      <Header
        cartCount={cartCount}
        wishlistCount={wishlist.length}
        query={query}
        onQueryChange={setQuery}
      />
      <Hero />
      <Products
        query={query}
        onAddToCart={() => setCartCount((n) => n + 1)}
        onToggleWishlist={toggleWishlist}
      />
      <Footer />
    </>
  );
};

export default App;
