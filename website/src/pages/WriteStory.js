
import React, { useEffect, useState } from "react";
import api from "../api";

function WriteStory() {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("Life Journey");
  const [storyDate, setStoryDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [status, setStatus] = useState("published");
  const [stories, setStories] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");

  const token = sessionStorage.getItem("token");

  const config = {
    headers: {
      Authorization: `Bearer ${token}`
    }
  };

  const loadStories = async () => {
    try {
      const res = await api.get("/api/stories", config);
      setStories(res.data);
    } catch {
      setMessage("Stories load nahi hui.");
    }
  };

  useEffect(() => {
    loadStories();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const data = { title, content, category, storyDate, status };

      if (editingId) {
        await api.put(`/api/stories/${editingId}`, data, config);
      } else {
        await api.post("/api/stories", data, config);
      }

      setTitle("");
      setContent("");
      setCategory("Life Journey");
      setStoryDate(new Date().toISOString().slice(0, 10));
      setStatus("published");
      setEditingId(null);
      setMessage("Story successfully saved!");

      await loadStories();
    } catch (err) {
      setMessage(err.response?.data?.message || "Story save nahi hui.");
    }
  };

  const editStory = (story) => {
    setEditingId(story._id);
    setTitle(story.title);
    setContent(story.content);
    setCategory(story.category || "Life Journey");
    setStoryDate(new Date(story.storyDate).toISOString().slice(0, 10));
    setStatus(story.status);
    window.scrollTo(0, 0);
  };

  const deleteStory = async (id) => {
    if (!window.confirm("Kya tum ye story delete karna chahte ho?")) return;

    try {
      await api.delete(`/api/stories/${id}`, config);
      setMessage("Story deleted.");
      await loadStories();
    } catch {
      setMessage("Story delete nahi hui.");
    }
  };

  return (
    <div style={{ maxWidth: "850px", margin: "40px auto", padding: "20px" }}>
      <h1>My Story Dashboard</h1>

      <form onSubmit={handleSubmit}>
        <input
          style={{ display: "block", width: "100%", padding: "12px", marginBottom: "12px" }}
          placeholder="Story title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <input
          style={{ display: "block", width: "100%", padding: "12px", marginBottom: "12px" }}
          placeholder="Category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        />

        <input
          type="date"
          style={{ display: "block", padding: "12px", marginBottom: "12px" }}
          value={storyDate}
          onChange={(e) => setStoryDate(e.target.value)}
        />

        <textarea
          style={{ display: "block", width: "100%", minHeight: "300px", padding: "12px", marginBottom: "12px" }}
          placeholder="Write your story here..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          required
        />

        <select
          style={{ padding: "12px", marginRight: "10px" }}
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="published">Publish</option>
          <option value="draft">Save as Draft</option>
        </select>

        <button type="submit">
          {editingId ? "Update Story" : "Save Story"}
        </button>

        {editingId && (
          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setTitle("");
              setContent("");
            }}
          >
            Cancel Edit
          </button>
        )}
      </form>

      {message && <p>{message}</p>}

      <hr />
      <h2>All My Stories</h2>

      {stories.map((story) => (
        <div
          key={story._id}
          style={{ borderBottom: "1px solid #ccc", padding: "15px 0" }}
        >
          <h3>{story.title}</h3>
          <p>
            {story.status} |{" "}
            {new Date(story.storyDate).toLocaleDateString("en-IN")}
          </p>
          <button onClick={() => editStory(story)}>Edit</button>
          <button onClick={() => deleteStory(story._id)}>Delete</button>
        </div>
      ))}
    </div>
  );
}

export default WriteStory;
