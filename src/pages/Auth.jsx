
import { useState } from "react";
import { supabase } from "../lib/supabase";

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
        });
        if (error) throw error;

        setMessage("Account created successfully! You can now log in.");
        setIsLogin(true);
        setPassword("");
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={styles.container}>
      <form onSubmit={handleSubmit} style={styles.form}>
        <h1 style={styles.heading}>CAMPUS AI</h1>
        <p style={styles.subtitle}>
          {isLogin ? "Welcome back! Login to continue." : "Create your student account."}
        </p>

        <label style={styles.label}>Email</label>
        <input
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={styles.input}
        />

        <label style={styles.label}>Password</label>
        <input
          type="password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={6}
          style={styles.input}
        />

        {isLogin && (
          <div style={{ textAlign: "right", marginBottom: 18 }}>
            <button
              type="button"
              onClick={async () => {
                setMessage("");
                if (!email) {
                  setMessage("Enter your email first.");
                  return;
                }

                const { error } = await supabase.auth.resetPasswordForEmail(
                  email,
                  {
                    redirectTo: `${window.location.origin}/reset-password`,
                  }
                );

                setMessage(
                  error ? error.message : "Password reset link sent to your email."
                );
              }}
              style={styles.linkButton}
            >
              Forgot Password?
            </button>
          </div>
        )}

        <button type="submit" disabled={loading} style={styles.submit}>
          {loading ? "Please wait..." : isLogin ? "Login" : "Create Account"}
        </button>

        {message && <p style={styles.message}>{message}</p>}

        <p style={styles.switchText}>
          {isLogin ? "Don't have an account?" : "Already have an account?"}
          <button
            type="button"
            onClick={() => {
              setIsLogin(!isLogin);
              setMessage("");
            }}
            style={styles.linkButton}
          >
            {isLogin ? " Sign Up" : " Login"}
          </button>
        </p>
      </form>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "#101827",
    padding: 20,
  },
  form: {
    width: "100%",
    maxWidth: 420,
    padding: 35,
    borderRadius: 16,
    background: "#1e293b",
    boxShadow: "0 15px 40px rgba(0,0,0,0.3)",
  },
  heading: {
    textAlign: "center",
    color: "#ffffff",
    fontSize: 30,
    marginBottom: 8,
  },
  subtitle: {
    textAlign: "center",
    color: "#cbd5e1",
    marginBottom: 30,
  },
  label: {
    display: "block",
    color: "#ffffff",
    marginBottom: 8,
    fontWeight: 600,
  },
  input: {
    width: "100%",
    padding: 13,
    marginBottom: 20,
    borderRadius: 8,
    border: "1px solid #64748b",
    background: "#ffffff",
    color: "#111827",
    fontSize: 15,
    boxSizing: "border-box",
  },
  submit: {
    width: "100%",
    padding: 14,
    border: "none",
    borderRadius: 8,
    background: "#0284c7",
    color: "#ffffff",
    fontSize: 16,
    fontWeight: 700,
    cursor: "pointer",
  },
  message: {
    color: "#7dd3fc",
    textAlign: "center",
    marginTop: 18,
  },
  switchText: {
    color: "#ffffff",
    textAlign: "center",
    marginTop: 25,
  },
  linkButton: {
    background: "none",
    border: "none",
    color: "#38bdf8",
    cursor: "pointer",
    fontWeight: 600,
    fontSize: 14,
  },
};
