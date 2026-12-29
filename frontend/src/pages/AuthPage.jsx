import React, { useState } from "react";
import AccountFields from "../components/forms/AccountFields";
import { api } from "../services/api";

export default function AuthPage({ onLogin }) {
  const [signup, setSignup] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    const data = Object.fromEntries(new FormData(event.target));
    try {
      if (signup) await api("/register", "POST", data);
      const account = await api("/login", "POST", data);
      onLogin(account);
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="login">
      <section className="intro">
        <div className="eyebrow">LOAN APPLICATION PORTAL</div>
        <h1>
          Follow your loan <br />
          from start to finish.
        </h1>
        <p>Apply online, check who’s handling your application and follow each status update.</p>
        <ol>
          <li>Submit your application</li>
          <li>Get assigned to an agent</li>
          <li>Track your review</li>
        </ol>
      </section>
      <form className="panel" onSubmit={submit} key={String(signup)}>
        <h2>{signup ? "Create applicant account" : "Sign in"}</h2>
        <p>
          {signup
            ? "Use your own details to apply."
            : "Applicants, agents and admins sign in here."}
        </p>
        <AccountFields showName={signup} />
        {error && <p role="alert">{error}</p>}
        <button disabled={busy}>
          {busy ? "Please wait…" : signup ? "Create account" : "Sign in"}
        </button>
        <button
          type="button"
          className="link"
          onClick={() => {
            setError("");
            setSignup(!signup);
          }}
        >
          {signup ? "Already registered? Sign in" : "New applicant? Create account"}
        </button>
      </form>
    </main>
  );
}
