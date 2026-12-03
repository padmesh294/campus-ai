
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { User, Save, GraduationCap, Camera } from "lucide-react";

function Profile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const [profile, setProfile] = useState({
    full_name: "",
    phone: "",
    college: "",
    department: "",
    course: "",
    study_year: "",
    student_id: "",
    profile_photo_url: "",
    bio: "",
  });

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    setLoading(true);
    setMessage("");

    try {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError) throw authError;

      const currentUser = authData.user;

      if (!currentUser) {
        throw new Error("Please log in to view your profile.");
      }

      setUser(currentUser);

      const { data, error } = await supabase
        .from("student_profiles")
        .select("*")
        .eq("user_id", currentUser.id)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setProfile({
          full_name: data.full_name || "",
          phone: data.phone || "",
          college: data.college || "",
          department: data.department || "",
          course: data.course || "",
          study_year: data.study_year || "",
          student_id: data.student_id || "",
          profile_photo_url: data.profile_photo_url || "",
          bio: data.bio || "",
        });
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  function handleChange(e) {
    const { name, value } = e.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSave(e) {
    e.preventDefault();

    if (!user) return;

    setSaving(true);
    setMessage("");

    try {
      const { error } = await supabase
        .from("student_profiles")
        .upsert(
          {
            user_id: user.id,
            ...profile,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "user_id" }
        );

      if (error) throw error;

      setMessage("Your profile has been saved successfully!");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  }

  const inputStyle = {
    width: "100%",
    padding: "12px",
    border: "1px solid #cbd5e1",
    borderRadius: "8px",
    fontSize: "14px",
    color: "#172033",
    background: "#fff",
    boxSizing: "border-box",
  };

  const labelStyle = {
    display: "block",
    marginBottom: "7px",
    fontWeight: "600",
    color: "#263449",
    fontSize: "14px",
  };

  const fieldStyle = {
    marginBottom: "18px",
  };

  if (loading) {
    return <div className="page">Loading your profile...</div>;
  }

  return (
    <div className="page">
      <h1>👤 Student Profile</h1>
      <p>Manage your personal and academic information.</p>

      <form onSubmit={handleSave}>
        <div className="card" style={{ padding: "25px", marginBottom: 20 }}>

          <div style={{
            display: "flex",
            alignItems: "center",
            gap: 20,
            flexWrap: "wrap",
            marginBottom: 25,
          }}>
            <div style={{
              width: 85,
              height: 85,
              borderRadius: "50%",
              background: "#e0f2fe",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              overflow: "hidden",
              color: "#0284c7",
            }}>
              {profile.profile_photo_url ? (
                <img
                  src={profile.profile_photo_url}
                  alt="Profile"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                  }}
                />
              ) : (
                <User size={42} />
              )}
            </div>

            <div>
              <h2 style={{ margin: "0 0 5px" }}>
                {profile.full_name || "Your Name"}
              </h2>
              <p style={{ margin: 0, color: "#64748b" }}>
                {user?.email}
              </p>
            </div>
          </div>

          <h2>
            <User size={19} style={{ verticalAlign: "middle" }} /> Personal
            Information
          </h2>

          <div style={fieldStyle}>
            <label style={labelStyle}>Full Name</label>
            <input
              style={inputStyle}
              name="full_name"
              value={profile.full_name}
              onChange={handleChange}
              placeholder="Enter your full name"
            />
          </div>

          <div style={fieldStyle}>
            <label style={labelStyle}>Email Address</label>
            <input
              style={{ ...inputStyle, background: "#f1f5f9" }}
              value={user?.email || ""}
              disabled
            />
            <small style={{ color: "#64748b" }}>
              Your registered login email address.
            </small>
          </div>

          <div style={fieldStyle}>
            <label style={labelStyle}>Phone Number</label>
            <input
              style={inputStyle}
              name="phone"
              value={profile.phone}
              onChange={handleChange}
              placeholder="Enter your phone number"
            />
          </div>

          <div style={fieldStyle}>
            <label style={labelStyle}>
              <Camera size={15} style={{ verticalAlign: "middle" }} /> Profile
              Photo URL
            </label>
            <input
              style={inputStyle}
              name="profile_photo_url"
              value={profile.profile_photo_url}
              onChange={handleChange}
              placeholder="Paste your image URL"
            />
          </div>

          <div style={fieldStyle}>
            <label style={labelStyle}>About Me</label>
            <textarea
              style={{ ...inputStyle, minHeight: 100, resize: "vertical" }}
              name="bio"
              value={profile.bio}
              onChange={handleChange}
              placeholder="Write something about yourself..."
            />
          </div>
        </div>

        <div className="card" style={{ padding: "25px", marginBottom: 20 }}>
          <h2>
            <GraduationCap
              size={21}
              style={{ verticalAlign: "middle" }}
            /> Academic Information
          </h2>

          <div style={fieldStyle}>
            <label style={labelStyle}>College / University</label>
            <input
              style={inputStyle}
              name="college"
              value={profile.college}
              onChange={handleChange}
              placeholder="Enter your college name"
            />
          </div>

          <div style={fieldStyle}>
            <label style={labelStyle}>Department</label>
            <input
              style={inputStyle}
              name="department"
              value={profile.department}
              onChange={handleChange}
              placeholder="e.g. Computer Science"
            />
          </div>

          <div style={fieldStyle}>
            <label style={labelStyle}>Course / Degree</label>
            <input
              style={inputStyle}
              name="course"
              value={profile.course}
              onChange={handleChange}
              placeholder="e.g. B.Tech, BCA, MCA"
            />
          </div>

          <div style={fieldStyle}>
            <label style={labelStyle}>Year of Study</label>
            <select
              style={inputStyle}
              name="study_year"
              value={profile.study_year}
              onChange={handleChange}
            >
              <option value="">Select your year</option>
              <option value="1st Year">1st Year</option>
              <option value="2nd Year">2nd Year</option>
              <option value="3rd Year">3rd Year</option>
              <option value="4th Year">4th Year</option>
              <option value="5th Year">5th Year</option>
              <option value="Postgraduate">Postgraduate</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div style={fieldStyle}>
            <label style={labelStyle}>Student ID / Register Number</label>
            <input
              style={inputStyle}
              name="student_id"
              value={profile.student_id}
              onChange={handleChange}
              placeholder="Enter your student ID"
            />
          </div>
        </div>

        {message && (
          <p style={{
            padding: 12,
            borderRadius: 8,
            background: message.includes("successfully")
              ? "#dcfce7"
              : "#fee2e2",
            color: message.includes("successfully")
              ? "#166534"
              : "#991b1b",
          }}>
            {message}
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 9,
            padding: "13px 25px",
            background: "#0284c7",
            color: "white",
            border: "none",
            borderRadius: 8,
            fontWeight: "bold",
            cursor: "pointer",
            fontSize: 15,
          }}
        >
          <Save size={18} />
          {saving ? "Saving..." : "Save Profile"}
        </button>
      </form>
    </div>
  );
}

export default Profile;
