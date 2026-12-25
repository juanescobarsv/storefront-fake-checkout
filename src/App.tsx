import { useState } from "react";
import { flushSync } from "react-dom";
import {
  cartCount,
  cartLines,
  type Cart as CartState,
  type Details,
  type Order,
} from "./checkout";
import Cart from "./components/Cart";
import Checkout from "./components/Checkout";
import Confirmation from "./components/Confirmation";
import Footer from "./components/Footer";
import Header from "./components/Header";
import Hero from "./components/Hero";
import Products from "./components/Products";

type View =
  | { name: "shop" | "cart" | "checkout" }
  | { name: "confirmation"; order: Order };

const App = () => {
  const [view, setView] = useState<View>({ name: "shop" });
  const [cart, setCart] = useState<CartState>({});
  const [ordersPlaced, setOrdersPlaced] = useState(0);
  const [query, setQuery] = useState("");
  const [wishlist, setWishlist] = useState<number[]>([]);

  const lines = cartLines(cart);
  const openShop = () => setView({ name: "shop" });
  const openCart = () => setView({ name: "cart" });

  const toggleWishlist = (id: number) =>
    setWishlist((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );

  const showProducts = () => {
    // The section must be in the page before it can be scrolled to.
    flushSync(openShop);
    document.getElementById("products")?.scrollIntoView();
  };

  const placeOrder = (details: Details) => {
    const number = `DEMO-${String(ordersPlaced + 1).padStart(4, "0")}`;
    setOrdersPlaced(ordersPlaced + 1);
    setView({ name: "confirmation", order: { number, details, lines } });
    setCart({});
    setQuery("");
  };

  return (
    <>
      <Header
        viewName={view.name}
        cartCount={cartCount(cart)}
        wishlistCount={wishlist.length}
        query={query}
        onQueryChange={setQuery}
        onSearch={showProducts}
        onOpenCart={openCart}
        onOpenShop={openShop}
      />
      {view.name === "shop" && (
        <main>
          <Hero />
          <Products
            query={query}
            wishlist={wishlist}
            onAddToCart={(id) =>
              setCart((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }))
            }
            onToggleWishlist={toggleWishlist}
          />
        </main>
      )}
      {view.name === "cart" && (
        <Cart
          lines={lines}
          onSetQuantity={(id, quantity) =>
            setCart((prev) => ({ ...prev, [id]: quantity }))
          }
          onCheckout={() => setView({ name: "checkout" })}
          onOpenShop={openShop}
        />
      )}
      {view.name === "checkout" && (
        <Checkout lines={lines} onPlaceOrder={placeOrder} onBack={openCart} />
      )}
      {view.name === "confirmation" && (
        <Confirmation order={view.order} onOpenShop={openShop} />
      )}
      <Footer />
    </>
  );
};

export default App;
