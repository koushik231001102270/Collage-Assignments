import React, { useState } from "react";
import { Title } from "../../components/Title";
import { LineItem } from "../components/LineItem";
import { Notice } from "../components/Notice";
import { OrderSummary } from "../components/OrderSummary";
import { QuantityStepper } from "../components/QuantityStepper";
import { MAX_QUANTITY, coupons, formatMoney } from "../pricing";
import { navigate } from "../router";
import { cartCleared, couponApplied, couponRemoved, itemRemoved, quantityChanged } from "../store/cartSlice";
import { selectCartItems, selectCartTotals } from "../store/selectors";
import { useAppDispatch, useAppSelector } from "../store/typed";
import { block, errorText, field, hint, labelRow, meta, pill, primary } from "../ui";

export const CartPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const items = useAppSelector(selectCartItems);
  const totals = useAppSelector(selectCartTotals);
  const coupon = useAppSelector((state) => state.cart.coupon);
  const couponError = useAppSelector((state) => state.cart.couponError);
  const signedIn = useAppSelector((state) => state.auth.session !== null);
  const [code, setCode] = useState("");
  const [focused, setFocused] = useState(false);

  if (items.length === 0) {
    return <Notice message="Your cart is empty" actionLabel="Browse products" onAction={() => navigate("/")} />;
  }

  return (
    <>
      <div style={block}>
        <div style={labelRow}>
          <Title>Cart — {totals.itemCount} items</Title>
          <button onClick={() => dispatch(cartCleared())} style={pill}>Clear cart</button>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
          {items.map((item, index) => (
            <LineItem
              key={item.id}
              title={item.title}
              image={item.image}
              detail={`${formatMoney(item.price)} each`}
              amount={formatMoney(item.price * item.quantity)}
              index={index}
              total={items.length}
              actions={
                <>
                  <QuantityStepper
                    label={`Quantity of ${item.title}`}
                    value={item.quantity}
                    max={MAX_QUANTITY}
                    onChange={(quantity) => dispatch(quantityChanged({ id: item.id, quantity }))}
                  />
                  <button onClick={() => dispatch(itemRemoved(item.id))} style={pill}>Remove</button>
                </>
              }
            />
          ))}
        </div>
      </div>

      <div style={block}>
        <Title>Coupon</Title>
        {coupon ? (
          <div style={{
            background: "var(--secondary)", borderRadius: "20px", padding: "14px 18px",
            display: "flex", alignItems: "center", gap: "16px",
          }}>
            <span style={{ fontSize: "16px", color: "var(--default)", flex: 1 }}>{coupon}</span>
            <span style={meta}>{Math.round((coupons[coupon] ?? 0) * 100)}% off</span>
            <button onClick={() => dispatch(couponRemoved())} style={pill}>Remove</button>
          </div>
        ) : (
          <form
            onSubmit={(event) => { event.preventDefault(); dispatch(couponApplied(code)); }}
            style={{ display: "flex", gap: "2px" }}
          >
            <style>{".shop-input::placeholder{color:var(--subdued);opacity:.7}"}</style>
            <input
              className="shop-input" aria-label="Coupon code" placeholder="Coupon code"
              value={code} onChange={(e) => setCode(e.target.value)}
              onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
              style={{ ...field(focused, "20px 4px 4px 20px"), flex: 1 }}
            />
            <button type="submit" style={{ ...pill, borderRadius: "4px 20px 20px 4px", padding: "6px 18px" }}>Apply</button>
          </form>
        )}
        {couponError && <span role="alert" style={errorText}>{couponError}</span>}
        <span style={hint}>Try SAVE10 or WELCOME20.</span>
      </div>

      <div style={block}>
        <Title>Summary</Title>
        <OrderSummary totals={totals} coupon={coupon}>
          <button
            onClick={() => navigate(signedIn ? "/checkout" : "/login?next=/checkout")}
            style={{ ...primary, alignSelf: "flex-start" }}
          >
            {signedIn ? "Checkout" : "Sign in to check out"}
          </button>
        </OrderSummary>
      </div>
    </>
  );
};