
import React, { useState } from "react";
import api from "../api";

function Upload() {
  const [image, setImage] = useState(null);

  const handleUpload = async (e) => {
    e.preventDefault();

    if (!image) {
      alert("Please select an image first.");
      return;
    }

    const formData = new FormData();
    formData.append("photo", image);

    try {
      await api.post("/upload", formData, {
        headers: {
          Authorization: `Bearer ${sessionStorage.getItem("token")}`
        }
      });

      alert("Image uploaded successfully!");
      setImage(null);
    } catch (err) {
      alert(err.response?.data?.message || "Image upload failed.");
    }
  };

  return (
    <div>
      <h2>Upload Photo</h2>

      <form onSubmit={handleUpload}>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setImage(e.target.files[0])}
        />

        <button type="submit">Upload</button>
      </form>
    </div>
  );
}

export default Upload;
