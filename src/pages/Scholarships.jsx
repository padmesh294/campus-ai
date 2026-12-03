
import { useEffect, useState } from "react";
import {
  Search,
  GraduationCap,
  IndianRupee,
  CalendarDays,
  CheckCircle,
  Bookmark,
  Sparkles,
  Trash2,
  RefreshCw,
  Send,
  XCircle,
  Clock,
  AlertCircle,
  TrendingUp,
} from "lucide-react";

import { supabase } from "../lib/supabase";

// Sample scholarship opportunities
const INITIAL_SCHOLARSHIPS = [
  {
    name: "National Merit Scholarship",
    provider: "Government Scholarship Program",
    amount: "₹50,000",
    deadline: "30 Nov 2026",
    category: "Merit",
    minimum_marks: 75,
    eligibility:
      "Undergraduate students with strong academic performance.",
  },
  {
    name: "Future Technology Scholarship",
    provider: "Technology Education Foundation",
    amount: "₹75,000",
    deadline: "15 Dec 2026",
    category: "Technology",
    minimum_marks: 70,
    eligibility:
      "Students pursuing computer science, engineering or technology-related courses.",
  },
  {
    name: "Women in Technology Scholarship",
    provider: "Digital Skills Foundation",
    amount: "₹1,00,000",
    deadline: "20 Dec 2026",
    category: "Technology",
    minimum_marks: 65,
    eligibility:
      "Students pursuing technology and computer science related education.",
  },
  {
    name: "Academic Excellence Award",
    provider: "Education Support Foundation",
    amount: "₹40,000",
    deadline: "10 Jan 2027",
    category: "Merit",
    minimum_marks: 80,
    eligibility:
      "Students with excellent academic performance.",
  },
  {
    name: "Future Leaders Scholarship",
    provider: "Student Development Foundation",
    amount: "₹60,000",
    deadline: "25 Jan 2027",
    category: "Leadership",
    minimum_marks: 70,
    eligibility:
      "Students demonstrating leadership, innovation or community involvement.",
  },
];

const STATUS_OPTIONS = [
  "Saved",
  "Applied",
  "Approved",
  "Rejected",
];

function Scholarships() {
  const [scholarships, setScholarships] = useState([]);

  const [marks, setMarks] = useState("0");
  const [course, setCourse] = useState("Computer Science");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Initialize dashboard
  useEffect(() => {
    initializeScholarships();
  }, []);

  // Fetch academic profile and saved scholarships
  async function initializeScholarships() {
    setLoading(true);
    setError("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        throw new Error("Please log in to access scholarships.");
      }

      // Fetch student academic marks
      const { data: subjects, error: subjectError } = await supabase
        .from("subjects")
        .select("marks")
        .eq("user_id", 2);

      if (subjectError) throw subjectError;

      const validMarks = (subjects || [])
        .map((subject) => Number(subject.marks))
        .filter(
          (mark) =>
            Number.isFinite(mark) &&
            mark >= 0 &&
            mark <= 100
        );

      const averageMarks =
        validMarks.length > 0
          ? (
              validMarks.reduce((total, mark) => total + mark, 0) /
              validMarks.length
            ).toFixed(1)
          : "0";

      setMarks(averageMarks);

      // Fetch saved scholarships
      const { data, error: fetchError } = await supabase
        .from("scholarship_applications")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (fetchError) throw fetchError;

      setScholarships(data || []);
    } catch (err) {
      console.error("Scholarship loading error:", err);
      setError(err.message || "Unable to load scholarships.");
    } finally {
      setLoading(false);
    }
  }

  // Save scholarship
  async function saveScholarship(item) {
    setSavingId(item.name);
    setError("");
    setSuccess("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;
      if (!user) throw new Error("Please log in first.");

      const { data, error: insertError } = await supabase
        .from("scholarship_applications")
        .insert([
          {
            user_id: user.id,
            name: item.name,
            provider: item.provider,
            amount: item.amount,
            deadline: item.deadline,
            category: item.category,
            minimum_marks: item.minimum_marks,
            eligibility: item.eligibility,
            status: "Saved",
          },
        ])
        .select()
        .single();

      if (insertError) throw insertError;

      setScholarships((previous) => [data, ...previous]);
      setSuccess("Scholarship saved successfully!");
    } catch (err) {
      console.error("Scholarship save error:", err);

      if (err.code === "23505") {
        setError("This scholarship is already saved.");
      } else {
        setError(err.message || "Unable to save scholarship.");
      }
    } finally {
      setSavingId("");
    }
  }

  // Update application status
  async function updateStatus(id, newStatus) {
    setError("");
    setSuccess("");

    try {
      const { data, error: updateError } = await supabase
        .from("scholarship_applications")
        .update({
          status: newStatus,
          updated_at: new Date().toISOString(),
        })
        .eq("id", id)
        .select()
        .single();

      if (updateError) throw updateError;

      setScholarships((previous) =>
        previous.map((item) =>
          item.id === id ? data : item
        )
      );

      setSuccess("Scholarship status updated successfully!");
    } catch (err) {
      console.error("Scholarship update error:", err);
      setError(err.message || "Unable to update status.");
    }
  }

  // Delete scholarship
  async function deleteScholarship(id) {
    setError("");
    setSuccess("");

    try {
      const { error: deleteError } = await supabase
        .from("scholarship_applications")
        .delete()
        .eq("id", id);

      if (deleteError) throw deleteError;

      setScholarships((previous) =>
        previous.filter((item) => item.id !== id)
      );

      setSuccess("Scholarship removed successfully!");
    } catch (err) {
      console.error("Scholarship delete error:", err);
      setError(err.message || "Unable to delete scholarship.");
    }
  }

  // Check course eligibility
  function matchesCourse(item) {
    if (item.category !== "Technology") {
      return true;
    }

    return [
      "Computer Science",
      "Engineering",
      "Science",
    ].includes(course);
  }

  // Search and category filters
  function matchesFilters(item) {
    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.provider.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || item.category === category;

    const notAlreadySaved = !scholarships.some(
      (saved) => saved.name === item.name
    );

    return (
      matchesSearch &&
      matchesCategory &&
      matchesCourse(item) &&
      notAlreadySaved
    );
  }

  // Eligible scholarships
  const recommendedScholarships = INITIAL_SCHOLARSHIPS.filter(
    (item) =>
      matchesFilters(item) &&
      Number(marks) >= item.minimum_marks
  );

  // Almost eligible scholarships
  const almostEligibleScholarships = INITIAL_SCHOLARSHIPS.filter(
    (item) => {
      const difference = item.minimum_marks - Number(marks);

      return (
        matchesFilters(item) &&
        difference > 0 &&
        difference <= 20
      );
    }
  );

  // Saved scholarship filtering
  const filteredSaved = scholarships.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.provider.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || item.category === category;

    const matchesStatus =
      statusFilter === "All" ||
      item.status === statusFilter;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  // Dashboard statistics
  const savedCount = scholarships.filter(
    (item) => item.status === "Saved"
  ).length;

  const appliedCount = scholarships.filter(
    (item) => item.status === "Applied"
  ).length;

  const approvedCount = scholarships.filter(
    (item) => item.status === "Approved"
  ).length;

  const rejectedCount = scholarships.filter(
    (item) => item.status === "Rejected"
  ).length;

  // Reusable scholarship card
  function ScholarshipCard({ item, almostEligible = false }) {
    const difference = item.minimum_marks - Number(marks);

    return (
      <div className="scholarship-card">
        <div className="scholarship-card-top">
          <div className="scholarship-icon">
            <GraduationCap size={22} />
          </div>

          <span className="scholarship-category">
            {item.category}
          </span>
        </div>

        <div className="scholarship-card-content">
          <h3>{item.name}</h3>

          <p className="scholarship-provider">
            {item.provider}
          </p>

          <p className="scholarship-description">
            {item.eligibility}
          </p>
        </div>

        <div className="scholarship-details">
          <div>
            <span>
              <IndianRupee size={15} />
              Amount
            </span>

            <strong>{item.amount}</strong>
          </div>

          <div>
            <span>
              <CalendarDays size={15} />
              Deadline
            </span>

            <strong>{item.deadline}</strong>
          </div>
        </div>

        {almostEligible ? (
          <div
            className="scholarship-match"
            style={{
              background: "#fff7ed",
              color: "#c2410c",
            }}
          >
            <Clock size={16} />

            <span>
              Need {difference}% more marks to meet the
              minimum requirement.
            </span>
          </div>
        ) : (
          <div className="scholarship-match">
            <CheckCircle size={16} />

            <span>
              You meet the minimum academic requirement.
            </span>
          </div>
        )}

        <button
          className="scholarship-apply-button"
          onClick={() => saveScholarship(item)}
          disabled={savingId === item.name}
        >
          {savingId === item.name ? (
            <RefreshCw size={16} />
          ) : (
            <Bookmark size={16} />
          )}

          {savingId === item.name
            ? "Saving..."
            : "Save Scholarship"}
        </button>
      </div>
    );
  }

  return (
    <div className="page scholarships-page">

      {/* Header */}
      <div className="page-header">
        <div>
          <h1>🎓 Scholarship Matcher</h1>

          <p>
            Discover opportunities and manage your scholarship
            applications with CAMPUS AI.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={initializeScholarships}
          disabled={loading}
        >
          <RefreshCw size={17} />
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      {/* Error message */}
      {error && (
        <div
          style={{
            background: "#fee2e2",
            color: "#991b1b",
            padding: "13px",
            borderRadius: "10px",
            marginBottom: "16px",
            display: "flex",
            alignItems: "center",
            gap: "10px",
          }}
        >
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Success message */}
      {success && (
        <div
          style={{
            background: "#dcfce7",
            color: "#166534",
            padding: "13px",
            borderRadius: "10px",
            marginBottom: "16px",
            display: "flex",
            alignItems: "center",
            gap: "10px",
          }}
        >
          <CheckCircle size={18} />
          {success}
        </div>
      )}

      {/* Statistics */}
      <section className="career-stats">

        <div className="career-stat-card">
          <div className="career-stat-icon">
            <Bookmark size={22} />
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
            <CheckCircle size={22} />
          </div>

          <div>
            <p>Approved</p>
            <h2>{approvedCount}</h2>
          </div>
        </div>

        <div className="career-stat-card">
          <div className="career-stat-icon">
            <XCircle size={22} />
          </div>

          <div>
            <p>Rejected</p>
            <h2>{rejectedCount}</h2>
          </div>
        </div>

      </section>

      {/* Academic Profile */}
      <section className="card scholarship-profile-card">

        <div className="scholarship-profile-header">
          <div className="scholarship-profile-icon">
            <Sparkles size={22} />
          </div>

          <div>
            <h2>Your Academic Profile</h2>

            <p>
              Your average marks are automatically calculated
              from your CAMPUS AI subjects.
            </p>
          </div>
        </div>

        <div className="scholarship-profile-form">

          <div className="form-group">
            <label>Average Marks (%)</label>

            <input
              type="number"
              value={marks}
              readOnly
              placeholder="No academic marks available"
            />
          </div>

          <div className="form-group">
            <label>Course</label>

            <select
              value={course}
              onChange={(event) => setCourse(event.target.value)}
            >
              <option value="Computer Science">
                Computer Science
              </option>

              <option value="Engineering">
                Engineering
              </option>

              <option value="Business">
                Business
              </option>

              <option value="Arts">
                Arts
              </option>

              <option value="Science">
                Science
              </option>
            </select>
          </div>

          <div className="profile-match-result">
            <CheckCircle size={20} />

            <div>
              <strong>
                {recommendedScholarships.length}
              </strong>

              <span>eligible scholarships</span>
            </div>
          </div>

        </div>
      </section>

      {/* Search and Filters */}
      <section className="card scholarship-filter-card">

        <div className="scholarship-search">
          <Search size={19} />

          <input
            type="text"
            placeholder="Search scholarships..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
        >
          <option value="All">All Categories</option>
          <option value="Merit">Merit</option>
          <option value="Technology">Technology</option>
          <option value="Leadership">Leadership</option>
        </select>

      </section>

      {/* Eligible Scholarships */}
      <section className="scholarship-results">

        <div className="results-header">
          <div>
            <h2>🏆 Eligible Scholarships</h2>

            <p>
              Opportunities matching your current academic marks.
            </p>
          </div>

          <span>
            {recommendedScholarships.length} results
          </span>
        </div>

        {loading ? (
          <div className="card scholarship-empty">
            <RefreshCw size={35} />
            <h3>Loading scholarships...</h3>
          </div>
        ) : recommendedScholarships.length === 0 ? (
          <div className="card scholarship-empty">
            <GraduationCap size={40} />

            <h3>No eligible scholarships found</h3>

            <p>
              Check the almost eligible section below to find
              opportunities you are close to qualifying for.
            </p>
          </div>
        ) : (
          <div className="scholarship-grid">
            {recommendedScholarships.map((item) => (
              <ScholarshipCard
                item={item}
                key={item.name}
              />
            ))}
          </div>
        )}

      </section>

      {/* Almost Eligible Scholarships */}
      <section className="scholarship-results">

        <div className="results-header">
          <div>
            <h2>🌟 Almost Eligible Scholarships</h2>

            <p>
              Scholarships where you are within 20 percentage
              points of the minimum academic requirement.
            </p>
          </div>

          <span>
            {almostEligibleScholarships.length} results
          </span>
        </div>

        {loading ? (
          <div className="card scholarship-empty">
            Loading opportunities...
          </div>
        ) : almostEligibleScholarships.length === 0 ? (
          <div className="card scholarship-empty">
            <TrendingUp size={40} />

            <h3>No nearby eligibility matches</h3>

            <p>
              Keep improving your academic performance and
              check again for more opportunities.
            </p>
          </div>
        ) : (
          <div className="scholarship-grid">
            {almostEligibleScholarships.map((item) => (
              <ScholarshipCard
                item={item}
                key={item.name}
                almostEligible={true}
              />
            ))}
          </div>
        )}

      </section>

      {/* My Saved Scholarships */}
      <section className="scholarship-results">

        <div className="results-header">
          <div>
            <h2>📚 My Scholarships</h2>

            <p>
              Manage saved scholarships and track your
              application progress.
            </p>
          </div>

          <span>{scholarships.length} saved</span>
        </div>

        <div className="card scholarship-filter-card">
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="All">All Statuses</option>

            {STATUS_OPTIONS.map((status) => (
              <option value={status} key={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="card scholarship-empty">
            Loading saved scholarships...
          </div>
        ) : filteredSaved.length === 0 ? (
          <div className="card scholarship-empty">
            <Bookmark size={40} />

            <h3>No saved scholarships yet</h3>

            <p>
              Save an opportunity to start tracking
              your applications.
            </p>
          </div>
        ) : (
          <div className="scholarship-grid">

            {filteredSaved.map((item) => (
              <div
                className="scholarship-card"
                key={item.id}
              >

                <div className="scholarship-card-top">
                  <div className="scholarship-icon">
                    <GraduationCap size={22} />
                  </div>

                  <button
                    className="save-scholarship saved"
                    onClick={() => deleteScholarship(item.id)}
                    title="Remove scholarship"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>

                <div className="scholarship-card-content">

                  <span className="scholarship-category">
                    {item.category}
                  </span>

                  <h3>{item.name}</h3>

                  <p className="scholarship-provider">
                    {item.provider}
                  </p>

                  <p className="scholarship-description">
                    {item.eligibility}
                  </p>

                </div>

                <div className="scholarship-details">

                  <div>
                    <span>
                      <IndianRupee size={15} />
                      Amount
                    </span>

                    <strong>{item.amount}</strong>
                  </div>

                  <div>
                    <span>
                      <CalendarDays size={15} />
                      Deadline
                    </span>

                    <strong>{item.deadline}</strong>
                  </div>

                </div>

                <div className="career-status-controls">

                  <label>Application Status</label>

                  <select
                    value={item.status}
                    onChange={(event) =>
                      updateStatus(item.id, event.target.value)
                    }
                  >
                    {STATUS_OPTIONS.map((status) => (
                      <option value={status} key={status}>
                        {status}
                      </option>
                    ))}
                  </select>

                </div>

              </div>
            ))}

          </div>
        )}

      </section>

      {/* Career Insight */}
      <section className="card career-insight">

        <div className="career-insight-icon">
          <GraduationCap size={22} />
        </div>

        <div>
          <h2>💡 Scholarship Insight</h2>

          <p>
            You have saved{" "}
            <strong>{scholarships.length}</strong>{" "}
            scholarship opportunities.
          </p>

          <p>
            <strong>{appliedCount}</strong> applications submitted
            and <strong>{approvedCount}</strong> approved.
          </p>

          <p>
            Keep your academic information updated and track
            your scholarship application progress.
          </p>
        </div>

      </section>

    </div>
  );
}

export default Scholarships;
