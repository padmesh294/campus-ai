
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { useNavigate } from "react-router-dom";

export default function ResetPassword() {
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [validSession, setValidSession] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function checkSession() {
      const { data, error } = await supabase.auth.getSession();

      if (mounted) {
        setValidSession(!error && !!data.session);
        setChecking(false);
      }
    }

    checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (mounted && event === "PASSWORD_RECOVERY") {
        setValidSession(!!session);
        setChecking(false);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  async function handleUpdatePassword(e) {
    e.preventDefault();
    setMessage("");

    if (password.length < 6) {
      setMessage("Password must contain at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.updateUser({
      password: password,
    });

    if (error) {
      setMessage(error.message);
    } else {
      setSuccess(true);
      setMessage("Your password has been updated successfully!");
    }

    setLoading(false);
  }

  const styles = {
    container: {
      minHeight: "100vh",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      background: "#101827",
      padding: "20px",
      boxSizing: "border-box",
      color: "#ffffff",
    },
    card: {
      width: "100%",
      maxWidth: "420px",
      background: "#1e293b",
      padding: "35px",
      borderRadius: "16px",
      boxShadow: "0 15px 40px rgba(0,0,0,0.3)",
      boxSizing: "border-box",
      color: "#ffffff",
    },
    heading: {
      textAlign: "center",
      color: "#ffffff",
      fontSize: "28px",
      marginBottom: "10px",
    },
    subtitle: {
      textAlign: "center",
      color: "#cbd5e1",
      marginBottom: "28px",
    },
    label: {
      display: "block",
      color: "#ffffff",
      fontWeight: "600",
      marginBottom: "8px",
    },
    input: {
      width: "100%",
      padding: "13px",
      marginBottom: "20px",
      borderRadius: "8px",
      border: "1px solid #94a3b8",
      background: "#ffffff",
      color: "#111827",
      WebkitTextFillColor: "#111827",
      fontSize: "15px",
      boxSizing: "border-box",
    },
    button: {
      width: "100%",
      padding: "14px",
      border: "none",
      borderRadius: "8px",
      background: "#0284c7",
      color: "#ffffff",
      fontSize: "16px",
      fontWeight: "700",
      cursor: "pointer",
    },
    message: {
      textAlign: "center",
      color: "#7dd3fc",
      marginTop: "18px",
      overflowWrap: "anywhere",
    },
    link: {
      display: "block",
      textAlign: "center",
      color: "#38bdf8",
      marginTop: "20px",
      cursor: "pointer",
      background: "none",
      border: "none",
      width: "100%",
      fontSize: "14px",
    },
  };

  if (checking) {
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <h2 style={styles.heading}>Checking reset link...</h2>
          <p style={styles.subtitle}>Please wait.</p>
        </div>
      </div>
    );
  }

  if (!validSession) {
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <h1 style={styles.heading}>Invalid Reset Link</h1>
          <p style={styles.subtitle}>
            Your password reset link may have expired.
            Please request a new one.
          </p>

          <button
            style={styles.button}
            onClick={() => navigate("/")}
          >
            Back to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="reset-auth" style={styles.container}>
      <div style={styles.card}>
        {success ? (
          <>
            <h1 style={styles.heading}>Password Updated!</h1>

            <p style={styles.subtitle}>
              Your password has been changed successfully.
              You can now log in with your new password.
            </p>

            <button
              style={styles.button}
              onClick={async () => {
                await supabase.auth.signOut();
                navigate("/");
              }}
            >
              Go to Login
            </button>
          </>
        ) : (
          <>
            <h1 style={styles.heading}>Reset Password</h1>

            <p style={styles.subtitle}>
              Enter your new password below.
            </p>

            <form onSubmit={handleUpdatePassword}>
              <label style={styles.label}>New Password</label>

              <input
                type="password"
                placeholder="Enter new password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                style={styles.input}
              />

              <label style={styles.label}>Confirm Password</label>

              <input
                type="password"
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={6}
                style={styles.input}
              />

              <button
                type="submit"
                disabled={loading}
                style={{
                  ...styles.button,
                  opacity: loading ? 0.7 : 1,
                }}
              >
                {loading ? "Updating..." : "Update Password"}
              </button>
            </form>

            {message && (
              <p style={styles.message}>{message}</p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
