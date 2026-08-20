"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRequireAdmin } from "@/lib/auth/useRequireAdmin";
import { AdminShell } from "@/components/admin/AdminShell";
import { createSkill, deleteSkill, getSkills, updateSkill } from "@/lib/api/adminApi";
import { ApiRequestError } from "@/lib/api/client";
import type { SkillRequest, SkillResponse } from "@/lib/api/types";

const EMPTY_FORM: SkillRequest = {
  name: "",
  category: "",
  proficiency: "",
  currentlyLearning: false,
};

export default function AdminSkillsPage() {
  const { token, isReady } = useRequireAdmin();
  const [skills, setSkills] = useState<SkillResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<SkillRequest>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isReady) return;
    loadSkills();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isReady]);

  async function loadSkills() {
    setIsLoading(true);
    try {
      setSkills(await getSkills());
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Couldn't load skills.");
    } finally {
      setIsLoading(false);
    }
  }

  function startEdit(skill: SkillResponse) {
    setEditingId(skill.id);
    setForm({
      name: skill.name,
      category: skill.category,
      proficiency: skill.proficiency ?? "",
      currentlyLearning: skill.currentlyLearning,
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

    try {
      if (editingId) {
        await updateSkill(token, editingId, form);
      } else {
        await createSkill(token, form);
      }
      cancelEdit();
      await loadSkills();
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Couldn't save that skill.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(id: number) {
    if (!token) return;
    if (!window.confirm("Delete this skill? Projects and experience referencing it will lose the tag.")) return;

    try {
      await deleteSkill(token, id);
      await loadSkills();
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Couldn't delete that skill.");
    }
  }

  if (!isReady) return null;

  return (
    <AdminShell>
      <h1 className="text-lg font-semibold text-slate-900">Skills</h1>
      <p className="mt-1 text-sm text-slate-500">These power the technology tags on projects and experience.</p>

      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

      <form onSubmit={handleSubmit} className="mt-6 grid gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-slate-700">Name</label>
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Category</label>
          <input
            required
            placeholder="e.g. Backend, DevOps"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Proficiency</label>
          <input
            placeholder="e.g. Advanced"
            value={form.proficiency}
            onChange={(e) => setForm({ ...form, proficiency: e.target.value })}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>
        <label className="flex items-center gap-2 self-end pb-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={form.currentlyLearning}
            onChange={(e) => setForm({ ...form, currentlyLearning: e.target.checked })}
            className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
          Currently learning
        </label>

        <div className="flex gap-2 sm:col-span-2">
          <button
            type="submit"
            disabled={isSaving}
            className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60"
          >
            {editingId ? "Save changes" : "Add skill"}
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

      <div className="mt-6 overflow-hidden rounded-lg border border-slate-200 bg-white">
        {isLoading ? (
          <p className="p-4 text-sm text-slate-500">Loading…</p>
        ) : skills.length === 0 ? (
          <p className="p-4 text-sm text-slate-500">No skills yet. Add the first one above.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-2 font-medium">Name</th>
                <th className="px-4 py-2 font-medium">Category</th>
                <th className="px-4 py-2 font-medium">Proficiency</th>
                <th className="px-4 py-2 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {skills.map((skill) => (
                <tr key={skill.id} className="border-b border-slate-100 last:border-0">
                  <td className="px-4 py-2 text-slate-900">
                    {skill.name}
                    {skill.currentlyLearning && (
                      <span className="ml-2 rounded-full bg-indigo-50 px-2 py-0.5 text-xs text-indigo-700">
                        learning
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-2 text-slate-600">{skill.category}</td>
                  <td className="px-4 py-2 text-slate-600">{skill.proficiency || "—"}</td>
                  <td className="px-4 py-2 text-right">
                    <button onClick={() => startEdit(skill)} className="mr-3 text-indigo-600 hover:text-indigo-700">
                      Edit
                    </button>
                    <button onClick={() => handleDelete(skill.id)} className="text-red-600 hover:text-red-700">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </AdminShell>
  );
}
