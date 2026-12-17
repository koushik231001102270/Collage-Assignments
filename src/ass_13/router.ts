import { useEffect, useState } from "react";

export type Route =
    | { name: "register" }
    | { name: "students" }
    | { name: "student-new" }
    | { name: "student-edit"; id: string }
    | { name: "subjects" }
    | { name: "reports" }
    | { name: "notfound" };

function currentPath() {
    return window.location.hash.replace(/^#/, "") || "/";
}

export function navigate(path: string) {
    window.location.hash = path;
}

export function usePath() {
    const [path, setPath] = useState(currentPath);
    useEffect(() => {
        const onChange = () => {
            setPath(currentPath());
            window.scrollTo(0, 0);
        };
        window.addEventListener("hashchange", onChange);
        return () => window.removeEventListener("hashchange", onChange);
    }, []);
    return path;
}

export function matchRoute(path: string): Route {
    const [first, second, third] = path.split("?")[0].split("/").filter(Boolean);
    if (!first) return { name: "register" };
    if (first === "students") {
        if (!second) return { name: "students" };
        if (second === "new" && !third) return { name: "student-new" };
        if (third === "edit") return { name: "student-edit", id: decodeURIComponent(second) };
    }
    if (first === "subjects" && !second) return { name: "subjects" };
    if (first === "reports" && !second) return { name: "reports" };
    return { name: "notfound" };
}