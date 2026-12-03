
import { useEffect, useState } from "react";
import {
  Plus,
  Trash2,
  BookOpen,
  TrendingUp,
  CalendarCheck,
  ClipboardList,
} from "lucide-react";

import { supabase } from "../lib/supabase";

// Temporary student ID for your current prototype
const USER_ID = 2;

function Academics() {
  const [subjects, setSubjects] = useState([]);

  const [newSubject, setNewSubject] = useState("");
  const [newMarks, setNewMarks] = useState("");
  const [newAttendance, setNewAttendance] = useState("");
  const [newCredits, setNewCredits] = useState("3");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Load subjects from Supabase
  useEffect(() => {
    fetchSubjects();
  }, []);

  async function fetchSubjects() {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("subjects")
      .select("*")
      .eq("user_id", USER_ID)
      .order("created_at", { ascending: true });

    if (error) {
      console.error("Fetch subjects error:", error);
      setError(error.message);
    } else {
      setSubjects(data || []);
    }

    setLoading(false);
  }

  // Add subject to Supabase
  async function addSubject() {
    if (
      !newSubject.trim() ||
      newMarks === "" ||
      newAttendance === ""
    ) {
      setError("Please fill in all subject details.");
      return;
    }

    const marks = Number(newMarks);
    const attendance = Number(newAttendance);
    const credits = Number(newCredits);

    if (
      !Number.isFinite(marks) ||
      marks < 0 ||
      marks > 100 ||
      !Number.isFinite(attendance) ||
      attendance < 0 ||
      attendance > 100 ||
      !Number.isInteger(credits) ||
      credits < 1 ||
      credits > 10
    ) {
      setError("Enter valid marks, attendance and credits.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    const { data, error } = await supabase
      .from("subjects")
      .insert([
        {
          user_id: USER_ID,
          name: newSubject.trim(),
          code: "NEW",
          marks,
          attendance,
          credits,
        },
      ])
      .select()
      .single();

    if (error) {
      console.error("Add subject error:", {
  message: error.message,
  code: error.code,
  details: error.details,
  hint: error.hint,
});
      setError(error.message);
    } else {
      setSubjects((previous) => [...previous, data]);

      setNewSubject("");
      setNewMarks("");
      setNewAttendance("");
      setNewCredits("3");

      setSuccess("Subject added successfully!");
    }

    setSaving(false);
  }

  // Delete subject from Supabase
  async function deleteSubject(id) {
    if (!window.confirm("Delete this subject?")) {
      return;
    }

    setError("");
    setSuccess("");

    const { error } = await supabase
      .from("subjects")
      .delete()
      .eq("id", id)
      .eq("user_id", USER_ID);

    if (error) {
      console.error("Delete subject error:", error);
      setError(error.message);
    } else {
      setSubjects((previous) =>
        previous.filter((subject) => subject.id !== id)
      );

      setSuccess("Subject deleted successfully!");
    }
  }

  // Average marks
  const averageMarks =
    subjects.length > 0
      ? (
          subjects.reduce(
            (total, subject) => total + Number(subject.marks),
            0
          ) / subjects.length
        ).toFixed(1)
      : "0.0";

  // Average attendance
  const averageAttendance =
    subjects.length > 0
      ? (
          subjects.reduce(
            (total, subject) =>
              total + Number(subject.attendance),
            0
          ) / subjects.length
        ).toFixed(1)
      : "0.0";

  // Grade calculation
  function getGrade(marks) {
    if (marks >= 90) return "A+";
    if (marks >= 80) return "A";
    if (marks >= 70) return "B";
    if (marks >= 60) return "C";
    if (marks >= 50) return "D";
    return "F";
  }

  // Approximate grade points
  function getGradePoints(marks) {
    if (marks >= 90) return 10;
    if (marks >= 80) return 9;
    if (marks >= 70) return 8;
    if (marks >= 60) return 7;
    if (marks >= 50) return 6;
    if (marks >= 45) return 5;
    if (marks >= 40) return 4;
    return 0;
  }

  // Credit-weighted estimated GPA
  const totalCredits = subjects.reduce(
    (total, subject) => total + Number(subject.credits),
    0
  );

  const estimatedGPA =
    totalCredits > 0
      ? (
          subjects.reduce(
            (total, subject) =>
              total +
              getGradePoints(Number(subject.marks)) *
                Number(subject.credits),
            0
          ) / totalCredits
        ).toFixed(2)
      : "0.00";

  return (
    <div className="page academics-page">

      {/* Header */}
      <div className="page-header">
        <div>
          <h1>📚 Academic Center</h1>
          <p>
            Track your subjects, marks, attendance and
            academic performance.
          </p>
        </div>
      </div>

      {/* Messages */}
      {error && (
        <div role="alert" style={{ color: "#dc2626", marginBottom: 15 }}>
          {error}
        </div>
      )}

      {success && (
        <div role="status" style={{ color: "#16a34a", marginBottom: 15 }}>
          {success}
        </div>
      )}

      {/* Academic Stats */}
      <section className="academic-stats">

        <div className="academic-stat-card">
          <div className="academic-stat-icon">
            <BookOpen size={22} />
          </div>
          <div>
            <p>Total Subjects</p>
            <h2>{subjects.length}</h2>
          </div>
        </div>

        <div className="academic-stat-card">
          <div className="academic-stat-icon">
            <TrendingUp size={22} />
          </div>
          <div>
            <p>Average Marks</p>
            <h2>{averageMarks}%</h2>
          </div>
        </div>

        <div className="academic-stat-card">
          <div className="academic-stat-icon">
            <CalendarCheck size={22} />
          </div>
          <div>
            <p>Attendance</p>
            <h2>{averageAttendance}%</h2>
          </div>
        </div>

        <div className="academic-stat-card">
          <div className="academic-stat-icon">
            <ClipboardList size={22} />
          </div>
          <div>
            <p>Estimated GPA</p>
            <h2>{estimatedGPA}</h2>
          </div>
        </div>

      </section>

      {/* Add Subject */}
      <section className="card add-subject-card">

        <div className="card-header">
          <h2>Add Subject</h2>
        </div>

        <div className="subject-form">

          <input
            type="text"
            placeholder="Subject name"
            value={newSubject}
            onChange={(e) => setNewSubject(e.target.value)}
          />

          <input
            type="number"
            placeholder="Marks %"
            min="0"
            max="100"
            value={newMarks}
            onChange={(e) => setNewMarks(e.target.value)}
          />

          <input
            type="number"
            placeholder="Attendance %"
            min="0"
            max="100"
            value={newAttendance}
            onChange={(e) => setNewAttendance(e.target.value)}
          />

          <select
            value={newCredits}
            onChange={(e) => setNewCredits(e.target.value)}
          >
            <option value="2">2 Credits</option>
            <option value="3">3 Credits</option>
            <option value="4">4 Credits</option>
            <option value="5">5 Credits</option>
          </select>

          <button
            className="primary-button"
            onClick={addSubject}
            disabled={saving}
          >
            <Plus size={18} />
            {saving ? "Saving..." : "Add"}
          </button>

        </div>
      </section>

      {/* Subjects */}
      <section className="card">

        <div className="card-header">
          <h2>Your Subjects</h2>
          <span>{subjects.length} subjects</span>
        </div>

        <div className="subjects-list">

          {loading ? (
            <p>Loading your academic records...</p>
          ) : subjects.length === 0 ? (
            <p>No subjects found. Add your first subject!</p>
          ) : (
            subjects.map((subject) => (

              <div className="subject-row" key={subject.id}>

                <div className="subject-info">
                  <div className="subject-icon">
                    <BookOpen size={20} />
                  </div>

                  <div>
                    <h3>{subject.name}</h3>
                    <p>
                      {subject.code} · {subject.credits} Credits
                    </p>
                  </div>
                </div>

                <div className="subject-metric">
                  <span>Marks</span>
                  <strong>{subject.marks}%</strong>
                </div>

                <div className="subject-metric">
                  <span>Attendance</span>
                  <strong
                    className={
                      subject.attendance < 75
                        ? "attendance-warning"
                        : ""
                    }
                  >
                    {subject.attendance}%
                  </strong>
                </div>

                <div className="subject-grade">
                  <span
                    className={`grade grade-${getGrade(
                      Number(subject.marks)
                    )}`}
                  >
                    {getGrade(Number(subject.marks))}
                  </span>
                </div>

                <button
                  className="delete-button"
                  onClick={() => deleteSubject(subject.id)}
                  aria-label={`Delete ${subject.name}`}
                >
                  <Trash2 size={18} />
                </button>

              </div>

            ))
          )}

        </div>
      </section>

      {/* Academic Insight */}
      <section className="card academic-insight">

        <div>
          <h2>🤖 Academic Insight</h2>

          <p>
            Your current average is{" "}
            <strong>{averageMarks}%</strong> with an average
            attendance of{" "}
            <strong>{averageAttendance}%</strong>.
          </p>

          <p>
            {Number(averageAttendance) < 75
              ? "⚠️ Your average attendance is below 75%. Focus on attending more classes."
              : "✅ Your average attendance is at or above 75%. Keep it up!"}
          </p>

          <p>
            Your credit-weighted estimated GPA is{" "}
            <strong>{estimatedGPA}</strong>.
            This is an estimate based on the marks-to-grade
            mapping in this prototype, not an official CGPA.
          </p>
        </div>

      </section>

    </div>
  );
}

export default Academics;
