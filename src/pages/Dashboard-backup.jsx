import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Trash2, Check, Bell } from "lucide-react";

function Dashboard() {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([
    {
      id: 1,
      title: "Complete DBMS Assignment",
      due: "Tomorrow",
      priority: "High",
      completed: false,
    },
    {
      id: 2,
      title: "Prepare Mathematics Exam",
      due: "In 3 days",
      priority: "Medium",
      completed: false,
    },
    {
      id: 3,
      title: "Submit Resume",
      due: "In 5 days",
      priority: "Low",
      completed: false,
    },
  ]);

  const [newTask, setNewTask] = useState("");
  const [priority, setPriority] = useState("Medium");

  function addTask() {
    if (!newTask.trim()) return;

    const task = {
      id: Date.now(),
      title: newTask,
      due: "Today",
      priority,
      completed: false,
    };

    setTasks([...tasks, task]);
    setNewTask("");
  }

  function toggleTask(id) {
    setTasks(
      tasks.map((task) =>
        task.id === id
          ? { ...task, completed: !task.completed }
          : task
      )
    );
  }

  function deleteTask(id) {
    setTasks(tasks.filter((task) => task.id !== id));
  }

  const pendingTasks = tasks.filter((task) => !task.completed);

  return (
    <>
      <header className="header">
        <div>
          <h1>Good morning! 👋</h1>
          <p>Here's what needs your attention today.</p>
        </div>

       <button
         className="notification"
         onClick={() => navigate("/notifications")}
         title="View notifications"
        >
         <Bell size={20} />

         <span className="notification-badge">
           3
         </span>
        </button> 
      </header>

      {/* Statistics */}
      <section className="stats">

        <div className="stat-card">
          <p>Pending Tasks</p>
          <h2>{pendingTasks.length}</h2>
          <span>Tasks that need attention</span>
        </div>

        <div className="stat-card">
          <p>Upcoming Exams</p>
          <h2>2</h2>
          <span>Next exam in 5 days</span>
        </div>

        <div className="stat-card">
          <p>Skills</p>
          <h2>8</h2>
          <span>3 currently learning</span>
        </div>

        <div className="stat-card">
          <p>Opportunities</p>
          <h2>12</h2>
          <span>3 recommended for you</span>
        </div>

      </section>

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
              if (e.key === "Enter") {
                addTask();
              }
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

          <button
            className="primary-button"
            onClick={addTask}
          >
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

          {tasks.length === 0 ? (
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
                    <p>{task.completed ? "Completed" : task.due}</p>
                  </div>

                </div>

                <div className="task-actions">

                  <span
                    className={`priority ${task.priority.toLowerCase()}`}
                  >
                    {task.priority}
                  </span>

                  <button
                    className="delete-button"
                    onClick={() => deleteTask(task.id)}
                  >
                    <Trash2 size={17} />
                  </button>

                </div>

              </div>

            ))
          )}

        </div>

        {/* AI Recommendation */}
        <div className="card ai-card">

          <div className="card-header">
            <h2>🤖 AI Recommendation</h2>
          </div>

          <p className="recommendation">
            You currently have{" "}
            <strong>{pendingTasks.length}</strong>{" "}
            pending tasks.
            <br />
            <br />
            I recommend completing your highest-priority
            task first and then spending some time preparing
            for your upcoming exams.
          </p>

          <button className="primary-button">
            Create My Action Plan
          </button>

        </div>

      </section>
    </>
  );
}

export default Dashboard;