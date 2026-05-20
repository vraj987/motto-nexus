// lib/store.ts
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Project, User } from "./types";
import {
  fetchProjectsFromApi,
  addProjectToApi,
  updateProjectInApi,
  deleteProjectFromApi,
} from "./api";

// ─── Projects Store ───────────────────────────────────────────────────────────

interface ProjectsState {
  projects: Project[];
  loading: boolean;
  error: string | null;
  loadProjects: (filters?: {
    start_date?: string;
    end_date?: string;
    city?: string;
    stage?: string;
  }) => Promise<void>;
  addProject: (p: Omit<Project, "id">) => Promise<void>;
  updateProject: (id: string, p: Omit<Project, "id">) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  getProject: (id: string) => Project | undefined;
}

export const useProjects = create<ProjectsState>((set, get) => ({
  projects: [],
  loading: false,
  error: null,

  loadProjects: async (filters = {}) => {
    set({ loading: true, error: null });
    try {
      const projects = await fetchProjectsFromApi(filters);
      set({ projects, loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
      console.error("Failed to load projects:", error);
    }
  },

  addProject: async (p) => {
    set({ loading: true, error: null });
    try {
      await addProjectToApi(p);
      await get().loadProjects();
      set({ loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  updateProject: async (id, p) => {
    set({ loading: true, error: null });
    try {
      await updateProjectInApi(id, p);
      await get().loadProjects();
      set({ loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  deleteProject: async (id) => {
    set({ loading: true, error: null });
    try {
      await deleteProjectFromApi(id);
      await get().loadProjects();
      set({ loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
      throw error;
    }
  },

  getProject: (id) => get().projects.find((x) => x.id === id),
}));

// ─── Auth Store ───────────────────────────────────────────────────────────────
// Persisted so the user stays logged in across page refreshes.

interface AuthState {
  user: User | null;
  isAuthed: boolean;
  /** Call after a successful verify_login – pass the raw API row */
  loginWithApiUser: (apiRow: any) => void;
  logout: () => void;
  updateUser: (u: Partial<User>) => void;
}

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthed: false,

      loginWithApiUser: (apiRow: any) => {
        // Map every field from the PHP row into our User shape
        const user: User = {
          fullName: apiRow.user_name ?? "",
          code: apiRow.user_code ?? "",
          mobile: apiRow.user_mobile ?? "",

          user_id: apiRow.user_id,
          user_name: apiRow.user_name,
          user_code: apiRow.user_code,
          user_mobile: apiRow.user_mobile,
          user_email: apiRow.user_email,
          user_address: apiRow.user_address,
          user_city_id: apiRow.user_city_id,
          user_state_id: apiRow.user_state_id,
          city_name: apiRow.city_name,
          state_name: apiRow.state_name,
          company_id: apiRow.company_id,
          user_is_reporting_manager: apiRow.user_is_reporting_manager,
          user_payroll: apiRow.user_payroll,
          user_status: apiRow.user_status,
          user_profile_image: apiRow.user_profile_image,
          is_deleted: apiRow.is_deleted,
        };
        set({ isAuthed: true, user });
      },

      logout: () => set({ isAuthed: false, user: null }),

      updateUser: (u) =>
        set((s) => ({ user: s.user ? { ...s.user, ...u } : s.user })),
    }),
    {
      name: "motto-auth", // localStorage key
      partialize: (s) => ({ user: s.user, isAuthed: s.isAuthed }),
    }
  )
);