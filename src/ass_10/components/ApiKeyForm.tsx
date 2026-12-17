import React, { useState } from "react";
import { Title } from "../../components/Title";
import { backLink, block, errorText, field, hint, inputClass, primary } from "../ui";

interface ApiKeyFormProps {
  error?: string;
  onSave: (key: string) => void;
}

export const ApiKeyForm: React.FC<ApiKeyFormProps> = ({ error, onSave }) => {
  const [value, setValue] = useState("");
  const [focused, setFocused] = useState(false);
  const [problem, setProblem] = useState("");

  const submit = () => {
    const key = value.trim();
    if (!key) {
      setProblem("Paste your API key first.");
      return;
    }
    setProblem("");
    onSave(key);
  };

  return (
    <form noValidate onSubmit={(event) => { event.preventDefault(); submit(); }} style={block}>
      <Title>OMDb API key</Title>
      <span style={hint}>
        OMDb needs a free API key. Put it in .env.local as VITE_OMDB_API_KEY, or paste it here to keep it in this browser.
      </span>
      <div style={{ display: "flex", gap: "2px" }}>
        <input
          className={inputClass}
          type="password"
          autoComplete="off"
          spellCheck={false}
          aria-label="OMDb API key"
          placeholder="API key"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={{ ...field(focused, "20px 4px 4px 20px"), flex: 1 }}
        />
        <button type="submit" style={{ ...primary, borderRadius: "4px 20px 20px 4px", padding: "6px 18px", flexShrink: 0 }}>
          Save key
        </button>
      </div>
      {(problem || error) && <span role="alert" style={errorText}>{problem || error}</span>}
      <a href="https://www.omdbapi.com/apikey.aspx" target="_blank" rel="noreferrer" className="text-underline" style={backLink}>
        Get a free key from omdbapi.com
      </a>
    </form>
  );
};