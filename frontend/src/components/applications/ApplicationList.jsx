import React from "react";
import { formatCurrency } from "../../utils/formatCurrency";
export default function ApplicationList({ applications, role, busy, onView }) {
  return (
    <section className="panel">
      <h2>
        {role === "agent"
          ? "Assigned to me"
          : role === "admin"
            ? "All applications"
            : "Application history"}{" "}
        ({applications.length})
      </h2>
      {applications.length === 0 ? (
        <p>{role === "agent" ? "No applications assigned yet." : "No applications yet."}</p>
      ) : (
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Submitted</th>
                <th>Applicant</th>
                <th>Loan</th>
                <th>Amount</th>
                <th>Agent</th>
                <th>Status</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((item) => (
                <tr key={item._id}>
                  <td>{new Date(item.createdAt).toLocaleDateString("en-IN")}</td>
                  <td>{item.applicant.name}</td>
                  <td>{item.loanType}</td>
                  <td>{formatCurrency(item.amount)}</td>
                  <td>{item.agent?.name || "Unassigned"}</td>
                  <td>
                    <span className="badge">{item.status}</span>
                  </td>
                  <td>
                    <button className="link" disabled={busy} onClick={() => onView(item._id)}>
                      View →
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
