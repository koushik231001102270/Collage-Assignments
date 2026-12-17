import { useEffect, useState } from "react"
import { Container } from "../components/Container"
import { Section } from "../components/Section"
import { Title } from "../components/Title"
import { Header } from "./components/Header"
import { Footer } from "./components/Footer"
import { Notice } from "./components/Notice"
import { SearchInput } from "./components/SearchInput"
import { BlogList } from "./components/BlogList"
import { BlogView } from "./components/BlogView"
import { BlogForm } from "./components/BlogForm"
import { createBlog, deleteBlog, getBlogs, updateBlog } from "./api"
import { errorMessage } from "./blogs"
import type { Blog, BlogDraft } from "./blogs"
import { matchRoute, navigate, usePath } from "./router"
import { block, labelRow, primary } from "./ui"

type Status = "loading" | "ready" | "error"

interface ActionError {
    path: string
    message: string
}

function App_09() {
    const [blogs, setBlogs] = useState<Blog[]>([])
    const [status, setStatus] = useState<Status>("loading")
    const [loadError, setLoadError] = useState("")
    const [attempt, setAttempt] = useState(0)
    const [search, setSearch] = useState("")
    const [busy, setBusy] = useState(false)
    const [actionError, setActionError] = useState<ActionError | null>(null)
    const path = usePath()
    const route = matchRoute(path)

    useEffect(() => {
        const controller = new AbortController()
        getBlogs(controller.signal)
            .then((data) => {
                setBlogs(data)
                setStatus("ready")
            })
            .catch((error: unknown) => {
                if (controller.signal.aborted) return
                setLoadError(errorMessage(error))
                setStatus("error")
            })
        return () => controller.abort()
    }, [attempt])

    const retry = () => {
        setStatus("loading")
        setAttempt((count) => count + 1)
    }

    const run = async (task: () => Promise<void>) => {
        setBusy(true)
        setActionError(null)
        try {
            await task()
        } catch (error) {
            setActionError({ path, message: errorMessage(error) })
        } finally {
            setBusy(false)
        }
    }

    const handleCreate = (draft: BlogDraft) => run(async () => {
        const created = await createBlog(draft)
        setBlogs((list) => [...list, created])
        navigate(`/blogs/${created.id}`)
    })

    const handleUpdate = (blog: Blog, draft: BlogDraft) => run(async () => {
        const updated = await updateBlog(blog, draft)
        setBlogs((list) => list.map((item) => (item.id === updated.id ? updated : item)))
        navigate(`/blogs/${updated.id}`)
    })

    const handleDelete = (blog: Blog) => {
        if (!window.confirm(`Delete “${blog.title}”? This can't be undone.`)) return
        void run(async () => {
            await deleteBlog(blog.id)
            setBlogs((list) => list.filter((item) => item.id !== blog.id))
            navigate("/")
        })
    }

    const actionMessage = actionError?.path === path ? actionError.message : ""
    const query = search.trim().toLowerCase()
    const visible = blogs
        .filter((blog) => `${blog.title} ${blog.author} ${blog.content}`.toLowerCase().includes(query))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

    const renderList = () => {
        if (status === "loading") return <Notice message="Loading posts…" />
        if (status === "error") {
            return <Notice message="Couldn't load the posts" detail={loadError} actionLabel="Retry" onAction={retry} />
        }
        if (blogs.length === 0) {
            return <Notice message="No blogs yet" actionLabel="Write one" onAction={() => navigate("/blogs/new")} />
        }
        if (visible.length === 0) {
            return <Notice message={`No posts match “${search.trim()}”`} actionLabel="Clear" onAction={() => setSearch("")} />
        }
        return <BlogList blogs={visible} />
    }

    const renderPage = () => {
        if (route.name === "list") {
            return (
                <>
                    <div style={labelRow}>
                        <Title>{status === "ready" ? `Posts — ${visible.length}` : "Posts"}</Title>
                        <button onClick={() => navigate("/blogs/new")} style={primary}>New post</button>
                    </div>
                    <div style={block}>
                        {status === "ready" && blogs.length > 0 && <SearchInput value={search} onChange={setSearch} />}
                        {renderList()}
                    </div>
                </>
            )
        }
        if (route.name === "new") {
            return (
                <BlogForm
                    heading="New post"
                    submitLabel="Publish"
                    saving={busy}
                    error={actionMessage}
                    onSave={handleCreate}
                    onCancel={() => navigate("/")}
                />
            )
        }
        if (route.name === "notfound") {
            return <Notice message="Page not found" actionLabel="All posts" onAction={() => navigate("/")} />
        }
        if (status === "loading") return <Notice message="Loading post…" />
        if (status === "error") {
            return <Notice message="Couldn't load the post" detail={loadError} actionLabel="Retry" onAction={retry} />
        }

        const id = route.id
        const blog = blogs.find((item) => item.id === id)
        if (!blog) {
            return <Notice message="This post doesn't exist" actionLabel="All posts" onAction={() => navigate("/")} />
        }
        if (route.name === "edit") {
            return (
                <BlogForm
                    key={blog.id}
                    heading="Edit post"
                    submitLabel="Save changes"
                    initial={{ title: blog.title, author: blog.author, content: blog.content, media: blog.media }}
                    saving={busy}
                    error={actionMessage}
                    onSave={(draft) => handleUpdate(blog, draft)}
                    onCancel={() => navigate(`/blogs/${blog.id}`)}
                />
            )
        }
        return (
            <BlogView
                blog={blog}
                deleting={busy}
                error={actionMessage}
                onEdit={() => navigate(`/blogs/${blog.id}/edit`)}
                onDelete={() => handleDelete(blog)}
            />
        )
    }

    return (
        <Container>
            <Header
                title="Blog Application"
                subtitle="Write, read, edit and delete posts through a JSON Server REST API."
                backHref="../../index.html"
            />
            <Section style={{ gap: 32 }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 32, marginTop: 16 }}>
                    {renderPage()}
                </div>
            </Section>
            <Footer year={2026} author="Koushik" />
        </Container>
    )
}

export default App_09