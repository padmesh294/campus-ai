
import { useEffect, useState } from "react";
import {
  Plus,
  Trash2,
  Briefcase,
  CalendarDays,
  Building2,
  CheckCircle,
  Clock,
  XCircle,
  Send,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import { supabase } from "../lib/supabase";

function Career() {
  const [applications, setApplications] = useState([]);

  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [type, setType] = useState("Internship");
  const [deadline, setDeadline] = useState("");
  const [notes, setNotes] = useState("");

  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Load applications from Supabase
  useEffect(() => {
    fetchApplications();
  }, []);

  async function fetchApplications() {
    setLoading(true);
    setError("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        setApplications([]);
        setError("Please log in to view your career applications.");
        return;
      }

      const { data, error: fetchError } = await supabase
        .from("career_applications")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (fetchError) throw fetchError;

      setApplications(data || []);
    } catch (err) {
      console.error("Career fetch error:", err);
      setError(err.message || "Unable to load career applications.");
    } finally {
      setLoading(false);
    }
  }

  // Add new application
  async function addApplication() {
    if (!company.trim() || !role.trim()) {
      setError("Please enter both company name and job role.");
      return;
    }

    setAdding(true);
    setError("");
    setSuccess("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        throw new Error("Please log in before adding an application.");
      }

      const newApplication = {
        user_id: user.id,
        company: company.trim(),
        role: role.trim(),
        type,
        deadline: deadline.trim(),
        status: "Saved",
        notes: notes.trim(),
      };

      const { data, error: insertError } = await supabase
        .from("career_applications")
        .insert([newApplication])
        .select()
        .single();

      if (insertError) throw insertError;

      setApplications((previous) => [data, ...previous]);

      setCompany("");
      setRole("");
      setType("Internship");
      setDeadline("");
      setNotes("");

      setSuccess("Career opportunity added successfully!");
    } catch (err) {
      console.error("Career insert error:", err);
      setError(err.message || "Unable to add application.");
    } finally {
      setAdding(false);
    }
  }

  // Delete application
  async function deleteApplication(id) {
    setError("");
    setSuccess("");

    try {
      const { error: deleteError } = await supabase
        .from("career_applications")
        .delete()
        .eq("id", id);

      if (deleteError) throw deleteError;

      setApplications((previous) =>
        previous.filter((application) => application.id !== id)
      );

      setSuccess("Application deleted successfully!");
    } catch (err) {
      console.error("Career delete error:", err);
      setError(err.message || "Unable to delete application.");
    }
  }

  // Update application status
  async function changeStatus(id, newStatus) {
    setError("");
    setSuccess("");

    try {
      const { data, error: updateError } = await supabase
        .from("career_applications")
        .update({
          status: newStatus,
          updated_at: new Date().toISOString(),
        })
        .eq("id", id)
        .select()
        .single();

      if (updateError) throw updateError;

      setApplications((previous) =>
        previous.map((application) =>
          application.id === id ? data : application
        )
      );

      setSuccess("Application status updated!");
    } catch (err) {
      console.error("Career update error:", err);
      setError(err.message || "Unable to update application status.");
    }
  }

  // Statistics
  const savedCount = applications.filter(
    (application) => application.status === "Saved"
  ).length;

  const appliedCount = applications.filter(
    (application) => application.status === "Applied"
  ).length;

  const interviewCount = applications.filter(
    (application) => application.status === "Interview"
  ).length;

  const selectedCount = applications.filter(
    (application) => application.status === "Selected"
  ).length;

  const rejectedCount = applications.filter(
    (application) => application.status === "Rejected"
  ).length;

  const columns = [
    {
      key: "Saved",
      title: "Saved",
      icon: <Clock size={18} />,
    },
    {
      key: "Applied",
      title: "Applied",
      icon: <Send size={18} />,
    },
    {
      key: "Interview",
      title: "Interview",
      icon: <Briefcase size={18} />,
    },
    {
      key: "Selected",
      title: "Selected",
      icon: <CheckCircle size={18} />,
    },
    {
      key: "Rejected",
      title: "Rejected",
      icon: <XCircle size={18} />,
    },
  ];

  return (
    <div className="page career-page">

      {/* Header */}
      <div className="page-header">
        <div>
          <h1>💼 Career Tracker</h1>

          <p>
            Track internships, jobs and your career
            applications in one place.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={fetchApplications}
          disabled={loading}
        >
          <RefreshCw size={17} />
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* Feedback messages */}
      {error && (
        <div
          style={{
            padding: "12px 16px",
            marginBottom: "16px",
            borderRadius: "10px",
            background: "#fee2e2",
            color: "#991b1b",
            display: "flex",
            alignItems: "center",
            gap: "10px",
          }}
        >
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {success && (
        <div
          style={{
            padding: "12px 16px",
            marginBottom: "16px",
            borderRadius: "10px",
            background: "#dcfce7",
            color: "#166534",
          }}
        >
          <CheckCircle size={17} style={{ verticalAlign: "middle" }} />{" "}
          {success}
        </div>
      )}

      {/* Statistics */}
      <section className="career-stats">

        <div className="career-stat-card">
          <div className="career-stat-icon">
            <Clock size={22} />
          </div>
          <div>
            <p>Saved</p>
            <h2>{savedCount}</h2>
          </div>
        </div>

        <div className="career-stat-card">
          <div className="career-stat-icon">
            <Send size={22} />
          </div>
          <div>
            <p>Applied</p>
            <h2>{appliedCount}</h2>
          </div>
        </div>

        <div className="career-stat-card">
          <div className="career-stat-icon">
            <Briefcase size={22} />
          </div>
          <div>
            <p>Interviews</p>
            <h2>{interviewCount}</h2>
          </div>
        </div>

        <div className="career-stat-card">
          <div className="career-stat-icon">
            <CheckCircle size={22} />
          </div>
          <div>
            <p>Selected</p>
            <h2>{selectedCount}</h2>
          </div>
        </div>

      </section>

      {/* Additional statistics */}
      <section
        className="career-stats"
        style={{ marginTop: "14px" }}
      >
        <div className="career-stat-card">
          <div className="career-stat-icon">
            <XCircle size={22} />
          </div>
          <div>
            <p>Rejected</p>
            <h2>{rejectedCount}</h2>
          </div>
        </div>

        <div className="career-stat-card">
          <div className="career-stat-icon">
            <Building2 size={22} />
          </div>
          <div>
            <p>Total Opportunities</p>
            <h2>{applications.length}</h2>
          </div>
        </div>
      </section>

      {/* Add Application */}
      <section className="card add-application-card">

        <div className="card-header">
          <h2>➕ Add Career Opportunity</h2>
        </div>

        <div className="career-form">

          <input
            type="text"
            placeholder="Company name"
            value={company}
            onChange={(event) => setCompany(event.target.value)}
          />

          <input
            type="text"
            placeholder="Job / Internship role"
            value={role}
            onChange={(event) => setRole(event.target.value)}
          />

          <select
            value={type}
            onChange={(event) => setType(event.target.value)}
          >
            <option value="Internship">Internship</option>
            <option value="Full Time">Full Time</option>
            <option value="Part Time">Part Time</option>
            <option value="Hackathon">Hackathon</option>
          </select>

          <input
            type="text"
            placeholder="Deadline e.g. 20 Oct 2026"
            value={deadline}
            onChange={(event) => setDeadline(event.target.value)}
          />

          <input
            type="text"
            placeholder="Notes"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
          />

          <button
            className="primary-button"
            onClick={addApplication}
            disabled={adding}
          >
            <Plus size={18} />
            {adding ? "Adding..." : "Add Application"}
          </button>

        </div>
      </section>

      {/* Career Pipeline */}
      {loading ? (
        <div className="card" style={{ padding: "30px", textAlign: "center" }}>
          <RefreshCw size={25} />
          <p>Loading your career applications...</p>
        </div>
      ) : (
        <section className="career-board">

          {columns.map((column) => {
            const columnApplications = applications.filter(
              (application) => application.status === column.key
            );

            return (
              <div className="career-column" key={column.key}>

                <div className="career-column-header">
                  <div>
                    {column.icon}
                    <h2>{column.title}</h2>
                  </div>

                  <span>{columnApplications.length}</span>
                </div>

                <div className="career-column-content">

                  {columnApplications.length === 0 ? (
                    <div className="career-empty">
                      No applications
                    </div>
                  ) : (
                    columnApplications.map((application) => (

                      <div
                        className="career-application"
                        key={application.id}
                      >

                        <div className="career-card-top">
                          <div className="company-icon">
                            <Building2 size={19} />
                          </div>

                          <button
                            className="career-delete"
                            onClick={() => deleteApplication(application.id)}
                            title="Delete application"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>

                        <h3>{application.role}</h3>

                        <p className="company-name">
                          {application.company}
                        </p>

                        <span className="career-type">
                          {application.type}
                        </span>

                        <div className="career-deadline">
                          <CalendarDays size={14} />
                          <span>
                            {application.deadline || "No deadline specified"}
                          </span>
                        </div>

                        <p className="career-notes">
                          {application.notes || "No notes added."}
                        </p>

                        <div className="career-status-controls">
                          <label>Status</label>

                          <select
                            value={application.status}
                            onChange={(event) =>
                              changeStatus(
                                application.id,
                                event.target.value
                              )
                            }
                          >
                            <option value="Saved">Saved</option>
                            <option value="Applied">Applied</option>
                            <option value="Interview">Interview</option>
                            <option value="Selected">Selected</option>
                            <option value="Rejected">Rejected</option>
                          </select>
                        </div>

                      </div>
                    ))
                  )}

                </div>
              </div>
            );
          })}

        </section>
      )}

      {/* Career Insight */}
      <section className="card career-insight">

        <div className="career-insight-icon">
          <Briefcase size={22} />
        </div>

        <div>
          <h2>💡 Career Insight</h2>

          <p>
            You currently have{" "}
            <strong>{applications.length}</strong>{" "}
            career opportunities being tracked.
          </p>

          <p>
            You have{" "}
            <strong>{appliedCount}</strong> applications submitted,
            {" "}<strong>{interviewCount}</strong> interviews and{" "}
            <strong>{selectedCount}</strong> selections.
          </p>

          <p>
            Keep your application status updated to monitor
            your placement progress.
          </p>
        </div>

      </section>

    </div>
  );
}

export default Career;
