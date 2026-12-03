
import React, { useEffect, useState } from "react";
import {
  User,
  Mail,
  Phone,
  MapPin,
  GraduationCap,
  Code,
  Briefcase,
  Award,
  Plus,
  Trash2,
  Save,
  Download,
  Eye,
  Palette,
  FileText,
  Loader2,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import { supabase } from "../lib/supabase";

const initialResume = {
  full_name: "",
  email: "",
  phone: "",
  location: "",
  summary: "",
  education: [
    {
      degree: "",
      institution: "",
      year: "",
      grade: "",
    },
  ],
  skills: [],
  projects: [
    {
      title: "",
      description: "",
      technologies: "",
    },
  ],
  certifications: [
    {
      name: "",
      organization: "",
      year: "",
    },
  ],
  template: "blue",
};

const themes = {
  blue: {
    name: "Professional Blue",
    primary: "#2563eb",
    light: "#eff6ff",
  },
  purple: {
    name: "Creative Purple",
    primary: "#7c3aed",
    light: "#f5f3ff",
  },
  teal: {
    name: "Modern Teal",
    primary: "#0f766e",
    light: "#f0fdfa",
  },
};

export default function Resume() {
  const [resume, setResume] = useState(initialResume);
  const [skillInput, setSkillInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [userId, setUserId] = useState(null);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [showPreview, setShowPreview] = useState(true);

  const theme = themes[resume.template] || themes.blue;

  // Load resume from Supabase
  useEffect(() => {
    loadResume();
  }, []);

  const loadResume = async () => {
    setLoading(true);
    setErrorMessage("");

    try {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError) throw authError;

      const user = authData?.user;

      if (!user) {
        setErrorMessage(
          "Please log in to access and save your resume."
        );
        setLoading(false);
        return;
      }

      setUserId(user.id);

      const { data, error } = await supabase
        .from("resumes")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setResume({
          ...initialResume,
          ...data,
          education: Array.isArray(data.education)
            ? data.education
            : initialResume.education,
          skills: Array.isArray(data.skills)
            ? data.skills
            : [],
          projects: Array.isArray(data.projects)
            ? data.projects
            : initialResume.projects,
          certifications: Array.isArray(data.certifications)
            ? data.certifications
            : initialResume.certifications,
        });
      }
    } catch (error) {
      console.error("Resume loading error:", error);
      setErrorMessage(error.message || "Unable to load your resume.");
    } finally {
      setLoading(false);
    }
  };

  const updateField = (field, value) => {
    setResume((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Update an item inside an array
  const updateArrayItem = (field, index, key, value) => {
    setResume((prev) => ({
      ...prev,
      [field]: prev[field].map((item, i) =>
        i === index ? { ...item, [key]: value } : item
      ),
    }));
  };

  const addArrayItem = (field, newItem) => {
    setResume((prev) => ({
      ...prev,
      [field]: [...prev[field], newItem],
    }));
  };

  const removeArrayItem = (field, index) => {
    setResume((prev) => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index),
    }));
  };

  // Skills
  const addSkill = () => {
    const skill = skillInput.trim();

    if (!skill) return;

    if (
      resume.skills.some(
        (existing) => existing.toLowerCase() === skill.toLowerCase()
      )
    ) {
      setSkillInput("");
      return;
    }

    updateField("skills", [...resume.skills, skill]);
    setSkillInput("");
  };

  const removeSkill = (index) => {
    updateField(
      "skills",
      resume.skills.filter((_, i) => i !== index)
    );
  };

  // Save resume to Supabase
  const saveResume = async () => {
    setSaving(true);
    setMessage("");
    setErrorMessage("");

    try {
      let currentUserId = userId;

      if (!currentUserId) {
        const { data, error } = await supabase.auth.getUser();

        if (error) throw error;

        currentUserId = data?.user?.id;

        if (!currentUserId) {
          throw new Error("Please log in before saving your resume.");
        }

        setUserId(currentUserId);
      }

      const payload = {
        user_id: currentUserId,
        full_name: resume.full_name,
        email: resume.email,
        phone: resume.phone,
        location: resume.location,
        summary: resume.summary,
        education: resume.education,
        skills: resume.skills,
        projects: resume.projects,
        certifications: resume.certifications,
        template: resume.template,
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase
        .from("resumes")
        .upsert(payload, {
          onConflict: "user_id",
        });

      if (error) throw error;

      setMessage("Resume saved successfully!");
      setTimeout(() => setMessage(""), 4000);
    } catch (error) {
      console.error("Resume save error:", error);
      setErrorMessage(error.message || "Unable to save your resume.");
    } finally {
      setSaving(false);
    }
  };

  const printResume = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="resume-loading">
        <Loader2 className="spin" size={32} />
        <p>Loading your resume...</p>
        <style>{styles}</style>
      </div>
    );
  }

  return (
    <div className="resume-page">
      <style>{styles}</style>

      {/* Header */}
      <div className="resume-header no-print">
        <div>
          <div className="header-label">
            <FileText size={16} />
            CAMPUS AI
          </div>
          <h1>Resume Builder</h1>
          <p>Create, customize and save your professional resume.</p>
        </div>

        <div className="header-actions">
          <button
            className="btn btn-outline"
            onClick={() => setShowPreview(!showPreview)}
          >
            <Eye size={17} />
            {showPreview ? "Hide Preview" : "Show Preview"}
          </button>

          <button
            className="btn btn-primary"
            onClick={saveResume}
            disabled={saving}
          >
            {saving ? (
              <Loader2 className="spin" size={17} />
            ) : (
              <Save size={17} />
            )}
            {saving ? "Saving..." : "Save Resume"}
          </button>
        </div>
      </div>

      {/* Status messages */}
      {message && (
        <div className="status success no-print">
          <CheckCircle size={18} />
          {message}
        </div>
      )}

      {errorMessage && (
        <div className="status error no-print">
          <AlertCircle size={18} />
          {errorMessage}
        </div>
      )}

      <div className={`resume-layout ${showPreview ? "" : "single-column"}`}>
        {/* EDITOR */}
        <div className="editor-column no-print">

          {/* Personal Details */}
          <section className="editor-card">
            <div className="section-heading">
              <div className="section-icon blue-icon">
                <User size={20} />
              </div>
              <div>
                <h2>Personal Information</h2>
                <p>Introduce yourself professionally.</p>
              </div>
            </div>

            <div className="form-grid">
              <div className="form-group full-width">
                <label>Full Name</label>
                <input
                  value={resume.full_name}
                  onChange={(e) =>
                    updateField("full_name", e.target.value)
                  }
                  placeholder="Enter your full name"
                />
              </div>

              <div className="form-group">
                <label>Email Address</label>
                <div className="input-icon">
                  <Mail size={17} />
                  <input
                    type="email"
                    value={resume.email}
                    onChange={(e) =>
                      updateField("email", e.target.value)
                    }
                    placeholder="your@email.com"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Phone Number</label>
                <div className="input-icon">
                  <Phone size={17} />
                  <input
                    value={resume.phone}
                    onChange={(e) =>
                      updateField("phone", e.target.value)
                    }
                    placeholder="+91 9876543210"
                  />
                </div>
              </div>

              <div className="form-group full-width">
                <label>Location</label>
                <div className="input-icon">
                  <MapPin size={17} />
                  <input
                    value={resume.location}
                    onChange={(e) =>
                      updateField("location", e.target.value)
                    }
                    placeholder="City, State"
                  />
                </div>
              </div>

              <div className="form-group full-width">
                <label>Professional Summary</label>
                <textarea
                  rows="4"
                  value={resume.summary}
                  onChange={(e) =>
                    updateField("summary", e.target.value)
                  }
                  placeholder="Write a short professional introduction about yourself..."
                />
              </div>
            </div>
          </section>

          {/* Education */}
          <section className="editor-card">
            <div className="section-heading">
              <div className="section-icon purple-icon">
                <GraduationCap size={20} />
              </div>
              <div>
                <h2>Education</h2>
                <p>Add your academic qualifications.</p>
              </div>
            </div>

            {resume.education.map((item, index) => (
              <div className="repeat-item" key={index}>
                <div className="repeat-header">
                  <strong>Education {index + 1}</strong>
                  <button
                    className="icon-button delete-button"
                    onClick={() => removeArrayItem("education", index)}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>

                <div className="form-grid">
                  <div className="form-group full-width">
                    <label>Degree / Course</label>
                    <input
                      value={item.degree}
                      onChange={(e) =>
                        updateArrayItem(
                          "education",
                          index,
                          "degree",
                          e.target.value
                        )
                      }
                      placeholder="B.Tech Artificial Intelligence and Data Science"
                    />
                  </div>

                  <div className="form-group full-width">
                    <label>Institution</label>
                    <input
                      value={item.institution}
                      onChange={(e) =>
                        updateArrayItem(
                          "education",
                          index,
                          "institution",
                          e.target.value
                        )
                      }
                      placeholder="College / University name"
                    />
                  </div>

                  <div className="form-group">
                    <label>Year</label>
                    <input
                      value={item.year}
                      onChange={(e) =>
                        updateArrayItem(
                          "education",
                          index,
                          "year",
                          e.target.value
                        )
                      }
                      placeholder="2023 - 2027"
                    />
                  </div>

                  <div className="form-group">
                    <label>CGPA / Percentage</label>
                    <input
                      value={item.grade}
                      onChange={(e) =>
                        updateArrayItem(
                          "education",
                          index,
                          "grade",
                          e.target.value
                        )
                      }
                      placeholder="8.5 CGPA"
                    />
                  </div>
                </div>
              </div>
            ))}

            <button
              className="add-button"
              onClick={() =>
                addArrayItem("education", {
                  degree: "",
                  institution: "",
                  year: "",
                  grade: "",
                })
              }
            >
              <Plus size={17} /> Add Education
            </button>
          </section>

          {/* Skills */}
          <section className="editor-card">
            <div className="section-heading">
              <div className="section-icon orange-icon">
                <Code size={20} />
              </div>
              <div>
                <h2>Technical Skills</h2>
                <p>Highlight your technical and professional skills.</p>
              </div>
            </div>

            <div className="skill-entry">
              <input
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addSkill();
                  }
                }}
                placeholder="Example: Python, React, SQL..."
              />
              <button className="btn btn-primary" onClick={addSkill}>
                <Plus size={17} /> Add
              </button>
            </div>

            <div className="skill-list">
              {resume.skills.map((skill, index) => (
                <span className="skill-chip" key={index}>
                  {skill}
                  <button onClick={() => removeSkill(index)}>
                    <Trash2 size={13} />
                  </button>
                </span>
              ))}
              {resume.skills.length === 0 && (
                <p className="empty-text">
                  Your added skills will appear here.
                </p>
              )}
            </div>
          </section>

          {/* Projects */}
          <section className="editor-card">
            <div className="section-heading">
              <div className="section-icon green-icon">
                <Briefcase size={20} />
              </div>
              <div>
                <h2>Projects</h2>
                <p>Showcase your academic and personal projects.</p>
              </div>
            </div>

            {resume.projects.map((item, index) => (
              <div className="repeat-item" key={index}>
                <div className="repeat-header">
                  <strong>Project {index + 1}</strong>
                  <button
                    className="icon-button delete-button"
                    onClick={() => removeArrayItem("projects", index)}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>

                <div className="form-grid">
                  <div className="form-group full-width">
                    <label>Project Title</label>
                    <input
                      value={item.title}
                      onChange={(e) =>
                        updateArrayItem(
                          "projects",
                          index,
                          "title",
                          e.target.value
                        )
                      }
                      placeholder="Project name"
                    />
                  </div>

                  <div className="form-group full-width">
                    <label>Description</label>
                    <textarea
                      rows="3"
                      value={item.description}
                      onChange={(e) =>
                        updateArrayItem(
                          "projects",
                          index,
                          "description",
                          e.target.value
                        )
                      }
                      placeholder="Explain what your project does..."
                    />
                  </div>

                  <div className="form-group full-width">
                    <label>Technologies Used</label>
                    <input
                      value={item.technologies}
                      onChange={(e) =>
                        updateArrayItem(
                          "projects",
                          index,
                          "technologies",
                          e.target.value
                        )
                      }
                      placeholder="React, Python, Supabase..."
                    />
                  </div>
                </div>
              </div>
            ))}

            <button
              className="add-button"
              onClick={() =>
                addArrayItem("projects", {
                  title: "",
                  description: "",
                  technologies: "",
                })
              }
            >
              <Plus size={17} /> Add Project
            </button>
          </section>

          {/* Certifications */}
          <section className="editor-card">
            <div className="section-heading">
              <div className="section-icon pink-icon">
                <Award size={20} />
              </div>
              <div>
                <h2>Certifications</h2>
                <p>Add courses, certificates and achievements.</p>
              </div>
            </div>

            {resume.certifications.map((item, index) => (
              <div className="repeat-item" key={index}>
                <div className="repeat-header">
                  <strong>Certification {index + 1}</strong>
                  <button
                    className="icon-button delete-button"
                    onClick={() =>
                      removeArrayItem("certifications", index)
                    }
                  >
                    <Trash2 size={17} />
                  </button>
                </div>

                <div className="form-grid">
                  <div className="form-group full-width">
                    <label>Certificate Name</label>
                    <input
                      value={item.name}
                      onChange={(e) =>
                        updateArrayItem(
                          "certifications",
                          index,
                          "name",
                          e.target.value
                        )
                      }
                      placeholder="Certificate title"
                    />
                  </div>

                  <div className="form-group">
                    <label>Organization</label>
                    <input
                      value={item.organization}
                      onChange={(e) =>
                        updateArrayItem(
                          "certifications",
                          index,
                          "organization",
                          e.target.value
                        )
                      }
                      placeholder="Issuing organization"
                    />
                  </div>

                  <div className="form-group">
                    <label>Year</label>
                    <input
                      value={item.year}
                      onChange={(e) =>
                        updateArrayItem(
                          "certifications",
                          index,
                          "year",
                          e.target.value
                        )
                      }
                      placeholder="2026"
                    />
                  </div>
                </div>
              </div>
            ))}

            <button
              className="add-button"
              onClick={() =>
                addArrayItem("certifications", {
                  name: "",
                  organization: "",
                  year: "",
                })
              }
            >
              <Plus size={17} /> Add Certification
            </button>
          </section>

          {/* Theme selection */}
          <section className="editor-card">
            <div className="section-heading">
              <div className="section-icon blue-icon">
                <Palette size={20} />
              </div>
              <div>
                <h2>Resume Theme</h2>
                <p>Choose your preferred resume colour.</p>
              </div>
            </div>

            <div className="theme-options">
              {Object.entries(themes).map(([key, value]) => (
                <button
                  key={key}
                  className={`theme-option ${
                    resume.template === key ? "selected" : ""
                  }`}
                  onClick={() => updateField("template", key)}
                >
                  <span
                    className="theme-circle"
                    style={{ background: value.primary }}
                  />
                  {value.name}
                  {resume.template === key && (
                    <CheckCircle size={16} />
                  )}
                </button>
              ))}
            </div>
          </section>

          <button
            className="btn btn-primary save-bottom"
            onClick={saveResume}
            disabled={saving}
          >
            <Save size={18} />
            {saving ? "Saving Resume..." : "Save My Resume"}
          </button>
        </div>

        {/* LIVE PREVIEW */}
        {showPreview && (
          <div className="preview-column">
            <div className="preview-top no-print">
              <div>
                <h2><Eye size={18} /> Live Preview</h2>
                <p>Your resume updates as you edit.</p>
              </div>

              <button className="btn btn-outline" onClick={printResume}>
                <Download size={17} /> Save as PDF
              </button>
            </div>

            <div className="resume-paper" id="resume-paper">
              <div
                className="paper-header"
                style={{ borderTopColor: theme.primary }}
              >
                <h1 style={{ color: theme.primary }}>
                  {resume.full_name || "Your Name"}
                </h1>

                <div className="paper-contact">
                  {resume.email && (
                    <span><Mail size={13} /> {resume.email}</span>
                  )}
                  {resume.phone && (
                    <span><Phone size={13} /> {resume.phone}</span>
                  )}
                  {resume.location && (
                    <span><MapPin size={13} /> {resume.location}</span>
                  )}
                </div>
              </div>

              {resume.summary && (
                <div className="paper-section">
                  <h3 style={{ color: theme.primary }}>PROFILE</h3>
                  <p>{resume.summary}</p>
                </div>
              )}

              {resume.education.some(
                (e) => e.degree || e.institution
              ) && (
                <div className="paper-section">
                  <h3 style={{ color: theme.primary }}>EDUCATION</h3>
                  {resume.education.map((item, index) =>
                    item.degree || item.institution ? (
                      <div className="paper-item" key={index}>
                        <strong>{item.degree}</strong>
                        <p>{item.institution}</p>
                        <div className="paper-meta">
                          {item.year}
                          {item.grade && ` • ${item.grade}`}
                        </div>
                      </div>
                    ) : null
                  )}
                </div>
              )}

              {resume.skills.length > 0 && (
                <div className="paper-section">
                  <h3 style={{ color: theme.primary }}>SKILLS</h3>
                  <div className="paper-skills">
                    {resume.skills.map((skill, index) => (
                      <span key={index}>{skill}</span>
                    ))}
                  </div>
                </div>
              )}

              {resume.projects.some(
                (p) => p.title || p.description
              ) && (
                <div className="paper-section">
                  <h3 style={{ color: theme.primary }}>PROJECTS</h3>
                  {resume.projects.map((item, index) =>
                    item.title || item.description ? (
                      <div className="paper-item" key={index}>
                        <strong>{item.title}</strong>
                        {item.description && <p>{item.description}</p>}
                        {item.technologies && (
                          <div className="paper-meta">
                            Technologies: {item.technologies}
                          </div>
                        )}
                      </div>
                    ) : null
                  )}
                </div>
              )}

              {resume.certifications.some(
                (c) => c.name || c.organization
              ) && (
                <div className="paper-section">
                  <h3 style={{ color: theme.primary }}>
                    CERTIFICATIONS
                  </h3>
                  {resume.certifications.map((item, index) =>
                    item.name || item.organization ? (
                      <div className="paper-item" key={index}>
                        <strong>{item.name}</strong>
                        <p>{item.organization}</p>
                        <div className="paper-meta">{item.year}</div>
                      </div>
                    ) : null
                  )}
                </div>
              )}
            </div>

            <p className="preview-note no-print">
              <CheckCircle size={15} />
              This is a live preview of your resume.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = `
* {
  box-sizing: border-box;
}

.resume-page {
  padding: 28px;
  background: #f5f7fb;
  min-height: 100vh;
  color: #172033;
  font-family: Inter, system-ui, -apple-system, sans-serif;
}

.resume-loading {
  min-height: 60vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 12px;
  color: #475569;
}

.resume-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  margin-bottom: 25px;
}

.header-label {
  display: flex;
  align-items: center;
  gap: 7px;
  color: #6366f1;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 1.5px;
}

.resume-header h1 {
  font-size: 30px;
  margin: 7px 0;
  font-weight: 800;
  color: #111827;
}

.resume-header p,
.section-heading p,
.preview-top p {
  color: #64748b;
  margin: 0;
  font-size: 13px;
}

.header-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.btn {
  border: 0;
  border-radius: 9px;
  padding: 11px 16px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  transition: 0.2s;
}

.btn:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.btn-primary {
  background: linear-gradient(135deg, #2563eb, #7c3aed);
  color: white;
  box-shadow: 0 4px 12px #4f46e533;
}

.btn-primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 7px 18px #4f46e544;
}

.btn-outline {
  background: white;
  border: 1px solid #dbe2ed;
  color: #334155;
}

.btn-outline:hover {
  background: #f1f5f9;
}

.status {
  padding: 13px 16px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  gap: 9px;
  margin-bottom: 18px;
  font-size: 13px;
  font-weight: 600;
}

.success {
  background: #ecfdf5;
  color: #047857;
  border: 1px solid #a7f3d0;
}

.error {
  background: #fef2f2;
  color: #b91c1c;
  border: 1px solid #fecaca;
}

.resume-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(350px, 0.9fr);
  gap: 24px;
  align-items: start;
}

.resume-layout.single-column {
  grid-template-columns: 1fr;
}

.editor-column {
  display: flex;
  flex-direction: column;
  gap: 18px;
  min-width: 0;
}

.editor-card {
  background: white;
  border: 1px solid #e5eaf2;
  border-radius: 15px;
  padding: 21px;
  box-shadow: 0 3px 12px #0f172a08;
}

.section-heading {
  display: flex;
  align-items: center;
  gap: 13px;
  margin-bottom: 21px;
}

.section-heading h2 {
  margin: 0 0 4px;
  font-size: 16px;
  font-weight: 750;
  color: #172033;
}

.section-icon {
  width: 42px;
  height: 42px;
  display: grid;
  place-items: center;
  border-radius: 12px;
}

.blue-icon {
  color: #2563eb;
  background: #eff6ff;
}

.purple-icon {
  color: #7c3aed;
  background: #f5f3ff;
}

.orange-icon {
  color: #ea580c;
  background: #fff7ed;
}

.green-icon {
  color: #059669;
  background: #ecfdf5;
}

.pink-icon {
  color: #db2777;
  background: #fdf2f8;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 15px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 7px;
  min-width: 0;
}

.full-width {
  grid-column: 1 / -1;
}

.form-group label {
  color: #475569;
  font-size: 12px;
  font-weight: 700;
}

.form-group input,
.form-group textarea,
.skill-entry input {
  width: 100%;
  border: 1px solid #dce3ed;
  border-radius: 8px;
  background: #fff;
  padding: 11px 12px;
  outline: none;
  color: #172033;
  font-size: 13px;
  font-family: inherit;
  transition: 0.2s;
}

.form-group input:focus,
.form-group textarea:focus,
.skill-entry input:focus {
  border-color: #6366f1;
  box-shadow: 0 0 0 3px #6366f11a;
}

.form-group textarea {
  resize: vertical;
  line-height: 1.6;
}

.input-icon {
  position: relative;
  display: flex;
  align-items: center;
}

.input-icon svg {
  position: absolute;
  left: 11px;
  color: #94a3b8;
}

.input-icon input {
  padding-left: 37px;
}

.repeat-item {
  background: #f8fafc;
  border: 1px solid #e8edf4;
  padding: 15px;
  border-radius: 11px;
  margin-bottom: 13px;
}

.repeat-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
  color: #334155;
  font-size: 13px;
}

.icon-button {
  border: 0;
  background: transparent;
  cursor: pointer;
  display: grid;
  place-items: center;
  padding: 6px;
  border-radius: 7px;
}

.delete-button {
  color: #ef4444;
}

.delete-button:hover {
  background: #fee2e2;
}

.add-button {
  width: 100%;
  padding: 11px;
  border: 1px dashed #a5b4fc;
  border-radius: 9px;
  color: #4f46e5;
  background: #f5f7ff;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  font-weight: 700;
  font-size: 13px;
  cursor: pointer;
}

.add-button:hover {
  background: #eef2ff;
}

.skill-entry {
  display: flex;
  gap: 9px;
}

.skill-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 15px;
}

.skill-chip {
  background: #eff6ff;
  border: 1px solid #dbeafe;
  color: #1d4ed8;
  padding: 7px 9px;
  border-radius: 7px;
  font-size: 12px;
  font-weight: 650;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.skill-chip button {
  display: grid;
  place-items: center;
  border: 0;
  background: transparent;
  color: #64748b;
  cursor: pointer;
  padding: 0;
}

.empty-text {
  color: #94a3b8;
  font-size: 12px;
}

.theme-options {
  display: grid;
  gap: 10px;
}

.theme-option {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 12px;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 9px;
  text-align: left;
  cursor: pointer;
  font-size: 13px;
  color: #334155;
}

.theme-option.selected {
  border: 2px solid #6366f1;
  background: #f8faff;
}

.theme-option svg {
  margin-left: auto;
  color: #4f46e5;
}

.theme-circle {
  width: 19px;
  height: 19px;
  border-radius: 50%;
}

.save-bottom {
  width: 100%;
  padding: 14px;
}

.preview-column {
  position: sticky;
  top: 18px;
  min-width: 0;
}

.preview-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-bottom: 15px;
  flex-wrap: wrap;
}

.preview-top h2 {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 5px;
  font-size: 16px;
}

.resume-paper {
  background: white;
  min-height: 700px;
  padding: 35px 30px;
  border-radius: 5px;
  box-shadow: 0 8px 28px #0f172a12;
  border-top: 6px solid #2563eb;
  color: #263244;
  overflow-wrap: anywhere;
}

.paper-header {
  border-bottom: 1px solid #e2e8f0;
  padding-bottom: 20px;
  margin-bottom: 20px;
}

.paper-header h1 {
  font-size: 26px;
  margin: 0 0 12px;
  font-weight: 800;
  overflow-wrap: anywhere;
}

.paper-contact {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 15px;
  color: #64748b;
  font-size: 10px;
}

.paper-contact span {
  display: flex;
  align-items: center;
  gap: 5px;
}

.paper-section {
  margin-bottom: 21px;
}

.paper-section h3 {
  font-size: 12px;
  letter-spacing: 1px;
  font-weight: 800;
  border-bottom: 1px solid #e2e8f0;
  padding-bottom: 7px;
  margin: 0 0 12px;
}

.paper-section p {
  font-size: 11px;
  line-height: 1.7;
  color: #475569;
  white-space: pre-wrap;
  margin: 5px 0;
}

.paper-item {
  margin-bottom: 13px;
}

.paper-item strong {
  display: block;
  color: #1e293b;
  font-size: 12px;
}

.paper-meta {
  color: #64748b;
  font-size: 10px;
  margin-top: 4px;
}

.paper-skills {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}

.paper-skills span {
  background: #f1f5f9;
  padding: 6px 9px;
  border-radius: 4px;
  color: #334155;
  font-size: 10px;
}

.preview-note {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 11px;
  color: #64748b;
  margin-top: 12px;
}

.preview-note svg {
  color: #10b981;
}

.spin {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 1050px) {
  .resume-layout {
    grid-template-columns: 1fr;
  }

  .preview-column {
    position: static;
  }
}

@media (max-width: 650px) {
  .resume-page {
    padding: 15px;
  }

  .resume-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .header-actions {
    width: 100%;
  }

  .header-actions button {
    flex: 1;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }

  .full-width {
    grid-column: auto;
  }

  .editor-card {
    padding: 15px;
  }

  .resume-paper {
    padding: 23px 18px;
  }

  .skill-entry {
    flex-direction: column;
  }
}

@media print {
  @page {
    size: A4;
    margin: 12mm;
  }

  body {
    background: white !important;
  }

  body * {
    visibility: hidden !important;
  }

  #resume-paper,
  #resume-paper * {
    visibility: visible !important;
  }

  #resume-paper {
    position: absolute;
    left: 0;
    top: 0;
    width: 100%;
    min-height: auto;
    box-shadow: none;
    border-radius: 0;
    padding: 0;
    border-top-width: 5px;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  .no-print {
    display: none !important;
  }
}
`;
