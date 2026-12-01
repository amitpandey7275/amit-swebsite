
import React, { useCallback, useEffect, useState } from "react";
import api from "../api";
import "./Journey.css";

function Journey() {
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showEditor, setShowEditor] = useState(false);
  const [selectedStoryId, setSelectedStoryId] = useState(null);
  const [editingId, setEditingId] = useState(null);

  const isAdmin = sessionStorage.getItem("role") === "admin";
  const token = sessionStorage.getItem("token");

  const [form, setForm] = useState({
    title: "",
    category: "Life Journey",
    storyDate: new Date().toISOString().split("T")[0],
    content: ""
  });

  const config = {
    headers: {
      Authorization: `Bearer ${token}`
    }
  };

  const loadStories = useCallback(async () => {
    try {
      const response = await api.get("/api/stories", config);
      setStories(response.data);
      setError("");
      return response.data;
    } catch (err) {
      setError("Stories load nahi ho paayi. Please login again.");
      return [];
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadStories();
  }, [loadStories]);

  const visibleStories = stories.filter(
    (story) => isAdmin || story.status === "published"
  );

  const selectedIndex = visibleStories.findIndex(
    (story) => story._id === selectedStoryId
  );

  const selectedStory =
    selectedIndex >= 0 ? visibleStories[selectedIndex] : null;

  const resetForm = () => {
    setForm({
      title: "",
      category: "Life Journey",
      storyDate: new Date().toISOString().split("T")[0],
      content: ""
    });

    setEditingId(null);
  };

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (status) => {
    if (!form.title.trim() || !form.content.trim()) {
      alert("Title aur story dono likhna zaroori hai.");
      return;
    }

    try {
      const data = { ...form, status };

      let savedStoryId = editingId;

      if (editingId) {
        await api.put(
          `/api/stories/${editingId}`,
          data,
          config
        );
      } else {
        const response = await api.post(
          "/api/stories",
          data,
          config
        );

        savedStoryId = response.data._id;
      }

      const updatedStories = await loadStories();

      if (status === "published") {
        setSelectedStoryId(savedStoryId);
      } else {
        setSelectedStoryId(null);
      }

      if (status === "published") {
        alert(editingId ? "Story updated!" : "Story published!");
      } else {
        alert("Draft saved!");
      }

      resetForm();
      setShowEditor(false);
    } catch (err) {
      alert(
        err.response?.data?.message || "Story save nahi ho paayi."
      );
    }
  };

  const editStory = (story) => {
    setEditingId(story._id);

    setForm({
      title: story.title,
      category: story.category || "Life Journey",
      storyDate: new Date(story.storyDate).toISOString().split("T")[0],
      content: story.content
    });

    setShowEditor(true);
    window.scrollTo(0, 0);
  };

  const deleteStory = async (id) => {
    const confirmed = window.confirm(
      "Kya tum sach mein is chapter ko delete karna chahte ho?"
    );

    if (!confirmed) return;

    try {
      await api.delete(`/api/stories/${id}`, config);

      setSelectedStoryId(null);
      await loadStories();

      alert("Chapter deleted successfully!");
    } catch (err) {
      alert(
        err.response?.data?.message || "Chapter delete nahi hua."
      );
    }
  };

  const openChapter = (story) => {
    setSelectedStoryId(story._id);
    window.scrollTo(0, 0);
  };

  const goToChapter = (index) => {
    if (index >= 0 && index < visibleStories.length) {
      setSelectedStoryId(visibleStories[index]._id);
      window.scrollTo(0, 0);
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
            onClick={() => {
              if (showEditor) {
                resetForm();
                setShowEditor(false);
              } else {
                resetForm();
                setShowEditor(true);
              }
            }}
          >
            {showEditor ? "Close Editor" : "+ Write a New Chapter"}
          </button>
        )}
      </header>

      {/* ADMIN STORY EDITOR */}

      {isAdmin && showEditor && (
        <section className="story-editor">
          <h2>
            {editingId ? "Edit Chapter" : "Write a New Chapter"}
          </h2>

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
            rows="15"
            value={form.content}
            onChange={handleChange}
          />

          <div className="editor-actions">
            <button onClick={() => handleSubmit("draft")}>
              Save Draft
            </button>

            <button onClick={() => handleSubmit("published")}>
              {editingId ? "Update & Publish" : "Publish Chapter"}
            </button>

            <button
              type="button"
              onClick={() => {
                resetForm();
                setShowEditor(false);
              }}
            >
              Cancel
            </button>
          </div>
        </section>
      )}

      <main>

        {loading && (
          <p className="empty-book">Opening your book...</p>
        )}

        {error && <p className="empty-book">{error}</p>}

        {!loading && !error && (
          <>
            {/* BOOK INDEX */}

            {!selectedStory && (
              <section className="book-index">

                <div className="index-heading">
                  <span>TABLE OF CONTENTS</span>

                  <h2>My Story, My Memories</h2>

                  <p>
                    A collection of memories, experiences,
                    lessons and moments that have shaped my life.
                  </p>
                </div>

                {visibleStories.length === 0 ? (
                  <p className="empty-book">
                    The first chapter is yet to be written...
                  </p>
                ) : (
                  <ol className="index-list">
                    {visibleStories.map((story, index) => (
                      <li className="index-item" key={story._id}>

                        <span className="index-number">
                          {String(index + 1).padStart(2, "0")}
                        </span>

                        <div className="index-item-content">

                          <button
                            className="index-item-title"
                            onClick={() => openChapter(story)}
                          >
                            {story.title}
                          </button>

                          <div className="index-item-meta">
                            {new Date(story.storyDate).toLocaleDateString(
                              "en-IN",
                              {
                                day: "numeric",
                                month: "long",
                                year: "numeric"
                              }
                            )}
                            {" • "}
                            {story.category}

                            {isAdmin && story.status === "draft" && (
                              <span className="draft-label">
                                DRAFT
                              </span>
                            )}
                          </div>
                        </div>

                        <button
                          className="index-arrow"
                          onClick={() => openChapter(story)}
                          aria-label={`Read ${story.title}`}
                        >
                          →
                        </button>

                      </li>
                    ))}
                  </ol>
                )}

              </section>
            )}

            {/* SINGLE CHAPTER READING PAGE */}

            {selectedStory && (
              <article className="chapter-reader">

                <div className="reader-toolbar">

                  <button
                    onClick={() => setSelectedStoryId(null)}
                  >
                    ← Back to Index
                  </button>

                  {isAdmin && (
                    <div>
                      <button
                        onClick={() => editStory(selectedStory)}
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => deleteStory(selectedStory._id)}
                      >
                        Delete
                      </button>
                    </div>
                  )}

                </div>

                <div className="reader-chapter-number">
                  CHAPTER {selectedIndex + 1}
                </div>

                <h2 className="reader-title">
                  {selectedStory.title}
                </h2>

                <div className="reader-meta">
                  {new Date(selectedStory.storyDate).toLocaleDateString(
                    "en-IN",
                    {
                      day: "numeric",
                      month: "long",
                      year: "numeric"
                    }
                  )}
                  {" • "}
                  {selectedStory.category}

                  {isAdmin && selectedStory.status === "draft" && (
                    <span className="draft-label">DRAFT</span>
                  )}
                </div>

                <div className="reader-divider"></div>

                <div className="reader-content">
                  {selectedStory.content}
                </div>

                <div className="reader-navigation">

                  <button
                    disabled={selectedIndex <= 0}
                    onClick={() => goToChapter(selectedIndex - 1)}
                  >
                    ← Previous Chapter
                  </button>

                  <button
                    disabled={selectedIndex >= visibleStories.length - 1}
                    onClick={() => goToChapter(selectedIndex + 1)}
                  >
                    Next Chapter →
                  </button>

                </div>

              </article>
            )}

          </>
        )}

      </main>
    </div>
  );
}

export default Journey;
