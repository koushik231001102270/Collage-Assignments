import type { Blog, BlogDraft } from "./blogs";

export const API_URL = "http://localhost:3000/blogs";

async function request<T>(url: string, init: RequestInit = {}): Promise<T> {
    let response: Response;
    try {
        response = await fetch(url, {
            ...init,
            headers: init.body ? { "Content-Type": "application/json" } : undefined,
        });
    } catch {
        throw new Error("Can't reach the blog server. Start it with npm run api.");
    }
    if (!response.ok) {
        throw new Error(`The server replied ${response.status}${response.statusText ? " " + response.statusText : ""}.`);
    }
    const text = await response.text();
    return (text ? JSON.parse(text) : null) as T;
}

export async function getBlogs(signal?: AbortSignal) {
    const blogs = await request<Blog[]>(API_URL, { signal });
    return blogs.map((blog) => ({ ...blog, media: Array.isArray(blog.media) ? blog.media : [] }));
}

export function createBlog(draft: BlogDraft) {
    const now = new Date().toISOString();
    return request<Blog>(API_URL, {
        method: "POST",
        body: JSON.stringify({ ...draft, createdAt: now, updatedAt: now }),
    });
}

export function updateBlog(blog: Blog, draft: BlogDraft) {
    return request<Blog>(`${API_URL}/${encodeURIComponent(blog.id)}`, {
        method: "PUT",
        body: JSON.stringify({ ...blog, ...draft, updatedAt: new Date().toISOString() }),
    });
}

export function deleteBlog(id: string) {
    return request<unknown>(`${API_URL}/${encodeURIComponent(id)}`, { method: "DELETE" });
}