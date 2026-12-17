export type MediaKind = "image" | "video";

export interface Media {
    kind: MediaKind;
    url: string;
}

export interface Blog {
    id: string;
    title: string;
    author: string;
    content: string;
    media: Media[];
    createdAt: string;
    updatedAt: string;
}

export type BlogDraft = Pick<Blog, "title" | "author" | "content" | "media">;

export const WORD_LIMIT = 1000;

export function countWords(text: string) {
    const words = text.trim().split(/\s+/);
    return words[0] === "" ? 0 : words.length;
}

export function formatDate(value: string) {
    return new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function initials(text: string) {
    return text.split(/\s+/).filter(Boolean).map((word) => word[0]).join("").slice(0, 2).toUpperCase();
}

export function youTubeId(url: string) {
    const match = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/);
    return match ? match[1] : null;
}

export function mediaKind(url: string): MediaKind {
    return /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url) || youTubeId(url) ? "video" : "image";
}

export function isWebLink(value: string) {
    try {
        const url = new URL(value);
        return url.protocol === "https:" || url.protocol === "http:";
    } catch {
        return false;
    }
}

export function errorMessage(error: unknown) {
    return error instanceof Error ? error.message : "Something went wrong.";
}