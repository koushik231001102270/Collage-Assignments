import React from "react";

interface NavBarProps {
  active: string;
}

const links = [
  { key: "register", label: "Register", href: "#/" },
  { key: "students", label: "Students", href: "#/students" },
  { key: "subjects", label: "Subjects", href: "#/subjects" },
  { key: "reports", label: "Reports", href: "#/reports" },
];

function getBorderRadius(index: number, totalItems: number) {
  if (index === 0) return "20px 4px 4px 20px";
  if (index === totalItems - 1) return "4px 20px 20px 4px";
  return "4px";
}

export const NavBar: React.FC<NavBarProps> = ({ active }) => {
  return (
    <nav aria-label="Attendance sections" style={{ display: "flex", gap: "2px", flexWrap: "wrap", marginTop: 16 }}>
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