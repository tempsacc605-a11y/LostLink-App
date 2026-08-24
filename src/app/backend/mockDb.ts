// Types
export type UserRole = "Student" | "Faculty" | "Staff" | "Admin";
export type ReportStatus = "pending" | "matched" | "claimed" | "closed";
export type AdminReportStatus = "active" | "rejected";
export type ItemCategory = "Bags & Backpacks" | "Electronics" | "Clothing" | "Books & Stationery" | "Personal Items" | "Other";
export type NotifType = "match" | "claim" | "found" | "announcement";
export type ClaimStatus = "pending" | "under_review" | "approved" | "rejected";

export interface User {
  id: string;
  name: string;
  studentId: string;
  email: string;
  password: string;
  phone: string;
  role: UserRole;
  avatar: string;
  loginAt?: string; // ISO timestamp of last login
}

export interface Report {
  id: string;
  userId: string;
  type: "lost" | "found";
  itemName: string;
  category: ItemCategory;
  description: string;
  location: string;
  date: string;
  contact: string;
  status: ReportStatus;
  adminStatus: AdminReportStatus; // admin can reject/keep active
  image: string;
  createdAt: string;
}

export interface Match {
  id: string;
  lostReportId: string;
  foundReportId: string;
  confidence: number;
  status: "open" | "claimed";
}

export interface Notification {
  id: string;
  userId: string;
  type: NotifType;
  title: string;
  message: string;
  time: string;
  unread: boolean;
  actionPath?: string;
}

export interface Claim {
  id: string;
  userId: string;
  matchId: string;
  status: ClaimStatus;
  notes: string;
  submittedAt: string;
}

// ── Seed data ────────────────────────────────────────────────────────────────

const SEED_USERS: User[] = [
  {
    id: "u1",
    name: "Juan Dela Cruz",
    studentId: "2024-00123",
    email: "juan@ccc.edu.ph",
    password: "password123",
    phone: "+63 912 345 6789",
    role: "Student",
    avatar: "👦",
  },
  {
    id: "u2",
    name: "Maria Santos",
    studentId: "2024-00456",
    email: "maria@ccc.edu.ph",
    password: "password123",
    phone: "+63 917 654 3210",
    role: "Student",
    avatar: "👧",
  },
  {
    id: "u3",
    name: "Pedro Reyes",
    studentId: "2024-00789",
    email: "pedro@ccc.edu.ph",
    password: "password123",
    phone: "+63 918 999 1234",
    role: "Student",
    avatar: "🧑",
  },
  {
    id: "u4",
    name: "Ana Garcia",
    studentId: "2024-01010",
    email: "ana@ccc.edu.ph",
    password: "password123",
    phone: "+63 919 888 5678",
    role: "Faculty",
    avatar: "👩‍🏫",
  },
  {
    id: "admin",
    name: "Admin User",
    studentId: "ADMIN-001",
    email: "admin@ccc.edu.ph",
    password: "admin123",
    phone: "+63 900 000 0001",
    role: "Admin",
    avatar: "🛡️",
  },
];

const SEED_REPORTS: Report[] = [
  // Juan lost Blue Backpack — pending so engine can match it
  {
    id: "r1",
    userId: "u1",
    type: "lost",
    itemName: "Blue Backpack",
    category: "Bags & Backpacks",
    description: "Dark blue Jansport backpack with a small red keychain attached to the zipper",
    location: "Library 2nd Floor",
    date: "2026-05-09",
    contact: "+63 912 345 6789",
    status: "pending",
    adminStatus: "active",
    image: "🎒",
    createdAt: "2026-05-09T08:00:00Z",
  },
  // Maria found Blue Backpack — same name+category → engine will match to r1
  {
    id: "r2",
    userId: "u2",
    type: "found",
    itemName: "Blue Backpack",
    category: "Bags & Backpacks",
    description: "Found a blue Jansport near the library entrance, has a red keychain",
    location: "Library Entrance",
    date: "2026-05-09",
    contact: "+63 917 654 3210",
    status: "pending",
    adminStatus: "active",
    image: "🎒",
    createdAt: "2026-05-09T10:00:00Z",
  },
  // Pedro lost Red Tumbler
  {
    id: "r3",
    userId: "u3",
    type: "lost",
    itemName: "Red Tumbler",
    category: "Personal Items",
    description: "Hydro Flask red 32oz tumbler with stickers on the side",
    location: "Gym",
    date: "2026-05-01",
    contact: "+63 918 999 1234",
    status: "pending",
    adminStatus: "active",
    image: "🥤",
    createdAt: "2026-05-01T09:00:00Z",
  },
  // Ana found Red Tumbler — same name+category → will match r3
  {
    id: "r4",
    userId: "u4",
    type: "found",
    itemName: "Red Tumbler",
    category: "Personal Items",
    description: "Found a red Hydro Flask tumbler near the gym entrance",
    location: "Gym Entrance",
    date: "2026-05-02",
    contact: "+63 919 888 5678",
    status: "pending",
    adminStatus: "active",
    image: "🥤",
    createdAt: "2026-05-02T10:00:00Z",
  },
  // Maria lost School ID
  {
    id: "r5",
    userId: "u2",
    type: "lost",
    itemName: "School ID",
    category: "Personal Items",
    description: "CCC student ID card, 2024-00456, name Maria Santos",
    location: "Canteen",
    date: "2026-05-11",
    contact: "+63 917 654 3210",
    status: "pending",
    adminStatus: "active",
    image: "🪪",
    createdAt: "2026-05-11T09:30:00Z",
  },
  // Ana found a School ID — matches r5
  {
    id: "r6",
    userId: "u4",
    type: "found",
    itemName: "School ID Card",
    category: "Personal Items",
    description: "Found a CCC student ID card near the canteen, name Maria Santos",
    location: "Canteen Area",
    date: "2026-05-11",
    contact: "+63 919 888 5678",
    status: "pending",
    adminStatus: "active",
    image: "🪪",
    createdAt: "2026-05-11T11:00:00Z",
  },
];

// Matches are generated by the AI engine in seed() — no hardcoded data
const SEED_MATCHES: Match[] = [];

// Base notifications — match notifications are added by seed() engine
const SEED_NOTIFICATIONS: Notification[] = [
  { id: "n1", userId: "u1",    type: "announcement", title: "Welcome, Juan!",  message: "Your account is ready. Report a lost or found item to get started.", time: "Today", unread: false },
  { id: "n2", userId: "u2",    type: "announcement", title: "Welcome, Maria!", message: "Your account is ready. Report a lost or found item to get started.", time: "Today", unread: false },
  { id: "n3", userId: "u3",    type: "announcement", title: "Welcome, Pedro!", message: "Your account is ready. Report a lost or found item to get started.", time: "Today", unread: false },
  { id: "n4", userId: "u4",    type: "announcement", title: "Welcome, Ana!",   message: "Your account is ready. Report a lost or found item to get started.", time: "Today", unread: false },
  { id: "n5", userId: "admin", type: "announcement", title: "System Ready",    message: "LostLink AI admin panel is active.", time: "Today", unread: false },
];

const SEED_CLAIMS: Claim[] = [];

// ── localStorage helpers ─────────────────────────────────────────────────────
const KEY     = "lostlink_db";
const VERSION = "v6"; // bump this to force a fresh seed when schema changes
const VER_KEY = "lostlink_version";

export interface DB {
  users: User[];
  reports: Report[];
  matches: Match[];
  notifications: Notification[];
  claims: Claim[];
  currentUserId: string | null;
}

function getDB(): DB {
  try {
    if (localStorage.getItem(VER_KEY) !== VERSION) {
      // Schema changed — wipe everything and re-seed
      localStorage.clear();
      return seed();
    }
    const raw = localStorage.getItem(KEY);
    if (raw) {
      return JSON.parse(raw) as DB;
    }
  } catch {}
  return seed();
}

function saveDB(db: DB): void {
  localStorage.setItem(KEY, JSON.stringify(db));
  localStorage.setItem(VER_KEY, VERSION);
}

function tokenize(text: string): Set<string> {
  return new Set(
    text.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((w) => w.length > 2)
  );
}

function wordOverlap(a: string, b: string): number {
  const ta = tokenize(a);
  const tb = tokenize(b);
  if (ta.size === 0 && tb.size === 0) return 0;
  return [...ta].filter((w) => tb.has(w)).length / Math.max(ta.size, tb.size, 1);
}

function scoreReports(lost: Report, found: Report): number {
  let s = 0;
  if (lost.category === found.category) s += 40;
  s += Math.round(wordOverlap(lost.itemName, found.itemName) * 35);
  s += Math.round(wordOverlap(lost.description, found.description) * 20);
  s += Math.round(wordOverlap(lost.location, found.location) * 5);
  return Math.min(s, 99);
}

function idShort(): string {
  return Math.random().toString(36).slice(2, 10);
}

function seed(): DB {
  const reports = JSON.parse(JSON.stringify(SEED_REPORTS)) as Report[];
  const matches: Match[] = JSON.parse(JSON.stringify(SEED_MATCHES));
  const notifications: Notification[] = JSON.parse(JSON.stringify(SEED_NOTIFICATIONS));

  // Run AI matching on all pending reports
  const lostReports  = reports.filter((r) => r.type === "lost"  && r.status === "pending");
  const foundReports = reports.filter((r) => r.type === "found" && r.status === "pending");

  for (const lost of lostReports) {
    for (const found of foundReports) {
      const alreadyMatched = matches.find(
        (m) => m.lostReportId === lost.id && m.foundReportId === found.id
      );
      if (alreadyMatched) continue;
      const confidence = scoreReports(lost, found);
      if (confidence >= 55) {
        matches.push({ id: idShort(), lostReportId: lost.id, foundReportId: found.id, confidence, status: "open" });
        lost.status  = "matched";
        found.status = "matched";
        notifications.push({
          id: idShort(),
          userId: lost.userId,
          type: "match",
          title: "AI Match Found!",
          message: `Your lost "${lost.itemName}" has a ${confidence}% match with a found item.`,
          time: "Just now",
          unread: true,
          actionPath: "/match-results",
        });
      }
    }
  }

  const db: DB = {
    users: JSON.parse(JSON.stringify(SEED_USERS)),
    reports,
    matches,
    notifications,
    claims: JSON.parse(JSON.stringify(SEED_CLAIMS)),
    currentUserId: null,
  };
  saveDB(db);
  return db;
}

export function resetDB(): DB {
  return seed();
}

export { getDB, saveDB };
