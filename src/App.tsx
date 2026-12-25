import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import {
  cartCount,
  cartLines,
  emptyDetails,
  type Cart as CartState,
  type Order,
} from "./checkout";
import Cart from "./components/Cart";
import Checkout from "./components/Checkout";
import Confirmation from "./components/Confirmation";
import Footer from "./components/Footer";
import Header from "./components/Header";
import Hero from "./components/Hero";
import Products from "./components/Products";

const App = () => {
  // The URL hash says which view is open, so the browser Back button works.
  // Every other hash, such as #products, is a section of the shop.
  const [hash, setHash] = useState(window.location.hash);
  const [cart, setCart] = useState<CartState>({});
  const [details, setDetails] = useState(emptyDetails);
  const [ordersPlaced, setOrdersPlaced] = useState(0);
  const [lastOrder, setLastOrder] = useState<Order>();
  const [query, setQuery] = useState("");
  const [wishlist, setWishlist] = useState<number[]>([]);

  const lines = cartLines(cart);
  const order = hash === "#confirmation" ? lastOrder : undefined;
  let viewName = "shop";
  if (order) viewName = "confirmation";
  else if (hash === "#checkout" && lines.length > 0) viewName = "checkout";
  else if (hash === "#cart" || hash === "#checkout") viewName = "cart";

  useEffect(() => {
    const onHashChange = () => setHash(window.location.hash);
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const open = (next: string) => {
    if (window.location.hash !== next) window.history.pushState(null, "", next);
    setHash(next);
  };
  const openShop = () => open("#home");
  const openCart = () => open("#cart");

  const toggleWishlist = (id: number) =>
    setWishlist((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );

  const showProducts = () => {
    // The section must be in the page before it can be scrolled to.
    if (viewName !== "shop") flushSync(() => open("#products"));
    document.getElementById("products")?.scrollIntoView();
  };

  const placeOrder = () => {
    const number = `DEMO-${String(ordersPlaced + 1).padStart(4, "0")}`;
    setOrdersPlaced(ordersPlaced + 1);
    setLastOrder({ number, details, lines });
    // Replaces the checkout: going Back must not open the form of a finished order.
    window.history.replaceState(null, "", "#confirmation");
    setHash("#confirmation");
    setCart({});
    setDetails(emptyDetails);
    setQuery("");
  };

  return (
    <>
      <Header
        viewName={viewName}
        cartCount={cartCount(cart)}
        wishlistCount={wishlist.length}
        query={query}
        onQueryChange={setQuery}
        onSearch={showProducts}
        onOpenCart={openCart}
        // The link itself changes the URL; the shop must be in the page before
        // the browser looks for the section to scroll to.
        onOpenShop={() => setHash("")}
      />
      {viewName === "shop" && (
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
      {viewName === "cart" && (
        <Cart
          lines={lines}
          onSetQuantity={(id, quantity) =>
            setCart((prev) => ({ ...prev, [id]: quantity }))
          }
          onCheckout={() => open("#checkout")}
          onOpenShop={openShop}
        />
      )}
      {viewName === "checkout" && (
        <Checkout
          lines={lines}
          details={details}
          onDetailsChange={setDetails}
          onPlaceOrder={placeOrder}
          onBack={openCart}
        />
      )}
      {order && <Confirmation order={order} onOpenShop={openShop} />}
      <Footer />
    </>
  );
};

export default App;
