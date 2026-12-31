import React, { useEffect, useState } from "react";
import { api } from "../services/api";
import AccountFields from "../components/forms/AccountFields";
import ApplicationFields from "../components/forms/ApplicationFields";
import ApplicationDetails from "../components/applications/ApplicationDetails";
import ApplicationList from "../components/applications/ApplicationList";

const titles = { admin: "Admin dashboard", agent: "Agent dashboard", user: "My applications" };

export default function Dashboard({ role }) {
  const [applications, setApplications] = useState([]);
  const [agents, setAgents] = useState([]);
  const [details, setDetails] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    setError("");
    setDetails(null);
    try {
      setApplications(await api("/applications"));
      if (role === "admin") setAgents(await api("/agents"));
    } catch (error) {
      setError(error.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const toggleForm = () => {
    setDetails(null);
    setShowForm(!showForm);
    setError("");
    setMessage("");
  };

  const openDetails = async (id) => {
    setMessage("");
    setError("");
    setShowForm(false);
    setDetails(null);
    try {
      setDetails(await api("/applications/" + id));
      window.scrollTo(0, 0);
    } catch (error) {
      setError(error.message);
    }
  };

  const save = async (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.target));
    setBusy(true);
    setError("");
    setMessage("");
    try {
      if (showForm && role === "user") {
        data.amount = Number(data.amount);
        data.monthlyIncome = Number(data.monthlyIncome);
        await api("/applications", "POST", data);
        setMessage("Application submitted.");
      } else if (showForm && role === "admin") {
        await api("/agents", "POST", data);
        setMessage("Agent account created. You can now assign applications.");
      } else {
        const action = role === "admin" ? "assign" : "status";
        await api("/applications/" + details._id + "/" + action, "PUT", data);
        setMessage(role === "admin" ? "Agent assigned." : "Status updated.");
      }
      setShowForm(false);
      await load();
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Permanently delete this application?")) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const result = await api("/applications/" + id, "DELETE");
      setMessage(result.message);
      await load();
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main>
      <div className="heading">
        <div>
          <div className="eyebrow">LOAN DESK</div>
          <h1>{titles[role]}</h1>
        </div>
        <div className="actions">
          <button
            className="light"
            disabled={busy}
            onClick={() => {
              setMessage("");
              load();
            }}
          >
            Refresh
          </button>
          {role !== "agent" && (
            <button disabled={busy} onClick={toggleForm}>
              {showForm ? "Cancel" : role === "admin" ? "+ Add agent" : "+ New application"}
            </button>
          )}
        </div>
      </div>
      {message && <p role="status">{message}</p>}
      {error && <p role="alert">{error}</p>}
      {showForm && (
        <form className="panel fields" onSubmit={save}>
          <h2 className="wide">{role === "admin" ? "Create agent account" : "New application"}</h2>
          {role === "admin" ? <AccountFields showName /> : <ApplicationFields />}
          <div className="wide">
            <button disabled={busy}>
              {role === "admin" ? "Create agent" : "Submit application"}
            </button>
          </div>
        </form>
      )}

      {details && (
        <ApplicationDetails
          key={details._id}
          details={details}
          agents={agents}
          role={role}
          busy={busy}
          onClose={() => setDetails(null)}
          onSave={save}
          onDelete={remove}
        />
      )}
      <ApplicationList applications={applications} role={role} busy={busy} onView={openDetails} />
    </main>
  );
}
