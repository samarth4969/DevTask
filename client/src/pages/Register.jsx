
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    UserRound,
    Mail,
    LockKeyhole,
    Eye,
    EyeOff,
    ArrowRight,
    CheckCircle2
} from "lucide-react";
import API from "../services/api";

function Register() {
    const navigate = useNavigate();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleRegister = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            await API.post("/auth/register", {
                name: name.trim(),
                email: email.trim(),
                password
            });

            navigate("/login", {
                state: { message: "Account created successfully. Please sign in." }
            });

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to create account. Please try again."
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
                    <h1>Create your account</h1>
                    <p>Get started and organize your team's work.</p>
                </div>

                <form onSubmit={handleRegister} className="auth-form">

                    <div className="auth-input-group">
                        <label htmlFor="name">Full name</label>

                        <div className="auth-input-wrapper">
                            <UserRound size={19} />

                            <input
                                id="name"
                                type="text"
                                placeholder="Enter your full name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                autoComplete="name"
                                required
                                maxLength={100}
                            />
                        </div>
                    </div>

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
                                placeholder="Create a password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                autoComplete="new-password"
                                required
                                minLength={6}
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

                        <span className="auth-helper-text">
                            Password must contain at least 6 characters.
                        </span>
                    </div>

                    {error && (
                        <div className="auth-error">
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        className="auth-submit-btn"
                        disabled={loading}
                    >
                        {loading ? "Creating account..." : "Create Account"}
                        {!loading && <ArrowRight size={19} />}
                    </button>

                </form>

                <div className="auth-security-note">
                    <CheckCircle2 size={16} />
                    Your workspace starts here
                </div>

                <div className="auth-footer">
                    <p>
                        Already have an account?
                        <Link to="/login"> Sign in</Link>
                    </p>
                </div>

            </div>

            <div className="auth-bottom-text">
                © 2026 DevTask. Manage work. Achieve more.
            </div>

        </div>
    );
}

export default Register;
