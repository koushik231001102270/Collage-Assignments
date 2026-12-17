import React, { useState } from "react";
import { Title } from "../../components/Title";
import { LineItem } from "../components/LineItem";
import { Notice } from "../components/Notice";
import { OrderSummary } from "../components/OrderSummary";
import { formatDateTime, formatMoney } from "../pricing";
import { navigate } from "../router";
import { selectOrderById, selectOrders } from "../store/selectors";
import { useAppSelector } from "../store/typed";
import type { PaymentMethod } from "../types";
import { backLink, block, card, clampOneLine, meta } from "../ui";

interface OrderRowProps {
  id: string;
  createdAt: string;
  itemCount: number;
  total: number;
  payment: PaymentMethod;
  index: number;
  count: number;
}

function getBorderRadius(index: number, totalItems: number) {
  if (totalItems === 1) return "20px";
  if (index === 0) return "20px 20px 4px 4px";
  if (index === totalItems - 1) return "4px 4px 20px 20px";
  return "4px";
}

const OrderRow: React.FC<OrderRowProps> = ({ id, createdAt, itemCount, total, payment, index, count }) => {
  const [hovered, setHovered] = useState(false);

  return (
    <a
      href={`#/orders/${encodeURIComponent(id)}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: hovered ? "rgba(255, 255, 255, 0.1)" : "var(--secondary)",
        borderRadius: getBorderRadius(index, count),
        display: "flex", alignItems: "center", gap: "16px", padding: "14px 18px",
        textDecoration: "none", cursor: "default", transition: "all 0.2s ease-in-out",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "6px", minWidth: 0, flex: 1 }}>
        <span style={{ fontSize: "16px", color: "var(--default)", ...clampOneLine }}>{id}</span>
        <span style={{ fontSize: "12px", letterSpacing: "0.5px", color: "var(--subdued)", opacity: 0.7, ...clampOneLine }}>
          {itemCount} items&nbsp;·&nbsp;{formatDateTime(createdAt)}
        </span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "6px", flexShrink: 0, whiteSpace: "nowrap" }}>
        <span style={{ fontSize: "16px", color: "var(--default)" }}>{formatMoney(total)}</span>
        <span style={meta}>{payment}</span>
      </div>
    </a>
  );
};

export const OrdersPage: React.FC = () => {
  const orders = useAppSelector(selectOrders);

  if (orders.length === 0) {
    return <Notice message="No orders yet" actionLabel="Start shopping" onAction={() => navigate("/")} />;
  }

  return (
    <div style={block}>
      <Title>Order history — {orders.length}</Title>
      <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
        {orders.map((order, index) => (
          <OrderRow
            key={order.id}
            id={order.id}
            createdAt={order.createdAt}
            itemCount={order.totals.itemCount}
            total={order.totals.total}
            payment={order.payment}
            index={index}
            count={orders.length}
          />
        ))}
      </div>
    </div>
  );
};

interface OrderPageProps {
  id: string;
}

export const OrderPage: React.FC<OrderPageProps> = ({ id }) => {
  const order = useAppSelector((state) => selectOrderById(state, id));

  if (!order) {
    return <Notice message="Order not found" actionLabel="All orders" onAction={() => navigate("/orders")} />;
  }

  return (
    <>
      <a href="#/orders" className="text-underline" style={backLink}>← All orders</a>
      <div style={{ ...card, borderRadius: "20px" }}>
        <h2>Order confirmed</h2>
        <span style={meta}>{order.id}&nbsp;·&nbsp;{formatDateTime(order.createdAt)}</span>
        <p>Thanks, {order.shipping.name}. Your order is on its way to {order.shipping.city}.</p>
      </div>
      <div style={block}>
        <Title>Items — {order.totals.itemCount}</Title>
        <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
          {order.items.map((item, index) => (
            <LineItem
              key={item.id}
              title={item.title}
              image={item.image}
              detail={`${item.quantity} × ${formatMoney(item.price)}`}
              amount={formatMoney(item.price * item.quantity)}
              index={index}
              total={order.items.length}
            />
          ))}
        </div>
      </div>
      <div style={block}>
        <Title>Payment — {order.payment}</Title>
        <OrderSummary totals={order.totals} coupon={order.coupon} />
      </div>
      <div style={block}>
        <Title>Shipping to</Title>
        <div style={{ ...card, borderRadius: "20px" }}>
          <span style={{ fontSize: "16px", color: "var(--default)" }}>{order.shipping.name}</span>
          <span style={{ fontSize: "12px", letterSpacing: "0.5px", color: "var(--subdued)", opacity: 0.7 }}>
            {order.shipping.address}&nbsp;·&nbsp;{order.shipping.city}&nbsp;·&nbsp;{order.shipping.postcode}
          </span>
        </div>
      </div>
    </>
  );
};