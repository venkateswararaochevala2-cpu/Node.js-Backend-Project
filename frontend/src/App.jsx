import React, { useState } from "react";
import Header from "./components/Header";
import AuthPage from "./pages/AuthPage";
import Dashboard from "./pages/Dashboard";

export default function App() {
  const [session, setSession] = useState(() => JSON.parse(sessionStorage.getItem("session")));

  const login = (account) => {
    sessionStorage.setItem("session", JSON.stringify(account));
    setSession(account);
  };

  const logout = () => {
    sessionStorage.removeItem("session");
    setSession(null);
  };

  return (
    <>
      <Header session={session} logout={logout} />
      {session ? <Dashboard role={session.role} /> : <AuthPage onLogin={login} />}
    </>
  );
}
