import { supabase, SUPA_URL, SUPA_KEY } from "./supabase";
import type { AppState } from "@/state/WizardContext";

async function getAccessToken(): Promise<string | null> {
  const { data } = await supabase.auth.getSession();
  return data?.session?.access_token || null;
}

export async function saveToCloud(userId: string, state: AppState): Promise<boolean> {
  const token = await getAccessToken();
  if (!token) return false;
  const res = await fetch(`${SUPA_URL}/rest/v1/user_plans?on_conflict=user_id`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: SUPA_KEY,
      Authorization: `Bearer ${token}`,
      Prefer: "resolution=merge-duplicates,return=minimal",
    },
    body: JSON.stringify({
      user_id: userId,
      data: state,
      updated_at: new Date().toISOString(),
    }),
  });
  return res.ok;
}

export async function loadFromCloud(userId: string): Promise<AppState | null> {
  const token = await getAccessToken();
  if (!token) return null;
  const res = await fetch(
    `${SUPA_URL}/rest/v1/user_plans?user_id=eq.${userId}&select=data&limit=1`,
    {
      headers: {
        apikey: SUPA_KEY,
        Authorization: `Bearer ${token}`,
      },
    },
  );
  if (!res.ok) return null;
  const rows = (await res.json()) as { data: AppState }[];
  return rows.length > 0 ? rows[0].data : null;
}
