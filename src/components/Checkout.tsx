import { useState, type FormEvent } from "react";
import {
  FIELDS,
  sampleDetails,
  validateDetails,
  type CartLine,
  type Details,
  type Field,
} from "../checkout";
import OrderLines from "./OrderLines";
import ViewHeading from "./ViewHeading";

interface CheckoutProps {
  lines: CartLine[];
  details: Details;
  onDetailsChange: (details: Details) => void;
  onPlaceOrder: () => void;
  onBack: () => void;
}

const labels: Record<Field, string> = {
  name: "Full name",
  email: "Email",
  address: "Address",
  city: "City",
  postcode: "Postal code",
};

const Checkout = ({
  lines,
  details,
  onDetailsChange,
  onPlaceOrder,
  onBack,
}: CheckoutProps) => {
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [card, setCard] = useState<"approved" | "declined">("approved");
  const [declined, setDeclined] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validateDetails(details);
    const firstInvalid = FIELDS.find((field) => found[field]);
    setErrors(found);
    setDeclined(!firstInvalid && card === "declined");
    if (firstInvalid) document.getElementById(firstInvalid)?.focus();
    else if (card === "approved") onPlaceOrder();
  };

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
      <ViewHeading>Fake checkout</ViewHeading>
      <p className="mb-8 rounded-lg border border-amber-950 bg-amber-50 p-4 text-amber-950">
        <strong>This is a demo.</strong> No payment is taken, no order is placed
        and nothing you type leaves this page. Please use made-up details.
      </p>
      <div className="grid gap-10 md:grid-cols-[2fr_1fr]">
        <form noValidate autoComplete="off" onSubmit={handleSubmit}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-bold text-gray-800">Delivery</h2>
            <button
              type="button"
              onClick={() => {
                onDetailsChange(sampleDetails);
                setErrors({});
              }}
              className="text-sm font-semibold text-red-700 underline"
            >
              Fill in sample details
            </button>
          </div>
          {FIELDS.map((field) => (
            <div key={field} className="mb-4">
              <label htmlFor={field} className="block text-sm font-medium mb-1">
                {labels[field]}
              </label>
              <input
                id={field}
                type={field === "email" ? "email" : "text"}
                value={details[field]}
                onChange={(e) => {
                  onDetailsChange({ ...details, [field]: e.target.value });
                  setErrors({ ...errors, [field]: undefined });
                }}
                aria-required="true"
                aria-invalid={errors[field] ? true : undefined}
                aria-describedby={errors[field] ? `${field}-error` : undefined}
                className="w-full px-3 py-2 border border-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-950 aria-invalid:border-red-700"
              />
              {errors[field] && (
                <p id={`${field}-error`} className="mt-1 text-sm text-red-700">
                  {errors[field]}
                </p>
              )}
            </div>
          ))}
          <fieldset className="mb-6">
            <legend className="text-xl font-bold text-gray-800 mb-2">
              Fake payment
            </legend>
            <p className="mb-2 text-sm text-gray-700">
              There is no card form. Pick how the pretend payment ends.
            </p>
            {(["approved", "declined"] as const).map((option) => (
              <label key={option} className="flex items-center gap-2 py-1">
                <input
                  type="radio"
                  name="card"
                  value={option}
                  checked={card === option}
                  onChange={() => {
                    setCard(option);
                    setDeclined(false);
                  }}
                />
                {`Test card that is ${option}`}
              </label>
            ))}
          </fieldset>
          {declined && (
            <p role="alert" className="mb-4 font-semibold text-red-700">
              The test card was declined. Your cart is unchanged. Pick the
              approved card to finish.
            </p>
          )}
          <div className="flex flex-wrap gap-4">
            <button
              type="submit"
              className="px-6 py-3 bg-red-700 text-white text-sm font-semibold rounded-lg shadow hover:bg-red-600 transition"
            >
              Place fake order
            </button>
            <button
              type="button"
              onClick={onBack}
              className="px-6 py-3 border border-red-700 text-red-700 text-sm font-semibold rounded-lg hover:bg-red-100 transition"
            >
              Back to the cart
            </button>
          </div>
        </form>
        <section aria-label="Order summary">
          <h2 className="text-xl font-bold text-gray-800 mb-2">Summary</h2>
          <OrderLines lines={lines} />
        </section>
      </div>
    </main>
  );
};

export default Checkout;
