
import React, { useState } from "react";
import api from "../api";
import { useNavigate, Link } from "react-router-dom";
import "./Register.css";

function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const registerUser = async (e) => {
    e.preventDefault();
    setError("");

    try {
      await api.post("/register", { name, email, password });

      alert("Registration successful! Please login.");
      navigate("/login");
    } catch (err) {
      setError(
        err.response?.data?.message || "Registration failed. Please try again."
      );
    }
  };

  return (
    <div className="register-page">
      <div className="register-card">
        <div className="register-brand">MY LIFE JOURNEY</div>
        <div className="register-icon">📖</div>

        <h1>Begin Your Journey</h1>

        <p className="register-subtitle">
          Create your account and become part of this story.
        </p>

        <form onSubmit={registerUser}>
          <label>Full Name</label>
          <input
            type="text"
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Create a password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit">Create Account</button>
        </form>

        {error && <p className="register-error">{error}</p>}

        <div className="register-divider">
          <span>OR</span>
        </div>

        <p className="register-login-text">
          Already have an account?
          <Link to="/login"> Login Here</Link>
        </p>

        <p className="register-footer">
          Every great story starts with a beginning.
        </p>
      </div>
    </div>
  );
}

export default Register;
