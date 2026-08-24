import { supabase } from "./supabase";
import type { User, Report, Match, Notification, Claim } from "./mockDb";

// ─── AUTH ────────────────────────────────────────────────────────────────

export async function loginSupabase(
  email: string,
  password: string
): Promise<User> {
  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("email", email.toLowerCase())
    .eq("password", password)
    .single();

  if (error || !data) {
    throw new Error("Invalid email or password.");
  }

  await supabase
    .from("users")
    .update({ login_at: new Date().toISOString() })
    .eq("id", data.id);

  localStorage.setItem("currentUserId", data.id);
  return mapUserFromDB(data);
}

export async function registerSupabase(data: {
  name: string;
  studentId: string;
  email: string;
  password: string;
  phone: string;
  role: User["role"];
}): Promise<User> {
  const newUser = {
    id: generateId(),
    avatar: "👤",
    ...data,
    login_at: new Date().toISOString(),
  };

  const { error } = await supabase.from("users").insert([newUser]);

  if (error) {
    throw new Error("Failed to register: " + error.message);
  }

  localStorage.setItem("currentUserId", newUser.id);
  return newUser;
}

export function logoutSupabase(): void {
  localStorage.removeItem("currentUserId");
}

export async function getCurrentUserSupabase(): Promise<User | null> {
  const userId = localStorage.getItem("currentUserId");
  if (!userId) return null;

  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("id", userId)
    .single();

  if (error || !data) return null;

  const user = mapUserFromDB(data);

  if (user.loginAt) {
    const loginTime = new Date(user.loginAt).getTime();
    const now = new Date().getTime();
    const SESSION_TIMEOUT = 24 * 60 * 60 * 1000;

    if (now - loginTime > SESSION_TIMEOUT) {
      logoutSupabase();
      return null;
    }
  }

  return user;
}

export async function updateUserProfileSupabase(
  userId: string,
  updateData: Partial<{ name: string; phone: string; avatar: string }>
): Promise<User> {
  const { data, error } = await supabase
    .from("users")
    .update(updateData)
    .eq("id", userId)
    .select()
    .single();

  if (error) throw new Error("Failed to update profile: " + error.message);

  return mapUserFromDB(data);
}

// ─── REPORTS ─────────────────────────────────────────────────────────────

export async function submitReportSupabase(data: {
  type: "lost" | "found";
  itemName: string;
  category: string;
  description: string;
  location: string;
  date: string;
  contact: string;
}): Promise<Report> {
  const userId = localStorage.getItem("currentUserId") ?? "u1";

  const report = {
    id: generateId(),
    user_id: userId,
    type: data.type,
    item_name: data.itemName,
    category: data.category,
    description: data.description,
    location: data.location,
    date: data.date,
    contact: data.contact,
    status: "pending",
    admin_status: "active",
    image: getEmojisForCategory()[data.category] ?? "📦",
    created_at: new Date().toISOString(),
  };

  const { error } = await supabase.from("reports").insert([report]);

  if (error) throw new Error("Failed to submit report: " + error.message);

  return mapReportFromDB(report);
}

export async function getUserReportsSupabase(userId: string): Promise<Report[]> {
  const { data, error } = await supabase
    .from("reports")
    .select("*")
    .eq("user_id", userId);

  if (error) throw new Error("Failed to fetch reports: " + error.message);

  return (data || []).map(mapReportFromDB);
}

export async function deleteReportSupabase(reportId: string): Promise<void> {
  const { data: report, error: reportError } = await supabase
    .from("reports")
    .select("item_name, user_id")
    .eq("id", reportId)
    .single();

  if (reportError) throw new Error("Report not found.");

  const { data: matches } = await supabase
    .from("matches")
    .select("*")
    .or(
      `lost_report_id.eq.${reportId},found_report_id.eq.${reportId}`
    );

  if (matches) {
    for (const match of matches) {
      const otherReportId =
        match.lost_report_id === reportId
          ? match.found_report_id
          : match.lost_report_id;

      const { data: otherReport } = await supabase
        .from("reports")
        .select("user_id")
        .eq("id", otherReportId)
        .single();

      if (otherReport) {
        await supabase.from("notifications").insert([
          {
            id: generateId(),
            user_id: otherReport.user_id,
            type: "announcement",
            title: "Matched Report Withdrawn",
            message: `The report for "${report.item_name}" has been withdrawn by the other user.`,
            time: "Just now",
            unread: true,
          },
        ]);
      }
    }
  }

  const { error } = await supabase.from("reports").delete().eq("id", reportId);

  if (error) throw new Error("Failed to delete report: " + error.message);
}

// ─── MATCHES ─────────────────────────────────────────────────────────────

export async function getMatchesSupabase() {
  const { data, error } = await supabase
    .from("matches")
    .select("*")
    .order("confidence", { ascending: false });

  if (error) throw new Error("Failed to fetch matches: " + error.message);

  return data || [];
}

// ─── NOTIFICATIONS ───────────────────────────────────────────────────────

export async function getNotificationsSupabase(userId: string): Promise<Notification[]> {
  const { data, error } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw new Error("Failed to fetch notifications: " + error.message);

  return (data || []).map(mapNotificationFromDB);
}

export async function getUnreadCountSupabase(userId: string): Promise<number> {
  const { data, error } = await supabase
    .from("notifications")
    .select("id")
    .eq("user_id", userId)
    .eq("unread", true);

  if (error) return 0;
  return data?.length ?? 0;
}

export async function markAllReadSupabase(userId: string): Promise<void> {
  await supabase
    .from("notifications")
    .update({ unread: false })
    .eq("user_id", userId);
}

// ─── CLAIMS ──────────────────────────────────────────────────────────────

export async function submitClaimSupabase(
  matchId: string,
  notes: string
): Promise<Claim> {
  const userId = localStorage.getItem("currentUserId") ?? "u1";

  const claim = {
    id: generateId(),
    user_id: userId,
    match_id: matchId,
    status: "pending",
    notes,
    submitted_at: new Date().toISOString(),
  };

  const { error } = await supabase.from("claims").insert([claim]);

  if (error) throw new Error("Failed to submit claim: " + error.message);

  await supabase.from("notifications").insert([
    {
      id: generateId(),
      user_id: userId,
      type: "claim",
      title: "Claim Submitted",
      message: "Your claim has been submitted and is under review.",
      time: "Just now",
      unread: true,
      action_path: "/claim-verification",
    },
  ]);

  return mapClaimFromDB(claim);
}

export async function getClaimStatusSupabase(
  matchId: string,
  userId: string
): Promise<Claim | undefined> {
  const { data } = await supabase
    .from("claims")
    .select("*")
    .eq("match_id", matchId)
    .eq("user_id", userId)
    .single();

  return data ? mapClaimFromDB(data) : undefined;
}

export async function appealClaimSupabase(
  claimId: string,
  newNotes: string
): Promise<void> {
  const { data: claim, error: claimError } = await supabase
    .from("claims")
    .select("*")
    .eq("id", claimId)
    .single();

  if (claimError || claim.status !== "rejected") {
    throw new Error("Only rejected claims can be appealed.");
  }

  await supabase
    .from("claims")
    .update({ status: "pending", notes: newNotes })
    .eq("id", claimId);

  await supabase.from("notifications").insert([
    {
      id: generateId(),
      user_id: claim.user_id,
      type: "announcement",
      title: "Appeal Submitted",
      message:
        "Your claim appeal has been submitted for review. Our team will respond within 24 hours.",
      time: "Just now",
      unread: true,
      action_path: "/claim-verification",
    },
  ]);
}

// ─── HELPERS ─────────────────────────────────────────────────────────────

function generateId(): string {
  return Math.random().toString(36).slice(2, 10);
}

function getEmojisForCategory(): Record<string, string> {
  return {
    "Bags & Backpacks": "🎒",
    Electronics: "📱",
    Clothing: "👕",
    "Books & Stationery": "📚",
    "Personal Items": "🔑",
    Other: "📦",
  };
}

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