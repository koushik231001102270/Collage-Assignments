import { useEffect, useState } from "react";

export type Route =
    | { name: "shop" }
    | { name: "product"; id: number }
    | { name: "cart" }
    | { name: "login"; next: string }
    | { name: "checkout" }
    | { name: "orders" }
    | { name: "order"; id: string }
    | { name: "activity" }
    | { name: "notfound" };

function currentPath() {
    return window.location.hash.replace(/^#/, "") || "/";
}

export function navigate(path: string) {
    window.location.hash = path;
}

export function redirect(path: string) {
    window.location.replace(`#${path}`);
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
    if (!first) return { name: "shop" };
    if (first === "products" && second && Number.isInteger(Number(second))) return { name: "product", id: Number(second) };
    if (first === "cart" && !second) return { name: "cart" };
    if (first === "login") {
        const next = new URLSearchParams(query).get("next") ?? "/";
        return { name: "login", next: next.startsWith("/") ? next : "/" };
    }
    if (first === "checkout" && !second) return { name: "checkout" };
    if (first === "orders") return second ? { name: "order", id: decodeURIComponent(second) } : { name: "orders" };
    if (first === "activity" && !second) return { name: "activity" };
    return { name: "notfound" };
}