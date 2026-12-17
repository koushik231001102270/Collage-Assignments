import React from "react";
import { countWords } from "../blogs";
import type { Blog } from "../blogs";
import { BlogCard } from "./BlogCard";

interface BlogListProps {
  blogs: Blog[];
}

export const BlogList: React.FC<BlogListProps> = ({ blogs }) => {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2px", width: "100%" }}>
      {blogs.map((blog, index) => (
        <BlogCard
          key={blog.id}
          id={blog.id}
          title={blog.title}
          author={blog.author}
          excerpt={blog.content}
          createdAt={blog.createdAt}
          words={countWords(blog.content)}
          cover={blog.media.find((item) => item.kind === "image")?.url}
          index={index}
          total={blogs.length}
        />
      ))}
    </div>
  );
};