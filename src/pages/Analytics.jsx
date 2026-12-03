
import React, { useEffect, useMemo, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

import {
  BarChart3,
  BookOpen,
  CheckCircle2,
  BriefcaseBusiness,
  GraduationCap,
  Target,
  Clock,
  Award,
  TrendingUp,
  AlertTriangle,
  RefreshCw,
  CalendarCheck,
  Activity,
} from "lucide-react";

import { supabase } from "../lib/supabase";

import {
  tasks,
  careerApplications,
  scholarships,
} from "../data/studentData";

const USER_ID = 2;

const COLORS = ["#6366f1", "#14b8a6", "#f59e0b", "#ec4899", "#8b5cf6"];

function Analytics() {
  const [subjects, setSubjects] = useState([]);
  const [studySessions, setStudySessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  // Fetch live academic data from Supabase
  const fetchAnalytics = async () => {
    setLoading(true);
    setErrorMessage("");

    try {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError) throw authError;

      if (!authData?.user) {
        throw new Error("Please log in to view your analytics.");
      }

      const [subjectResult, sessionResult] = await Promise.all([
        supabase
          .from("subjects")
          .select("*")
          .eq("user_id", USER_ID),

        supabase
          .from("study_sessions")
          .select("*")
          .order("session_date", { ascending: false }),
      ]);

      if (subjectResult.error) throw subjectResult.error;
      if (sessionResult.error) throw sessionResult.error;

      setSubjects(subjectResult.data || []);
      setStudySessions(sessionResult.data || []);
      setLastUpdated(new Date());
    } catch (error) {
      console.error("Analytics loading error:", error);
      setErrorMessage(
        error.message || "Unable to load analytics data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  // Task calculations
  const completedTasks = tasks.filter(
    (task) => task.completed
  ).length;

  const taskProgress = tasks.length
    ? Math.round((completedTasks / tasks.length) * 100)
    : 0;

  // Study session calculations
  const completedSessions = studySessions.filter(
    (session) => session.completed
  ).length;

  const studyProgress = studySessions.length
    ? Math.round(
        (completedSessions / studySessions.length) * 100
      )
    : 0;

  const totalStudyMinutes = studySessions.reduce(
    (total, session) => {
      if (!session.completed) return total;
      return total + (Number(session.duration) || 0);
    },
    0
  );

  const totalStudyHours = (totalStudyMinutes / 60).toFixed(1);

  const totalTrackedItems = tasks.length + studySessions.length;

  const totalCompletedItems = completedTasks + completedSessions;

  const overallProgress = totalTrackedItems
    ? Math.round(
        (totalCompletedItems / totalTrackedItems) * 100
      )
    : 0;

  // Academic calculations
  const averageMarks = subjects.length
    ? (
        subjects.reduce(
          (total, subject) =>
            total + (Number(subject.marks) || 0),
          0
        ) / subjects.length
      ).toFixed(1)
    : "0.0";

  const averageAttendance = subjects.length
    ? (
        subjects.reduce(
          (total, subject) =>
            total + (Number(subject.attendance) || 0),
          0
        ) / subjects.length
      ).toFixed(1)
    : "0.0";

  const totalCredits = subjects.reduce(
    (total, subject) =>
      total + (Number(subject.credits) || 0),
    0
  );

  const lowAttendanceSubjects = subjects.filter(
    (subject) => Number(subject.attendance) < 75
  );

  const lowMarkSubjects = subjects.filter(
    (subject) => Number(subject.marks) < 50
  );

  const subjectChartData = subjects.map((subject) => ({
    name: subject.code || subject.name,
    marks: Number(subject.marks) || 0,
    attendance: Number(subject.attendance) || 0,
  }));

  const attendanceChartData = [
    {
      name: "Safe Attendance",
      value: subjects.filter(
        (subject) => Number(subject.attendance) >= 75
      ).length,
    },
    {
      name: "Low Attendance",
      value: lowAttendanceSubjects.length,
    },
  ];

  const progressData = [
    {
      name: "Tasks",
      completed: completedTasks,
      remaining: tasks.length - completedTasks,
    },
    {
      name: "Study Sessions",
      completed: completedSessions,
      remaining: studySessions.length - completedSessions,
    },
  ];

  // Career application calculations
  const applicationStatuses = [
    "Saved",
    "Applied",
    "Interview",
    "Offer",
  ];

  const applicationCounts = applicationStatuses.map((status) => ({
    status,
    count: careerApplications.filter(
      (application) => application.status === status
    ).length,
  }));

  // Smart insights
  const insights = useMemo(() => {
    const result = [];

    if (subjects.length === 0) {
      result.push({
        type: "info",
        text: "Add subjects in Academics to start tracking your academic performance.",
      });
    } else {
      if (Number(averageMarks) >= 75) {
        result.push({
          type: "success",
          text: `Excellent academic performance! Your average subject mark is ${averageMarks}%.`,
        });
      } else if (Number(averageMarks) >= 50) {
        result.push({
          type: "info",
          text: `Your average mark is ${averageMarks}%. Keep working consistently to improve it.`,
        });
      } else {
        result.push({
          type: "warning",
          text: `Your average mark is ${averageMarks}%. Focus on improving your academic performance.`,
        });
      }

      if (lowAttendanceSubjects.length > 0) {
        result.push({
          type: "warning",
          text: `${lowAttendanceSubjects.length} subject(s) have attendance below 75%: ${lowAttendanceSubjects
            .map((subject) => subject.name)
            .join(", ")}.`,
        });
      } else {
        result.push({
          type: "success",
          text: "Your attendance is at least 75% in every recorded subject.",
        });
      }

      if (lowMarkSubjects.length > 0) {
        result.push({
          type: "warning",
          text: `Pay extra attention to: ${lowMarkSubjects
            .map((subject) => subject.name)
            .join(", ")}. Their recorded marks are below 50%.`,
        });
      } else {
        result.push({
          type: "success",
          text: "No subjects currently have marks below 50%.",
        });
      }
    }

    if (studySessions.length === 0) {
      result.push({
        type: "info",
        text: "Schedule your first study session to track your learning hours.",
      });
    } else {
      result.push({
        type: "success",
        text: `You have completed ${completedSessions} out of ${studySessions.length} study sessions.`,
      });
    }

    if (tasks.length > 0) {
      result.push({
        type: "info",
        text: `${tasks.length - completedTasks} task(s) remain in your task tracker.`,
      });
    }

    return result;
  }, [
    subjects,
    averageMarks,
    lowAttendanceSubjects,
    lowMarkSubjects,
    studySessions,
    completedSessions,
    tasks,
    completedTasks,
  ]);

  const stats = [
    {
      title: "Total Subjects",
      value: subjects.length,
      detail: `${totalCredits} total credits`,
      icon: BookOpen,
      color: "purple",
    },
    {
      title: "Average Marks",
      value: `${averageMarks}%`,
      detail: "Across recorded subjects",
      icon: GraduationCap,
      color: "blue",
    },
    {
      title: "Attendance",
      value: `${averageAttendance}%`,
      detail: `${lowAttendanceSubjects.length} subjects below 75%`,
      icon: CalendarCheck,
      color: "orange",
    },
    {
      title: "Study Hours",
      value: totalStudyHours,
      detail: `${completedSessions} sessions completed`,
      icon: Clock,
      color: "green",
    },
  ];

  if (loading) {
    return (
      <div className="analytics-loading">
        <RefreshCw className="analytics-spin" size={32} />
        <h3>Loading your analytics...</h3>
        <p>Fetching your latest academic information.</p>
        <style>{styles}</style>
      </div>
    );
  }

  return (
    <main className="analytics-page">
      <style>{styles}</style>

      {/* HEADER */}
      <header className="analytics-header">
        <div>
          <span className="analytics-eyebrow">
            <Activity size={15} /> CAMPUS AI PERFORMANCE CENTER
          </span>

          <h1>Analytics Dashboard</h1>

          <p>
            Understand your academic performance, track your progress
            and achieve your goals.
          </p>
        </div>

        <button
          className="analytics-refresh"
          onClick={fetchAnalytics}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh Data
        </button>
      </header>

      {errorMessage && (
        <div className="analytics-error">
          <AlertTriangle size={20} />
          <div>
            <strong>Unable to load analytics</strong>
            <p>{errorMessage}</p>
          </div>
          <button onClick={fetchAnalytics}>Try Again</button>
        </div>
      )}

      {/* STAT CARDS */}
      <section className="analytics-stats">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <article
              className={`analytics-stat-card ${stat.color}`}
              key={stat.title}
            >
              <div className="analytics-stat-top">
                <div className="analytics-stat-icon">
                  <Icon size={22} />
                </div>
                <span>{stat.title}</span>
              </div>

              <h2>{stat.value}</h2>
              <p>{stat.detail}</p>
            </article>
          );
        })}
      </section>

      {/* OVERALL PROGRESS */}
      <section className="analytics-card analytics-overall-card">
        <div className="analytics-card-heading">
          <div className="heading-icon purple">
            <Target size={21} />
          </div>
          <div>
            <h2>Overall Progress</h2>
            <p>Your combined task and study completion rate.</p>
          </div>
        </div>

        <div className="analytics-overall-content">
          <div className="analytics-overall-number">
            <strong>{overallProgress}%</strong>
            <span>
              {totalCompletedItems} of {totalTrackedItems} activities completed
            </span>
          </div>

          <div className="analytics-overall-track">
            <div
              className="analytics-overall-fill"
              style={{ width: `${overallProgress}%` }}
            />
          </div>
        </div>
      </section>

      {/* PROGRESS CARDS */}
      <section className="analytics-panels">
        <article className="analytics-card">
          <div className="analytics-card-heading">
            <div className="heading-icon blue">
              <CheckCircle2 size={21} />
            </div>
            <div>
              <h2>Task Progress</h2>
              <p>Your task completion overview.</p>
            </div>
          </div>

          <div className="analytics-progress-number">
            <strong>{taskProgress}%</strong>
            <span>{completedTasks} of {tasks.length} completed</span>
          </div>

          <div className="analytics-progress-track">
            <div
              className="analytics-progress-fill"
              style={{ width: `${taskProgress}%` }}
            />
          </div>
        </article>

        <article className="analytics-card">
          <div className="analytics-card-heading">
            <div className="heading-icon green">
              <BookOpen size={21} />
            </div>
            <div>
              <h2>Study Progress</h2>
              <p>Your completed study sessions.</p>
            </div>
          </div>

          <div className="analytics-progress-number">
            <strong>{studyProgress}%</strong>
            <span>
              {completedSessions} of {studySessions.length} completed
            </span>
          </div>

          <div className="analytics-progress-track">
            <div
              className="analytics-progress-fill study-fill"
              style={{ width: `${studyProgress}%` }}
            />
          </div>
        </article>
      </section>

      {/* SUBJECT PERFORMANCE */}
      <section className="analytics-card analytics-chart-card">
        <div className="analytics-card-heading">
          <div className="heading-icon purple">
            <BarChart3 size={21} />
          </div>
          <div>
            <h2>Subject Performance</h2>
            <p>Compare marks and attendance across your subjects.</p>
          </div>
        </div>

        {subjectChartData.length > 0 ? (
          <div className="analytics-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={subjectChartData}
                margin={{ top: 10, right: 10, left: -15, bottom: 5 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e9edf5"
                />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip />
                <Legend />
                <Bar
                  dataKey="marks"
                  name="Marks (%)"
                  fill="#6366f1"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="attendance"
                  name="Attendance (%)"
                  fill="#14b8a6"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="analytics-empty">
            <BookOpen size={35} />
            <h3>No subject data available</h3>
            <p>Add your subjects in the Academics module.</p>
          </div>
        )}
      </section>

      {/* ATTENDANCE */}
      <section className="analytics-panels">
        <article className="analytics-card">
          <div className="analytics-card-heading">
            <div className="heading-icon orange">
              <CalendarCheck size={21} />
            </div>
            <div>
              <h2>Attendance Overview</h2>
              <p>Subjects meeting the 75% attendance target.</p>
            </div>
          </div>

          {subjects.length > 0 ? (
            <>
              <div className="attendance-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={attendanceChartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={58}
                      outerRadius={88}
                      paddingAngle={4}
                    >
                      <Cell fill="#14b8a6" />
                      <Cell fill="#f97316" />
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="attendance-summary">
                <strong>{averageAttendance}%</strong>
                <span>Average attendance</span>
              </div>
            </>
          ) : (
            <div className="analytics-empty">
              <p>Add subjects to view attendance analytics.</p>
            </div>
          )}
        </article>

        {/* SUBJECT TABLE */}
        <article className="analytics-card">
          <div className="analytics-card-heading">
            <div className="heading-icon blue">
              <GraduationCap size={21} />
            </div>
            <div>
              <h2>Academic Summary</h2>
              <p>Marks and attendance by subject.</p>
            </div>
          </div>

          {subjects.length > 0 ? (
            <div className="analytics-subject-list">
              {subjects.map((subject) => (
                <div className="analytics-subject-row" key={subject.id}>
                  <div className="subject-info">
                    <strong>{subject.name}</strong>
                    <span>
                      {subject.code || "Subject"} · {subject.credits || 0} credits
                    </span>
                  </div>

                  <div className="subject-values">
                    <span className="subject-mark">
                      {Number(subject.marks) || 0}%
                    </span>
                    <span
                      className={
                        Number(subject.attendance) < 75
                          ? "subject-attendance warning"
                          : "subject-attendance"
                      }
                    >
                      {Number(subject.attendance) || 0}% attendance
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="analytics-empty">
              <p>No academic records available.</p>
            </div>
          )}
        </article>
      </section>

      {/* TASK / STUDY CHART */}
      <section className="analytics-card analytics-chart-card">
        <div className="analytics-card-heading">
          <div className="heading-icon green">
            <TrendingUp size={21} />
          </div>
          <div>
            <h2>Progress Comparison</h2>
            <p>Compare completed work with remaining activities.</p>
          </div>
        </div>

        <div className="analytics-chart">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={progressData}>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#e9edf5"
              />
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Legend />
              <Bar
                dataKey="completed"
                name="Completed"
                fill="#14b8a6"
                radius={[6, 6, 0, 0]}
              />
              <Bar
                dataKey="remaining"
                name="Remaining"
                fill="#a5b4fc"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* CAREER OVERVIEW */}
      <section className="analytics-card">
        <div className="analytics-card-heading">
          <div className="heading-icon orange">
            <BriefcaseBusiness size={21} />
          </div>
          <div>
            <h2>Career Application Overview</h2>
            <p>Track your career opportunities.</p>
          </div>
        </div>

        {careerApplications.length > 0 ? (
          applicationCounts.map(({ status, count }) => (
            <div className="analytics-status-row" key={status}>
              <span>{status}</span>

              <div className="analytics-status-track">
                <div
                  className="analytics-status-fill"
                  style={{
                    width: `${
                      (count / careerApplications.length) * 100
                    }%`,
                  }}
                />
              </div>

              <strong>{count}</strong>
            </div>
          ))
        ) : (
          <div className="analytics-empty compact">
            <p>No career applications are currently tracked.</p>
          </div>
        )}
      </section>

      {/* SMART INSIGHTS */}
      <section className="analytics-card analytics-insights">
        <div className="analytics-card-heading">
          <div className="heading-icon purple">
            <Target size={21} />
          </div>
          <div>
            <h2>Smart Performance Insights</h2>
            <p>Suggestions based on your current academic data.</p>
          </div>
        </div>

        <div className="analytics-insights-list">
          {insights.map((insight, index) => (
            <div
              className={`analytics-insight-item ${insight.type}`}
              key={index}
            >
              {insight.type === "warning" ? (
                <AlertTriangle size={19} />
              ) : (
                <CheckCircle2 size={19} />
              )}
              <p>{insight.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SCHOLARSHIPS */}
      <section className="analytics-bottom-stats">
        <div className="analytics-bottom-card">
          <div className="heading-icon pink">
            <Award size={22} />
          </div>
          <div>
            <strong>{scholarships.length}</strong>
            <span>Scholarships tracked</span>
          </div>
        </div>

        <div className="analytics-bottom-card">
          <div className="heading-icon blue">
            <BriefcaseBusiness size={22} />
          </div>
          <div>
            <strong>{careerApplications.length}</strong>
            <span>Career applications</span>
          </div>
        </div>

        <div className="analytics-bottom-card">
          <div className="heading-icon green">
            <CheckCircle2 size={22} />
          </div>
          <div>
            <strong>{completedTasks}</strong>
            <span>Tasks completed</span>
          </div>
        </div>
      </section>

      <footer className="analytics-footer">
        <GraduationCap size={19} />
        <span>
          Academic and study analytics are loaded from your Supabase records.
        </span>
        {lastUpdated && (
          <small>
            Updated: {lastUpdated.toLocaleTimeString()}
          </small>
        )}
      </footer>
    </main>
  );
}

export default Analytics;

const styles = `
.analytics-page {
  padding: 28px;
  min-height: 100vh;
  background: #f5f7fc;
  color: #172033;
  font-family: Inter, system-ui, sans-serif;
}

.analytics-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  margin-bottom: 27px;
}

.analytics-eyebrow {
  color: #6366f1;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 1.3px;
  display: flex;
  align-items: center;
  gap: 7px;
}

.analytics-header h1 {
  font-size: 30px;
  font-weight: 800;
  margin: 9px 0;
  color: #111827;
}

.analytics-header p {
  color: #64748b;
  font-size: 13px;
  margin: 0;
}

.analytics-refresh {
  background: white;
  color: #4f46e5;
  border: 1px solid #dddffc;
  border-radius: 9px;
  padding: 11px 15px;
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-weight: 700;
  font-size: 12px;
}

.analytics-stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 20px;
}

.analytics-stat-card {
  background: white;
  padding: 19px;
  border-radius: 14px;
  border: 1px solid #e8ecf4;
  box-shadow: 0 3px 12px #0f172a06;
  border-top: 3px solid #6366f1;
}

.analytics-stat-card.purple { border-top-color: #8b5cf6; }
.analytics-stat-card.blue { border-top-color: #3b82f6; }
.analytics-stat-card.orange { border-top-color: #f59e0b; }
.analytics-stat-card.green { border-top-color: #10b981; }

.analytics-stat-top {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #64748b;
  font-size: 12px;
  font-weight: 650;
}

.analytics-stat-icon {
  width: 39px;
  height: 39px;
  border-radius: 11px;
  display: grid;
  place-items: center;
  background: #eef2ff;
  color: #6366f1;
}

.analytics-stat-card.blue .analytics-stat-icon {
  background: #eff6ff;
  color: #3b82f6;
}

.analytics-stat-card.orange .analytics-stat-icon {
  background: #fff7ed;
  color: #ea580c;
}

.analytics-stat-card.green .analytics-stat-icon {
  background: #ecfdf5;
  color: #059669;
}

.analytics-stat-card h2 {
  margin: 17px 0 5px;
  font-size: 27px;
  font-weight: 800;
  color: #172033;
}

.analytics-stat-card p {
  color: #94a3b8;
  font-size: 11px;
  margin: 0;
}

.analytics-card {
  background: white;
  padding: 21px;
  border-radius: 14px;
  border: 1px solid #e8ecf4;
  box-shadow: 0 3px 12px #0f172a06;
  margin-bottom: 19px;
  min-width: 0;
}

.analytics-card-heading {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 19px;
}

.analytics-card-heading h2 {
  margin: 0 0 4px;
  font-size: 15px;
  font-weight: 750;
  color: #1e293b;
}

.analytics-card-heading p {
  margin: 0;
  color: #94a3b8;
  font-size: 11px;
}

.heading-icon {
  width: 40px;
  height: 40px;
  border-radius: 11px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.heading-icon.purple { background: #f3e8ff; color: #9333ea; }
.heading-icon.blue { background: #eff6ff; color: #2563eb; }
.heading-icon.green { background: #ecfdf5; color: #059669; }
.heading-icon.orange { background: #fff7ed; color: #ea580c; }
.heading-icon.pink { background: #fdf2f8; color: #db2777; }

.analytics-overall-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.analytics-overall-number {
  display: flex;
  align-items: baseline;
  gap: 12px;
  flex-wrap: wrap;
}

.analytics-overall-number strong {
  font-size: 34px;
  font-weight: 850;
  color: #6366f1;
}

.analytics-overall-number span {
  color: #64748b;
  font-size: 12px;
}

.analytics-overall-track,
.analytics-progress-track {
  height: 10px;
  border-radius: 20px;
  background: #eef2f7;
  overflow: hidden;
}

.analytics-overall-fill {
  height: 100%;
  border-radius: 20px;
  background: linear-gradient(90deg, #6366f1, #a855f7);
  transition: width 0.5s ease;
}

.analytics-panels {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

.analytics-progress-number {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 10px;
  margin-bottom: 13px;
}

.analytics-progress-number strong {
  font-size: 28px;
  color: #4f46e5;
}

.analytics-progress-number span {
  color: #94a3b8;
  font-size: 11px;
}

.analytics-progress-fill {
  height: 100%;
  border-radius: 20px;
  background: linear-gradient(90deg, #6366f1, #8b5cf6);
}

.study-fill {
  background: linear-gradient(90deg, #0d9488, #2dd4bf);
}

.analytics-chart-card {
  margin-top: 0;
}

.analytics-chart {
  width: 100%;
  height: 300px;
}

.attendance-chart {
  width: 100%;
  height: 220px;
}

.attendance-summary {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  margin-top: -10px;
}

.attendance-summary strong {
  font-size: 25px;
  color: #0f766e;
}

.attendance-summary span {
  color: #94a3b8;
  font-size: 11px;
}

.analytics-subject-list {
  display: flex;
  flex-direction: column;
}

.analytics-subject-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  padding: 12px 0;
  border-bottom: 1px solid #edf0f5;
}

.analytics-subject-row:last-child {
  border-bottom: 0;
}

.subject-info {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}

.subject-info strong {
  font-size: 12px;
  color: #334155;
}

.subject-info span {
  color: #94a3b8;
  font-size: 10px;
}

.subject-values {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 5px;
  white-space: nowrap;
}

.subject-mark {
  font-size: 13px;
  font-weight: 800;
  color: #4f46e5;
}

.subject-attendance {
  font-size: 10px;
  color: #059669;
}

.subject-attendance.warning {
  color: #ea580c;
}

.analytics-status-row {
  display: grid;
  grid-template-columns: 90px 1fr 30px;
  align-items: center;
  gap: 12px;
  margin: 17px 0;
  font-size: 12px;
  color: #64748b;
}

.analytics-status-row strong {
  color: #334155;
  text-align: right;
}

.analytics-status-track {
  height: 9px;
  border-radius: 20px;
  background: #eef2f7;
  overflow: hidden;
}

.analytics-status-fill {
  height: 100%;
  border-radius: 20px;
  background: linear-gradient(90deg, #6366f1, #a78bfa);
}

.analytics-insights-list {
  display: flex;
  flex-direction: column;
  gap: 11px;
}

.analytics-insight-item {
  display: flex;
  gap: 11px;
  align-items: flex-start;
  padding: 13px;
  border-radius: 9px;
  background: #f8fafc;
  color: #475569;
}

.analytics-insight-item svg {
  flex-shrink: 0;
  margin-top: 1px;
}

.analytics-insight-item p {
  margin: 0;
  font-size: 12px;
  line-height: 1.6;
}

.analytics-insight-item.success {
  background: #ecfdf5;
  color: #047857;
}

.analytics-insight-item.warning {
  background: #fff7ed;
  color: #c2410c;
}

.analytics-insight-item.info {
  background: #eff6ff;
  color: #1d4ed8;
}

.analytics-bottom-stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.analytics-bottom-card {
  background: white;
  border: 1px solid #e8ecf4;
  border-radius: 12px;
  padding: 16px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.analytics-bottom-card strong,
.analytics-bottom-card span {
  display: block;
}

.analytics-bottom-card strong {
  font-size: 20px;
  color: #1e293b;
}

.analytics-bottom-card span {
  color: #94a3b8;
  font-size: 11px;
  margin-top: 3px;
}

.analytics-footer {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 9px;
  color: #94a3b8;
  font-size: 11px;
  padding: 20px 0;
}

.analytics-footer svg {
  color: #6366f1;
}

.analytics-footer small {
  color: #a1a1aa;
}

.analytics-empty {
  min-height: 190px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  color: #94a3b8;
  gap: 8px;
}

.analytics-empty svg {
  color: #a5b4fc;
}

.analytics-empty h3 {
  font-size: 14px;
  color: #475569;
  margin: 0;
}

.analytics-empty p {
  font-size: 12px;
  margin: 0;
}

.analytics-empty.compact {
  min-height: 80px;
}

.analytics-error {
  display: flex;
  align-items: center;
  gap: 12px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #b91c1c;
  border-radius: 10px;
  padding: 14px;
  margin-bottom: 18px;
}

.analytics-error div {
  flex: 1;
}

.analytics-error strong {
  font-size: 13px;
}

.analytics-error p {
  font-size: 11px;
  margin: 4px 0 0;
}

.analytics-error button {
  border: 0;
  background: #b91c1c;
  color: white;
  padding: 8px 12px;
  border-radius: 7px;
  cursor: pointer;
}

.analytics-loading {
  min-height: 60vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #64748b;
  gap: 9px;
}

.analytics-loading h3 {
  color: #334155;
  margin: 5px 0 0;
}

.analytics-loading p {
  font-size: 12px;
}

.analytics-spin {
  animation: analytics-spin 1s linear infinite;
  color: #6366f1;
}

@keyframes analytics-spin {
  to { transform: rotate(360deg); }
}

@media (max-width: 1050px) {
  .analytics-stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 700px) {
  .analytics-page {
    padding: 15px;
  }

  .analytics-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .analytics-header h1 {
    font-size: 24px;
  }

  .analytics-panels {
    grid-template-columns: 1fr;
  }

  .analytics-bottom-stats {
    grid-template-columns: 1fr;
  }

  .analytics-chart {
    height: 250px;
  }
}

@media (max-width: 450px) {
  .analytics-stats {
    grid-template-columns: 1fr;
  }

  .analytics-card {
    padding: 15px;
  }

  .analytics-status-row {
    grid-template-columns: 70px 1fr 25px;
    gap: 7px;
  }

  .analytics-subject-row {
    align-items: flex-start;
  }
}
`;
