import { useEffect } from "react"
import { Container } from "../components/Container"
import { Section } from "../components/Section"
import { Footer } from "./components/Footer"
import { Header } from "./components/Header"
import { NavBar } from "./components/NavBar"
import { Notice } from "./components/Notice"
import { RegisterPage } from "./pages/RegisterPage"
import { ReportsPage } from "./pages/ReportsPage"
import { StudentFormPage } from "./pages/StudentFormPage"
import { StudentsPage } from "./pages/StudentsPage"
import { SubjectsPage } from "./pages/SubjectsPage"
import { matchRoute, navigate, usePath } from "./router"
import { fetchRegisters } from "./store/attendanceSlice"
import type { AppDispatch } from "./store/store"
import { fetchStudents } from "./store/studentsSlice"
import { fetchSubjects } from "./store/subjectsSlice"
import { useAppDispatch, useAppSelector } from "./store/typed"
import { placeholderCss } from "./ui"

function loadAll(dispatch: AppDispatch) {
    void dispatch(fetchStudents())
    void dispatch(fetchSubjects())
    void dispatch(fetchRegisters())
}

function App_13() {
    const dispatch = useAppDispatch()
    const path = usePath()
    const route = matchRoute(path)
    const studentsStatus = useAppSelector((state) => state.students.status)
    const subjectsStatus = useAppSelector((state) => state.subjects.status)
    const registersStatus = useAppSelector((state) => state.attendance.status)
    const loadError = useAppSelector((state) => state.students.error ?? state.subjects.error ?? state.attendance.error)
    const statuses = [studentsStatus, subjectsStatus, registersStatus]
    const failed = statuses.includes("failed")
    const ready = statuses.every((status) => status === "succeeded")

    useEffect(() => {
        loadAll(dispatch)
    }, [dispatch])

    const activeTab = route.name === "student-new" || route.name === "student-edit" ? "students" : route.name

    const renderPage = () => {
        if (failed) {
            return (
                <Notice
                    message="Couldn't load attendance data"
                    detail={loadError ?? undefined}
                    actionLabel="Retry"
                    onAction={() => loadAll(dispatch)}
                />
            )
        }
        if (!ready) return <Notice message="Loading…" />
        switch (route.name) {
            case "register":
                return <RegisterPage />
            case "students":
                return <StudentsPage />
            case "student-new":
                return <StudentFormPage key="new" />
            case "student-edit":
                return <StudentFormPage key={route.id} id={route.id} />
            case "subjects":
                return <SubjectsPage />
            case "reports":
                return <ReportsPage />
            default:
                return <Notice message="Page not found" actionLabel="Open register" onAction={() => navigate("/")} />
        }
    }

    return (
        <Container>
            <style>{placeholderCss}</style>
            <Header
                title="Student Attendance"
                subtitle="Mark, update and report class attendance with Redux Toolkit."
                backHref="../../index.html"
            />
            <Section style={{ gap: 32 }}>
                <NavBar active={activeTab} />
                {renderPage()}
            </Section>
            <Footer year={2026} author="Koushik" />
        </Container>
    )
}

export default App_13