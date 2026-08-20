"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRequireAdmin } from "@/lib/auth/useRequireAdmin";
import { AdminShell } from "@/components/admin/AdminShell";
import { getProfile, updateProfile } from "@/lib/api/adminApi";
import { ApiRequestError } from "@/lib/api/client";
import type { ProfileUpdateRequest } from "@/lib/api/types";

const EMPTY_FORM: ProfileUpdateRequest = {
  fullName: "",
  title: "",
  bio: "",
  location: "",
  interests: "",
  careerGoals: "",
};

export default function AdminProfilePage() {
  const { token, isReady } = useRequireAdmin();
  const [form, setForm] = useState<ProfileUpdateRequest>(EMPTY_FORM);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isReady) return;
    loadProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isReady]);

  async function loadProfile() {
    setIsLoading(true);
    try {
      const profile = await getProfile();
      setForm({
        fullName: profile.fullName,
        title: profile.title ?? "",
        bio: profile.bio ?? "",
        location: profile.location ?? "",
        interests: profile.interests ?? "",
        careerGoals: profile.careerGoals ?? "",
      });
    } catch (err) {
      // 404 just means the profile hasn't been set yet — form starts empty, that's fine.
      if (!(err instanceof ApiRequestError && err.status === 404)) {
        setError(err instanceof ApiRequestError ? err.message : "Couldn't load the profile.");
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
    setSaved(false);

    try {
      await updateProfile(token, form);
      setSaved(true);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Couldn't save the profile.");
    } finally {
      setIsSaving(false);
    }
  }

  if (!isReady) return null;

  return (
    <AdminShell>
      <h1 className="text-lg font-semibold text-slate-900">Profile</h1>
      <p className="mt-1 text-sm text-slate-500">The bio and background the assistant introduces you with.</p>

      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
      {saved && <p className="mt-4 text-sm text-green-600">Profile saved.</p>}

      {isLoading ? (
        <p className="mt-6 text-sm text-slate-500">Loading…</p>
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 space-y-4 rounded-lg border border-slate-200 bg-white p-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700">Full name</label>
              <input
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Title</label>
              <input
                placeholder="e.g. Full-Stack Developer"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Bio</label>
            <textarea
              rows={4}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Location</label>
            <input
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Interests</label>
            <textarea
              rows={2}
              value={form.interests}
              onChange={(e) => setForm({ ...form, interests: e.target.value })}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Career goals</label>
            <textarea
              rows={2}
              value={form.careerGoals}
              onChange={(e) => setForm({ ...form, careerGoals: e.target.value })}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <button
            type="submit"
            disabled={isSaving}
            className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60"
          >
            {isSaving ? "Saving…" : "Save profile"}
          </button>
        </form>
      )}
    </AdminShell>
  );
}
