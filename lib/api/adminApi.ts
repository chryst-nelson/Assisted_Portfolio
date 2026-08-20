import { apiFetch } from "@/lib/api/client";
import type {
  ExperienceRequest,
  ExperienceResponse,
  ProfileResponse,
  ProfileUpdateRequest,
  ProjectDetailResponse,
  ProjectRequest,
  ProjectSummaryResponse,
  ResumeResponse,
  ResumeUploadRequest,
  SkillRequest,
  SkillResponse,
} from "@/lib/api/types";

// Reads — public endpoints, no token required.
export const getSkills = () => apiFetch<SkillResponse[]>("/api/skills");
export const getProjects = () => apiFetch<ProjectSummaryResponse[]>("/api/projects");
export const getProject = (id: number) => apiFetch<ProjectDetailResponse>(`/api/projects/${id}`);
export const getExperience = () => apiFetch<ExperienceResponse[]>("/api/experience");
export const getProfile = () => apiFetch<ProfileResponse>("/api/profile");
export const getResume = () => apiFetch<ResumeResponse>("/api/resume");

// Writes — authenticated, /api/admin/**.
export const createSkill = (token: string, body: SkillRequest) =>
  apiFetch<SkillResponse>("/api/admin/skills", { method: "POST", body, token });

export const updateSkill = (token: string, id: number, body: SkillRequest) =>
  apiFetch<SkillResponse>(`/api/admin/skills/${id}`, { method: "PUT", body, token });

export const deleteSkill = (token: string, id: number) =>
  apiFetch<void>(`/api/admin/skills/${id}`, { method: "DELETE", token });

export const createProject = (token: string, body: ProjectRequest) =>
  apiFetch<ProjectDetailResponse>("/api/admin/projects", { method: "POST", body, token });

export const updateProject = (token: string, id: number, body: ProjectRequest) =>
  apiFetch<ProjectDetailResponse>(`/api/admin/projects/${id}`, { method: "PUT", body, token });

export const deleteProject = (token: string, id: number) =>
  apiFetch<void>(`/api/admin/projects/${id}`, { method: "DELETE", token });

export const createExperience = (token: string, body: ExperienceRequest) =>
  apiFetch<ExperienceResponse>("/api/admin/experience", { method: "POST", body, token });

export const updateExperience = (token: string, id: number, body: ExperienceRequest) =>
  apiFetch<ExperienceResponse>(`/api/admin/experience/${id}`, { method: "PUT", body, token });

export const deleteExperience = (token: string, id: number) =>
  apiFetch<void>(`/api/admin/experience/${id}`, { method: "DELETE", token });

export const updateProfile = (token: string, body: ProfileUpdateRequest) =>
  apiFetch<ProfileResponse>("/api/admin/profile", { method: "PUT", body, token });

export const uploadResume = (token: string, body: ResumeUploadRequest) =>
  apiFetch<ResumeResponse>("/api/admin/resume", { method: "POST", body, token });
