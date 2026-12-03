
import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Trash2,
  Check,
  Bell,
  Sparkles,
  BookOpen,
  GraduationCap,
  BriefcaseBusiness,
  RefreshCw,
} from "lucide-react";

const USER_ID = 2;

function Dashboard() {
  const navigate = useNavigate();

  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState("");
  const [priority, setPriority] = useState("Medium");

  const [stats, setStats] = useState({
    subjects: 0,
    skills: 0,
    applications: 0,
    unreadNotifications: 0,
  });

  const [academicAlert, setAcademicAlert] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const pendingTasks = tasks.filter((task) => !task.completed);

  const highPriorityTasks = pendingTasks.filter(
    (task) => task.priority === "High"
  );

  const nextTask =
    [...pendingTasks].sort((a, b) => {
      const order = { High: 0, Medium: 1, Low: 2 };
      return (order[a.priority] ?? 3) - (order[b.priority] ?? 3);
    })[0];

  const greeting =
    new Date().getHours() < 12
      ? "Good morning!"
      : new Date().getHours() < 17
      ? "Good afternoon!"
      : "Good evening!";

  async function fetchDashboardData() {
    setRefreshing(true);

    try {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError) throw authError;

      const user = authData?.user;

      const [
        taskResult,
        subjectResult,
        resumeResult,
        careerResult,
        scholarshipResult,
        notificationResult,
      ] = await Promise.all([
        supabase
          .from("task")
          .select("*")
          .order("created_at", { ascending: false }),

        supabase
          .from("subjects")
          .select("*")
          .eq("user_id", USER_ID),

        user
          ? supabase
              .from("resumes")
              .select("*")
              .eq("user_id", user.id)
              .maybeSingle()
          : Promise.resolve({ data: null, error: null }),

        user
          ? supabase
              .from("career_applications")
              .select("id")
              .eq("user_id", user.id)
          : Promise.resolve({ data: [], error: null }),

        user
          ? supabase
              .from("scholarship_applications")
              .select("id")
              .eq("user_id", user.id)
          : Promise.resolve({ data: [], error: null }),

        user
          ? supabase
              .from("notifications")
              .select("id")
              .eq("read", false)
          : Promise.resolve({ data: [], error: null }),
      ]);

      const results = [
        taskResult,
        subjectResult,
        resumeResult,
        careerResult,
        scholarshipResult,
        notificationResult,
      ];

      const failedResult = results.find((result) => result.error);

      if (failedResult) {
        throw failedResult.error;
      }

      const taskData = taskResult.data || [];
      const subjectData = subjectResult.data || [];
      const resumeData = resumeResult.data;
      const careerData = careerResult.data || [];
      const scholarshipData = scholarshipResult.data || [];
      const notificationData = notificationResult.data || [];

      setTasks(taskData);

      const skills = Array.isArray(resumeData?.skills)
        ? resumeData.skills.length
        : 0;

      setStats({
        subjects: subjectData.length,
        skills,
        applications: careerData.length + scholarshipData.length,
        unreadNotifications: notificationData.length,
      });

      const weakSubjects = subjectData.filter((subject) => {
        const marks = Number(subject.marks);
        return (
          subject.marks !== null &&
          subject.marks !== "" &&
          Number.isFinite(marks) &&
          marks < 60
        );
      });

      const lowAttendance = subjectData.filter((subject) => {
        const attendance = Number(subject.attendance);
        return (
          subject.attendance !== null &&
          subject.attendance !== "" &&
          Number.isFinite(attendance) &&
          attendance < 75
        );
      });

      if (lowAttendance.length > 0) {
        setAcademicAlert(
          `${lowAttendance.length} subject(s) have attendance below 75%.`
        );
      } else if (weakSubjects.length > 0) {
        setAcademicAlert(
          `${weakSubjects.length} subject(s) need improvement in marks.`
        );
      } else if (subjectData.length > 0) {
        setAcademicAlert(
          "Your academic performance looks good. Keep it consistent!"
        );
      } else {
        setAcademicAlert(
          "Add your subjects in Academics to receive academic insights."
        );
      }
    } catch (error) {
      console.error("Dashboard loading error:", error.message);
      alert("Could not load dashboard data: " + error.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    fetchDashboardData();
  }, []);

  async function addTask() {
    if (!newTask.trim()) return;

    const { data, error } = await supabase
      .from("task")
      .insert([
        {
          title: newTask.trim(),
          priority,
          completed: false,
        },
      ])
      .select()
      .single();

    if (error) {
      console.error("Error adding task:", error.message);
      alert("Could not save task: " + error.message);
      return;
    }

    setTasks((previousTasks) => [data, ...previousTasks]);
    setNewTask("");
    setPriority("Medium");
  }

  async function toggleTask(id) {
    const task = tasks.find((item) => item.id === id);

    if (!task) return;

    const { error } = await supabase
      .from("task")
      .update({ completed: !task.completed })
      .eq("id", id);

    if (error) {
      alert("Could not update task: " + error.message);
      return;
    }

    setTasks((previousTasks) =>
      previousTasks.map((item) =>
        item.id === id
          ? { ...item, completed: !item.completed }
          : item
      )
    );
  }

  async function deleteTask(id) {
    const { error } = await supabase
      .from("task")
      .delete()
      .eq("id", id);

    if (error) {
      alert("Could not delete task: " + error.message);
      return;
    }

    setTasks((previousTasks) =>
      previousTasks.filter((task) => task.id !== id)
    );
  }

  return (
    <>
      <header className="header">
        <div>
          <h1>{greeting} 👋</h1>
          <p>Here's what needs your attention today.</p>
        </div>

        <button
          className="notification"
          onClick={() => navigate("/notifications")}
          title="View notifications"
        >
          <Bell size={20} />

          {stats.unreadNotifications > 0 && (
            <span className="notification-badge">
              {stats.unreadNotifications > 99
                ? "99+"
                : stats.unreadNotifications}
            </span>
          )}
        </button>
      </header>

      {/* Dashboard Statistics */}
      <section className="stats">
        <div className="stat-card">
          <p>Pending Tasks</p>
          <h2>{pendingTasks.length}</h2>
          <span>
            {highPriorityTasks.length} high-priority tasks
          </span>
        </div>

        <div className="stat-card">
          <p>My Subjects</p>
          <h2>{stats.subjects}</h2>
          <span>Subjects in your Academics module</span>
        </div>

        <div className="stat-card">
          <p>My Skills</p>
          <h2>{stats.skills}</h2>
          <span>Skills saved in your Resume</span>
        </div>

        <div className="stat-card">
          <p>Applications</p>
          <h2>{stats.applications}</h2>
          <span>Career and scholarship applications</span>
        </div>
      </section>

      {/* Refresh Dashboard */}
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "16px" }}>
        <button
          className="primary-button"
          onClick={fetchDashboardData}
          disabled={refreshing}
        >
          <RefreshCw
            size={16}
            style={{
              animation: refreshing ? "spin 1s linear infinite" : "none",
            }}
          />
          {refreshing ? "Refreshing..." : "Refresh Dashboard"}
        </button>
      </div>

      {/* Add Task */}
      <section className="card add-task-card">
        <div className="card-header">
          <h2>Add a New Task</h2>
        </div>

        <div className="task-form">
          <input
            type="text"
            placeholder="Enter task name..."
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") addTask();
            }}
          />

          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          <button className="primary-button" onClick={addTask}>
            <Plus size={18} />
            Add Task
          </button>
        </div>
      </section>

      {/* Main Content */}
      <section className="content-grid">
        {/* Tasks */}
        <div className="card">
          <div className="card-header">
            <h2>Upcoming Tasks</h2>
            <span>{pendingTasks.length} pending</span>
          </div>

          {loading ? (
            <p className="empty-state">Loading your tasks...</p>
          ) : tasks.length === 0 ? (
            <p className="empty-state">
              🎉 No tasks yet. Add your first task above!
            </p>
          ) : (
            tasks.map((task) => (
              <div
                className={`task ${
                  task.completed ? "completed-task" : ""
                }`}
                key={task.id}
              >
                <div className="task-left">
                  <button
                    className={`check-button ${
                      task.completed ? "checked" : ""
                    }`}
                    onClick={() => toggleTask(task.id)}
                  >
                    {task.completed && <Check size={16} />}
                  </button>

                  <div>
                    <h3>{task.title}</h3>
                    <p>
                      {task.completed
                        ? "Completed"
                        : "Pending task"}
                    </p>
                  </div>
                </div>

                <div className="task-actions">
                  <span
                    className={`priority ${
                      (task.priority || "Medium").toLowerCase()
                    }`}
                  >
                    {task.priority || "Medium"}
                  </span>

                  <button
                    className="delete-button"
                    onClick={() => deleteTask(task.id)}
                    title="Delete task"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Dynamic Recommendation */}
        <div className="card ai-card">
          <div className="card-header">
            <h2>🤖 AI Recommendation</h2>
          </div>

          <p className="recommendation">
            {loading
              ? "Analyzing your student data..."
              : pendingTasks.length > 0
              ? (
                  <>
                    You currently have{" "}
                    <strong>{pendingTasks.length}</strong>{" "}
                    pending tasks.

                    {highPriorityTasks.length > 0 ? (
                      <>
                        <br /><br />
                        Your first priority should be completing your{" "}
                        <strong>high-priority tasks</strong>.
                      </>
                    ) : (
                      <>
                        <br /><br />
                        Complete your pending tasks one by one to
                        maintain your productivity.
                      </>
                    )}

                    {nextTask && (
                      <>
                        <br /><br />
                        <strong>Recommended next task:</strong>
                        <br />
                        {nextTask.title}
                      </>
                    )}
                  </>
                )
              : (
                  <>
                    🎉 Great work! You have no pending tasks.
                    <br /><br />
                    {academicAlert}
                  </>
                )}
          </p>

          <button
            className="primary-button"
            onClick={() => navigate("/recommendations")}
          >
            <Sparkles size={18} />
            View My Personalized Action Plan
          </button>
        </div>
      </section>

      {/* Academic Insight */}
      <section
        className="card"
        style={{ marginTop: "22px" }}
      >
        <div className="card-header">
          <h2>📊 Your Student Overview</h2>
        </div>

        <p>{academicAlert}</p>

        <div
          style={{
            display: "flex",
            gap: "24px",
            flexWrap: "wrap",
            marginTop: "16px",
          }}
        >
          <div>
            <BookOpen size={20} />
            <p>
              <strong>{stats.subjects}</strong> Subjects
            </p>
          </div>

          <div>
            <GraduationCap size={20} />
            <p>
              <strong>{stats.skills}</strong> Resume Skills
            </p>
          </div>

          <div>
            <BriefcaseBusiness size={20} />
            <p>
              <strong>{stats.applications}</strong> Applications
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

export default Dashboard;
