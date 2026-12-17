import React, { useEffect, useState } from "react";
import { Title } from "../../components/Title";
import { Notice } from "../components/Notice";
import { Segmented } from "../components/Segmented";
import { StudentCard } from "../components/StudentCard";
import { navigate } from "../router";
import { studentFiltersChanged, studentFiltersReset, studentSearchChanged } from "../store/filtersSlice";
import { selectFilteredStudents, selectStudentFacets, selectStudentStats, selectThreshold } from "../store/selectors";
import { deleteStudent, studentMutationReset } from "../store/studentsSlice";
import { useAppDispatch, useAppSelector } from "../store/typed";
import { block, errorText, field, inputClass, labelRow, primary } from "../ui";

export const StudentsPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const total = useAppSelector((state) => state.students.ids.length);
  const students = useAppSelector(selectFilteredStudents);
  const facets = useAppSelector(selectStudentFacets);
  const filters = useAppSelector((state) => state.filters.students);
  const stats = useAppSelector(selectStudentStats);
  const threshold = useAppSelector(selectThreshold);
  const mutation = useAppSelector((state) => state.students.mutation);
  const mutationError = useAppSelector((state) => state.students.mutationError);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    dispatch(studentMutationReset());
  }, [dispatch]);

  const renderList = () => {
    if (total === 0) {
      return <Notice message="No students yet" actionLabel="Add student" onAction={() => navigate("/students/new")} />;
    }
    if (students.length === 0) {
      return <Notice message="No students match these filters" actionLabel="Clear filters" onAction={() => dispatch(studentFiltersReset())} />;
    }
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
        {students.map((student, index) => (
          <StudentCard
            key={student.id}
            id={student.id}
            rollNo={student.rollNo}
            name={student.name}
            department={student.department}
            semester={student.semester}
            section={student.section}
            email={student.email}
            percent={stats[student.id]?.percent ?? null}
            threshold={threshold}
            index={index}
            total={students.length}
            busy={mutation === "loading"}
            onDelete={() => void dispatch(deleteStudent(student.id))}
          />
        ))}
      </div>
    );
  };

  return (
    <>
      <div style={block}>
        <div style={labelRow}>
          <Title>Students — {students.length} of {total}</Title>
          <a href="#/students/new" style={primary}>Add student</a>
        </div>
        <input
          className={inputClass}
          type="search"
          aria-label="Search students by ID or name"
          placeholder="Search by student ID or name"
          value={filters.search}
          onChange={(e) => dispatch(studentSearchChanged(e.target.value))}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={field(focused, "20px")}
        />
        <Segmented
          label="Department"
          options={[{ value: "all", label: "All" }, ...facets.departments.map((department) => ({ value: department, label: department }))]}
          value={filters.department}
          onChange={(department) => dispatch(studentFiltersChanged({ department }))}
        />
        <Segmented
          label="Semester"
          options={[{ value: 0, label: "All" }, ...facets.semesters.map((semester) => ({ value: semester, label: String(semester) }))]}
          value={filters.semester}
          onChange={(semester) => dispatch(studentFiltersChanged({ semester }))}
        />
        <Segmented
          label="Section"
          options={[{ value: "all", label: "All" }, ...facets.sections.map((section) => ({ value: section, label: section }))]}
          value={filters.section}
          onChange={(section) => dispatch(studentFiltersChanged({ section }))}
        />
        {mutation === "failed" && mutationError && <span role="alert" style={errorText}>{mutationError}</span>}
      </div>
      {renderList()}
    </>
  );
};