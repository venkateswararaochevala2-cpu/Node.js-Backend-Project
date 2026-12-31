import React from "react";
import { formatCurrency } from "../../utils/formatCurrency";
import AssignAgentForm from "../forms/AssignAgentForm";
import UpdateStatusForm from "../forms/UpdateStatusForm";

const isClosed = (item) => ["Approved", "Rejected"].includes(item.status);

export default function ApplicationDetails({
  details,
  agents,
  role,
  busy,
  onClose,
  onSave,
  onDelete,
}) {
  return (
    <section className="panel">
      <div className="heading">
        <h2>
          {details.loanType} loan · {formatCurrency(details.amount)}
        </h2>
        <button className="light" disabled={busy} onClick={onClose}>
          Close
        </button>
      </div>
      <dl>
        <div>
          <dt>Applicant</dt>
          <dd>{details.applicant.name}</dd>
        </div>
        <div>
          <dt>Email</dt>
          <dd>{details.applicant.email}</dd>
        </div>
        <div>
          <dt>Phone</dt>
          <dd>{details.phone}</dd>
        </div>
        <div>
          <dt>Monthly income</dt>
          <dd>{formatCurrency(details.monthlyIncome)}</dd>
        </div>
        <div>
          <dt>Agent</dt>
          <dd>{details.agent?.name || "Unassigned"}</dd>
        </div>
        <div>
          <dt>Status</dt>
          <dd>{details.status}</dd>
        </div>
        <div className="wide">
          <dt>Purpose</dt>
          <dd>{details.purpose}</dd>
        </div>
      </dl>
      {!isClosed(details) && role === "admin" && (
        <AssignAgentForm
          agents={agents}
          currentAgentId={details.agent?._id}
          busy={busy}
          onSave={onSave}
        />
      )}
      {!isClosed(details) && role === "agent" && <UpdateStatusForm busy={busy} onSave={onSave} />}
      {role === "admin" && (
        <div className="actions danger-row">
          <button
            type="button"
            className="danger"
            disabled={busy}
            onClick={() => onDelete(details._id)}
          >
            Delete application
          </button>
        </div>
      )}
    </section>
  );
}
