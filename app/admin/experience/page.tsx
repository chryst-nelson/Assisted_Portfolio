"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRequireAdmin } from "@/lib/auth/useRequireAdmin";
import { AdminShell } from "@/components/admin/AdminShell";
import { SkillMultiSelect } from "@/components/admin/SkillMultiSelect";
import { AchievementListEditor } from "@/components/admin/AchievementListEditor";
import {
  createExperience,
  deleteExperience,
  getExperience,
  getSkills,
  updateExperience,
} from "@/lib/api/adminApi";
import { ApiRequestError } from "@/lib/api/client";
import type { ExperienceRequest, ExperienceResponse, SkillResponse } from "@/lib/api/types";

const EMPTY_FORM: ExperienceRequest = {
  company: "",
  role: "",
  startDate: "",
  endDate: "",
  responsibilities: "",
  technologyIds: [],
  achievements: [],
};

export default function AdminExperiencePage() {
  const { token, isReady } = useRequireAdmin();
  const [experience, setExperience] = useState<ExperienceResponse[]>([]);
  const [skills, setSkills] = useState<SkillResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<ExperienceRequest>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isReady) return;
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isReady]);

  async function loadAll() {
    setIsLoading(true);
    try {
      const [experienceList, skillList] = await Promise.all([getExperience(), getSkills()]);
      setExperience(experienceList);
      setSkills(skillList);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Couldn't load experience.");
    } finally {
      setIsLoading(false);
    }
  }

  function startEdit(item: ExperienceResponse) {
    setEditingId(item.id);
    setForm({
      company: item.company,
      role: item.role,
      startDate: item.startDate,
      endDate: item.endDate ?? "",
      responsibilities: item.responsibilities ?? "",
      technologyIds: item.technologies.map((t) => t.id),
      achievements: item.achievements,
    });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!token) return;
    setIsSaving(true);
    setError(null);

    const payload: ExperienceRequest = {
      ...form,
      endDate: form.endDate || null,
      achievements: form.achievements.filter((a) => a.trim().length > 0),
    };

    try {
      if (editingId) {
        await updateExperience(token, editingId, payload);
      } else {
        await createExperience(token, payload);
      }
      cancelEdit();
      await loadAll();
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Couldn't save that entry.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(id: number) {
    if (!token) return;
    if (!window.confirm("Delete this experience entry? This can't be undone.")) return;

    try {
      await deleteExperience(token, id);
      await loadAll();
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Couldn't delete that entry.");
    }
  }

  if (!isReady) return null;

  return (
    <AdminShell>
      <h1 className="text-lg font-semibold text-slate-900">Experience</h1>
      <p className="mt-1 text-sm text-slate-500">Work history the assistant draws on for recruiter questions.</p>

      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4 rounded-lg border border-slate-200 bg-white p-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-slate-700">Company</label>
            <input
              required
              value={form.company}
              onChange={(e) => setForm({ ...form, company: e.target.value })}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Role</label>
            <input
              required
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-slate-700">Start date</label>
            <input
              type="date"
              required
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">End date</label>
            <input
              type="date"
              value={form.endDate ?? ""}
              onChange={(e) => setForm({ ...form, endDate: e.target.value })}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
            <p className="mt-1 text-xs text-slate-400">Leave blank if this is your current role.</p>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700">Responsibilities</label>
          <textarea
            rows={3}
            value={form.responsibilities}
            onChange={(e) => setForm({ ...form, responsibilities: e.target.value })}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700">Technologies</label>
          <div className="mt-2">
            <SkillMultiSelect
              skills={skills}
              selectedIds={form.technologyIds}
              onChange={(ids) => setForm({ ...form, technologyIds: ids })}
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700">Achievements</label>
          <div className="mt-2">
            <AchievementListEditor
              achievements={form.achievements}
              onChange={(achievements) => setForm({ ...form, achievements })}
            />
          </div>
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={isSaving}
            className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60"
          >
            {editingId ? "Save changes" : "Add experience"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={cancelEdit}
              className="rounded-md px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="mt-6 space-y-3">
        {isLoading ? (
          <p className="text-sm text-slate-500">Loading…</p>
        ) : experience.length === 0 ? (
          <p className="text-sm text-slate-500">No experience yet. Add the first one above.</p>
        ) : (
          experience.map((item) => (
            <div key={item.id} className="rounded-lg border border-slate-200 bg-white p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-medium text-slate-900">
                    {item.role} · {item.company}
                  </p>
                  <p className="text-sm text-slate-500">
                    {item.startDate} — {item.endDate ?? "Present"}
                  </p>
                </div>
                <div className="flex gap-3 text-sm">
                  <button onClick={() => startEdit(item)} className="text-indigo-600 hover:text-indigo-700">
                    Edit
                  </button>
                  <button onClick={() => handleDelete(item.id)} className="text-red-600 hover:text-red-700">
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </AdminShell>
  );
}
