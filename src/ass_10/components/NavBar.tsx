import React from "react";

interface NavBarProps {
  active: string;
  favoriteCount: number;
}

function getBorderRadius(index: number, totalItems: number) {
  if (index === 0) return "20px 4px 4px 20px";
  if (index === totalItems - 1) return "4px 20px 20px 4px";
  return "4px";
}

export const NavBar: React.FC<NavBarProps> = ({ active, favoriteCount }) => {
  const links = [
    { key: "search", label: "Search", href: "#/" },
    { key: "favorites", label: favoriteCount ? `Favorites · ${favoriteCount}` : "Favorites", href: "#/favorites" },
  ];

  return (
    <nav aria-label="Movie sections" style={{ display: "flex", gap: "2px", marginTop: 16 }}>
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
            {link.label}
          </a>
        );
      })}
    </nav>
  );
};