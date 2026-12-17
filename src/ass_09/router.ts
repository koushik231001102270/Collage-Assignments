import { useEffect, useState } from "react";

export type Route =
    | { name: "list" }
    | { name: "new" }
    | { name: "view"; id: string }
    | { name: "edit"; id: string }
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
    const [first, second, third] = path.split("/").filter(Boolean);
    if (!first) return { name: "list" };
    if (first !== "blogs") return { name: "notfound" };
    if (!second) return { name: "list" };
    if (second === "new" && !third) return { name: "new" };
    const id = decodeURIComponent(second);
    if (!third) return { name: "view", id };
    return third === "edit" ? { name: "edit", id } : { name: "notfound" };
}