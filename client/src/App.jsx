
import { useEffect, useRef, useState } from "react";
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate,
    NavLink,
    Outlet,
    useNavigate,
    useLocation
} from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Tasks from "./pages/Tasks";
import TeamMemberTasks from "./pages/TeamMemberTasks";
import ProtectedRoute from "./components/ProtectedRoute";
import "./App.css";

function DashboardLayout() {
    const [menuOpen, setMenuOpen] = useState(false);
    const [activeSection, setActiveSection] = useState("dashboard");

    const navigate = useNavigate();
    const location = useLocation();

    const pendingSection = useRef(null);

    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };

    const closeMenu = () => setMenuOpen(false);

    // Navigate to a dashboard section
    const scrollToSection = (sectionId) => {
        closeMenu();
        setActiveSection(sectionId);

        if (location.pathname !== "/dashboard") {
            pendingSection.current = sectionId;

            navigate("/dashboard", {
                state: {
                    scrollToSection: sectionId
                }
            });

            return;
        }

        const section = document.getElementById(sectionId);

        if (section) {
            section.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }
    };

    // Scroll to requested section after dashboard renders
    useEffect(() => {
        if (location.pathname !== "/dashboard") {
            setActiveSection("");
            return;
        }

        const sectionId =
            location.state?.scrollToSection || pendingSection.current;

        if (!sectionId) return;

        let attempts = 0;
        let animationFrame;

        const scrollWhenReady = () => {
            const section = document.getElementById(sectionId);

            if (section) {
                section.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });

                setActiveSection(sectionId);
                pendingSection.current = null;
                return;
            }

            attempts++;

            if (attempts < 120) {
                animationFrame = requestAnimationFrame(scrollWhenReady);
            }
        };

        animationFrame = requestAnimationFrame(scrollWhenReady);

        return () => cancelAnimationFrame(animationFrame);
    }, [location.pathname, location.key, location.state]);

    // Automatically update active sidebar item while scrolling
    useEffect(() => {
        if (location.pathname !== "/dashboard") return;

        let animationFrame = null;

        const updateActiveSection = () => {
            const sections = [
                {
                    id: "dashboard",
                    element: document.querySelector(".dashboard-header")
                },
                {
                    id: "tasks",
                    element: document.getElementById("tasks")
                },
                {
                    id: "team",
                    element: document.getElementById("team")
                },
                {
                    id: "projects",
                    element: document.getElementById("projects")
                }
            ].filter(section => section.element);

            let currentSection = "dashboard";

            sections.forEach(section => {
                const position =
                    section.element.getBoundingClientRect().top;

                if (position <= 180) {
                    currentSection = section.id;
                }
            });

            setActiveSection(currentSection);
        };

        const handleScroll = () => {
            if (animationFrame) {
                cancelAnimationFrame(animationFrame);
            }

            animationFrame = requestAnimationFrame(
                updateActiveSection
            );
        };

        window.addEventListener("scroll", handleScroll, {
            passive: true
        });

        const mainElement = document.querySelector(".app-main");

        mainElement?.addEventListener("scroll", handleScroll, {
            passive: true
        });

        updateActiveSection();

        return () => {
            window.removeEventListener("scroll", handleScroll);
            mainElement?.removeEventListener("scroll", handleScroll);

            if (animationFrame) {
                cancelAnimationFrame(animationFrame);
            }
        };
    }, [location.pathname, location.key]);

    const currentUser = JSON.parse(
        localStorage.getItem("user") || "null"
    );

    return (
        <div className="app-layout">

            {menuOpen && (
                <div
                    className="sidebar-overlay"
                    onClick={closeMenu}
                />
            )}

            <aside
                className={`app-sidebar ${
                    menuOpen ? "sidebar-open" : ""
                }`}
            >

                <div className="sidebar-brand">
                    <div className="sidebar-logo">D</div>
                    <h2>DevTask</h2>
                </div>

                <p className="sidebar-label">WORKSPACE</p>

                <nav className="sidebar-navigation">

                    <NavLink
                        to="/dashboard"
                        end
                        onClick={() => {
                            closeMenu();
                            setActiveSection("dashboard");
                        }}
                        className={() =>
                            `sidebar-link ${
                                activeSection === "dashboard" &&
                                location.pathname === "/dashboard"
                                    ? "active"
                                    : ""
                            }`
                        }
                    >
                        <span>▦</span>
                        Dashboard
                    </NavLink>

                    <button
                        type="button"
                        className={`sidebar-link ${
                            activeSection === "projects" &&
                            location.pathname === "/dashboard"
                                ? "active"
                                : ""
                        }`}
                        onClick={() => scrollToSection("projects")}
                    >
                        <span>▤</span>
                        Projects
                    </button>

                    <button
                        type="button"
                        className={`sidebar-link ${
                            activeSection === "tasks" &&
                            location.pathname === "/dashboard"
                                ? "active"
                                : ""
                        }`}
                        onClick={() => scrollToSection("tasks")}
                    >
                        <span>✓</span>
                        Tasks
                    </button>

                    <button
                        type="button"
                        className={`sidebar-link ${
                            activeSection === "team" &&
                            location.pathname === "/dashboard"
                                ? "active"
                                : ""
                        }`}
                        onClick={() => scrollToSection("team")}
                    >
                        <span>♧</span>
                        Team Management
                    </button>

                </nav>

                <div className="sidebar-bottom">

                    <div className="sidebar-user">

                        <div className="sidebar-user-avatar">
                            {currentUser?.name
                                ?.charAt(0)
                                .toUpperCase() || "U"}
                        </div>

                        <div className="sidebar-user-info">
                            <strong>
                                {currentUser?.name || "User"}
                            </strong>

                            <span>DevTask Member</span>
                        </div>

                    </div>

                    <button
                        className="sidebar-logout"
                        onClick={logout}
                    >
                        <span>↪</span>
                        Logout
                    </button>

                </div>

            </aside>

            <main className="app-main">

                <button
                    className="mobile-menu-btn"
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label="Toggle navigation menu"
                >
                    ☰
                </button>

                <Outlet />

            </main>

        </div>
    );
}

function App() {
    return (
        <BrowserRouter>
            <Routes>

                <Route
                    path="/"
                    element={<Navigate to="/login" replace />}
                />

                <Route
                    path="/login"
                    element={<Login />}
                />

                <Route
                    path="/register"
                    element={<Register />}
                />

                <Route element={<ProtectedRoute />}>
                    <Route element={<DashboardLayout />}>

                        <Route
                            path="/dashboard"
                            element={<Dashboard />}
                        />

                        <Route
                            path="/projects/:projectId/tasks"
                            element={<Tasks />}
                        />

                        <Route
                            path="/team/:userId/tasks"
                            element={<TeamMemberTasks />}
                        />

                    </Route>
                </Route>

            </Routes>
        </BrowserRouter>
    );
}

export default App;
