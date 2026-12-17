import React from "react";
import type { Entry } from "../expenses";
import { emptyCard } from "../ui";
import { ExpenseCard } from "./ExpenseCard";

interface ExpenseListProps {
  entries: Entry[];
  onDelete: (id: number) => void;
}

export const ExpenseList: React.FC<ExpenseListProps> = ({ entries, onDelete }) => {
  if (entries.length === 0) return <div style={emptyCard}>No transactions found</div>;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2px", width: "100%" }}>
      {entries.map((entry, index) => (
        <ExpenseCard
          key={entry.id}
          title={entry.title}
          amount={entry.amount}
          type={entry.type}
          category={entry.category}
          date={entry.date}
          index={index}
          total={entries.length}
          onDelete={() => onDelete(entry.id)}
        />
      ))}
    </div>
  );
};