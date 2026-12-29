import React from "react";

export default function AccountFields({ showName }) {
  return (
    <>
      {showName && (
        <label>
          Full name
          <input name="name" required maxLength="80" autoComplete="name" />
        </label>
      )}
      <label>
        Email address
        <input name="email" type="email" required autoComplete="email" />
      </label>
      <label>
        Password
        <input
          name="password"
          type="password"
          required
          minLength="8"
          placeholder={showName ? "At least 8 characters" : "Enter your password"}
          autoComplete={showName ? "new-password" : "current-password"}
        />
      </label>
    </>
  );
}
