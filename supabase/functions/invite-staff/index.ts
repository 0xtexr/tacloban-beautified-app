import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed." }, 405);

  const url = Deno.env.get("SUPABASE_URL") ?? "";
  const secretMap = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}");
  const secretKey = secretMap.default ?? Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  if (!url || !secretKey) return json({ error: "Secure staff invitation is not configured." }, 500);

  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  if (!token) return json({ error: "Sign in to the clinic before inviting staff." }, 401);

  const admin = createClient(url, secretKey, { auth: { autoRefreshToken: false, persistSession: false } });
  const { data: authData, error: authError } = await admin.auth.getUser(token);
  if (authError || !authData.user) return json({ error: "Your session is invalid or expired. Sign in again." }, 401);

  const { data: actor, error: actorError } = await admin.from("profiles")
    .select("role,is_active").eq("id", authData.user.id).maybeSingle();
  if (actorError || !actor?.is_active || !["owner", "manager"].includes(actor.role)) {
    return json({ error: "Only an active owner or manager can invite staff." }, 403);
  }

  let input: { full_name?: string; email?: string; role?: string };
  try { input = await req.json(); } catch { return json({ error: "Provide a valid JSON invitation request." }, 400); }
  const fullName = String(input.full_name ?? "").trim();
  const email = String(input.email ?? "").trim().toLowerCase();
  const role = String(input.role ?? "artist");
  if (fullName.length < 2 || fullName.length > 120) return json({ error: "Enter a valid staff name." }, 400);
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: "Enter a valid staff email address." }, 400);
  if (!["artist", "receptionist", "manager"].includes(role)) return json({ error: "The selected staff role is not allowed." }, 400);
  if (role === "manager" && actor.role !== "owner") return json({ error: "Only the owner can invite a manager." }, 403);
  if (email === "taclobanbeautified@gmail.com") return json({ error: "The clinic owner mailbox cannot be invited as a staff account." }, 400);

  const { data: existing, error: listError } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
  if (listError) return json({ error: "Could not verify whether that staff email already has an account." }, 500);
  if (existing.users.some((u) => (u.email ?? "").toLowerCase() === email)) {
    return json({ error: "An account already exists for this email. Ask the owner to update its access or use a different email." }, 409);
  }

  const { data: invited, error: inviteError } = await admin.auth.admin.inviteUserByEmail(email, { data: { full_name: fullName }, redirectTo: "https://iksspvdakpicadcvbpog.supabase.co/functions/v1/clinic-app" });
  if (inviteError || !invited.user) return json({ error: inviteError?.message ?? "Invitation could not be sent. Check Auth email delivery settings." }, 400);
  const { error: profileError } = await admin.from("profiles").upsert({ id: invited.user.id, full_name: fullName, email, role, is_active: true }, { onConflict: "id" });
  if (profileError) return json({ error: "Invitation was sent, but the staff profile could not be configured. Contact the clinic owner before the invitee signs in." }, 500);
  return json({ invited: true, email, full_name: fullName, role, message: "Invitation sent. The team member must accept the invitation before signing in." });
});