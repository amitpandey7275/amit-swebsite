
import React, { useEffect, useState } from "react";
import api from "../api";
import "./Journey.css";

function Journey() {
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showEditor, setShowEditor] = useState(false);

  const isAdmin = sessionStorage.getItem("role") === "admin";

  const [form, setForm] = useState({
    title: "",
    category: "Life Journey",
    storyDate: new Date().toISOString().split("T")[0],
    content: ""
  });

  const token = sessionStorage.getItem("token");

  const loadStories = async () => {
    try {
      const response = await api.get("/api/stories", {
        headers: { Authorization: `Bearer ${token}` }
      });

      setStories(response.data);
      setError("");
    } catch (err) {
      setError("Stories load nahi ho paayi. Please login again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStories();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (status) => {
    if (!form.title.trim() || !form.content.trim()) {
      alert("Title aur story dono likhna zaroori hai.");
      return;
    }

    try {
      await api.post(
        "/api/stories",
        { ...form, status },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      alert(status === "published" ? "Story published!" : "Draft saved!");

      setForm({
        title: "",
        category: "Life Journey",
        storyDate: new Date().toISOString().split("T")[0],
        content: ""
      });

      setShowEditor(false);
      setLoading(true);
      await loadStories();
    } catch (err) {
      alert(err.response?.data?.message || "Story save nahi ho paayi.");
    }
  };

  return (
    <div className="journey-container">
      <header className="book-header">
        <p className="book-subtitle">A STORY OF MY LIFE</p>
        <h1>My Life Journey</h1>
        <p className="book-description">
          Every moment has a story. Every story makes a life.
        </p>

        {isAdmin && (
          <button
            className="write-story-btn"
            onClick={() => setShowEditor(!showEditor)}
          >
            {showEditor ? "Close Editor" : "+ Write a Story"}
          </button>
        )}
      </header>

      {isAdmin && showEditor && (
        <section className="story-editor">
          <h2>Write a New Chapter</h2>

          <input
            name="title"
            placeholder="Chapter title"
            value={form.title}
            onChange={handleChange}
          />

          <input
            name="category"
            placeholder="Category"
            value={form.category}
            onChange={handleChange}
          />

          <input
            type="date"
            name="storyDate"
            value={form.storyDate}
            onChange={handleChange}
          />

          <textarea
            name="content"
            placeholder="Write your story here..."
            rows="12"
            value={form.content}
            onChange={handleChange}
          />

          <div className="editor-actions">
            <button onClick={() => handleSubmit("draft")}>
              Save Draft
            </button>
            <button onClick={() => handleSubmit("published")}>
              Publish Story
            </button>
          </div>
        </section>
      )}

      <main className="book-content">
        <div className="book-intro">
          <span>THE BEGINNING</span>
          <h2>My Story, My Memories</h2>
          <p>
            This book is a collection of memories, experiences,
            lessons and moments that have shaped my life.
          </p>
        </div>

        {loading && <p>Loading your book...</p>}
        {error && <p>{error}</p>}

        {!loading && !error && stories.length === 0 && (
          <p className="empty-book">
            The first chapter is yet to be written...
          </p>
        )}

        {stories.map((story, index) => (
          <article className="book-chapter" key={story._id}>
            <div className="chapter-number">
              CHAPTER {stories.length - index}
            </div>

            <h2>{story.title}</h2>

            <div className="chapter-meta">
              {new Date(story.storyDate).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
                year: "numeric"
              })}
              {" • "}
              {story.category}

              {isAdmin && story.status === "draft" && (
                <span className="draft-label">DRAFT</span>
              )}
            </div>

            <div className="chapter-text">
              {story.content}
            </div>
          </article>
        ))}
      </main>
    </div>
  );
}

export default Journey;
