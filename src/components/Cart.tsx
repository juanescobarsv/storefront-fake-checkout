import { FiMinus, FiPlus, FiTrash2 } from "react-icons/fi";
import { cartTotal, type CartLine } from "../checkout";
import { formatCents, priceInCents } from "../products";
import ViewHeading from "./ViewHeading";

interface CartProps {
  lines: CartLine[];
  onSetQuantity: (id: number, quantity: number) => void;
  onCheckout: () => void;
  onOpenShop: () => void;
}

const iconButton =
  "p-2 rounded-full border border-gray-300 text-gray-700 hover:bg-red-100";

const Cart = ({ lines, onSetQuantity, onCheckout, onOpenShop }: CartProps) => {
  const setQuantity = (id: number, quantity: number) => {
    onSetQuantity(id, quantity);
    // The product takes the focused button with it when it leaves the list.
    if (quantity === 0) document.getElementById("view-heading")?.focus();
  };
  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <ViewHeading>Your cart</ViewHeading>
      {lines.length === 0 ? (
        <p className="mb-6 text-gray-700">Your cart is empty.</p>
      ) : (
        <>
          <ul className="divide-y divide-gray-200">
            {lines.map(({ product, quantity, totalInCents }) => (
              <li key={product.id} className="flex items-center gap-4 py-4">
                <img
                  src={product.image}
                  alt=""
                  width={64}
                  height={64}
                  className="w-16 h-16 object-cover rounded-lg"
                />
                <div className="flex-1 min-w-0">
                  <h2 className="font-semibold text-gray-800">
                    {product.name}
                  </h2>
                  <p className="text-sm text-gray-600">
                    {formatCents(priceInCents(product))} each
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                    <button
                      type="button"
                      className={iconButton}
                      aria-label={`Remove one ${product.name}`}
                      onClick={() => setQuantity(product.id, quantity - 1)}
                    >
                      <FiMinus size={14} />
                    </button>
                    <span className="w-6 text-center">{quantity}</span>
                    <button
                      type="button"
                      className={iconButton}
                      aria-label={`Add one ${product.name}`}
                      onClick={() => setQuantity(product.id, quantity + 1)}
                    >
                      <FiPlus size={14} />
                    </button>
                    <button
                      type="button"
                      className={iconButton}
                      aria-label={`Remove ${product.name} from the cart`}
                      onClick={() => setQuantity(product.id, 0)}
                    >
                      <FiTrash2 size={14} />
                    </button>
                  </div>
                </div>
                <p className="font-bold text-gray-800">
                  {formatCents(totalInCents)}
                </p>
              </li>
            ))}
          </ul>
          <p className="flex justify-between border-t border-gray-300 py-4 text-lg font-bold">
            <span>Total</span>
            <span>{formatCents(cartTotal(lines))}</span>
          </p>
        </>
      )}
      <div className="flex flex-wrap gap-4">
        {lines.length > 0 && (
          <button
            type="button"
            onClick={onCheckout}
            className="px-6 py-3 bg-red-700 text-white text-sm font-semibold rounded-lg shadow hover:bg-red-600 transition"
          >
            Go to the fake checkout
          </button>
        )}
        <button
          type="button"
          onClick={onOpenShop}
          className="px-6 py-3 border border-red-700 text-red-700 text-sm font-semibold rounded-lg hover:bg-red-100 transition"
        >
          Continue shopping
        </button>
      </div>
    </main>
  );
};

export default Cart;
