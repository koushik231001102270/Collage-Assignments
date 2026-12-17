import React, { useState } from "react";
import { Title } from "../../components/Title";
import { entryTypes, expenseCategories, incomeCategories, today } from "../expenses";
import type { Category, EntryDraft, EntryType } from "../expenses";
import { block, errorText, field, primary } from "../ui";
import { Segmented } from "./Segmented";

interface ExpenseFormProps {
  onAdd: (draft: EntryDraft) => void;
}

function getBorderRadius(index: number, totalItems: number) {
  if (totalItems === 1) return "20px";
  if (index === 0) return "20px 20px 4px 4px";
  if (index === totalItems - 1) return "4px 4px 20px 20px";
  return "4px";
}

export const ExpenseForm: React.FC<ExpenseFormProps> = ({ onAdd }) => {
  const [type, setType] = useState<EntryType>("Expense");
  const [category, setCategory] = useState<Category>(expenseCategories[0]);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(today);
  const [focused, setFocused] = useState<string | null>(null);
  const [error, setError] = useState("");

  const options: Category[] = type === "Expense" ? expenseCategories : incomeCategories;

  const changeType = (next: EntryType) => {
    setType(next);
    setCategory(next === "Expense" ? expenseCategories[0] : incomeCategories[0]);
  };

  const submit = () => {
    const value = Number(amount);
    if (!title.trim()) return setError("Give the entry a title.");
    if (!(value > 0)) return setError("Enter an amount above zero.");
    if (!date) return setError("Pick a date.");
    onAdd({ title: title.trim(), amount: Math.round(value * 100) / 100, type, category, date });
    setTitle("");
    setAmount("");
    setError("");
  };

  const focusProps = (key: string) => ({
    onFocus: () => setFocused(key),
    onBlur: () => setFocused(null),
  });

  return (
    <form
      noValidate
      onSubmit={(event) => { event.preventDefault(); submit(); }}
      style={block}
    >
      <style>{".exp-input::placeholder{color:var(--subdued);opacity:.7}"}</style>
      <Title>Add entry</Title>
      <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
        <input
          className="exp-input" aria-label="Title" placeholder="What was it for?"
          value={title} onChange={(e) => setTitle(e.target.value)}
          style={field(focused === "title", getBorderRadius(0, 3))} {...focusProps("title")}
        />
        <input
          className="exp-input" type="number" inputMode="decimal" min="0" step="0.01"
          aria-label="Amount in rupees" placeholder="Amount in ₹"
          value={amount} onChange={(e) => setAmount(e.target.value)}
          style={field(focused === "amount", getBorderRadius(1, 3))} {...focusProps("amount")}
        />
        <input
          type="date" aria-label="Date"
          value={date} onChange={(e) => setDate(e.target.value)}
          style={field(focused === "date", getBorderRadius(2, 3))} {...focusProps("date")}
        />
      </div>
      <Segmented label="Type" options={entryTypes} value={type} onChange={changeType} />
      <Segmented label="Category" options={options} value={category} onChange={setCategory} />
      {error && <span style={errorText}>{error}</span>}
      <button type="submit" style={{ ...primary, alignSelf: "flex-start" }}>
        Add {type.toLowerCase()}
      </button>
    </form>
  );
};