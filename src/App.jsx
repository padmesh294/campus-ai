
import { useEffect, useState } from "react";
import { supabase } from "./lib/supabase";
import Auth from "./pages/Auth";
import ResetPassword from "./pages/ResetPassword";
import {
  LayoutDashboard,
  Bot,
  BookOpen,
  CalendarDays,
  GraduationCap,
  Briefcase,
  FileText,
  User,
  Bell,
  BarChart3,
  Sparkles,
  LogOut,
} from "lucide-react";

import {
  BrowserRouter,
  Routes,
  Route,
  NavLink,
} from "react-router-dom";

import Recommendations from "./pages/Recommendations";
import Analytics from "./pages/Analytics";
import Dashboard from "./pages/Dashboard";
import Assistant from "./pages/Assistant";
import Academics from "./pages/Academics";
import StudyPlanner from "./pages/StudyPlanner";
import Scholarships from "./pages/Scholarships";
import Career from "./pages/Career";
import Resume from "./pages/Resume";
import Profile from "./pages/Profile";
import Notifications from "./pages/Notifications";

import "./App.css";

function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check authentication
  useEffect(() => {
    supabase.auth.getSession().then(({ data, error }) => {
      if (error) {
        console.error("Session error:", error.message);
      }

      setSession(data.session);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Logout from Supabase
  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert(error.message);
    }
  };

  // Sidebar active link styling
  const getNavClass = ({ isActive }) =>
    isActive ? "sidebar-link active" : "sidebar-link";

  if (loading) {
    return <p>Loading CAMPUS AI...</p>;
  }

  if (!session) {
    return <Auth />;
  }

  return (
    <BrowserRouter>
      <div className="app">

        {/* SIDEBAR */}
        <aside className="sidebar">

          {/* LOGO */}
          <div className="logo">
            Campus<span>AI</span>
          </div>

          {/* NAVIGATION */}
          <nav className="sidebar-nav">

            <NavLink
              to="/recommendations"
              className={getNavClass}
            >
              <Sparkles size={20} />
              <span>Recommendations</span>
            </NavLink>

            <NavLink
              to="/"
              end
              className={getNavClass}
            >
              <LayoutDashboard size={20} />
              <span>Dashboard</span>
            </NavLink>

            <NavLink
              to="/analytics"
              className={getNavClass}
            >
              <BarChart3 size={20} />
              <span>Analytics</span>
            </NavLink>

            <NavLink
              to="/assistant"
              className={getNavClass}
            >
              <Bot size={20} />
              <span>AI Assistant</span>
            </NavLink>

            <NavLink
              to="/academics"
              className={getNavClass}
            >
              <BookOpen size={20} />
              <span>Academics</span>
            </NavLink>

            <NavLink
              to="/study-planner"
              className={getNavClass}
            >
              <CalendarDays size={20} />
              <span>Study Planner</span>
            </NavLink>

            <NavLink
              to="/scholarships"
              className={getNavClass}
            >
              <GraduationCap size={20} />
              <span>Scholarships</span>
            </NavLink>

            <NavLink
              to="/career"
              className={getNavClass}
            >
              <Briefcase size={20} />
              <span>Career</span>
            </NavLink>

            <NavLink
              to="/resume"
              className={getNavClass}
            >
              <FileText size={20} />
              <span>Resume</span>
            </NavLink>

            <NavLink
              to="/notifications"
              className={getNavClass}
            >
              <Bell size={20} />
              <span>Notifications</span>
            </NavLink>

            {/* PROFILE */}
            <NavLink
              to="/profile"
              className={getNavClass}
            >
              <User size={20} />
              <span>Profile</span>
            </NavLink>

            {/* LOGOUT */}
        <NavLink
          to="/"
          className="sidebar-link"
          onClick={(e) => {
           e.preventDefault();
           handleLogout();
         }}
>
  <LogOut size={20} />
  <span>Logout</span>
</NavLink>

          </nav>

        </aside>

        {/* MAIN CONTENT */}
        <main className="main">

          <Routes>

            <Route
              path="/"
              element={<Dashboard />}
            />

            <Route
              path="/recommendations"
              element={<Recommendations />}
            />

            <Route
              path="/analytics"
              element={<Analytics />}
            />

            <Route
              path="/assistant"
              element={<Assistant />}
            />

            <Route
              path="/academics"
              element={<Academics />}
            />

            <Route
              path="/study-planner"
              element={<StudyPlanner />}
            />

            <Route
              path="/scholarships"
              element={<Scholarships />}
            />

            <Route
              path="/career"
              element={<Career />}
            />

            <Route
              path="/resume"
              element={<Resume />}
            />

            <Route
              path="/notifications"
              element={<Notifications />}
            />

            <Route
              path="/profile"
              element={<Profile />}
            />
            <Route
              path="/reset-password"
              element={<ResetPassword />}
            />

          </Routes>

        </main>

      </div>
    </BrowserRouter>
  );
}

export default App;
