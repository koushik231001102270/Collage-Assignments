import React, { useEffect, useState } from "react";
import { Title } from "../../components/Title";
import { DEPARTMENTS, SECTIONS, SEMESTERS } from "../attendance";
import { Notice } from "../components/Notice";
import { Segmented } from "../components/Segmented";
import { navigate } from "../router";
import { selectAllStudents, selectStudentById } from "../store/selectors";
import { createStudent, studentMutationReset, updateStudent } from "../store/studentsSlice";
import { useAppDispatch, useAppSelector } from "../store/typed";
import type { Student, StudentDraft } from "../types";
import { backLink, block, errorText, field, inputClass, pill, primary, stack } from "../ui";
import { firstError, normalizeStudent, validateStudent } from "../validation";
import type { Errors } from "../validation";

interface StudentFormPageProps {
  id?: string;
}

type TextKey = "rollNo" | "name" | "email";

const textFields: { key: TextKey; label: string; type: string; autoComplete: string }[] = [
  { key: "rollNo", label: "Student ID", type: "text", autoComplete: "off" },
  { key: "name", label: "Full name", type: "text", autoComplete: "off" },
  { key: "email", label: "Email", type: "email", autoComplete: "off" },
];

const blankStudent: StudentDraft = { rollNo: "", name: "", email: "", department: "CSE", semester: 1, section: "A" };

function toDraft(student: Student): StudentDraft {
  return {
    rollNo: student.rollNo, name: student.name, email: student.email,
    department: student.department, semester: student.semester, section: student.section,
  };
}

function getBorderRadius(index: number, totalItems: number) {
  if (totalItems === 1) return "20px";
  if (index === 0) return "20px 20px 4px 4px";
  if (index === totalItems - 1) return "4px 4px 20px 20px";
  return "4px";
}

export const StudentFormPage: React.FC<StudentFormPageProps> = ({ id }) => {
  const dispatch = useAppDispatch();
  const students = useAppSelector(selectAllStudents);
  const existing = useAppSelector((state) => (id ? selectStudentById(state, id) : undefined));
  const mutation = useAppSelector((state) => state.students.mutation);
  const mutationError = useAppSelector((state) => state.students.mutationError);
  const [draft, setDraft] = useState<StudentDraft>(() => (existing ? toDraft(existing) : blankStudent));
  const [errors, setErrors] = useState<Errors<StudentDraft>>({});
  const [focused, setFocused] = useState<string | null>(null);
  const saving = mutation === "loading";

  useEffect(() => {
    dispatch(studentMutationReset());
  }, [dispatch]);

  if (id && !existing) {
    return <Notice message="Student not found" actionLabel="All students" onAction={() => navigate("/students")} />;
  }

  const submit = async () => {
    const clean = normalizeStudent(draft);
    const found = validateStudent(clean, students, existing?.id);
    setErrors(found);
    if (firstError(found)) return;
    const result = existing
      ? await dispatch(updateStudent({ ...clean, id: existing.id }))
      : await dispatch(createStudent(clean));
    if (result.meta.requestStatus === "fulfilled") navigate("/students");
  };

  return (
    <>
      <a href="#/students" className="text-underline" style={backLink}>← All students</a>
      <form
        noValidate
        onSubmit={(event) => { event.preventDefault(); void submit(); }}
        style={{ display: "flex", flexDirection: "column", gap: "32px" }}
      >
        <div style={block}>
          <Title>{existing ? "Edit student" : "New student"}</Title>
          <div style={stack}>
            {textFields.map(({ key, label, type, autoComplete }, index) => (
              <input
                key={key}
                className={inputClass}
                type={type}
                aria-label={label}
                placeholder={label}
                autoComplete={autoComplete}
                aria-invalid={Boolean(errors[key])}
                value={draft[key]}
                onChange={(e) => setDraft((current) => ({ ...current, [key]: e.target.value }))}
                onFocus={() => setFocused(key)}
                onBlur={() => setFocused(null)}
                style={field(focused === key, getBorderRadius(index, textFields.length))}
              />
            ))}
          </div>
          {textFields.map(({ key }) => errors[key] && <span key={key} role="alert" style={errorText}>{errors[key]}</span>)}
        </div>

        <div style={block}>
          <Title>Class</Title>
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
          <Segmented
            label="Section"
            options={SECTIONS.map((section) => ({ value: section, label: section }))}
            value={draft.section}
            onChange={(section) => setDraft((current) => ({ ...current, section }))}
          />
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          <button type="submit" disabled={saving} style={{ ...primary, opacity: saving ? 0.7 : 1 }}>
            {saving ? "Saving…" : existing ? "Save changes" : "Add student"}
          </button>
          <a href="#/students" style={pill}>Cancel</a>
          {mutation === "failed" && mutationError && <span role="alert" style={errorText}>{mutationError}</span>}
        </div>
      </form>
    </>
  );
};