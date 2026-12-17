import React, { useEffect, useState } from "react";
import { Title } from "../../components/Title";
import { formatDate, formatDateTime, todayKey } from "../attendance";
import { MarkRow } from "../components/MarkRow";
import { Notice } from "../components/Notice";
import { Segmented } from "../components/Segmented";
import { StatTiles } from "../components/StatTiles";
import { navigate } from "../router";
import { allMarked, draftDiscarded, saveRegister, selectionChanged, statusMarked } from "../store/attendanceSlice";
import {
  selectAllSubjects, selectClassSections, selectClassSummary, selectCurrentMarks, selectHasDraft,
  selectRoster, selectSavedRegister, selectSelectedSubject, selectSemesterSubjects, selectSubjectSemesters,
} from "../store/selectors";
import { useAppDispatch, useAppSelector } from "../store/typed";
import { block, errorText, field, hint, inputClass, labelColumn, labelRow, pill, primary } from "../ui";

export const RegisterPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const selection = useAppSelector((state) => state.attendance.selection);
  const subjects = useAppSelector(selectAllSubjects);
  const semesters = useAppSelector(selectSubjectSemesters);
  const semesterSubjects = useAppSelector(selectSemesterSubjects);
  const subject = useAppSelector(selectSelectedSubject);
  const sections = useAppSelector(selectClassSections);
  const roster = useAppSelector(selectRoster);
  const marks = useAppSelector(selectCurrentMarks);
  const summary = useAppSelector(selectClassSummary);
  const saved = useAppSelector(selectSavedRegister);
  const hasDraft = useAppSelector(selectHasDraft);
  const saveStatus = useAppSelector((state) => state.attendance.save);
  const saveError = useAppSelector((state) => state.attendance.saveError);
  const [today] = useState(todayKey);
  const [dateFocused, setDateFocused] = useState(false);
  const saving = saveStatus === "loading";
  const rosterIds = roster.map((student) => student.id);

  // Point the selection at a real subject and section once data is loaded.
  useEffect(() => {
    if (subject || subjects.length === 0) return;
    const fallback = semesterSubjects[0] ?? subjects[0];
    dispatch(selectionChanged({ semester: fallback.semester, subjectId: fallback.id }));
  }, [dispatch, subject, subjects, semesterSubjects]);

  useEffect(() => {
    if (sections.length > 0 && !sections.includes(selection.section)) {
      dispatch(selectionChanged({ section: sections[0] }));
    }
  }, [dispatch, sections, selection.section]);

  const changeSemester = (semester: number) => {
    const first = subjects.find((item) => item.semester === semester);
    dispatch(selectionChanged({ semester, subjectId: first?.id ?? "" }));
  };

  const statusLine =
    saveStatus === "failed" && saveError ? <span role="alert" style={errorText}>{saveError}</span>
      : hasDraft ? <span style={hint}>Unsaved changes{summary.unmarked ? ` · ${summary.unmarked} not marked` : ""}</span>
        : saveStatus === "succeeded" ? <span role="status" style={hint}>Attendance saved.</span>
          : null;

  const renderRegister = () => {
    if (subjects.length === 0) {
      return <Notice message="No subjects yet" actionLabel="Add a subject" onAction={() => navigate("/subjects")} />;
    }
    if (!subject) return <Notice message="Loading class…" />;
    if (roster.length === 0) {
      return (
        <Notice
          message={`No students in ${subject.department} semester ${subject.semester}, section ${selection.section}`}
          actionLabel="Add student"
          onAction={() => navigate("/students/new")}
        />
      );
    }

    return (
      <>
        <div style={block}>
          <Title>Summary</Title>
          <StatTiles items={[
            { label: "Total students", value: String(summary.total) },
            { label: "Present", value: String(summary.counts.P) },
            { label: "Absent", value: String(summary.counts.A) },
            { label: "Late", value: String(summary.counts.L) },
          ]} />
          <span style={hint}>
            Internship placed {summary.counts.PL}&nbsp;·&nbsp;Official engagement {summary.counts.E}&nbsp;·&nbsp;Not marked {summary.unmarked}
          </span>
        </div>

        <div style={block}>
          <div style={labelRow}>
            <Title>Register — {formatDate(selection.date)}</Title>
            <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
              {hasDraft && (
                <button type="button" onClick={() => dispatch(draftDiscarded())} disabled={saving} style={pill}>
                  Discard changes
                </button>
              )}
              <button
                type="button"
                onClick={() => dispatch(allMarked({ studentIds: rosterIds, status: "P" }))}
                disabled={saving}
                style={pill}
              >
                All present
              </button>
            </div>
          </div>
          <span style={hint}>
            {saved
              ? `Recorded ${formatDateTime(saved.updatedAt)}. Saving again updates this record instead of adding a second one.`
              : "Not recorded yet for this class and date."}
          </span>
          <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
            {roster.map((student, index) => (
              <MarkRow
                key={student.id}
                name={student.name}
                rollNo={student.rollNo}
                status={marks[student.id]}
                index={index}
                total={roster.length}
                disabled={saving}
                onMark={(status) => dispatch(statusMarked({ studentId: student.id, status }))}
              />
            ))}
          </div>
          <span style={hint}>
            P present · L late · A absent · PL internship placed · E official engagement. L, PL and E count as attended.
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={() => void dispatch(saveRegister(rosterIds))}
            disabled={saving || !hasDraft}
            style={{ ...primary, opacity: saving || !hasDraft ? 0.7 : 1 }}
          >
            {saving ? "Saving…" : saved ? "Update attendance" : "Save attendance"}
          </button>
          {statusLine}
        </div>
      </>
    );
  };

  return (
    <>
      <div style={block}>
        <Title>Class</Title>
        <label style={labelColumn}>
          <span style={hint}>Date</span>
          <input
            type="date"
            className={inputClass}
            value={selection.date}
            max={today}
            onChange={(e) => {
              if (e.target.value) dispatch(selectionChanged({ date: e.target.value }));
            }}
            onFocus={() => setDateFocused(true)}
            onBlur={() => setDateFocused(false)}
            style={field(dateFocused, "20px")}
          />
        </label>
        <Segmented
          label="Semester"
          options={semesters.map((semester) => ({ value: semester, label: String(semester) }))}
          value={selection.semester}
          onChange={changeSemester}
        />
        {semesterSubjects.length > 0 && (
          <Segmented
            label="Subject"
            options={semesterSubjects.map((item) => ({ value: item.id, label: item.code }))}
            value={selection.subjectId}
            onChange={(subjectId) => dispatch(selectionChanged({ subjectId }))}
          />
        )}
        {subject && <span style={hint}>{subject.name}&nbsp;·&nbsp;{subject.department}&nbsp;·&nbsp;Semester {subject.semester}</span>}
        {sections.length > 0 && (
          <Segmented
            label="Section"
            options={sections.map((section) => ({ value: section, label: section }))}
            value={selection.section}
            onChange={(section) => dispatch(selectionChanged({ section }))}
          />
        )}
      </div>
      {renderRegister()}
    </>
  );
};