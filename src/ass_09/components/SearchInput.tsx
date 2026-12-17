import React, { useState } from "react";
import { field } from "../ui";

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
}

export const SearchInput: React.FC<SearchInputProps> = ({ value, onChange }) => {
  const [focused, setFocused] = useState(false);

  return (
    <>
      <style>{".blog-input::placeholder{color:var(--subdued);opacity:.7}"}</style>
      <input
        className="blog-input"
        type="search"
        aria-label="Search posts"
        placeholder="Search by keyword"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={field(focused, "20px")}
      />
    </>
  );
};