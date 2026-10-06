import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import '../styles/Signup.css';

const SignUp = () => {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [validationError, setValidationError] = useState({});
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const validateInputs = () => {
    let errors = {};
    if (username.length < 3) errors.username = "Username must be at least 3 characters.";
    if (!/\S+@\S+\.\S+/.test(email)) errors.email = "Please enter a valid email address.";
    if (password.length < 6) errors.password = "Password must be at least 6 characters.";
    setValidationError(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    setError(null);

    if (!validateInputs()) return;

    setLoading(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success("Registration successful!");
        navigate("/");
      } else {
        setError(data.message);
      }
    } catch (error) {
      console.error("Error during signup:", error);
      setError("An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signup-3d">
      {/* Header */}
      <header className="signup-header">
        <Link className="signup-brand" to="/" aria-label="GymFuel home">
          <span className="signup-brand__mark" aria-hidden="true">ϟ</span>
          GymFuel<span style={{ color: '#00D4FF' }}>.</span>
        </Link>
        <nav>
          <Link className="signup-nav-link" to="/">
            Sign In <span aria-hidden="true">→</span>
          </Link>
        </nav>
      </header>

      {/* Main Content */}
      <main className="signup-main">
        <div className="signup-card">
          <div className="signup-kicker">JOIN THE MOVEMENT</div>
          <h1 className="signup-title">Create your account</h1>
          <p className="signup-subtitle">
            Start your fitness journey today.<br />
            Track, plan, and achieve your goals with GymFuel.
          </p>

          <form onSubmit={handleSignUp}>
            {error && <div className="signup-error" role="alert">{error}</div>}

            {/* Username */}
            <div className="signup-field">
              <label htmlFor="signup-username">Username</label>
              <input
                id="signup-username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                placeholder="Enter your username"
                style={validationError.username ? {borderColor: '#FF4757'} : {}}
              />
              {validationError.username && (
                <p style={{color: '#FF4757', fontSize: '12px', marginTop: '4px'}}>{validationError.username}</p>
              )}
            </div>

            {/* Email */}
            <div className="signup-field">
              <label htmlFor="signup-email">Email address</label>
              <input
                id="signup-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
                autoComplete="email"
                style={validationError.email ? {borderColor: '#FF4757'} : {}}
              />
              {validationError.email && (
                <p style={{color: '#FF4757', fontSize: '12px', marginTop: '4px'}}>{validationError.email}</p>
              )}
            </div>

            {/* Password */}
            <div className="signup-field">
              <label htmlFor="signup-password">Password</label>
              <input
                id="signup-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="Create a strong password"
                autoComplete="new-password"
                style={validationError.password ? {borderColor: '#FF4757'} : {}}
              />
              {validationError.password && (
                <p style={{color: '#FF4757', fontSize: '12px', marginTop: '4px'}}>{validationError.password}</p>
              )}
            </div>

            {/* Submit */}
            <button className="signup-submit" type="submit" disabled={loading}>
              <span>{loading ? 'Creating account…' : 'Create Account'}</span>
              <span aria-hidden="true">→</span>
            </button>
          </form>

          <p className="signup-login-link">
            Already have an account? <Link to="/">Sign in</Link>
          </p>
        </div>
      </main>

      {/* Footer */}
      <footer className="signup-footer">
        <span>© {new Date().getFullYear()} GymFuel. Built for the work you put in.</span>
      </footer>
    </div>
  );
};

export default SignUp;
