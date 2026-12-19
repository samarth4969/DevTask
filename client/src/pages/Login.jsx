
import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
    LockKeyhole,
    Mail,
    Eye,
    EyeOff,
    ArrowRight,
    CheckCircle2,
    AlertCircle
} from "lucide-react";
import API from "../services/api";

function Login() {
    const navigate = useNavigate();
    const location = useLocation();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const successMessage = location.state?.message;

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const response = await API.post("/auth/login", {
                email: email.trim(),
                password
            });

            localStorage.setItem("token", response.data.token);
            localStorage.setItem("user", JSON.stringify(response.data.user));

            navigate("/dashboard", { replace: true });

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to login. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">

            <div className="auth-card">

                <div className="auth-brand">
                    <div className="auth-logo">D</div>
                    <span>DevTask</span>
                </div>

                <div className="auth-heading">
                    <h1>Welcome back!</h1>
                    <p>Sign in to continue managing your projects.</p>
                </div>

                {successMessage && (
                    <div className="auth-success">
                        <CheckCircle2 size={18} />
                        <span>{successMessage}</span>
                    </div>
                )}

                <form onSubmit={handleLogin} className="auth-form">

                    <div className="auth-input-group">
                        <label htmlFor="email">Email address</label>

                        <div className="auth-input-wrapper">
                            <Mail size={19} />

                            <input
                                id="email"
                                type="email"
                                placeholder="Enter your email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                autoComplete="email"
                                required
                            />
                        </div>
                    </div>

                    <div className="auth-input-group">
                        <label htmlFor="password">Password</label>

                        <div className="auth-input-wrapper">
                            <LockKeyhole size={19} />

                            <input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                autoComplete="current-password"
                                required
                            />

                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() => setShowPassword(!showPassword)}
                                aria-label={
                                    showPassword ? "Hide password" : "Show password"
                                }
                            >
                                {showPassword
                                    ? <EyeOff size={19} />
                                    : <Eye size={19} />
                                }
                            </button>
                        </div>
                    </div>

                    {error && (
                        <div className="auth-error">
                            <AlertCircle size={17} />
                            <span>{error}</span>
                        </div>
                    )}

                    <button
                        type="submit"
                        className="auth-submit-btn"
                        disabled={loading}
                    >
                        {loading ? "Signing in..." : "Sign In"}
                        {!loading && <ArrowRight size={19} />}
                    </button>

                </form>

                <div className="auth-security-note">
                    <CheckCircle2 size={16} />
                    Secure access to your workspace
                </div>

                <div className="auth-footer">
                    <p>
                        Don't have an account?
                        <Link to="/register"> Create an account</Link>
                    </p>
                </div>

            </div>

            <div className="auth-bottom-text">
                © 2026 DevTask. Manage work. Achieve more.
            </div>

        </div>
    );
}

export default Login;
