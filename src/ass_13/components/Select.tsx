import React, { useState } from "react";
import { field, hint, labelColumn } from "../ui";

interface SelectProps {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}

export const Select: React.FC<SelectProps> = ({ label, value, options, onChange }) => {
  const [focused, setFocused] = useState(false);

  return (
    <label style={{ ...labelColumn, flex: "1 1 200px" }}>
      <span style={hint}>{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={field(focused, "20px")}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    </label>
  );
};