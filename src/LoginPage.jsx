import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./assets/style.css";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);

  const navigate = useNavigate();

  const handleSignIn = async (e) => {
    e.preventDefault();
    setError(null);

    if (!username.trim() || !password.trim()) {
      setError("Username and password are required");
      return;
    }

    try {
      const response = await fetch("http://localhost:8080/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include", // important for cookies (JWT)
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Invalid credentials");
      }

      // 🔑 ROLE-BASED REDIRECT (PROFESSIONAL WAY)
      if (data.role === "ADMIN") {
        navigate("/adminhome", { replace: true });
      } else if (data.role === "CUSTOMER") {
        navigate("/customerhome", { replace: true });
      } else {
        navigate("/", { replace: true });
      }

    } catch (err) {
      setError(err.message || "Something went wrong");
    }
  };

  return (
    <div className="page-layout">
      <div className="page-container">
        <div className="form-container">
          <h1 className="form-title">Login</h1>

          {error && <p className="error-message">{error}</p>}

          <form onSubmit={handleSignIn} className="form-content">
            <div className="form-group">
              <label className="form-label">Username</label>
              <input
                type="text"
                placeholder="Enter your username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="form-input"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="form-input"
                required
              />
            </div>

            <button type="submit" className="form-button">
              Sign In
            </button>
          </form>

          <div className="form-footer">
            <p>
              New User?{" "}
              <span
                className="form-link"
                onClick={() => navigate("/register")}
              >
                Sign up here
              </span>
            </p>

            {/* 🔥 ADMIN LOGIN LINK */}
            <p style={{ marginTop: "10px" }}>
              Are you an Admin?{" "}
              <span
                className="form-link"
                onClick={() => navigate("/adminlogin")}
              >
                Login here
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
