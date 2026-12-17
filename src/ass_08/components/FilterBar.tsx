import React, { useState } from "react";
import { categories } from "../expenses";
import type { CategoryFilter } from "../expenses";
import { field } from "../ui";

interface FilterBarProps {
  search: string;
  category: CategoryFilter;
  onSearch: (value: string) => void;
  onCategory: (value: CategoryFilter) => void;
}

export const FilterBar: React.FC<FilterBarProps> = ({ search, category, onSearch, onCategory }) => {
  const [focused, setFocused] = useState<"search" | "category" | null>(null);

  return (
    <div style={{ display: "flex", gap: "2px" }}>
      <style>{".exp-input::placeholder{color:var(--subdued);opacity:.7}"}</style>
      <input
        className="exp-input" type="search" aria-label="Search transactions" placeholder="Search"
        value={search} onChange={(e) => onSearch(e.target.value)}
        onFocus={() => setFocused("search")} onBlur={() => setFocused(null)}
        style={{ ...field(focused === "search", "20px 4px 4px 20px"), flex: 1 }}
      />
      <select
        aria-label="Filter by category"
        value={category} onChange={(e) => onCategory(e.target.value as CategoryFilter)}
        onFocus={() => setFocused("category")} onBlur={() => setFocused(null)}
        style={{ ...field(focused === "category", "4px 20px 20px 4px"), width: "auto", flexShrink: 0, cursor: "default" }}
      >
        <option value="All">All categories</option>
        {categories.map((item) => (
          <option key={item} value={item}>{item}</option>
        ))}
      </select>
    </div>
  );
};