import { cartTotal, type CartLine } from "../checkout";
import { formatCents } from "../products";

const OrderLines = ({ lines }: { lines: CartLine[] }) => (
  <>
    <ul className="divide-y divide-gray-200">
      {lines.map(({ product, quantity, totalInCents }) => (
        <li key={product.id} className="flex justify-between gap-4 py-2">
          <span>
            {quantity} × {product.name}
          </span>
          <span>{formatCents(totalInCents)}</span>
        </li>
      ))}
    </ul>
    <p className="flex justify-between border-t border-gray-300 pt-3 font-bold">
      <span>Total</span>
      <span>{formatCents(cartTotal(lines))}</span>
    </p>
  </>
);

export default OrderLines;
