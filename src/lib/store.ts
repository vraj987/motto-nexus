import { create } from "zustand";
import type { Project, User } from "./types";

const seedProjects: Project[] = [
  {
    id: "p1",
    builderFirm: "Skyline Constructions",
    siteAddress: "Plot 14, Sector 21, Banjara Hills",
    contactName: "Rohit Mehta",
    contactNumber: "9876543210",
    dateOfRegistration: new Date(Date.now() - 86400000 * 4).toISOString(),
    requirement: "Premium vitrified flooring across 12 floors",
    stage: "Design Selection Done",
    reqMonth: "March",
    reqYear: String(new Date().getFullYear() + 1),
    note: "Architect prefers matte finish",
    dealerName: "Apex Tiles",
    city: "Hyderabad",
    products: [
      { id: "pr1", size: "800x1600", design: "Statuario Oro", qty: "12000" },
      { id: "pr2", size: "600x1200", design: "Carrara White", qty: "8500" },
    ],
  },
  {
    id: "p2",
    builderFirm: "Greenfield Developers",
    siteAddress: "Survey 88, Whitefield Main Road",
    contactName: "Priya Sharma",
    contactNumber: "9123456780",
    dateOfRegistration: new Date(Date.now() - 86400000 * 12).toISOString(),
    requirement: "Outdoor pavers and lobby tiles",
    stage: "Sample Submitted",
    reqMonth: "June",
    reqYear: String(new Date().getFullYear()),
    note: "Site visit completed",
    dealerName: "Stone Studio",
    city: "Bengaluru",
    products: [{ id: "pr3", size: "600x600", design: "Slate Grey", qty: "4200" }],
  },
  {
    id: "p3",
    builderFirm: "Nimbus Realty",
    siteAddress: "Tower B, DLF Cyber City",
    contactName: "Aakash Verma",
    contactNumber: "9988776655",
    dateOfRegistration: new Date(Date.now() - 86400000 * 30).toISOString(),
    requirement: "Lobby + parking flooring",
    stage: "Mock Up Done",
    reqMonth: "August",
    reqYear: String(new Date().getFullYear()),
    note: "Client approved sample 3",
    dealerName: "Luxe Surfaces",
    city: "Gurugram",
    products: [
      { id: "pr4", size: "1200x2400", design: "Onyx Black", qty: "6000" },
      { id: "pr5", size: "300x300", design: "Anti-skid Cement", qty: "3000" },
    ],
  },
  {
    id: "p4",
    builderFirm: "Coastal Habitat Pvt Ltd",
    siteAddress: "Marine Drive Annex, Block 4",
    contactName: "Neha Pillai",
    contactNumber: "9090909090",
    dateOfRegistration: new Date(Date.now() - 86400000 * 2).toISOString(),
    requirement: "Bathroom wall and floor tiles",
    stage: "Supply On Going",
    reqMonth: "April",
    reqYear: String(new Date().getFullYear()),
    note: "First dispatch on Friday",
    dealerName: "Ocean Tiles Mart",
    city: "Mumbai",
    products: [{ id: "pr6", size: "300x600", design: "Travertino Beige", qty: "9500" }],
  },
  {
    id: "p5",
    builderFirm: "Aspire Infra",
    siteAddress: "Phase 3, Hinjewadi IT Park",
    contactName: "Vikram Patil",
    contactNumber: "9870011223",
    dateOfRegistration: new Date(Date.now() - 86400000 * 18).toISOString(),
    requirement: "Office cafeteria flooring",
    stage: "Design Selection Done",
    reqMonth: "July",
    reqYear: String(new Date().getFullYear()),
    note: "Eco-friendly options preferred",
    dealerName: "Urban Floors",
    city: "Pune",
    products: [{ id: "pr7", size: "600x600", design: "Concrete Loft", qty: "2200" }],
  },
  {
    id: "p6",
    builderFirm: "Heritage Builders",
    siteAddress: "Old Town Boulevard 22",
    contactName: "Sanjay Kapoor",
    contactNumber: "9001122334",
    dateOfRegistration: new Date(Date.now() - 86400000 * 50).toISOString(),
    requirement: "Restoration project — classical patterns",
    stage: "Sample Submitted",
    reqMonth: "September",
    reqYear: String(new Date().getFullYear()),
    note: "Heritage approval pending",
    dealerName: "Classic Mosaics",
    city: "Jaipur",
    products: [{ id: "pr8", size: "200x200", design: "Mughal Motif", qty: "1500" }],
  },
];

interface ProjectsState {
  projects: Project[];
  addProject: (p: Omit<Project, "id">) => void;
  updateProject: (id: string, p: Omit<Project, "id">) => void;
  deleteProject: (id: string) => void;
  getProject: (id: string) => Project | undefined;
}

export const useProjects = create<ProjectsState>((set, get) => ({
  projects: seedProjects,
  addProject: (p) =>
    set((s) => ({ projects: [{ ...p, id: crypto.randomUUID() }, ...s.projects] })),
  updateProject: (id, p) =>
    set((s) => ({
      projects: s.projects.map((x) => (x.id === id ? { ...p, id } : x)),
    })),
  deleteProject: (id) =>
    set((s) => ({ projects: s.projects.filter((x) => x.id !== id) })),
  getProject: (id) => get().projects.find((x) => x.id === id),
}));

interface AuthState {
  user: User | null;
  isAuthed: boolean;
  login: (mobile: string) => void;
  register: (u: User) => void;
  logout: () => void;
  updateUser: (u: Partial<User>) => void;
}

export const useAuth = create<AuthState>((set) => ({
  user: { fullName: "Arjun Desai", code: "MP-1042", mobile: "9876500001" },
  isAuthed: true,
  login: (mobile) =>
    set({ isAuthed: true, user: { fullName: "Arjun Desai", code: "MP-1042", mobile } }),
  register: (u) => set({ isAuthed: true, user: u }),
  logout: () => set({ isAuthed: false, user: null }),
  updateUser: (u) =>
    set((s) => ({ user: s.user ? { ...s.user, ...u } : s.user })),
}));
