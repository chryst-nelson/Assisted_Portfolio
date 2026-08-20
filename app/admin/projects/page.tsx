"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRequireAdmin } from "@/lib/auth/useRequireAdmin";
import { AdminShell } from "@/components/admin/AdminShell";
import { SkillMultiSelect } from "@/components/admin/SkillMultiSelect";
import {
  createProject,
  deleteProject,
  getProject,
  getProjects,
  getSkills,
  updateProject,
} from "@/lib/api/adminApi";
import { ApiRequestError } from "@/lib/api/client";
import type { ProjectRequest, ProjectSummaryResponse, SkillResponse } from "@/lib/api/types";

const EMPTY_FORM: ProjectRequest = {
  name: "",
  slug: "",
  description: "",
  problemSolved: "",
  category: "",
  githubUrl: "",
  liveUrl: "",
  technologyIds: [],
};

export default function AdminProjectsPage() {
  const { token, isReady } = useRequireAdmin();
  const [projects, setProjects] = useState<ProjectSummaryResponse[]>([]);
  const [skills, setSkills] = useState<SkillResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<ProjectRequest>(EMPTY_FORM);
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
      const [projectList, skillList] = await Promise.all([getProjects(), getSkills()]);
      setProjects(projectList);
      setSkills(skillList);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Couldn't load projects.");
    } finally {
      setIsLoading(false);
    }
  }

  async function startEdit(id: number) {
    try {
      const detail = await getProject(id);
      setEditingId(id);
      setForm({
        name: detail.name,
        slug: detail.slug,
        description: detail.description ?? "",
        problemSolved: detail.problemSolved ?? "",
        category: detail.category ?? "",
        githubUrl: detail.githubUrl ?? "",
        liveUrl: detail.liveUrl ?? "",
        technologyIds: detail.technologies.map((t) => t.id),
      });
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Couldn't load that project.");
    }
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
        await updateProject(token, editingId, form);
      } else {
        await createProject(token, form);
      }
      cancelEdit();
      await loadAll();
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Couldn't save that project.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(id: number) {
    if (!token) return;
    if (!window.confirm("Delete this project? This can't be undone.")) return;

    try {
      await deleteProject(token, id);
      await loadAll();
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Couldn't delete that project.");
    }
  }

  if (!isReady) return null;

  return (
    <AdminShell>
      <h1 className="text-lg font-semibold text-slate-900">Projects</h1>
      <p className="mt-1 text-sm text-slate-500">What the assistant shows when visitors ask about your work.</p>

      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4 rounded-lg border border-slate-200 bg-white p-4">
        <div className="grid gap-4 sm:grid-cols-2">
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
            <label className="block text-sm font-medium text-slate-700">Slug</label>
            <input
              required
              placeholder="e.g. football-scouting-app"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700">Description</label>
          <textarea
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700">Problem solved</label>
          <textarea
            rows={2}
            value={form.problemSolved}
            onChange={(e) => setForm({ ...form, problemSolved: e.target.value })}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-sm font-medium text-slate-700">Category</label>
            <input
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">GitHub URL</label>
            <input
              value={form.githubUrl}
              onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Live URL</label>
            <input
              value={form.liveUrl}
              onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>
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

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={isSaving}
            className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60"
          >
            {editingId ? "Save changes" : "Add project"}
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
        ) : projects.length === 0 ? (
          <p className="p-4 text-sm text-slate-500">No projects yet. Add the first one above.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-2 font-medium">Name</th>
                <th className="px-4 py-2 font-medium">Category</th>
                <th className="px-4 py-2 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {projects.map((project) => (
                <tr key={project.id} className="border-b border-slate-100 last:border-0">
                  <td className="px-4 py-2 text-slate-900">{project.name}</td>
                  <td className="px-4 py-2 text-slate-600">{project.category || "—"}</td>
                  <td className="px-4 py-2 text-right">
                    <button onClick={() => startEdit(project.id)} className="mr-3 text-indigo-600 hover:text-indigo-700">
                      Edit
                    </button>
                    <button onClick={() => handleDelete(project.id)} className="text-red-600 hover:text-red-700">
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
