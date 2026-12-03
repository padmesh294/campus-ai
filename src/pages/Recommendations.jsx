
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Sparkles,
  BookOpen,
  BriefcaseBusiness,
  GraduationCap,
  CheckCircle2,
  ArrowRight,
  RefreshCw,
  Target,
  X,
  Clock,
  AlertCircle,
} from "lucide-react";

import { supabase } from "../lib/supabase";

import {
  getPersonalizedRecommendations,
} from "../data/recommendationEngine";

import "../styles/Recommendations.css";

const USER_ID = 2;

const categoryIcons = {
  Academics: CheckCircle2,
  Study: BookOpen,
  Career: BriefcaseBusiness,
  Scholarships: GraduationCap,
};

const categories = [
  "All",
  "Academics",
  "Study",
  "Career",
  "Scholarships",
];

function loadSavedIds(storageKey) {
  try {
    const saved = localStorage.getItem(storageKey);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function Recommendations() {
  const navigate = useNavigate();

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [completedIds, setCompletedIds] = useState(() =>
    loadSavedIds("campusai-completed-recommendations")
  );
  const [dismissedIds, setDismissedIds] = useState(() =>
    loadSavedIds("campusai-dismissed-recommendations")
  );

  const [showCompleted, setShowCompleted] = useState(false);

  const [tasks, setTasks] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [studySessions, setStudySessions] = useState([]);
  const [careerApplications, setCareerApplications] = useState([]);
  const [scholarships, setScholarships] = useState([]);
  const [resume, setResume] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  // Save completed and dismissed activity.
  useEffect(() => {
    try {
      localStorage.setItem(
        "campusai-completed-recommendations",
        JSON.stringify(completedIds)
      );
    } catch (err) {
      console.error("Could not save completed recommendations:", err);
    }
  }, [completedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(
        "campusai-dismissed-recommendations",
        JSON.stringify(dismissedIds)
      );
    } catch (err) {
      console.error("Could not save dismissed recommendations:", err);
    }
  }, [dismissedIds]);

  // Fetch all CAMPUS AI data.
  async function loadRecommendationData() {
    setLoading(true);
    setError("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        throw new Error("Please log in to view your personalized recommendations.");
      }

      const [
        taskResult,
        subjectResult,
        sessionResult,
        careerResult,
        scholarshipResult,
        resumeResult,
      ] = await Promise.all([
        supabase
          .from("task")
          .select("*")
          .order("created_at", { ascending: false }),

        supabase
          .from("subjects")
          .select("*")
          .eq("user_id", USER_ID)
          .order("created_at", { ascending: true }),

        supabase
          .from("study_sessions")
          .select("*")
          .order("session_date", { ascending: true }),

        supabase
          .from("career_applications")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false }),

        supabase
          .from("scholarship_applications")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false }),

        supabase
          .from("resumes")
          .select("*")
          .eq("user_id", user.id)
          .maybeSingle(),
      ]);

      const results = [
        taskResult,
        subjectResult,
        sessionResult,
        careerResult,
        scholarshipResult,
        resumeResult,
      ];

      const failedResult = results.find((result) => result.error);

      if (failedResult?.error) {
        throw failedResult.error;
      }

      setTasks(taskResult.data || []);
      setSubjects(subjectResult.data || []);
      setStudySessions(sessionResult.data || []);
      setCareerApplications(careerResult.data || []);
      setScholarships(scholarshipResult.data || []);
      setResume(resumeResult.data || null);

      setLastUpdated(new Date());
    } catch (err) {
      console.error("Recommendation loading error:", err);
      setError(err.message || "Unable to load recommendation data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRecommendationData();
  }, []);

  // Generate recommendations whenever fetched data changes.
  const recommendations = useMemo(() => {
    return getPersonalizedRecommendations({
      tasks,
      subjects,
      studySessions,
      careerApplications,
      scholarships,
      resume,
    });
  }, [
    tasks,
    subjects,
    studySessions,
    careerApplications,
    scholarships,
    resume,
  ]);

  const visibleRecommendations = recommendations.filter((item) => {
    const isCompleted = completedIds.includes(item.id);
    const isDismissed = dismissedIds.includes(item.id);

    if (showCompleted) {
      return isCompleted;
    }

    return (
      !isCompleted &&
      !isDismissed &&
      (selectedCategory === "All" ||
        item.category === selectedCategory)
    );
  });

  const activeCount = recommendations.filter(
    (item) =>
      !completedIds.includes(item.id) &&
      !dismissedIds.includes(item.id)
  ).length;

  const completedCount = recommendations.filter((item) =>
    completedIds.includes(item.id)
  ).length;

  const dismissedCount = recommendations.filter((item) =>
    dismissedIds.includes(item.id)
  ).length;

  const highPriorityCount = recommendations.filter(
    (item) =>
      item.priority === "High" &&
      !completedIds.includes(item.id) &&
      !dismissedIds.includes(item.id)
  ).length;

  const mediumPriorityCount = recommendations.filter(
    (item) =>
      item.priority === "Medium" &&
      !completedIds.includes(item.id) &&
      !dismissedIds.includes(item.id)
  ).length;

  const recommendationScore =
    recommendations.length === 0
      ? 100
      : Math.round(
          ((completedCount + dismissedCount) /
            recommendations.length) *
            100
        );

  function markAsDone(id) {
    setCompletedIds((previous) =>
      previous.includes(id) ? previous : [...previous, id]
    );

    setDismissedIds((previous) =>
      previous.filter((item) => item !== id)
    );
  }

  function dismissRecommendation(id) {
    setDismissedIds((previous) =>
      previous.includes(id) ? previous : [...previous, id]
    );
  }

  function resetFilters() {
    setSelectedCategory("All");
    setShowCompleted(false);
  }

  function openRecommendation(item) {
    navigate(item.route || "/");
  }

  return (
    <main className="recommendations-page">
      {/* Header */}
      <header className="recommendations-header">
        <div>
          <p className="recommendations-eyebrow">
            YOUR PERSONAL CAMPUS GUIDE
          </p>

          <h1>Personalized Recommendations</h1>

          <p>
            Discover your next best step in academics, studying,
            resume building, scholarships and your career journey.
          </p>
        </div>

        <div className="recommendations-header-icon">
          <Sparkles size={30} />
        </div>
      </header>

      {/* Summary */}
      <section className="recommendations-summary">
        <div className="recommendations-summary-icon">
          <Target size={25} />
        </div>

        <div>
          <h2>Your next steps, simplified</h2>

          <p>
            Suggestions are generated from your current CAMPUS AI
            records. Start with high-priority actions.
          </p>
        </div>

        <button
          type="button"
          className="recommendations-refresh"
          onClick={loadRecommendationData}
          disabled={loading}
        >
          <RefreshCw
            size={17}
            className={loading ? "recommendations-spin" : ""}
          />
          {loading ? "Refreshing..." : "Refresh data"}
        </button>
      </section>

      {/* Error */}
      {error && (
        <div className="recommendations-error">
          <AlertCircle size={18} />
          <span>{error}</span>
          <button onClick={loadRecommendationData}>
            Try again
          </button>
        </div>
      )}

      {/* Activity */}
      <section className="recommendations-activity">
        <div className="recommendations-activity-heading">
          <div>
            <h2>Your recommendation activity</h2>
            <p>Keep track of the next steps you have taken.</p>
          </div>

          <button
            type="button"
            className="recommendations-view-toggle"
            onClick={() => {
              setShowCompleted((previous) => !previous);
              setSelectedCategory("All");
            }}
          >
            {showCompleted ? "View active" : "View completed"}
          </button>
        </div>

        <div className="recommendations-activity-stats">
          <div>
            <strong>{activeCount}</strong>
            <span>Active</span>
          </div>

          <div>
            <strong>{completedCount}</strong>
            <span>Completed</span>
          </div>

          <div>
            <strong>{dismissedCount}</strong>
            <span>Dismissed</span>
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section className="recommendations-stats">
        <article className="recommendations-stat-card">
          <span className="recommendations-stat-label">
            Total suggestions
          </span>

          <strong>{recommendations.length}</strong>

          <span className="recommendations-stat-note">
            Based on your tracked data
          </span>
        </article>

        <article className="recommendations-stat-card">
          <span className="recommendations-stat-label">
            High priority
          </span>

          <strong>{highPriorityCount}</strong>

          <span className="recommendations-stat-note">
            Actions to consider first
          </span>
        </article>

        <article className="recommendations-stat-card">
          <span className="recommendations-stat-label">
            Medium priority
          </span>

          <strong>{mediumPriorityCount}</strong>

          <span className="recommendations-stat-note">
            Your next possible steps
          </span>
        </article>

        <article className="recommendations-stat-card">
          <span className="recommendations-stat-label">
            Activity progress
          </span>

          <strong>{recommendationScore}%</strong>

          <span className="recommendations-stat-note">
            Completed or dismissed
          </span>
        </article>
      </section>

      {/* Recommendation list heading */}
      <section className="recommendations-toolbar">
        <div>
          <h2>
            {showCompleted
              ? "Completed recommendations"
              : "Recommended for you"}
          </h2>

          <p>
            {visibleRecommendations.length} suggestion(s) to explore
          </p>
        </div>

        <div
          className="recommendations-filters"
          style={{ display: showCompleted ? "none" : undefined }}
        >
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              className={
                selectedCategory === category
                  ? "recommendation-filter active"
                  : "recommendation-filter"
              }
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>
      </section>

      {/* Loading */}
      {loading ? (
        <section className="recommendations-empty">
          <RefreshCw
            size={32}
            className="recommendations-spin"
          />
          <h3>Analysing your student profile...</h3>
          <p>
            Collecting your academic, study, career and scholarship data.
          </p>
        </section>
      ) : visibleRecommendations.length > 0 ? (
        <section className="recommendations-grid">
          {visibleRecommendations.map((item) => {
            const Icon =
              categoryIcons[item.category] || Sparkles;

            return (
              <article
                className="recommendation-card"
                key={item.id}
              >
                <div className="recommendation-card-top">
                  <div className="recommendation-icon">
                    <Icon size={22} />
                  </div>

                  <span
                    className={`recommendation-priority priority-${item.priority.toLowerCase()}`}
                  >
                    {item.priority} priority
                  </span>
                </div>

                <p className="recommendation-category">
                  {item.category}
                </p>

                <h3>{item.title}</h3>

                <p className="recommendation-description">
                  {item.description}
                </p>

                {item.reason && (
                  <p className="recommendation-reason">
                    <strong>Why this?</strong> {item.reason}
                  </p>
                )}

                <div className="recommendation-card-actions">
                  <button
                    type="button"
                    className="recommendation-dismiss"
                    onClick={() => markAsDone(item.id)}
                  >
                    <CheckCircle2 size={16} />
                    Mark as done
                  </button>

                  <button
                    type="button"
                    className="recommendation-dismiss"
                    onClick={() => dismissRecommendation(item.id)}
                  >
                    <X size={16} />
                    Dismiss
                  </button>

                  <button
                    type="button"
                    className="recommendation-go"
                    onClick={() => openRecommendation(item)}
                  >
                    {item.action}
                    <ArrowRight size={16} />
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      ) : (
        <section className="recommendations-empty">
          <Sparkles size={35} />

          <h3>
            {showCompleted
              ? "No completed recommendations yet"
              : "You're all caught up!"}
          </h3>

          <p>
            {showCompleted
              ? "Complete a recommendation to see it here."
              : "There are no suggestions in this view. Refresh your data or explore another category."}
          </p>

          <button
            type="button"
            onClick={() => {
              resetFilters();
              if (showCompleted) setShowCompleted(false);
            }}
          >
            Show active recommendations
          </button>
        </section>
      )}

      {/* Data information */}
      <section className="recommendations-data-note">
        <div>
          <Clock size={16} />
          <span>
            {lastUpdated
              ? `Last updated: ${lastUpdated.toLocaleTimeString()}`
              : "Waiting for student data"}
          </span>
        </div>

        <p>
          Recommendations are generated using rule-based analysis
          of your saved CAMPUS AI records. Refresh to analyse your
          latest updates.
        </p>
      </section>
    </main>
  );
}

export default Recommendations;
