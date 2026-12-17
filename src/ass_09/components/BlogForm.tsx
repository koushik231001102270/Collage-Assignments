import React, { useState } from "react";
import { Title } from "../../components/Title";
import { WORD_LIMIT, countWords } from "../blogs";
import type { BlogDraft } from "../blogs";
import { block, errorText, field, pill, primary } from "../ui";
import { MediaEditor } from "./MediaEditor";

interface BlogFormProps {
  heading: string;
  submitLabel: string;
  initial?: BlogDraft;
  saving: boolean;
  error?: string;
  onSave: (draft: BlogDraft) => void;
  onCancel: () => void;
}

const blank: BlogDraft = { title: "", author: "", content: "", media: [] };

function getBorderRadius(index: number, totalItems: number) {
  if (totalItems === 1) return "20px";
  if (index === 0) return "20px 20px 4px 4px";
  if (index === totalItems - 1) return "4px 4px 20px 20px";
  return "4px";
}

export const BlogForm: React.FC<BlogFormProps> = ({
  heading, submitLabel, initial, saving, error, onSave, onCancel,
}) => {
  const [draft, setDraft] = useState<BlogDraft>(initial ?? blank);
  const [focused, setFocused] = useState<string | null>(null);
  const [problem, setProblem] = useState("");

  const words = countWords(draft.content);
  const overLimit = words > WORD_LIMIT;

  const submit = () => {
    if (!draft.title.trim()) return setProblem("Give the post a title.");
    if (!draft.author.trim()) return setProblem("Add the author's name.");
    if (words === 0) return setProblem("Write some content first.");
    if (overLimit) return setProblem(`Posts are limited to ${WORD_LIMIT} words. Remove ${words - WORD_LIMIT} to save.`);
    setProblem("");
    onSave({ ...draft, title: draft.title.trim(), author: draft.author.trim(), content: draft.content.trim() });
  };

  const focusProps = (key: string) => ({
    onFocus: () => setFocused(key),
    onBlur: () => setFocused(null),
  });

  return (
    <form
      noValidate
      onSubmit={(event) => { event.preventDefault(); submit(); }}
      style={{ display: "flex", flexDirection: "column", gap: "32px" }}
    >
      <style>{".blog-input::placeholder{color:var(--subdued);opacity:.7}"}</style>
      <div style={block}>
        <Title>{heading}</Title>
        <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
          <input
            className="blog-input" aria-label="Title" placeholder="Title"
            value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })}
            style={field(focused === "title", getBorderRadius(0, 3))} {...focusProps("title")}
          />
          <input
            className="blog-input" aria-label="Author" placeholder="Author"
            value={draft.author} onChange={(e) => setDraft({ ...draft, author: e.target.value })}
            style={field(focused === "author", getBorderRadius(1, 3))} {...focusProps("author")}
          />
          <textarea
            className="blog-input" aria-label="Content" rows={12}
            placeholder={`Write your post, up to ${WORD_LIMIT} words`}
            value={draft.content} onChange={(e) => setDraft({ ...draft, content: e.target.value })}
            style={{ ...field(focused === "content", getBorderRadius(2, 3)), resize: "vertical", lineHeight: "24px" }}
            {...focusProps("content")}
          />
        </div>
        <span aria-live="polite" style={{
          alignSelf: "flex-end", fontSize: "12px", letterSpacing: ".04em",
          color: overLimit ? "#ffb4ab" : "var(--subdued)", opacity: overLimit ? 1 : 0.7,
        }}>
          {words} / {WORD_LIMIT} words
        </span>
      </div>

      <MediaEditor media={draft.media} onChange={(media) => setDraft({ ...draft, media })} />

      <div style={block}>
        {(problem || error) && <span role="alert" style={errorText}>{problem || error}</span>}
        <div style={{ display: "flex", gap: "2px" }}>
          <button
            type="submit"
            disabled={saving}
            style={{ ...primary, borderRadius: "20px 4px 4px 20px", opacity: saving ? 0.7 : 1 }}
          >
            {saving ? "Saving…" : submitLabel}
          </button>
          <button
            type="button"
            onClick={onCancel}
            style={{ ...pill, borderRadius: "4px 20px 20px 4px", background: "var(--secondary)", color: "var(--subdued)" }}
          >
            Cancel
          </button>
        </div>
      </div>
    </form>
  );
};