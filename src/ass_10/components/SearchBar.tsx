import React, { useState } from "react";
import { YEARS } from "../movies";
import { MIN_QUERY_LENGTH } from "../omdb";
import type { MediaType } from "../omdb";
import { block, field, hint, inputClass, optionLabel } from "../ui";
import { Segmented } from "./Segmented";

interface SearchBarProps {
  value: string;
  typing: boolean;
  type: MediaType;
  year: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onTypeChange: (type: MediaType) => void;
  onYearChange: (year: string) => void;
}

const typeOptions: { value: MediaType; label: string }[] = [
  { value: "all", label: "All" },
  { value: "movie", label: "Movies" },
  { value: "series", label: "Series" },
  { value: "episode", label: "Episodes" },
];

export const SearchBar: React.FC<SearchBarProps> = ({
  value, typing, type, year, onChange, onSubmit, onTypeChange, onYearChange,
}) => {
  const [focused, setFocused] = useState<"query" | "year" | null>(null);
  const length = value.trim().length;
  const status =
    length < MIN_QUERY_LENGTH ? `Type at least ${MIN_QUERY_LENGTH} letters of a title.`
      : typing ? "Waiting for you to stop typing…"
        : "Results update as you type. Press Enter to search straight away.";

  return (
    <form role="search" onSubmit={(event) => { event.preventDefault(); onSubmit(); }} style={block}>
      <input
        className={inputClass}
        type="search"
        aria-label="Search titles"
        placeholder="Search movies and series"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocused("query")}
        onBlur={() => setFocused(null)}
        style={field(focused === "query", "20px")}
      />
      <span aria-live="polite" style={hint}>{status}</span>
      <Segmented label="Type" options={typeOptions} value={type} onChange={onTypeChange} />
      <label style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        <span style={optionLabel}>Year</span>
        <select
          value={year}
          onChange={(e) => onYearChange(e.target.value)}
          onFocus={() => setFocused("year")}
          onBlur={() => setFocused(null)}
          style={{
            ...field(focused === "year", "20px"),
            width: "auto", fontSize: "12px", letterSpacing: ".04em", lineHeight: "16px", padding: "6px 14px",
          }}
        >
          <option value="">Any year</option>
          {YEARS.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
      </label>
    </form>
  );
};