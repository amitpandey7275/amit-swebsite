
import React, { useState } from "react";
import api from "../api";
import { useNavigate, useLocation, Link } from "react-router-dom";
import "./Login.css";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const location = useLocation();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await api.post("/login", { email, password });

      sessionStorage.setItem("token", res.data.token);
      sessionStorage.setItem("role", res.data.role);
      sessionStorage.setItem("user", JSON.stringify(res.data.user));

      navigate(location.state?.from?.pathname || "/journey");
    } catch (err) {
      setError(
        err.response?.data?.message || "Login failed. Please try again."
      );
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-brand">MY LIFE JOURNEY</div>
        <div className="login-icon">📖</div>

        <h1>Welcome Back</h1>

        <p className="login-subtitle">
          Every chapter begins with a new page.
        </p>

        <form onSubmit={handleLogin}>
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
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit">Login to Your Account</button>
        </form>

        {error && <p className="login-error">{error}</p>}

        <div className="login-divider">
          <span>OR</span>
        </div>

        <p className="register-text">
          New to this journey?
          <Link to="/register"> Create an Account</Link>
        </p>

        <p className="login-footer">
          A collection of memories, moments and stories.
        </p>
      </div>
    </div>
  );
}

export default Login;
