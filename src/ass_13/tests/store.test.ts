import { afterEach, describe, expect, it, vi } from "vitest";
import { todayKey } from "../attendance";
import {
    allMarked, draftDiscarded, fetchRegisters, saveRegister, selectionChanged, statusMarked,
} from "../store/attendanceSlice";
import { reportFiltersChanged, studentSearchChanged, thresholdChanged } from "../store/filtersSlice";
import type { RequestEvent } from "../store/middleware";
import { loadPersistedState } from "../store/persistence";
import {
    selectClassSummary, selectCurrentMarks, selectFilteredStudents, selectLowAttendance, selectReportRows, selectRoster,
} from "../store/selectors";
import { createAppStore } from "../store/store";
import { createStudent, deleteStudent, fetchStudents } from "../store/studentsSlice";
import { fetchSubjects } from "../store/subjectsSlice";
import { createFakeApi } from "./fixtures";

const classA = { date: "2026-12-14", semester: 5, subjectId: "cs501", section: "A" };

async function setup() {
    const api = createFakeApi();
    const store = createAppStore({ api, persist: false });
    await Promise.all([
        store.dispatch(fetchStudents()),
        store.dispatch(fetchSubjects()),
        store.dispatch(fetchRegisters()),
    ]);
    return { api, store };
}

describe("loading data", () => {
    it("moves from loading to succeeded and normalizes students", async () => {
        const store = createAppStore({ api: createFakeApi(), persist: false });
        const request = store.dispatch(fetchStudents());
        expect(store.getState().students.status).toBe("loading");
        await request;
        expect(store.getState().students.status).toBe("succeeded");
        expect(store.getState().students.ids).toEqual(["s1", "s2", "s3", "s4"]);
    });

    it("records the error when the server can't be reached", async () => {
        const api = createFakeApi();
        api.getRegisters.mockRejectedValueOnce(new Error("Can't reach the attendance server."));
        const store = createAppStore({ api, persist: false });
        await store.dispatch(fetchRegisters());
        expect(store.getState().attendance).toMatchObject({ status: "failed", error: "Can't reach the attendance server." });
    });
});

describe("students", () => {
    it("adds a student and blocks a duplicate student ID", async () => {
        const { api, store } = await setup();
        const added = await store.dispatch(createStudent({
            rollNo: "cse23099", name: "Riya Sen", email: "riya@example.edu", department: "CSE", semester: 5, section: "A",
        }));
        expect(createStudent.fulfilled.match(added)).toBe(true);
        expect(store.getState().students.ids).toHaveLength(5);

        const duplicate = await store.dispatch(createStudent({
            rollNo: "CSE23001", name: "Copy", email: "copy@example.edu", department: "CSE", semester: 5, section: "A",
        }));
        expect(duplicate.payload).toBe("CSE23001 already belongs to another student.");
        expect(api.createStudent).toHaveBeenCalledTimes(1);
    });

    it("deletes a student", async () => {
        const { api, store } = await setup();
        await store.dispatch(deleteStudent("s3"));
        expect(api.deleteStudent).toHaveBeenCalledWith("s3");
        expect(store.getState().students.ids).toEqual(["s1", "s2", "s4"]);
    });
});

describe("marking attendance", () => {
    it("edits a draft without changing the saved register", async () => {
        const { store } = await setup();
        store.dispatch(selectionChanged({ ...classA, date: "2026-12-07" }));
        expect(selectCurrentMarks(store.getState())).toEqual({ s1: "L", s2: "PL" });

        store.dispatch(statusMarked({ studentId: "s2", status: "A" }));
        expect(selectCurrentMarks(store.getState())).toEqual({ s1: "L", s2: "A" });
        expect(store.getState().attendance.entities.r2.marks.s2).toBe("PL");

        store.dispatch(draftDiscarded());
        expect(selectCurrentMarks(store.getState())).toEqual({ s1: "L", s2: "PL" });
    });

    it("keeps a separate draft for each class", async () => {
        const { store } = await setup();
        store.dispatch(selectionChanged(classA));
        store.dispatch(allMarked({ studentIds: ["s1", "s2"], status: "P" }));
        store.dispatch(selectionChanged({ subjectId: "cs502" }));
        expect(selectCurrentMarks(store.getState())).toEqual({});
        store.dispatch(selectionChanged({ subjectId: "cs501" }));
        expect(selectCurrentMarks(store.getState())).toEqual({ s1: "P", s2: "P" });
    });

    it("counts the selected class", async () => {
        const { store } = await setup();
        store.dispatch(selectionChanged(classA));
        store.dispatch(statusMarked({ studentId: "s1", status: "L" }));
        const state = store.getState();
        expect(selectRoster(state).map((student) => student.id)).toEqual(["s1", "s2"]);
        expect(selectClassSummary(state)).toEqual({ total: 2, counts: { P: 0, L: 1, A: 0, PL: 0, E: 0 }, unmarked: 1 });
    });
});

describe("saving attendance", () => {
    it("refuses to save until every student is marked", async () => {
        const { api, store } = await setup();
        store.dispatch(selectionChanged(classA));
        store.dispatch(statusMarked({ studentId: "s1", status: "P" }));
        const result = await store.dispatch(saveRegister(["s1", "s2"]));
        expect(result.payload).toBe("Mark every student before saving. 1 not marked yet.");
        expect(api.createRegister).not.toHaveBeenCalled();
    });

    it("creates a register and clears the draft", async () => {
        const { api, store } = await setup();
        store.dispatch(selectionChanged(classA));
        store.dispatch(allMarked({ studentIds: ["s1", "s2"], status: "P" }));
        const result = await store.dispatch(saveRegister(["s1", "s2"]));
        expect(saveRegister.fulfilled.match(result)).toBe(true);
        expect(api.createRegister).toHaveBeenCalledTimes(1);
        const state = store.getState();
        expect(state.attendance.ids).toHaveLength(5);
        expect(state.attendance.drafts).toEqual({});
        expect(selectCurrentMarks(state)).toEqual({ s1: "P", s2: "P" });
    });

    it("updates the existing register instead of adding a duplicate", async () => {
        const { api, store } = await setup();
        store.dispatch(selectionChanged({ ...classA, date: "2026-12-07" }));
        store.dispatch(statusMarked({ studentId: "s2", status: "A" }));
        await store.dispatch(saveRegister(["s1", "s2"]));
        expect(api.updateRegister).toHaveBeenCalledWith(expect.objectContaining({ id: "r2" }));
        expect(api.createRegister).not.toHaveBeenCalled();
        expect(store.getState().attendance.ids).toHaveLength(4);
        expect(store.getState().attendance.entities.r2.marks.s2).toBe("A");
    });

    it("blocks a student already recorded in another section", async () => {
        const { api, store } = await setup();
        store.dispatch(selectionChanged({ ...classA, date: "2026-12-07" }));
        store.dispatch(statusMarked({ studentId: "s3", status: "P" }));
        const result = await store.dispatch(saveRegister(["s1", "s2", "s3"]));
        expect(result.payload).toBe("Already recorded for this subject and date in another section: Arjun Rao.");
        expect(api.updateRegister).not.toHaveBeenCalled();
    });
});

describe("report selectors", () => {
    it("reuses report rows until a report input changes", async () => {
        const { store } = await setup();
        const before = selectReportRows(store.getState());
        store.dispatch(studentSearchChanged("aarav"));
        expect(selectReportRows(store.getState())).toBe(before);
        expect(selectFilteredStudents(store.getState()).map((student) => student.id)).toEqual(["s1"]);
        store.dispatch(reportFiltersChanged({ groupBy: "month" }));
        expect(selectReportRows(store.getState())).not.toBe(before);
    });

    it("lists students below the configurable threshold", async () => {
        const { store } = await setup();
        const low = () => selectLowAttendance(store.getState()).map((row) => [row.key, row.percent]);
        expect(low()).toEqual([["s3", 0], ["s2", 33.3]]);
        store.dispatch(thresholdChanged(70));
        expect(low()).toEqual([["s3", 0], ["s2", 33.3], ["s1", 66.7]]);
        store.dispatch(reportFiltersChanged({ from: "2026-12-01" }));
        expect(low()).toEqual([["s3", 0], ["s1", 50], ["s2", 50]]);
    });
});

describe("middleware", () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it("reports how long each request took and whether it failed", async () => {
        const events: RequestEvent[] = [];
        const api = createFakeApi();
        api.getSubjects.mockRejectedValueOnce(new Error("Server error"));
        const store = createAppStore({ api, persist: false, onRequest: (event) => { events.push(event); } });
        await store.dispatch(fetchStudents());
        await store.dispatch(fetchSubjects());
        expect(events.map(({ type, outcome, error }) => [type, outcome, error])).toEqual([
            ["students/fetch", "fulfilled", undefined],
            ["subjects/fetch", "rejected", "Server error"],
        ]);
        expect(events.every((event) => event.ms >= 0)).toBe(true);
    });

    it("saves filters and unsaved marks, then restores them for today", () => {
        const saved = new Map<string, string>();
        vi.stubGlobal("localStorage", {
            getItem: (key: string) => saved.get(key) ?? null,
            setItem: (key: string, value: string) => { saved.set(key, value); },
            removeItem: (key: string) => { saved.delete(key); },
        });
        const store = createAppStore({ api: createFakeApi() });
        store.dispatch(thresholdChanged(60));
        store.dispatch(selectionChanged({ ...classA, section: "B" }));
        store.dispatch(statusMarked({ studentId: "s3", status: "L" }));

        const restored = createAppStore({ api: createFakeApi(), persist: false, preloadedState: loadPersistedState() }).getState();
        expect(restored.filters.threshold).toBe(60);
        expect(restored.attendance.selection).toEqual({ date: todayKey(), semester: 5, subjectId: "cs501", section: "B" });
        expect(restored.attendance.drafts["2026-12-14|cs501|B"]).toEqual({ s3: "L" });
    });
});