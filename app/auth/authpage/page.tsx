"use client";

import { useState, useRef, useCallback } from "react";
import styles from "./AuthPage.module.css";
import Link from "next/link";
import { useRouter } from "next/navigation";

type Role = "user" | "merchant";
type Tab = "register" | "login";
type RegStep = "credentials" | "otp";
type ViewState = "form" | "success";

interface ApiError {
  error?: string;
  message?: string;
}

// ─── API helpers ────────────────────────────────────────────────────────────

async function apiRegister(email: string, password: string,role:Role) {
  const res = await fetch("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password,role }),
  });
  const data: ApiError & { message?: string } = await res.json();
  if (!res.ok || data.error) throw new Error(data.error ?? "Registration failed");
  return data;
}

async function apiVerify(email: string, otp: string, role: Role) {
  const res = await fetch("/api/auth/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, otp, role }),
  });
  const data: ApiError = await res.json();
  if (!res.ok || data.error) throw new Error(data.error ?? "Verification failed");
  return data;
}

async function apiLogin(email: string, password: string, role: Role) {
  const res = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, role }),
  });
  const data: ApiError & { userId?: string; role?: string } = await res.json();
  if (!res.ok || data.error) throw new Error(data.error ?? "Login failed");
  return data;
}

// ─── Password strength ───────────────────────────────────────────────────────

function getStrength(pw: string): { score: number; label: string; color: string } {
  if (!pw) return { score: 0, label: "", color: "" };
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  const map = [
    { label: "", color: "" },
    { label: "Weak", color: "#EF4444" },
    { label: "Fair", color: "#F97316" },
    { label: "Good", color: "#EAB308" },
    { label: "Strong", color: "#22C55E" },
  ];
  return { score, ...map[score] };
}

// ─── EyeIcon ─────────────────────────────────────────────────────────────────

function EyeIcon({ open }: { open: boolean }) {
  return open ? (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  ) : (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

// ─── OTP Input ───────────────────────────────────────────────────────────────

function OtpInput({
  value,
  onChange,
  onComplete,
}: {
  value: string[];
  onChange: (val: string[]) => void;
  onComplete: () => void;
}) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  const handleInput = (idx: number, char: string) => {
    const digit = char.replace(/\D/g, "").slice(-1);
    const next = [...value];
    next[idx] = digit;
    onChange(next);
    if (digit && idx < 5) refs.current[idx + 1]?.focus();
    if (digit && idx === 5) {
      const complete = next.every((d) => d !== "");
      if (complete) setTimeout(onComplete, 150);
    }
  };

  const handleKeyDown = (idx: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !value[idx] && idx > 0) {
      refs.current[idx - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;
    const next = [...value];
    pasted.split("").forEach((d, i) => { next[i] = d; });
    onChange(next);
    const focusIdx = Math.min(pasted.length, 5);
    refs.current[focusIdx]?.focus();
    if (pasted.length === 6) setTimeout(onComplete, 150);
  };

  return (
    <div className={styles.otpRow}>
      {Array.from({ length: 6 }).map((_, i) => (
        <input
          key={i}
          ref={(el) => { refs.current[i] = el; }}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={value[i] ?? ""}
          className={`${styles.otpCell} ${value[i] ? styles.otpFilled : ""}`}
          onChange={(e) => handleInput(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onPaste={handlePaste}
          autoComplete="one-time-code"
        />
      ))}
    </div>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────

export default function AuthPage() {
      const router = useRouter();
  const [tab, setTab] = useState<Tab>("register");
  const [role, setRole] = useState<Role>("user");
  const [view, setView] = useState<ViewState>("form");
  const [regStep, setRegStep] = useState<RegStep>("credentials");

  // Register form
  const [regEmail, setRegEmail] = useState("");
  const [regPass, setRegPass] = useState("");
  const [showRegPass, setShowRegPass] = useState(false);
  const [regLoading, setRegLoading] = useState(false);
  const [regError, setRegError] = useState("");

  // OTP
  const [otpDigits, setOtpDigits] = useState<string[]>(Array(6).fill(""));
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpError, setOtpError] = useState("");
  const [otpCountdown, setOtpCountdown] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Login form
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [showLoginPass, setShowLoginPass] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");

  // Success
  const [successTitle, setSuccessTitle] = useState("");
  const [successSub, setSuccessSub] = useState("");

  const strength = getStrength(regPass);

  const startCountdown = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    setOtpCountdown(60);
    timerRef.current = setInterval(() => {
      setOtpCountdown((prev) => {
        if (prev <= 1) { clearInterval(timerRef.current!); return 0; }
        return prev - 1;
      });
    }, 1000);
  }, []);

  const handleSwitchTab = (t: Tab) => {
    setTab(t);
    setRegError("");
    setLoginError("");
    setOtpError("");
  };

  // ── Register Step 1 ────────────────────────────────────────────────────────

  const handleRegister = async () => {
    setRegError("");
    if (!regEmail || !regPass) { setRegError("Please fill in all fields."); return; }
    if (!/\S+@\S+\.\S+/.test(regEmail)) { setRegError("Enter a valid email address."); return; }
    if (regPass.length < 8) { setRegError("Password must be at least 8 characters."); return; }

    setRegLoading(true);
    try {
      await apiRegister(regEmail, regPass,role);
      setOtpDigits(Array(6).fill(""));
      setRegStep("otp");
      startCountdown();
    } catch (err: unknown) {
      setRegError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setRegLoading(false);
    }
  };

  // ── OTP verify ────────────────────────────────────────────────────────────

  const handleVerify = async () => {
    const otp = otpDigits.join("");
    setOtpError("");
    if (otp.length < 6) { setOtpError("Please enter the complete 6-digit code."); return; }

    setOtpLoading(true);
    try {
      await apiVerify(regEmail, otp, role);
      if (timerRef.current) clearInterval(timerRef.current);
      setSuccessTitle(role === "merchant" ? "Merchant Account Ready!" : "Account Verified!");
      setSuccessSub(
        role === "merchant"
          ? "Your merchant portal is live. Start adding your products."
          : "Welcome aboard! Your account is active and ready to use."
      );
      setView("success");
    } catch (err: unknown) {
      setOtpError(err instanceof Error ? err.message : "Invalid OTP. Please try again.");
    } finally {
      setOtpLoading(false);
    }
  };

  const handleResend = async () => {
    if (otpCountdown > 0) return;
    try {
      await apiRegister(regEmail, regPass, role);
      setOtpDigits(Array(6).fill(""));
      startCountdown();
      setOtpError("");
    } catch {
      setOtpError("Could not resend code. Please try again.");
    }
  };

  // ── Login ─────────────────────────────────────────────────────────────────

  const handleLogin = async () => {
    setLoginError("");
    if (!loginEmail || !loginPass) { setLoginError("Please enter your email and password."); return; }

    setLoginLoading(true);
    try {
      const data = await apiLogin(loginEmail, loginPass, role);
       if (typeof window !== "undefined" && data?.userId) {
      localStorage.setItem("userId", data.userId);
      localStorage.setItem("role", data.role!);
    }
    //   setSuccessTitle("Welcome Back!");
    //   setSuccessSub(
    //     role === "merchant"
    //       ? "Redirecting you to your merchant dashboard..."
    //       : "Redirecting you to your account..."
    //   );
    //   setView("success");
     if (role === "merchant") {
        router.push("/merchantDashboard");
      } else {
        router.push("/");
      }
      // Router push can go here: router.push('/dashboard')
    } catch (err: unknown) {
      setLoginError(err instanceof Error ? err.message : "Invalid credentials.");
    } finally {
      setLoginLoading(false);
    }
  };

  const resetAll = () => {
    setTab("register");
    setRole("user");
    setView("form");
    setRegStep("credentials");
    setRegEmail(""); setRegPass(""); setShowRegPass(false); setRegError("");
    setLoginEmail(""); setLoginPass(""); setShowLoginPass(false); setLoginError("");
    setOtpDigits(Array(6).fill("")); setOtpError(""); setOtpCountdown(0);
    if (timerRef.current) clearInterval(timerRef.current);
  };

  // ─────────────────────────────────────────────────────────────────────────

  return (
    <div className={styles.page}>
      <div className={styles.wrap}>

        {/* Brand */}
        <Link href={"/"}>       
        <div className={styles.brand}>
          <div className={styles.brandLogo}>
            <div className={styles.brandIcon}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
                <path d="M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm14 3a3 3 0 100 6 3 3 0 000-6z" />
              </svg>
            </div>
            <span className={styles.brandName}>
              Velox<span>Commerce</span>
            </span>
          </div>
          <div className={styles.brandSub}>Your ecommerce growth platform</div>
        </div>
        </Link>

        <div className={styles.card}>

          {view === "success" ? (
            <div className={styles.successState}>
              <div className={styles.successIcon}>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
              <h2 className={styles.successTitle}>{successTitle}</h2>
              <p className={styles.successSub}>{successSub}</p>
              <Link href={"/"}>
              <button className={styles.btnPrimary} onClick={resetAll} style={{ maxWidth: 200, margin: "1.5rem auto 0", display: "block" }}>
                Go to Dashboard →
              </button>
              </Link>
            </div>
          ) : (
            <>
              {/* Tab bar */}
              <div className={styles.tabBar}>
                <button
                  className={`${styles.tabBtn} ${tab === "register" ? styles.tabActive : ""}`}
                  onClick={() => handleSwitchTab("register")}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2" /><circle cx="9" cy="7" r="4" />
                    <line x1="19" y1="8" x2="19" y2="14" /><line x1="22" y1="11" x2="16" y2="11" />
                  </svg>
                  Create Account
                </button>
                <button
                  className={`${styles.tabBtn} ${tab === "login" ? styles.tabActive : ""}`}
                  onClick={() => handleSwitchTab("login")}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4" />
                    <polyline points="10 17 15 12 10 7" /><line x1="15" y1="12" x2="3" y2="12" />
                  </svg>
                  Sign In
                </button>
              </div>

              {/* Step dots — only on register */}
              {tab === "register" && (
                <div className={styles.stepBar}>
                  <div className={`${styles.stepDot} ${regStep === "credentials" ? styles.stepActive : styles.stepDone}`} />
                  <div className={`${styles.stepDot} ${regStep === "otp" ? styles.stepActive : ""}`} />
                </div>
              )}

              {/* Role switcher */}
              <div className={styles.modeStrip}>
                <button
                  className={`${styles.modePill} ${role === "user" ? styles.modePillActive : ""}`}
                  onClick={() => setRole("user")}
                >
                  🛍️ Customer
                </button>
                <button
                  className={`${styles.modePill} ${role === "merchant" ? styles.modePillActive : ""}`}
                  onClick={() => setRole("merchant")}
                >
                  🏪 Merchant
                </button>
              </div>

              <div className={styles.formBody}>

                {/* ── REGISTER ───────────────────────────────────────────── */}
                {tab === "register" && regStep === "credentials" && (
                  <div className={styles.fadeIn}>
                    <h1 className={styles.sectionTitle}>Get started free</h1>
                    <p className={styles.sectionSub}>
                      {role === "merchant"
                        ? "Create your merchant account and start selling."
                        : "Create your account and start shopping in minutes."}
                    </p>

                    {regError && <div className={styles.alertErr}>{regError}</div>}

                    <div className={styles.field}>
                      <label>Email address</label>
                      <input
                        type="email"
                        placeholder="you@example.com"
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleRegister()}
                        autoComplete="email"
                      />
                    </div>

                    <div className={styles.field}>
                      <label>Password</label>
                      <div className={styles.pwWrap}>
                        <input
                          type={showRegPass ? "text" : "password"}
                          placeholder="Min. 8 characters"
                          value={regPass}
                          onChange={(e) => setRegPass(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && handleRegister()}
                          autoComplete="new-password"
                        />
                        <button className={styles.pwEye} type="button" onClick={() => setShowRegPass((p) => !p)}>
                          <EyeIcon open={showRegPass} />
                        </button>
                      </div>
                      {regPass && (
                        <>
                          <div className={styles.strengthBar}>
                            {[1, 2, 3, 4].map((n) => (
                              <div
                                key={n}
                                className={styles.strengthSeg}
                                style={{ background: strength.score >= n ? strength.color : undefined }}
                              />
                            ))}
                          </div>
                          <div className={styles.strengthTxt} style={{ color: strength.color }}>
                            {strength.label}
                          </div>
                        </>
                      )}
                    </div>

                    <button
                      className={styles.btnPrimary}
                      onClick={handleRegister}
                      disabled={regLoading}
                      style={{ marginTop: "0.25rem" }}
                    >
                      {regLoading ? "Sending code..." : "Send Verification Code →"}
                    </button>

                    <p className={styles.footerLink}>
                      Already have an account?{" "}
                      <a onClick={() => handleSwitchTab("login")}>Sign in</a>
                    </p>
                  </div>
                )}

                {/* ── OTP STEP ───────────────────────────────────────────── */}
                {tab === "register" && regStep === "otp" && (
                  <div className={styles.fadeIn}>
                    <h1 className={styles.sectionTitle}>Check your inbox</h1>
                    <p className={styles.sectionSub}>
                      We sent a 6-digit code to <strong>{regEmail}</strong>
                    </p>

                    {otpError && <div className={styles.alertErr}>{otpError}</div>}

                    <OtpInput value={otpDigits} onChange={setOtpDigits} onComplete={handleVerify} />

                    <p className={styles.otpHint}>
                      Didn&apos;t receive it?{" "}
                      <strong
                        onClick={handleResend}
                        style={{ cursor: otpCountdown > 0 ? "default" : "pointer", opacity: otpCountdown > 0 ? 0.5 : 1 }}
                      >
                        Resend code
                      </strong>
                      {otpCountdown > 0 && (
                        <span className={styles.otpTimer}> ({otpCountdown}s)</span>
                      )}
                    </p>

                    <button
                      className={styles.btnPrimary}
                      onClick={handleVerify}
                      disabled={otpLoading}
                    >
                      {otpLoading ? "Verifying..." : "Verify & Create Account"}
                    </button>

                    <p className={styles.footerLink} style={{ marginTop: "0.75rem" }}>
                      <a onClick={() => { setRegStep("credentials"); setOtpError(""); }}>
                        ← Use a different email
                      </a>
                    </p>
                  </div>
                )}

                {/* ── LOGIN ──────────────────────────────────────────────── */}
                {tab === "login" && (
                  <div className={styles.fadeIn}>
                    <h1 className={styles.sectionTitle}>Welcome back</h1>
                    <p className={styles.sectionSub}>
                      Sign in to your{" "}
                      {role === "merchant" ? "merchant portal" : "account"}.
                    </p>

                    {loginError && <div className={styles.alertErr}>{loginError}</div>}

                    <div className={styles.field}>
                      <label>Email address</label>
                      <input
                        type="email"
                        placeholder="you@example.com"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                        autoComplete="email"
                      />
                    </div>

                    <div className={styles.field}>
                      <label>Password</label>
                      <div className={styles.pwWrap}>
                        <input
                          type={showLoginPass ? "text" : "password"}
                          placeholder="Enter your password"
                          value={loginPass}
                          onChange={(e) => setLoginPass(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                          autoComplete="current-password"
                        />
                        <button className={styles.pwEye} type="button" onClick={() => setShowLoginPass((p) => !p)}>
                          <EyeIcon open={showLoginPass} />
                        </button>
                      </div>
                    </div>

                    <div style={{ textAlign: "right", marginBottom: "1rem" }}>
                      <a className={styles.forgotLink}>Forgot password?</a>
                    </div>

                    <button
                      className={`${styles.btnPrimary} ${styles.btnOrange}`}
                      onClick={handleLogin}
                      disabled={loginLoading}
                    >
                      {loginLoading ? "Signing in..." : "Sign In →"}
                    </button>

                    <p className={styles.footerLink}>
                      New to VeloxCommerce?{" "}
                      <a onClick={() => handleSwitchTab("register")}>Create account</a>
                    </p>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        <p className={styles.legalNote}>
          By continuing you agree to our{" "}
          <a href="/terms">Terms</a> &amp; <a href="/privacy">Privacy Policy</a>
        </p>
      </div>
    </div>
  );
}