"use client";

import { db } from "@/lib/db";
import { Dashboard } from "./components/admin/Dashboard";
import { LoginForm } from "./components/admin/LoginForm";

export default function App() {
  return (
    <>
      <db.SignedIn>
        <Dashboard />
      </db.SignedIn>
      <db.SignedOut>
        <LoginForm />
      </db.SignedOut>
    </>
  );
}
