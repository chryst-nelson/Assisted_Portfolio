"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRequireAdmin } from "@/lib/auth/useRequireAdmin";
import { AdminShell } from "@/components/admin/AdminShell";
import { getResume, uploadResume } from "@/lib/api/adminApi";
import { ApiRequestError } from "@/lib/api/client";
import type { ResumeResponse } from "@/lib/api/types";

export default function AdminResumePage() {
  const { token, isReady } = useRequireAdmin();
  const [current, setCurrent] = useState<ResumeResponse | null>(null);
  const [fileUrl, setFileUrl] = useState("");
  const [version, setVersion] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isReady) return;
    loadResume();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isReady]);

  async function loadResume() {
    setIsLoading(true);
    try {
      setCurrent(await getResume());
    } catch (err) {
      if (!(err instanceof ApiRequestError && err.status === 404)) {
        setError(err instanceof ApiRequestError ? err.message : "Couldn't load the resume.");
      }
    } finally {
      setIsLoading(false);
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!token) return;
    setIsSaving(true);
    setError(null);

    try {
      const updated = await uploadResume(token, { fileUrl, version });
      setCurrent(updated);
      setFileUrl("");
      setVersion("");
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Couldn't publish that resume.");
    } finally {
      setIsSaving(false);
    }
  }

  if (!isReady) return null;

  return (
    <AdminShell>
      <h1 className="text-lg font-semibold text-slate-900">Resume</h1>
      <p className="mt-1 text-sm text-slate-500">
        Points at an already-hosted PDF — upload the file to storage first, then paste its URL here.
      </p>

      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

      <div className="mt-6 rounded-lg border border-slate-200 bg-white p-4">
        <p className="text-sm font-medium text-slate-700">Currently active</p>
        {isLoading ? (
          <p className="mt-1 text-sm text-slate-500">Loading…</p>
        ) : current ? (
          <a
            href={current.fileUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-1 block text-sm text-indigo-600 hover:text-indigo-700"
          >
            {current.version || current.fileUrl}
          </a>
        ) : (
          <p className="mt-1 text-sm text-slate-500">No resume published yet.</p>
        )}
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4 rounded-lg border border-slate-200 bg-white p-4">
        <div>
          <label className="block text-sm font-medium text-slate-700">File URL</label>
          <input
            required
            type="url"
            placeholder="https://…/resume.pdf"
            value={fileUrl}
            onChange={(e) => setFileUrl(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Version label</label>
          <input
            placeholder="e.g. 2026-08"
            value={version}
            onChange={(e) => setVersion(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>
        <button
          type="submit"
          disabled={isSaving}
          className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60"
        >
          {isSaving ? "Publishing…" : "Publish resume"}
        </button>
      </form>
    </AdminShell>
  );
}
