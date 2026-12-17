import React, { useEffect, useState } from "react";
import { Title } from "../../components/Title";
import { DEPARTMENTS, SEMESTERS } from "../attendance";
import { Notice } from "../components/Notice";
import { Segmented } from "../components/Segmented";
import { selectAllSubjects, selectClassesBySubject } from "../store/selectors";
import { createSubject, deleteSubject, subjectMutationReset } from "../store/subjectsSlice";
import { useAppDispatch, useAppSelector } from "../store/typed";
import type { SubjectDraft } from "../types";
import { block, bodyText, clampOneLine, detailText, errorText, field, hint, inputClass, meta, pill, primary, stack } from "../ui";
import { firstError, normalizeSubject, validateSubject } from "../validation";
import type { Errors } from "../validation";

function getBorderRadius(index: number, totalItems: number) {
  if (totalItems === 1) return "20px";
  if (index === 0) return "20px 20px 4px 4px";
  if (index === totalItems - 1) return "4px 4px 20px 20px";
  return "4px";
}

export const SubjectsPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const subjects = useAppSelector(selectAllSubjects);
  const classes = useAppSelector(selectClassesBySubject);
  const mutation = useAppSelector((state) => state.subjects.mutation);
  const mutationError = useAppSelector((state) => state.subjects.mutationError);
  const [draft, setDraft] = useState<SubjectDraft>({ code: "", name: "", department: "CSE", semester: 5 });
  const [errors, setErrors] = useState<Errors<SubjectDraft>>({});
  const [focused, setFocused] = useState<string | null>(null);
  const busy = mutation === "loading";

  useEffect(() => {
    dispatch(subjectMutationReset());
  }, [dispatch]);

  const submit = async () => {
    const clean = normalizeSubject(draft);
    const found = validateSubject(clean, subjects);
    setErrors(found);
    if (firstError(found)) return;
    const result = await dispatch(createSubject(clean));
    if (createSubject.fulfilled.match(result)) setDraft((current) => ({ ...current, code: "", name: "" }));
  };

  return (
    <>
      <div style={block}>
        <Title>Subjects — {subjects.length}</Title>
        {subjects.length === 0 ? <Notice message="No subjects yet. Add one below." /> : (
          <div style={stack}>
            {subjects.map((subject, index) => {
              const count = classes[subject.id] ?? 0;
              return (
                <div key={subject.id} style={{
                  background: "var(--secondary)", borderRadius: getBorderRadius(index, subjects.length),
                  padding: "14px 18px", display: "flex", alignItems: "center", gap: "16px",
                }}>
                  <div style={{ display: "flex", flexDirection: "column", gap: "6px", minWidth: 0, flex: 1 }}>
                    <span style={{ ...bodyText, ...clampOneLine }}>{subject.code}&nbsp;·&nbsp;{subject.name}</span>
                    <span style={{ ...detailText, ...clampOneLine }}>
                      {subject.department}&nbsp;·&nbsp;Semester {subject.semester}&nbsp;·&nbsp;{count} classes recorded
                    </span>
                  </div>
                  {count > 0 ? <span style={{ ...meta, flexShrink: 0 }}>In use</span> : (
                    <button
                      type="button"
                      onClick={() => void dispatch(deleteSubject(subject.id))}
                      disabled={busy}
                      style={{ ...pill, flexShrink: 0 }}
                    >
                      Delete
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
        <span style={hint}>Subjects that already have saved attendance can't be deleted.</span>
      </div>

      <form noValidate onSubmit={(event) => { event.preventDefault(); void submit(); }} style={block}>
        <Title>Add subject</Title>
        <div style={stack}>
          <input
            className={inputClass} aria-label="Subject code" placeholder="Subject code, like CS504"
            value={draft.code} onChange={(e) => setDraft((current) => ({ ...current, code: e.target.value }))}
            onFocus={() => setFocused("code")} onBlur={() => setFocused(null)}
            style={field(focused === "code", "20px 20px 4px 4px")}
          />
          <input
            className={inputClass} aria-label="Subject name" placeholder="Subject name"
            value={draft.name} onChange={(e) => setDraft((current) => ({ ...current, name: e.target.value }))}
            onFocus={() => setFocused("name")} onBlur={() => setFocused(null)}
            style={field(focused === "name", "4px 4px 20px 20px")}
          />
        </div>
        {errors.code && <span role="alert" style={errorText}>{errors.code}</span>}
        {errors.name && <span role="alert" style={errorText}>{errors.name}</span>}
        <Segmented
          label="Department"
          options={DEPARTMENTS.map((department) => ({ value: department, label: department }))}
          value={draft.department}
          onChange={(department) => setDraft((current) => ({ ...current, department }))}
        />
        <Segmented
          label="Semester"
          options={SEMESTERS.map((semester) => ({ value: semester, label: String(semester) }))}
          value={draft.semester}
          onChange={(semester) => setDraft((current) => ({ ...current, semester }))}
        />
        <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          <button type="submit" disabled={busy} style={{ ...primary, opacity: busy ? 0.7 : 1 }}>
            {busy ? "Saving…" : "Add subject"}
          </button>
          {mutation === "failed" && mutationError && <span role="alert" style={errorText}>{mutationError}</span>}
        </div>
      </form>
    </>
  );
};