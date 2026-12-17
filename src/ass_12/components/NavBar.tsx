import React from "react";
import { hint, pill } from "../ui";

interface NavBarProps {
  active: string;
  cartCount: number;
  userName: string | null;
  onSignOut: () => void;
}

const links = [
  { key: "shop", label: "Shop", href: "#/" },
  { key: "cart", label: "Cart", href: "#/cart" },
  { key: "orders", label: "Orders", href: "#/orders" },
  { key: "activity", label: "Activity", href: "#/activity" },
];

function getBorderRadius(index: number, totalItems: number) {
  if (index === 0) return "20px 4px 4px 20px";
  if (index === totalItems - 1) return "4px 20px 20px 4px";
  return "4px";
}

export const NavBar: React.FC<NavBarProps> = ({ active, cartCount, userName, onSignOut }) => {
  return (
    <nav style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px", marginTop: 16 }}>
      <div style={{ display: "flex", gap: "2px" }}>
        {links.map((link, index) => {
          const current = link.key === active;
          return (
            <a
              key={link.key}
              href={link.href}
              aria-current={current ? "page" : undefined}
              style={{
                fontSize: "12px", letterSpacing: ".04em", lineHeight: "16px",
                padding: "6px 14px", textDecoration: "none", cursor: "default",
                borderRadius: getBorderRadius(index, links.length),
                background: current ? "rgba(255, 255, 255, 0.1)" : "var(--secondary)",
                color: current ? "var(--default)" : "var(--subdued)",
                transition: "all 0.2s ease-in-out",
              }}
            >
              {link.label}{link.key === "cart" && cartCount > 0 ? ` · ${cartCount}` : ""}
            </a>
          );
        })}
      </div>
      {userName ? (
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <span style={hint}>{userName}</span>
          <button onClick={onSignOut} style={pill}>Sign out</button>
        </div>
      ) : (
        <a href="#/login" style={pill}>Sign in</a>
      )}
    </nav>
  );
};