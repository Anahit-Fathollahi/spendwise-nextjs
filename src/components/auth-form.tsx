"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Eye, EyeOff, Lock, Mail, User, Wallet } from "lucide-react";
import { loginSchema, registerSchema } from "@/lib/validation";

interface Props {
  mode: "login" | "register";
}

export function AuthForm({ mode }: Props) {
  const router = useRouter();
  const isRegister = mode === "register";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const result = isRegister
      ? registerSchema.safeParse({ name, email, password })
      : loginSchema.safeParse({ email, password });

    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Check your information and try again.");
      return;
    }

    setPending(true);
    try {
      const response = await fetch(`/api/auth/${isRegister ? "register" : "login"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(result.data),
      });
      const body = await response.json().catch(() => null) as { error?: string } | null;
      if (!response.ok) {
        setError(body?.error ?? "Something went wrong. Please try again.");
        return;
      }
      router.replace("/");
      router.refresh();
    } catch {
      setError("Couldn't reach the server. Check your connection and try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand-row">
          <div className="brand-mark"><Wallet size={21} strokeWidth={2.2} /></div>
          <span className="brand-name">spendwise<span>.</span></span>
        </div>
        <div className="auth-heading">
          <span className="eyebrow">{isRegister ? "START FRESH" : "WELCOME BACK"}</span>
          <h1>{isRegister ? "Create your account" : "Sign in to your account"}</h1>
          <p>{isRegister ? "Your own private money space, ready in a moment." : "Pick up right where you left off."}</p>
        </div>
        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          {isRegister ? (
            <label className="form-field">
              <span>Full name</span>
              <div className="auth-input">
                <User size={16} />
                <input name="name" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Alex Morgan" maxLength={50} required />
              </div>
            </label>
          ) : null}
          <label className="form-field">
            <span>Email</span>
            <div className="auth-input">
              <Mail size={16} />
              <input name="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" maxLength={254} required />
            </div>
          </label>
          <label className="form-field">
            <span>Password</span>
            <div className="auth-input">
              <Lock size={16} />
              <input name="password" type={showPassword ? "text" : "password"} autoComplete={isRegister ? "new-password" : "current-password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder={isRegister ? "At least 8 characters" : "Your password"} maxLength={72} required />
              <button type="button" className="auth-eye" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button>
            </div>
            {isRegister ? <small className="auth-hint">Use 8 characters or more.</small> : null}
          </label>
          {error ? <p className="form-error" role="alert">{error}</p> : null}
          <button type="submit" className="button button-primary auth-submit" disabled={pending}>
            {pending ? (isRegister ? "Creating your account..." : "Signing in...") : (isRegister ? "Create account" : "Sign in")}
          </button>
        </form>
        <p className="auth-switch">
          {isRegister ? "Already have an account?" : "New to Spendwise?"}{" "}
          <Link href={isRegister ? "/login" : "/register"}>{isRegister ? "Sign in" : "Create an account"}</Link>
        </p>
      </div>
      <p className="auth-footnote">Your transactions are saved on this server and tied to your account.</p>
    </div>
  );
}
