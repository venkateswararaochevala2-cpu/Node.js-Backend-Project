import React from "react";

export default function Header({ session, logout }) {
  return (
    <header>
      <div className="bar">
        <strong className="brand">
          <i aria-hidden="true">▤</i> Loan Desk
        </strong>
        {session && (
          <div className="identity">
            {session.name}
            <button className="light" onClick={logout}>
              Sign out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
