import {
  loginSupabase,
  registerSupabase,
  logoutSupabase,
  getCurrentUserSupabase,
  updateUserProfileSupabase,
  submitReportSupabase,
  getUserReportsSupabase,
  deleteReportSupabase,
  getNotificationsSupabase,
  getUnreadCountSupabase,
  markAllReadSupabase,
  submitClaimSupabase,
  getClaimStatusSupabase,
  appealClaimSupabase,
  getMatchesSupabase,
} from "./supabaseDb";

import { supabase } from "./supabase";
import type { User, Report, Match, Notification, Claim, ItemCategory } from "./mockDb";

function delay(ms = 600): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

function generateId(): string {
  return Math.random().toString(36).slice(2, 10);
}

function getEmojisForCategory(): Record<ItemCategory, string> {
  return {
    "Bags & Backpacks": "🎒",
    Electronics: "📱",
    Clothing: "👕",
    "Books & Stationery": "📚",
    "Personal Items": "🔑",
    Other: "📦",
  };
}

// ── AI similarity engine ─────────────────────────────────────────────────────

function tokenize(text: string): Set<string> {
  return new Set(
    text.toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 2)
  );
}

function wordOverlap(a: string, b: string): number {
  const ta = tokenize(a);
  const tb = tokenize(b);
  if (ta.size === 0 && tb.size === 0) return 0;
  const shared = [...ta].filter((w) => tb.has(w)).length;
  return shared / Math.max(ta.size, tb.size, 1);
}

function scoreMatch(lost: Report, found: Report): number {
  let score = 0;
  if (lost.category === found.category) score += 40;
  score += Math.round(wordOverlap(lost.itemName, found.itemName) * 35);
  score += Math.round(wordOverlap(lost.description, found.description) * 20);
  score += Math.round(wordOverlap(lost.location, found.location) * 5);
  return Math.min(score, 99);
}

async function createMatchRecord(lost: Report, found: Report, confidence: number) {
  const matchId = generateId();
  
  // Insert match record
  await supabase.from("matches").insert([
    {
      id: matchId,
      lost_report_id: lost.id,
      found_report_id: found.id,
      confidence,
      status: "open",
    },
  ]);

  // Update both reports to "matched" status
  await supabase
    .from("reports")
    .update({ status: "matched" })
    .in("id", [lost.id, found.id]);

  // Notify the person who lost the item
  await supabase.from("notifications").insert([
    {
      id: generateId(),
      user_id: lost.userId,
      type: "match",
      title: "AI Match Found!",
      message: `Your lost "${lost.itemName}" has a ${confidence}% match with a found item. Tap to view and claim.`,
      time: "Just now",
      unread: true,
      action_path: "/match-results",
    },
  ]);

  // Notify the finder too
  if (found.userId !== lost.userId) {
    await supabase.from("notifications").insert([
      {
        id: generateId(),
        user_id: found.userId,
        type: "match",
        title: "Match Found for Your Submission!",
        message: `The "${found.itemName}" you found has a ${confidence}% match with a lost item report.`,
        time: "Just now",
        unread: true,
        action_path: "/match-results",
      },
    ]);
  }
}

async function runMatchingForReport(newReport: Report) {
  const oppositeType = newReport.type === "lost" ? "found" : "lost";
  
  // Fetch candidates
  const { data: candidates } = await supabase
    .from("reports")
    .select("*")
    .eq("type", oppositeType)
    .eq("status", "pending")
    .neq("admin_status", "rejected");

  if (!candidates) return;

  for (const candidateRow of candidates) {
    const candidate = mapReportFromDB(candidateRow);
    const lost = newReport.type === "lost" ? newReport : candidate;
    const found = newReport.type === "found" ? newReport : candidate;
    const confidence = scoreMatch(lost, found);
    
    if (confidence >= 55) {
      await createMatchRecord(lost, found, confidence);
    }
  }
}

// ── Auth ──────────────────────────────────────────────────────────────────────

export async function login(email: string, password: string): Promise<User> {
  await delay();
  return loginSupabase(email, password);
}

export async function register(data: {
  name: string;
  studentId: string;
  email: string;
  password: string;
  phone: string;
  role: User["role"];
}): Promise<User> {
  await delay();
  const user = await registerSupabase(data);
  
  // Send welcome notification
  await supabase.from("notifications").insert([
    {
      id: generateId(),
      user_id: user.id,
      type: "announcement",
      title: "Welcome to LostLink AI!",
      message: "Your account has been created. Start by reporting a lost or found item.",
      time: "Just now",
      unread: true,
    },
  ]);
  
  return user;
}

export function logout(): void {
  logoutSupabase();
}

export async function getCurrentUser(): Promise<User | null> {
  return getCurrentUserSupabase();
}

export async function updateUserProfile(
  userId: string,
  data: Partial<{ name: string; phone: string; avatar: string }>
): Promise<User> {
  await delay();
  return updateUserProfileSupabase(userId, data);
}

export function loginAsGuest(): User {
  // DEV-ONLY: Remove before production deployment
  if (typeof window !== "undefined" && !window.location.hostname.includes("localhost")) {
    throw new Error("Guest login is not available in production.");
  }
  const guest: User = {
    id: "u1",
    name: "Juan Dela Cruz",
    studentId: "2024-00123",
    email: "juan@ccc.edu.ph",
    password: "password123",
    phone: "+63 912 345 6789",
    role: "Student",
    avatar: "👦",
  };
  localStorage.setItem("currentUserId", guest.id);
  return guest;
}

// ── Reports ───────────────────────────────────────────────────────────────────

export async function submitReport(data: {
  type: "lost" | "found";
  itemName: string;
  category: ItemCategory;
  description: string;
  location: string;
  date: string;
  contact: string;
}): Promise<Report> {
  await delay(800);
  const report = await submitReportSupabase(data);
  
  // Run AI matching against all existing opposite-type reports
  await runMatchingForReport(report);
  
  return report;
}

export async function deleteReport(reportId: string): Promise<void> {
  await delay();
  await deleteReportSupabase(reportId);
}

export async function getUserReports(userId: string): Promise<Report[]> {
  return getUserReportsSupabase(userId);
}

export async function getAllStats() {
  const { data: reports } = await supabase.from("reports").select("type, status");
  const { data: matches } = await supabase.from("matches").select("status");

  const reportList = reports || [];
  const matchList = matches || [];

  return {
    lost: reportList.filter((r: any) => r.type === "lost").length,
    found: reportList.filter((r: any) => r.type === "found").length,
    matched: reportList.filter((r: any) => r.status === "matched").length,
    claimed: matchList.filter((m: any) => m.status === "claimed").length,
  };
}

// ── Notifications ─────────────────────────────────────────────────────────────

export async function getNotifications(userId: string): Promise<Notification[]> {
  return getNotificationsSupabase(userId);
}

export async function getUnreadCount(userId: string): Promise<number> {
  return getUnreadCountSupabase(userId);
}

export async function markAllRead(userId: string): Promise<void> {
  await markAllReadSupabase(userId);
}

// ── Matches ───────────────────────────────────────────────────────────────────

export async function getMatches() {
  const matchesData = await getMatchesSupabase();
  
  const enrichedMatches = await Promise.all(
    matchesData.map(async (m: any) => {
      const { data: lostRow } = await supabase
        .from("reports")
        .select("*")
        .eq("id", m.lost_report_id)
        .single();

      const { data: foundRow } = await supabase
        .from("reports")
        .select("*")
        .eq("id", m.found_report_id)
        .single();

      const { data: lostUserRow } = await supabase
        .from("users")
        .select("*")
        .eq("id", lostRow?.user_id)
        .single();

      const { data: foundUserRow } = await supabase
        .from("users")
        .select("*")
        .eq("id", foundRow?.user_id)
        .single();

      return {
        ...m,
        lost: lostRow ? mapReportFromDB(lostRow) : undefined,
        found: foundRow ? mapReportFromDB(foundRow) : undefined,
        lostUser: lostUserRow ? mapUserFromDB(lostUserRow) : undefined,
        foundUser: foundUserRow ? mapUserFromDB(foundUserRow) : undefined,
      };
    })
  );

  return enrichedMatches
    .filter((m) => m.lost?.adminStatus !== "rejected" && m.found?.adminStatus !== "rejected")
    .sort((a, b) => b.confidence - a.confidence);
}

export async function getUserMatches(userId: string) {
  const allMatches = await getMatches();
  return allMatches.filter(
    (m) => m.lost?.userId === userId || m.found?.userId === userId
  );
}

// ── Claims ────────────────────────────────────────────────────────────────────

export async function submitClaim(matchId: string, notes: string): Promise<Claim> {
  await delay();
  return submitClaimSupabase(matchId, notes);
}

export async function getClaimStatus(matchId: string, userId: string): Promise<Claim | undefined> {
  return getClaimStatusSupabase(matchId, userId);
}

export async function appealClaim(claimId: string, notes: string): Promise<void> {
  await delay();
  await appealClaimSupabase(claimId, notes);
}

// ── Search & Discovery ────────────────────────────────────────────────────────

export async function getRecentReports(limit = 5): Promise<Report[]> {
  const { data, error } = await supabase
    .from("reports")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw new Error("Failed to fetch recent reports: " + error.message);
  return (data || []).map(mapReportFromDB);
}

export async function searchReports(
  query: string,
  filters?: { type?: "lost" | "found"; category?: string; status?: string }
): Promise<Report[]> {
  const lowerQuery = query.toLowerCase();
  
  let q = supabase
    .from("reports")
    .select("*");

  if (filters?.type) {
    q = q.eq("type", filters.type);
  }
  if (filters?.category) {
    q = q.eq("category", filters.category);
  }
  if (filters?.status) {
    q = q.eq("status", filters.status);
  }

  const { data, error } = await q;

  if (error) throw new Error("Failed to search reports: " + error.message);

  return (data || [])
    .map(mapReportFromDB)
    .filter(
      (report) =>
        report.itemName.toLowerCase().includes(lowerQuery) ||
        report.description.toLowerCase().includes(lowerQuery)
    );
}

// ── Admin: Reports ────────────────────────────────────────────────────────────

export interface AdminReport {
  id: string;
  type: "lost" | "found";
  itemName: string;
  itemImage: string;
  category: string;
  description: string;
  location: string;
  date: string;
  contact: string;
  status: Report["status"];
  adminStatus: Report["adminStatus"];
  reporterName: string;
  reporterStudentId: string;
  reporterEmail: string;
  createdAt: string;
}

export async function getAdminReports(): Promise<AdminReport[]> {
  const { data: reportsData, error: reportsError } = await supabase
    .from("reports")
    .select("*")
    .order("created_at", { ascending: false });

  if (reportsError) throw new Error("Failed to fetch reports: " + reportsError.message);

  const reports = (reportsData || []).map(mapReportFromDB);

  const enriched = await Promise.all(
    reports.map(async (r) => {
      const { data: userData } = await supabase
        .from("users")
        .select("*")
        .eq("id", r.userId)
        .single();

      const user = userData ? mapUserFromDB(userData) : null;

      return {
        id: r.id,
        type: r.type,
        itemName: r.itemName,
        itemImage: r.image,
        category: r.category,
        description: r.description,
        location: r.location,
        date: r.date,
        contact: r.contact,
        status: r.status,
        adminStatus: r.adminStatus ?? "active",
        reporterName: user?.name ?? "Unknown",
        reporterStudentId: user?.studentId ?? "—",
        reporterEmail: user?.email ?? "—",
        createdAt: r.createdAt,
      };
    })
  );

  return enriched;
}

export async function adminReviewReport(reportId: string, approve: boolean): Promise<void> {
  const { data: reportRow, error: reportError } = await supabase
    .from("reports")
    .select("*")
    .eq("id", reportId)
    .single();

  if (reportError || !reportRow) return;

  const report = mapReportFromDB(reportRow);

  await supabase
    .from("reports")
    .update({ admin_status: approve ? "active" : "rejected" })
    .eq("id", reportId);

  if (approve) {
    // Re-run AI matching now that this report is verified
    await runMatchingForReport(report);
    
    await supabase.from("notifications").insert([
      {
        id: generateId(),
        user_id: report.userId,
        type: "announcement",
        title: "Report Verified",
        message: `Your ${report.type} item report for "${report.itemName}" has been verified by admin.`,
        time: "Just now",
        unread: true,
      },
    ]);
  } else {
    await supabase.from("notifications").insert([
      {
        id: generateId(),
        user_id: report.userId,
        type: "announcement",
        title: "Report Removed",
        message: `Your ${report.type} item report for "${report.itemName}" was removed by the admin.`,
        time: "Just now",
        unread: true,
      },
    ]);
  }
}

// ── Admin: Claims ─────────────────────────────────────────────────────────────

export interface AdminClaim {
  id: string;
  claimId: string;
  userName: string;
  userStudentId: string;
  userEmail: string;
  notes: string;
  itemName: string;
  itemImage: string;
  itemCategory: string;
  itemDescription: string;
  lostLocation: string;
  lostDate: string;
  foundLocation: string;
  foundDate: string;
  foundByName: string;
  confidence: number;
  submittedAt: string;
  status: Claim["status"];
}

export async function getAdminClaims(): Promise<AdminClaim[]> {
  const { data: claimsData, error: claimsError } = await supabase
    .from("claims")
    .select("*")
    .order("submitted_at", { ascending: false });

  if (claimsError) throw new Error("Failed to fetch claims: " + claimsError.message);

  const claims = (claimsData || []).map(mapClaimFromDB);

  const enriched = await Promise.all(
    claims.map(async (claim) => {
      const { data: matchRow } = await supabase
        .from("matches")
        .select("*")
        .eq("id", claim.matchId)
        .single();

      const { data: lostReportRow } = matchRow
        ? await supabase
            .from("reports")
            .select("*")
            .eq("id", matchRow.lost_report_id)
            .single()
        : { data: null };

      const { data: foundReportRow } = matchRow
        ? await supabase
            .from("reports")
            .select("*")
            .eq("id", matchRow.found_report_id)
            .single()
        : { data: null };

      const { data: claimantRow } = await supabase
        .from("users")
        .select("*")
        .eq("id", claim.userId)
        .single();

      const { data: finderRow } = foundReportRow
        ? await supabase
            .from("users")
            .select("*")
            .eq("id", foundReportRow.user_id)
            .single()
        : { data: null };

      const lostReport = lostReportRow ? mapReportFromDB(lostReportRow) : null;
      const foundReport = foundReportRow ? mapReportFromDB(foundReportRow) : null;
      const claimant = claimantRow ? mapUserFromDB(claimantRow) : null;
      const finder = finderRow ? mapUserFromDB(finderRow) : null;

      return {
        id: claim.id,
        claimId: "CLM-" + claim.id.slice(0, 5).toUpperCase(),
        userName: claimant?.name ?? "Unknown",
        userStudentId: claimant?.studentId ?? "—",
        userEmail: claimant?.email ?? "—",
        notes: claim.notes,
        itemName: lostReport?.itemName ?? "Unknown Item",
        itemImage: lostReport?.image ?? "📦",
        itemCategory: lostReport?.category ?? "—",
        itemDescription: lostReport?.description ?? "—",
        lostLocation: lostReport?.location ?? "—",
        lostDate: lostReport?.date ?? "—",
        foundLocation: foundReport?.location ?? "—",
        foundDate: foundReport?.date ?? "—",
        foundByName: finder?.name ?? "Unknown",
        confidence: matchRow?.confidence ?? 0,
        submittedAt: claim.submittedAt,
        status: claim.status,
      };
    })
  );

  return enriched;
}

export async function adminReviewClaim(claimId: string, approve: boolean): Promise<void> {
  const { data: claimRow, error: claimError } = await supabase
    .from("claims")
    .select("*")
    .eq("id", claimId)
    .single();

  if (claimError || !claimRow) return;

  const claim = mapClaimFromDB(claimRow);

  await supabase
    .from("claims")
    .update({ status: approve ? "approved" : "rejected" })
    .eq("id", claimId);

  const { data: matchRow } = await supabase
    .from("matches")
    .select("*")
    .eq("id", claim.matchId)
    .single();

  const { data: lostReportRow } = matchRow
    ? await supabase
        .from("reports")
        .select("*")
        .eq("id", matchRow.lost_report_id)
        .single()
    : { data: null };

  const { data: foundReportRow } = matchRow
    ? await supabase
        .from("reports")
        .select("*")
        .eq("id", matchRow.found_report_id)
        .single()
    : { data: null };

  const lostReport = lostReportRow ? mapReportFromDB(lostReportRow) : null;
  const foundReport = foundReportRow ? mapReportFromDB(foundReportRow) : null;
  const itemName = lostReport?.itemName ?? "the item";
  const finderId = foundReport?.userId;

  if (approve) {
    // Mark reports and match as claimed
    if (lostReport) {
      await supabase
        .from("reports")
        .update({ status: "claimed" })
        .eq("id", lostReport.id);
    }
    if (foundReport) {
      await supabase
        .from("reports")
        .update({ status: "claimed" })
        .eq("id", foundReport.id);
    }
    if (matchRow) {
      await supabase
        .from("matches")
        .update({ status: "claimed" })
        .eq("id", matchRow.id);
    }

    // Notify the owner
    await supabase.from("notifications").insert([
      {
        id: generateId(),
        user_id: claim.userId,
        type: "claim",
        title: "Claim Approved! 🎉",
        message: `Your claim for "${itemName}" has been approved. Please proceed to the Faculty Office to collect your item.`,
        time: "Just now",
        unread: true,
        action_path: "/claim-verification",
      },
    ]);

    // Notify the finder
    if (finderId && finderId !== claim.userId) {
      await supabase.from("notifications").insert([
        {
          id: generateId(),
          user_id: finderId,
          type: "claim",
          title: "Owner Found for Your Submission",
          message: `The owner of "${itemName}" has been verified. Please bring the item to the Faculty Office so the owner can collect it. Thank you!`,
          time: "Just now",
          unread: true,
          action_path: "/notifications",
        },
      ]);
    }
  } else {
    // Notify owner of rejection
    await supabase.from("notifications").insert([
      {
        id: generateId(),
        user_id: claim.userId,
        type: "claim",
        title: "Claim Not Approved",
        message: `Your claim for "${itemName}" was not approved. Please visit the Faculty Office with valid proof of ownership to appeal.`,
        time: "Just now",
        unread: true,
      },
    ]);
  }
}

// ── Mapping helpers ───────────────────────────────────────────────────────────

function mapUserFromDB(row: any): User {
  return {
    id: row.id,
    name: row.name,
    studentId: row.student_id,
    email: row.email,
    password: row.password,
    phone: row.phone,
    role: row.role,
    avatar: row.avatar,
    loginAt: row.login_at,
  };
}

function mapReportFromDB(row: any): Report {
  return {
    id: row.id,
    userId: row.user_id,
    type: row.type,
    itemName: row.item_name,
    category: row.category,
    description: row.description,
    location: row.location,
    date: row.date,
    contact: row.contact,
    status: row.status,
    adminStatus: row.admin_status,
    image: row.image,
    createdAt: row.created_at,
  };
}

function mapNotificationFromDB(row: any): Notification {
  return {
    id: row.id,
    userId: row.user_id,
    type: row.type,
    title: row.title,
    message: row.message,
    time: row.time,
    unread: row.unread,
    actionPath: row.action_path,
  };
}

function mapClaimFromDB(row: any): Claim {
  return {
    id: row.id,
    userId: row.user_id,
    matchId: row.match_id,
    status: row.status,
    notes: row.notes,
    submittedAt: row.submitted_at,
  };
}