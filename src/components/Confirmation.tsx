import type { Order } from "../checkout";
import OrderLines from "./OrderLines";
import ViewHeading from "./ViewHeading";

interface ConfirmationProps {
  order: Order;
  onOpenShop: () => void;
}

const Confirmation = ({ order, onOpenShop }: ConfirmationProps) => (
  <main className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
    <ViewHeading>Fake order confirmed</ViewHeading>
    <p className="mb-2 text-gray-800 break-words">
      Thank you, {order.details.name.trim()}. Your demo order number is{" "}
      <strong>{order.number}</strong>.
    </p>
    <p className="mb-6 text-gray-700 break-words">
      No payment was taken, no email was sent and nothing will be delivered to{" "}
      {order.details.city.trim()}.
    </p>
    <section aria-label="Order summary" className="mb-8">
      <OrderLines lines={order.lines} />
    </section>
    <button
      type="button"
      onClick={onOpenShop}
      className="px-6 py-3 bg-red-700 text-white text-sm font-semibold rounded-lg shadow hover:bg-red-600 transition"
    >
      Back to the shop
    </button>
  </main>
);

export default Confirmation;
