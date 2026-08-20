"use client";

import Link from "next/link";
import { useRequireAdmin } from "@/lib/auth/useRequireAdmin";
import { AdminShell } from "@/components/admin/AdminShell";

const SECTIONS = [
  { href: "/admin/projects", label: "Projects", blurb: "Add, edit, and remove portfolio projects." },
  { href: "/admin/skills", label: "Skills", blurb: "Manage the skills the assistant can reference." },
  { href: "/admin/experience", label: "Experience", blurb: "Manage work history and achievements." },
  { href: "/admin/profile", label: "Profile", blurb: "Update your bio and career goals." },
  { href: "/admin/resume", label: "Resume", blurb: "Publish a new resume version." },
];

export default function AdminHomePage() {
  const { isReady } = useRequireAdmin();

  if (!isReady) return null;

  return (
    <AdminShell>
      <h1 className="text-lg font-semibold text-slate-900">Overview</h1>
      <p className="mt-1 text-sm text-slate-500">Pick a section to manage.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SECTIONS.map((section) => (
          <Link
            key={section.href}
            href={section.href}
            className="rounded-lg border border-slate-200 bg-white p-4 transition hover:border-indigo-300 hover:shadow-sm"
          >
            <p className="font-medium text-slate-900">{section.label}</p>
            <p className="mt-1 text-sm text-slate-500">{section.blurb}</p>
          </Link>
        ))}
      </div>
    </AdminShell>
  );
}
