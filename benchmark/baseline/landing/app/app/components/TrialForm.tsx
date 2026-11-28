"use client";

import { useId, useState, type FormEvent } from "react";

type Status = "idle" | "error" | "submitting" | "success";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function TrialForm() {
  const id = useId();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!EMAIL_RE.test(email.trim())) {
      setStatus("error");
      return;
    }
    setStatus("submitting");
    // Placeholder for the real sign-up endpoint.
    window.setTimeout(() => setStatus("success"), 600);
  }

  if (status === "success") {
    return (
      <div className="trial-success" role="status">
        <p className="trial-success__title">You&rsquo;re in. Check your inbox.</p>
        <p>
          We sent a link to <strong>{email.trim()}</strong> to set up
          your account and start your 14-day trial.
        </p>
      </div>
    );
  }

  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;

  return (
    <form className="trial-form" onSubmit={onSubmit} noValidate>
      <label htmlFor={`${id}-email`} className="trial-form__label">
        Work email
      </label>
      <div className="trial-form__row">
        <input
          id={`${id}-email`}
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          placeholder="you@yourpractice.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (status === "error") setStatus("idle");
          }}
          aria-invalid={status === "error"}
          aria-describedby={status === "error" ? `${errorId} ${hintId}` : hintId}
          className="trial-form__input"
          required
        />
        <button type="submit" className="btn btn--primary btn--lg" disabled={status === "submitting"}>
          {status === "submitting" ? "Starting…" : "Start free trial"}
        </button>
      </div>
      {status === "error" && (
        <p id={errorId} className="trial-form__error" role="alert">
          Please enter a valid email address, like name@yourpractice.com.
        </p>
      )}
      <p id={hintId} className="trial-form__hint">
        14 days free · No setup fee · Cancel anytime
      </p>
    </form>
  );
}
