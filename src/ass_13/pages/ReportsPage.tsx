import React, { useState } from "react";
import { Title } from "../../components/Title";
import { STATUSES, downloadCSV, formatPercent, rowsToCSV, statusLabels } from "../attendance";
import { Notice } from "../components/Notice";
import { PercentBars } from "../components/PercentBars";
import { Segmented } from "../components/Segmented";
import { Select } from "../components/Select";
import { StatTiles } from "../components/StatTiles";
import { Stepper } from "../components/Stepper";
import { reportFiltersChanged, reportFiltersReset, thresholdChanged } from "../store/filtersSlice";
import {
  selectLowAttendance, selectReportRows, selectReportStudents, selectReportSubjects, selectReportSummary,
  selectSemesters, selectThreshold,
} from "../store/selectors";
import { useAppDispatch, useAppSelector } from "../store/typed";
import type { GroupBy } from "../types";
import { block, errorText, field, hint, inputClass, labelColumn, labelRow, pill, primary } from "../ui";

const groupOptions: { value: GroupBy; label: string }[] = [
  { value: "student", label: "Student" },
  { value: "subject", label: "Subject" },
  { value: "day", label: "Daily" },
  { value: "month", label: "Monthly" },
];

const groupTitles: Record<GroupBy, string> = {
  student: "By student",
  subject: "By subject",
  day: "Daily report",
  month: "Monthly report",
};

export const ReportsPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const report = useAppSelector((state) => state.filters.report);
  const threshold = useAppSelector(selectThreshold);
  const semesters = useAppSelector(selectSemesters);
  const subjects = useAppSelector(selectReportSubjects);
  const students = useAppSelector(selectReportStudents);
  const summary = useAppSelector(selectReportSummary);
  const rows = useAppSelector(selectReportRows);
  const low = useAppSelector(selectLowAttendance);
  const [focused, setFocused] = useState<string | null>(null);
  const rangeError = report.from && report.to && report.from > report.to ? "The start date is after the end date." : "";

  const exportCSV = () => {
    const range = `${report.from || "start"}_to_${report.to || "latest"}`;
    downloadCSV(`attendance-${report.groupBy}-${range}.csv`, rowsToCSV(rows, report.groupBy, threshold));
  };

  return (
    <>
      <div style={block}>
        <div style={labelRow}>
          <Title>Filters</Title>
          <button type="button" onClick={() => dispatch(reportFiltersReset())} style={pill}>Reset filters</button>
        </div>
        <Segmented
          label="Semester"
          options={[{ value: 0, label: "All" }, ...semesters.map((semester) => ({ value: semester, label: String(semester) }))]}
          value={report.semester}
          onChange={(semester) => dispatch(reportFiltersChanged({ semester, subjectId: "all", studentId: "all" }))}
        />
        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
          <Select
            label="Subject"
            value={report.subjectId}
            options={[{ value: "all", label: "All subjects" }, ...subjects.map((subject) => ({ value: subject.id, label: `${subject.code} · ${subject.name}` }))]}
            onChange={(subjectId) => dispatch(reportFiltersChanged({ subjectId }))}
          />
          <Select
            label="Student"
            value={report.studentId}
            options={[{ value: "all", label: "All students" }, ...students.map((student) => ({ value: student.id, label: `${student.name} · ${student.rollNo}` }))]}
            onChange={(studentId) => dispatch(reportFiltersChanged({ studentId }))}
          />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "2px" }}>
          <label style={labelColumn}>
            <span style={hint}>From</span>
            <input
              type="date" className={inputClass} value={report.from} max={report.to || undefined}
              onChange={(e) => dispatch(reportFiltersChanged({ from: e.target.value }))}
              onFocus={() => setFocused("from")} onBlur={() => setFocused(null)}
              style={field(focused === "from", "20px 4px 4px 20px")}
            />
          </label>
          <label style={labelColumn}>
            <span style={hint}>To</span>
            <input
              type="date" className={inputClass} value={report.to} min={report.from || undefined}
              onChange={(e) => dispatch(reportFiltersChanged({ to: e.target.value }))}
              onFocus={() => setFocused("to")} onBlur={() => setFocused(null)}
              style={field(focused === "to", "4px 20px 20px 4px")}
            />
          </label>
        </div>
        {rangeError && <span role="alert" style={errorText}>{rangeError}</span>}
        <Stepper
          label="Threshold" value={threshold} min={0} max={100} step={5} suffix="%"
          onChange={(value) => dispatch(thresholdChanged(value))}
        />
      </div>

      <div style={block}>
        <Title>Summary</Title>
        <StatTiles items={[
          { label: "Students", value: String(summary.students) },
          { label: "Classes held", value: String(summary.classes) },
          { label: "Attendance", value: formatPercent(summary.percent) },
          { label: `Below ${threshold}%`, value: String(low.length), note: low.length > 0 ? "Need follow-up" : "None", alert: low.length > 0 },
        ]} />
        <span style={hint}>{STATUSES.map((status) => `${statusLabels[status]} ${summary.counts[status]}`).join(" · ")}</span>
      </div>

      <div style={block}>
        <Title>Below {threshold}% — {low.length}</Title>
        {low.length === 0
          ? <Notice message={`No student is below ${threshold}% for these filters`} />
          : <PercentBars rows={low} groupBy="student" threshold={threshold} />}
      </div>

      <div style={block}>
        <div style={labelRow}>
          <Title>{groupTitles[report.groupBy]} — {rows.length}</Title>
          <button
            type="button"
            onClick={exportCSV}
            disabled={rows.length === 0}
            style={{ ...primary, opacity: rows.length === 0 ? 0.7 : 1 }}
          >
            Export CSV
          </button>
        </div>
        <Segmented
          label="Report"
          options={groupOptions}
          value={report.groupBy}
          onChange={(groupBy) => dispatch(reportFiltersChanged({ groupBy }))}
        />
        <span style={hint}>Each bar is an attendance percentage. The thin line marks the {threshold}% threshold.</span>
        {rows.length === 0
          ? <Notice message="No attendance matches these filters" actionLabel="Reset filters" onAction={() => dispatch(reportFiltersReset())} />
          : <PercentBars rows={rows} groupBy={report.groupBy} threshold={threshold} />}
      </div>
    </>
  );
};