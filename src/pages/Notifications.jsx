
import { useEffect, useState } from "react";
import {
  Bell,
  Check,
  Trash2,
  AlertTriangle,
  CalendarDays,
  BookOpen,
  Sparkles,
  Loader2,
  RefreshCw,
} from "lucide-react";

import { supabase } from "../lib/supabase";

const USER_ID = 2;

function getTimeAgo(date) {
  const seconds = Math.floor(
    (Date.now() - new Date(date).getTime()) / 1000
  );

  if (seconds < 60) return "Just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;

  return `${Math.floor(seconds / 86400)} days ago`;
}

function getSourceLabel(source) {
  if (source?.startsWith("attendance-")) return "Academics";
  if (source?.startsWith("performance-")) return "Academics";
  if (source?.startsWith("study-")) return "Study Planner";

  return source || "CampusAI";
}

function getNotificationIcon(notification) {
  if (notification.source?.startsWith("attendance-")) {
    return <AlertTriangle size={20} />;
  }

  if (notification.source?.startsWith("performance-")) {
    return <BookOpen size={20} />;
  }

  if (notification.source?.startsWith("study-")) {
    return <CalendarDays size={20} />;
  }

  if (notification.type === "High") {
    return <AlertTriangle size={20} />;
  }

  return <Sparkles size={20} />;
}

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch notifications and generate automatic alerts
  async function loadNotifications() {
    try {
      setLoading(true);
      setError("");

      // Check logged-in user
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError) throw authError;

      if (!authData.user) {
        throw new Error(
          "Please log in to access your notifications."
        );
      }

      // Fetch academic subjects
      const { data: subjectData, error: subjectError } =
        await supabase
          .from("subjects")
          .select("id, name, marks, attendance, credits")
          .eq("user_id", USER_ID);

      if (subjectError) throw subjectError;

      // Fetch study sessions
      const { data: sessionData, error: sessionError } =
        await supabase
          .from("study_sessions")
          .select(
            "id, subject, topic, duration, session_date, priority, completed"
          )
          .order("session_date", { ascending: true });

      if (sessionError) throw sessionError;

      setSubjects(subjectData || []);
      setSessions(sessionData || []);

      // Existing notifications prevent repeated alerts
      const { data: existingData, error: existingError } =
        await supabase
          .from("notifications")
          .select("id, source");

      if (existingError) throw existingError;

      const existingSources = new Set(
        (existingData || []).map((item) => item.source)
      );

      const newAlerts = [];

      // Attendance and academic performance alerts
      (subjectData || []).forEach((subject) => {
        if (
          subject.attendance !== null &&
          Number(subject.attendance) < 75
        ) {
          const source = `attendance-${subject.id}`;

          if (!existingSources.has(source)) {
            newAlerts.push({
              type: "High",
              title: `Low Attendance: ${subject.name}`,
              message: `Your attendance in ${subject.name} is ${subject.attendance}%. Please improve it to reach the required 75%.`,
              source,
            });
          }
        }

        if (
          subject.marks !== null &&
          Number(subject.marks) < 50
        ) {
          const source = `performance-${subject.id}`;

          if (!existingSources.has(source)) {
            newAlerts.push({
              type: "High",
              title: `Academic Alert: ${subject.name}`,
              message: `Your marks in ${subject.name} are ${subject.marks}. Give this subject more attention in your next study sessions.`,
              source,
            });
          }
        }
      });

      // Study reminders for the next 24 hours
      const now = new Date();
      const tomorrow = new Date(
        now.getTime() + 24 * 60 * 60 * 1000
      );

      (sessionData || []).forEach((session) => {
        const sessionDate = new Date(session.session_date);

        if (
          !session.completed &&
          session.session_date &&
          sessionDate > now &&
          sessionDate <= tomorrow
        ) {
          const source = `study-${session.id}`;

          if (!existingSources.has(source)) {
            newAlerts.push({
              type: "Medium",
              title: `Study Session Coming Up: ${session.subject}`,
              message: `You have a study session for ${session.subject}${
                session.topic ? ` (${session.topic})` : ""
              } scheduled within the next 24 hours.`,
              source,
            });
          }
        }
      });

      // Save automatically generated notifications
      if (newAlerts.length > 0) {
        const { error: insertError } = await supabase
          .from("notifications")
          .insert(newAlerts);

        if (insertError) throw insertError;
      }

      // Load the latest notifications
      const { data: notificationData, error: notificationError } =
        await supabase
          .from("notifications")
          .select("*")
          .order("created_at", { ascending: false });

      if (notificationError) throw notificationError;

      setNotifications(notificationData || []);
    } catch (err) {
      console.error("Notification error:", err.message);
      setError(err.message || "Unable to load notifications.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadNotifications();
  }, []);

  // Mark one notification as read
  async function markAsRead(id) {
    const { error } = await supabase
      .from("notifications")
      .update({ read: true })
      .eq("id", id);

    if (error) {
      setError(error.message);
      return;
    }

    setNotifications((current) =>
      current.map((item) =>
        item.id === id ? { ...item, read: true } : item
      )
    );
  }

  // Delete notification
  async function dismissNotification(id) {
    const { error } = await supabase
      .from("notifications")
      .delete()
      .eq("id", id);

    if (error) {
      setError(error.message);
      return;
    }

    setNotifications((current) =>
      current.filter((item) => item.id !== id)
    );
  }

  // Mark all notifications as read
  async function markAllAsRead() {
    const { error } = await supabase
      .from("notifications")
      .update({ read: true })
      .eq("read", false);

    if (error) {
      setError(error.message);
      return;
    }

    setNotifications((current) =>
      current.map((item) => ({ ...item, read: true }))
    );
  }

  const unreadCount = notifications.filter(
    (item) => !item.read
  ).length;

  const highPriorityCount = notifications.filter(
    (item) => item.type === "High"
  ).length;

  const mediumPriorityCount = notifications.filter(
    (item) => item.type === "Medium"
  ).length;

  const filteredNotifications =
    filter === "All"
      ? notifications
      : notifications.filter(
          (item) => item.type === filter
        );

  // Dynamic academic priority calculation
  const subjectPriorities = subjects.map((subject) => {
    let priority = "Low";

    if (
      Number(subject.attendance) < 75 ||
      Number(subject.marks) < 50
    ) {
      priority = "High";
    } else if (
      Number(subject.attendance) < 85 ||
      Number(subject.marks) < 65
    ) {
      priority = "Medium";
    }

    return { ...subject, calculatedPriority: priority };
  });

  return (
    <div className="page notifications-page">
      <div className="notifications-header">
        <div>
          <h1>🔔 Notifications</h1>
          <p>
            CampusAI is monitoring your academic and study
            activities.
          </p>
        </div>

        <div style={{ display: "flex", gap: "10px" }}>
          <button
            className="notification-action"
            onClick={loadNotifications}
            title="Refresh notifications"
            disabled={loading}
          >
            <RefreshCw size={18} />
          </button>

          <button
            className="primary-button"
            onClick={markAllAsRead}
            disabled={unreadCount === 0 || loading}
          >
            <Check size={18} />
            Mark All as Read
          </button>
        </div>
      </div>

      {error && (
        <div className="card" style={{ color: "#dc2626" }}>
          <AlertTriangle size={18} />
          {" "}{error}
        </div>
      )}

      {/* Notification statistics */}
      <section className="notification-stats">
        <div className="notification-stat">
          <Bell size={22} />
          <div>
            <span>Total Notifications</span>
            <strong>{notifications.length}</strong>
          </div>
        </div>

        <div className="notification-stat">
          <AlertTriangle size={22} />
          <div>
            <span>High Priority</span>
            <strong>{highPriorityCount}</strong>
          </div>
        </div>

        <div className="notification-stat">
          <Bell size={22} />
          <div>
            <span>Unread</span>
            <strong>{unreadCount}</strong>
          </div>
        </div>
      </section>

      {/* Smart alerts */}
      <section className="card">
        <div className="notification-toolbar">
          <div>
            <h2>Smart Alerts</h2>
            <p>
              Notifications are generated from your actual
              academic and study data.
            </p>
          </div>

          <div className="notification-filters">
            {["All", "High", "Medium", "Low"].map((option) => (
              <button
                key={option}
                className={
                  filter === option
                    ? "filter-button active"
                    : "filter-button"
                }
                onClick={() => setFilter(option)}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        <div className="notifications-list">
          {loading ? (
            <div className="empty-notifications">
              <Loader2 size={35} />
              <h3>Loading notifications...</h3>
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div className="empty-notifications">
              <Bell size={40} />
              <h3>No notifications</h3>
              <p>You're all caught up! 🎉</p>
            </div>
          ) : (
            filteredNotifications.map((notification) => (
              <div
                className={`notification-item ${
                  notification.read
                    ? "notification-read"
                    : "notification-unread"
                }`}
                key={notification.id}
              >
                <div
                  className={`notification-icon ${notification.type.toLowerCase()}`}
                >
                  {getNotificationIcon(notification)}
                </div>

                <div className="notification-content">
                  <div className="notification-title-row">
                    <h3>{notification.title}</h3>

                    <span
                      className={`priority ${notification.type.toLowerCase()}`}
                    >
                      {notification.type}
                    </span>
                  </div>

                  <p>{notification.message}</p>

                  <div className="notification-meta">
                    <span>
                      {getSourceLabel(notification.source)}
                    </span>
                    <span>•</span>
                    <span>
                      {getTimeAgo(notification.created_at)}
                    </span>
                  </div>
                </div>

                <div className="notification-actions">
                  {!notification.read && (
                    <button
                      className="notification-action"
                      onClick={() => markAsRead(notification.id)}
                      title="Mark as read"
                    >
                      <Check size={18} />
                    </button>
                  )}

                  <button
                    className="notification-action delete"
                    onClick={() =>
                      dismissNotification(notification.id)
                    }
                    title="Dismiss notification"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Priority engine */}
      <section className="card smart-priority-card">
        <div className="card-header">
          <h2>🤖 CampusAI Priority Engine</h2>
        </div>

        <p className="recommendation">
          CampusAI analyzes your marks and attendance to identify
          subjects that need more attention.
        </p>

        <div className="priority-rules">
          <div>
            <strong>🔴 High Priority</strong>
            <p>Attendance below 75% or marks below 50.</p>
          </div>

          <div>
            <strong>🟠 Medium Priority</strong>
            <p>Attendance below 85% or marks below 65.</p>
          </div>

          <div>
            <strong>🟢 Low Priority</strong>
            <p>Subjects currently meeting these thresholds.</p>
          </div>
        </div>
      </section>

      {/* Connected data preview */}
      <section className="card connected-data-card">
        <div className="card-header">
          <h2>🔗 Connected Student Data</h2>
        </div>

        <div className="connected-data-grid">
          <div>
            <span>📚 Subjects</span>
            <strong>{subjects.length}</strong>
          </div>

          <div>
            <span>📅 Study Sessions</span>
            <strong>{sessions.length}</strong>
          </div>

          <div>
            <span>✅ Completed Sessions</span>
            <strong>
              {sessions.filter((item) => item.completed).length}
            </strong>
          </div>

          <div>
            <span>🔔 Unread Alerts</span>
            <strong>{unreadCount}</strong>
          </div>
        </div>

        <p className="connected-data-note">
          These values are loaded directly from your Supabase
          database.
        </p>
      </section>

      {/* Automatic academic priority */}
      <section className="card priority-engine-card">
        <div className="card-header">
          <div>
            <h2>🧠 Automatic Priority Engine</h2>
            <p className="section-description">
              Subject priorities based on your latest academic
              performance.
            </p>
          </div>
        </div>

        <div className="priority-engine-list">
          {subjectPriorities.length === 0 ? (
            <p>No subjects found. Add subjects in Academics.</p>
          ) : (
            subjectPriorities.map((subject) => (
              <div
                className="priority-engine-item"
                key={subject.id}
              >
                <div>
                  <strong>{subject.name}</strong>
                  <span>
                    Marks: {subject.marks ?? "N/A"} | Attendance:{" "}
                    {subject.attendance ?? "N/A"}%
                  </span>
                </div>

                <div className="priority-engine-result">
                  <span
                    className={`priority ${subject.calculatedPriority.toLowerCase()}`}
                  >
                    {subject.calculatedPriority}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

export default Notifications;
