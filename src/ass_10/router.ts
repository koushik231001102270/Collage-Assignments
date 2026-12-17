import { useEffect, useState } from "react";

export type Route =
    | { name: "search" }
    | { name: "movie"; id: string; from: "search" | "favorites" }
    | { name: "favorites" }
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
    const [pathname, query = ""] = path.split("?");
    const [first, second] = pathname.split("/").filter(Boolean);
    if (!first) return { name: "search" };
    if (first === "movie" && second && /^tt\d+$/.test(second)) {
        const from = new URLSearchParams(query).get("from") === "favorites" ? "favorites" : "search";
        return { name: "movie", id: second, from };
    }
    if (first === "favorites" && !second) return { name: "favorites" };
    return { name: "notfound" };
}