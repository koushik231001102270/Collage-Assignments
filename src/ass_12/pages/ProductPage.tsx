import React, { useEffect, useState } from "react";
import { Notice } from "../components/Notice";
import { QuantityStepper } from "../components/QuantityStepper";
import { MAX_QUANTITY, formatCategory, formatMoney } from "../pricing";
import { navigate } from "../router";
import { itemAdded } from "../store/cartSlice";
import { fetchProductById } from "../store/productsSlice";
import { selectProductById } from "../store/selectors";
import { useAppDispatch, useAppSelector } from "../store/typed";
import { backLink, card, hint, meta, primary } from "../ui";

interface ProductPageProps {
  id: number;
}

export const ProductPage: React.FC<ProductPageProps> = ({ id }) => {
  const dispatch = useAppDispatch();
  const product = useAppSelector((state) => selectProductById(state, id));
  const listStatus = useAppSelector((state) => state.products.status);
  const detailStatus = useAppSelector((state) => state.products.detailStatus);
  const detailError = useAppSelector((state) => state.products.detailError);
  const inCart = useAppSelector((state) => state.cart.items.find((item) => item.id === id)?.quantity ?? 0);
  const [quantity, setQuantity] = useState(1);
  const [imageFailed, setImageFailed] = useState(false);
  const room = MAX_QUANTITY - inCart;

  useEffect(() => {
    if (!product && (listStatus === "succeeded" || listStatus === "failed")) {
      void dispatch(fetchProductById(id));
    }
  }, [dispatch, id, listStatus, product]);

  if (!product) {
    if (detailStatus === "failed") {
      return (
        <Notice
          message="Couldn't show this product"
          detail={detailError ?? undefined}
          actionLabel="All products"
          onAction={() => navigate("/")}
        />
      );
    }
    return <Notice message="Loading product…" />;
  }

  const addToCart = () => {
    dispatch(itemAdded({ product, quantity: Math.min(quantity, room) }));
    setQuantity(1);
  };

  return (
    <>
      <a href="#/" className="text-underline" style={backLink}>← All products</a>
      <article style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
        <div style={{
          background: "var(--default)", borderRadius: "20px 20px 4px 4px", padding: "24px",
          display: "flex", justifyContent: "center",
        }}>
          {imageFailed ? <span style={{ ...meta, color: "var(--background)" }}>Image unavailable</span> : (
            <img
              src={product.image} alt={product.title} draggable={false}
              onError={() => setImageFailed(true)}
              style={{ height: "240px", maxWidth: "100%", objectFit: "contain" }}
            />
          )}
        </div>
        <div style={{ ...card, borderRadius: "4px" }}>
          <h2 style={{ overflowWrap: "anywhere" }}>{product.title}</h2>
          <span style={meta}>
            {formatCategory(product.category)}&nbsp;·&nbsp;{product.rating.rate.toFixed(1)} / 5&nbsp;·&nbsp;{product.rating.count} reviews
          </span>
          <span style={{ fontSize: "16px", color: "var(--default)" }}>{formatMoney(product.price)}</span>
        </div>
        <div style={{ ...card, borderRadius: "4px 4px 20px 20px" }}>
          <p style={{ userSelect: "text", overflowWrap: "anywhere" }}>{product.description}</p>
        </div>
      </article>
      <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
        <QuantityStepper
          label="Quantity"
          value={Math.min(quantity, Math.max(1, room))}
          max={Math.max(1, room)}
          onChange={setQuantity}
        />
        <button onClick={addToCart} disabled={room <= 0} style={{ ...primary, opacity: room <= 0 ? 0.7 : 1 }}>
          {room <= 0 ? "Cart limit reached" : "Add to cart"}
        </button>
        {inCart > 0 && (
          <span style={hint}>
            {inCart} in cart&nbsp;·&nbsp;<a href="#/cart" className="text-underline" style={{ cursor: "default" }}>View cart</a>
          </span>
        )}
      </div>
    </>
  );
};