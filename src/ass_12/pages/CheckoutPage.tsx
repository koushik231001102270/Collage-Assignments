import React, { useEffect, useState } from "react";
import { Title } from "../../components/Title";
import { Notice } from "../components/Notice";
import { OrderSummary } from "../components/OrderSummary";
import { Segmented } from "../components/Segmented";
import { navigate, redirect } from "../router";
import { checkoutReset, placeOrder } from "../store/ordersSlice";
import { selectCartItems, selectCartTotals } from "../store/selectors";
import { useAppDispatch, useAppSelector } from "../store/typed";
import type { PaymentMethod, Shipping } from "../types";
import { block, errorText, field, primary } from "../ui";

type Outcome = "approve" | "decline";

const paymentOptions: { value: PaymentMethod; label: string }[] = [
  { value: "Card", label: "Card" },
  { value: "UPI", label: "UPI" },
  { value: "Cash on delivery", label: "Cash on delivery" },
];

const outcomeOptions: { value: Outcome; label: string }[] = [
  { value: "approve", label: "Approve" },
  { value: "decline", label: "Decline" },
];

const fields: { key: keyof Shipping; label: string; autoComplete: string }[] = [
  { key: "name", label: "Full name", autoComplete: "name" },
  { key: "address", label: "Street address", autoComplete: "street-address" },
  { key: "city", label: "City", autoComplete: "address-level2" },
  { key: "postcode", label: "Postcode", autoComplete: "postal-code" },
];

function getBorderRadius(index: number, totalItems: number) {
  if (totalItems === 1) return "20px";
  if (index === 0) return "20px 20px 4px 4px";
  if (index === totalItems - 1) return "4px 4px 20px 20px";
  return "4px";
}

export const CheckoutPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const items = useAppSelector(selectCartItems);
  const totals = useAppSelector(selectCartTotals);
  const coupon = useAppSelector((state) => state.cart.coupon);
  const session = useAppSelector((state) => state.auth.session);
  const status = useAppSelector((state) => state.orders.status);
  const error = useAppSelector((state) => state.orders.error);
  const [shipping, setShipping] = useState<Shipping>({ name: session?.name ?? "", address: "", city: "", postcode: "" });
  const [payment, setPayment] = useState<PaymentMethod>("Card");
  const [outcome, setOutcome] = useState<Outcome>("approve");
  const [problem, setProblem] = useState("");
  const [focused, setFocused] = useState<string | null>(null);
  const placing = status === "loading";

  useEffect(() => {
    dispatch(checkoutReset());
  }, [dispatch]);

  if (items.length === 0) {
    return status === "succeeded"
      ? <Notice message="Order placed. Opening your confirmation…" />
      : <Notice message="Your cart is empty" actionLabel="Browse products" onAction={() => navigate("/")} />;
  }

  const submit = async () => {
    if (fields.some(({ key }) => !shipping[key].trim())) return setProblem("Fill in every shipping field.");
    setProblem("");
    const result = await dispatch(placeOrder({ shipping, payment, simulateFailure: outcome === "decline" }));
    if (placeOrder.fulfilled.match(result)) redirect(`/orders/${result.payload.id}`);
  };

  const message = problem || (status === "failed" ? error : null);

  return (
    <form
      noValidate
      onSubmit={(event) => { event.preventDefault(); void submit(); }}
      style={{ display: "flex", flexDirection: "column", gap: "32px" }}
    >
      <style>{".shop-input::placeholder{color:var(--subdued);opacity:.7}"}</style>
      <div style={block}>
        <Title>Shipping</Title>
        <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
          {fields.map(({ key, label, autoComplete }, index) => (
            <input
              key={key}
              className="shop-input"
              aria-label={label}
              placeholder={label}
              autoComplete={autoComplete}
              value={shipping[key]}
              onChange={(e) => setShipping({ ...shipping, [key]: e.target.value })}
              onFocus={() => setFocused(key)}
              onBlur={() => setFocused(null)}
              style={field(focused === key, getBorderRadius(index, fields.length))}
            />
          ))}
        </div>
      </div>

      <div style={block}>
        <Title>Payment</Title>
        <Segmented label="Method" options={paymentOptions} value={payment} onChange={setPayment} />
        <Segmented label="Simulated result" options={outcomeOptions} value={outcome} onChange={setOutcome} />
      </div>

      <div style={block}>
        <Title>Order — {totals.itemCount} items</Title>
        <OrderSummary totals={totals} coupon={coupon}>
          {message && <span role="alert" style={errorText}>{message}</span>}
          <button type="submit" disabled={placing} style={{ ...primary, alignSelf: "flex-start", opacity: placing ? 0.7 : 1 }}>
            {placing ? "Placing order…" : "Place order"}
          </button>
        </OrderSummary>
      </div>
    </form>
  );
};