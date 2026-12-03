
import { useEffect, useState } from "react";
import {
  Plus,
  Trash2,
  Check,
  CalendarDays,
  Clock,
  BookOpen,
  Sparkles,
} from "lucide-react";
import { supabase } from "../lib/supabase";

const USER_ID = 2;

function getDateLabel(value) {
  if (!value) return "Today";

  const date = new Date(value);
  const today = new Date();
  const tomorrow = new Date();

  tomorrow.setDate(today.getDate() + 1);

  if (date.toDateString() === today.toDateString()) {
    return "Today";
  }

  if (date.toDateString() === tomorrow.toDateString()) {
    return "Tomorrow";
  }

  return date.toLocaleDateString();
}

function StudyPlanner() {
  const [sessions, setSessions] = useState([]);
  const [subjects, setSubjects] = useState([]);

  const [subject, setSubject] = useState("");
  const [topic, setTopic] = useState("");
  const [duration, setDuration] = useState("60");
  const [priority, setPriority] = useState("Medium");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Load subjects and study sessions
  useEffect(() => {
    async function loadPlanner() {
      setLoading(true);
      setError("");

      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError || !authData?.user) {
        setError("Please log in to access your Study Planner.");
        setLoading(false);
        return;
      }

      const [subjectResult, sessionResult] = await Promise.all([
        supabase
          .from("subjects")
          .select("id, name, marks, attendance, credits")
          .eq("user_id", USER_ID),

        supabase
          .from("study_sessions")
          .select("*")
          .order("session_date", { ascending: true }),
      ]);

      if (subjectResult.error) {
        setError(subjectResult.error.message);
      } else {
        setSubjects(subjectResult.data || []);
      }

      if (sessionResult.error) {
        setError(sessionResult.error.message);
      } else {
        setSessions(sessionResult.data || []);
      }

      setLoading(false);
    }

    loadPlanner();
  }, []);

  // Add a study session
  async function addSession() {
    if (!subject.trim() || !topic.trim()) {
      setError("Please select a subject and enter a topic.");
      return;
    }

    setSaving(true);
    setError("");

    const { data, error } = await supabase
      .from("study_sessions")
      .insert({
        subject,
        topic,
        duration: Number(duration),
        priority,
        completed: false,
        session_date: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      setError(error.message);
    } else {
      setSessions((previous) => [...previous, data]);
      setTopic("");
      setDuration("60");
      setPriority("Medium");
    }

    setSaving(false);
  }

  // Complete or undo a session
  async function toggleSession(session) {
    setError("");

    const { data, error } = await supabase
      .from("study_sessions")
      .update({
        completed: !session.completed,
      })
      .eq("id", session.id)
      .select()
      .single();

    if (error) {
      setError(error.message);
      return;
    }

    setSessions((previous) =>
      previous.map((item) =>
        item.id === session.id ? data : item
      )
    );
  }

  // Delete a study session
  async function deleteSession(id) {
    setError("");

    const { error } = await supabase
      .from("study_sessions")
      .delete()
      .eq("id", id);

    if (error) {
      setError(error.message);
      return;
    }

    setSessions((previous) =>
      previous.filter((session) => session.id !== id)
    );
  }

  // Statistics
  const completedSessions = sessions.filter(
    (session) => session.completed
  ).length;

  const totalSessions = sessions.length;

  const progress =
    totalSessions === 0
      ? 0
      : Math.round(
          (completedSessions / totalSessions) * 100
        );

  const totalMinutes = sessions
    .filter((session) => !session.completed)
    .reduce(
      (total, session) =>
        total + Number(session.duration || 0),
      0
    );

  const totalHours = (totalMinutes / 60).toFixed(1);

  // Adaptive recommendation engine
  const rankedSubjects = subjects
    .map((item) => {
      const marks = Number(item.marks || 0);
      const attendance = Number(item.attendance || 0);
      const credits = Number(item.credits || 0);

      // Find sessions belonging to this subject
      const subjectSessions = sessions.filter(
        (session) => session.subject === item.name
      );

      const completedCount = subjectSessions.filter(
        (session) => session.completed
      ).length;

      const pendingCount =
        subjectSessions.length - completedCount;

      // Academic performance score
      const academicScore =
        (100 - marks) * 0.5 +
        (100 - attendance) * 0.3 +
        credits * 2;

      // Completion percentage
      const completionRatio =
        subjectSessions.length > 0
          ? completedCount / subjectSessions.length
          : 0;

      // Reduce recommendation score as sessions are completed
      const score =
        academicScore * (1 - completionRatio);

      return {
        ...item,
        score,
        subjectSessions: subjectSessions.length,
        completedCount,
        pendingCount,
        completionRatio,
      };
    })

    // Skip subjects with all their planned sessions completed
    .filter(
      (item) =>
        item.subjectSessions === 0 ||
        item.pendingCount > 0
    )

    // Highest recommendation score first
    .sort((a, b) => b.score - a.score);

  const recommendedSubject = rankedSubjects[0];

  // AI-style recommendation message
  function getRecommendationMessage(item) {
    if (!item) {
      return "Excellent work! You have completed all your planned study sessions. Add new sessions to continue learning.";
    }

    if (item.marks < 60) {
      return `Your marks in ${item.name} are ${item.marks}%. Focus on understanding the concepts and practising more questions.`;
    }

    if (item.attendance < 75) {
      return `Your attendance in ${item.name} is ${item.attendance}%. Revise missed topics and improve your attendance.`;
    }

    if (item.credits >= 4) {
      return `${item.name} has ${item.credits} credits. Give this subject consistent study time to strengthen your academic performance.`;
    }

    return `Continue practising ${item.name} regularly. Revise important concepts and attempt practice questions.`;
  }

  return (
    <div className="page study-planner-page">

      {/* Header */}
      <div className="page-header">
        <div>
          <h1>📅 AI Study Planner</h1>
          <p>
            Create a personalized study plan and stay
            consistent with your academic goals.
          </p>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="empty-state">
          <p>⚠️ {error}</p>
        </div>
      )}

      {/* Statistics */}
      <section className="planner-stats">

        <div className="planner-stat-card">
          <div className="planner-stat-icon">
            <BookOpen size={22} />
          </div>
          <div>
            <p>Study Sessions</p>
            <h2>{totalSessions}</h2>
          </div>
        </div>

        <div className="planner-stat-card">
          <div className="planner-stat-icon">
            <Clock size={22} />
          </div>
          <div>
            <p>Study Time Left</p>
            <h2>{totalHours}h</h2>
          </div>
        </div>

        <div className="planner-stat-card">
          <div className="planner-stat-icon">
            <Check size={22} />
          </div>
          <div>
            <p>Completed</p>
            <h2>{completedSessions}</h2>
          </div>
        </div>

        <div className="planner-stat-card">
          <div className="planner-stat-icon">
            <CalendarDays size={22} />
          </div>
          <div>
            <p>Progress</p>
            <h2>{progress}%</h2>
          </div>
        </div>

      </section>

      {/* Add Study Session */}
      <section className="card add-session-card">

        <div className="card-header">
          <h2>Add Study Session</h2>
        </div>

        <div className="study-session-form">

          <select
            value={subject}
            onChange={(event) =>
              setSubject(event.target.value)
            }
            disabled={loading || subjects.length === 0}
          >
            <option value="">Select Subject</option>

            {subjects.map((item) => (
              <option key={item.id} value={item.name}>
                {item.name}
              </option>
            ))}
          </select>

          <input
            type="text"
            placeholder="Topic to study"
            value={topic}
            onChange={(event) =>
              setTopic(event.target.value)
            }
          />

          <select
            value={duration}
            onChange={(event) =>
              setDuration(event.target.value)
            }
          >
            <option value="30">30 minutes</option>
            <option value="45">45 minutes</option>
            <option value="60">1 hour</option>
            <option value="90">1.5 hours</option>
            <option value="120">2 hours</option>
          </select>

          <select
            value={priority}
            onChange={(event) =>
              setPriority(event.target.value)
            }
          >
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          <button
            className="primary-button"
            onClick={addSession}
            disabled={saving || loading}
          >
            <Plus size={18} />
            {saving ? "Saving..." : "Add Session"}
          </button>

        </div>
      </section>

      {/* Study Sessions */}
      <section className="card">

        <div className="card-header">
          <h2>Today's Study Plan</h2>
          <span>{totalSessions} sessions</span>
        </div>

        {loading ? (
          <div className="empty-state">
            <p>Loading your study sessions...</p>
          </div>
        ) : sessions.length === 0 ? (
          <div className="empty-state">
            <p>
              🎉 No study sessions yet. Add your first session!
            </p>
          </div>
        ) : (
          <div className="study-sessions">

            {sessions.map((session) => (
              <div
                className={`study-session ${
                  session.completed
                    ? "completed-session"
                    : ""
                }`}
                key={session.id}
              >

                <button
                  className={`study-check ${
                    session.completed ? "checked" : ""
                  }`}
                  onClick={() => toggleSession(session)}
                >
                  {session.completed && (
                    <Check size={16} />
                  )}
                </button>

                <div className="study-session-info">
                  <h3>{session.subject}</h3>

                  <p>
                    {session.topic || session.notes || "Study topic"}
                  </p>

                  <div className="study-session-meta">

                    <span>
                      <CalendarDays size={14} />
                      {getDateLabel(session.session_date)}
                    </span>

                    <span>
                      <Clock size={14} />
                      {session.duration} min
                    </span>

                  </div>
                </div>

                <span
                  className={`priority ${
                    (session.priority || "Medium").toLowerCase()
                  }`}
                >
                  {session.priority || "Medium"}
                </span>

                <button
                  className="delete-button"
                  onClick={() => deleteSession(session.id)}
                >
                  <Trash2 size={18} />
                </button>

              </div>
            ))}

          </div>
        )}
      </section>

      {/* Adaptive Study Recommendation */}
      <section className="card study-ai-card">

        <div className="study-ai-header">

          <div className="study-ai-icon">
            <Sparkles size={22} />
          </div>

          <div>
            <h2>AI Study Recommendation</h2>
            <p>
              Personalized guidance based on your academic
              performance and study progress.
            </p>
          </div>

        </div>

        <div className="study-ai-content">

          {loading ? (
            <p>Analysing your academic performance...</p>
          ) : subjects.length === 0 ? (
            <p>
              Add subjects in your Academics module to
              receive personalized recommendations.
            </p>
          ) : !recommendedSubject ? (
            <>
              <p>
                🎉 Excellent! All your planned study sessions
                are completed.
              </p>
              <p>
                Add new study sessions to continue improving
                your academic performance.
              </p>
            </>
          ) : (
            <>

              <p>
                You have{" "}
                <strong>{totalSessions}</strong> study sessions
                planned.
              </p>

              <p>
                Remaining study time:{" "}
                <strong>{totalHours} hours</strong>
              </p>

              <p>
                <strong>Next Recommended Subject:</strong>{" "}
                {recommendedSubject.name}
              </p>

              <p>
                Marks: {recommendedSubject.marks}% |
                Attendance: {recommendedSubject.attendance}% |
                Credits: {recommendedSubject.credits}
              </p>

              <p>
                Completed sessions:{" "}
                {recommendedSubject.completedCount}
                {" / "}
                {recommendedSubject.subjectSessions}
              </p>

              <p>
                <strong>Recommendation:</strong>{" "}
                {getRecommendationMessage(recommendedSubject)}
              </p>

              <p>
                💡 Complete your planned sessions to move
                towards the next recommended subject.
              </p>

            </>
          )}

        </div>

        <button
          className="primary-button"
          onClick={() => {
            if (recommendedSubject) {
              setSubject(recommendedSubject.name);
              setPriority("High");
              setTopic("");
            }
          }}
          disabled={!recommendedSubject || loading}
        >
          <Sparkles size={18} />
          Plan Recommended Subject
        </button>

      </section>

    </div>
  );
}

export default StudyPlanner;
