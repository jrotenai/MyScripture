// Accounts on the public site: sign in with an emailed link (Supabase Auth) and keep
// profiles and libraries in the account. Not used inside Claude, which has its own storage.
import { SUPABASE } from "./config.js";

const LIB = "vendor/supabase-2.120.1.js";
let client = null, session = null;
const subs = new Set();

export const available = () => !!(SUPABASE.url && SUPABASE.key) && !window.claude?.use;
export const user = () => session?.user || null;
export const onAuth = (f) => { subs.add(f); return () => subs.delete(f); };

function loadLib() {
  if (window.supabase?.createClient) return Promise.resolve(window.supabase);
  return new Promise((ok, bad) => {
    const s = document.createElement("script"); s.src = LIB; s.async = true;
    s.onload = () => (window.supabase?.createClient ? ok(window.supabase) : bad(new Error("Sign-in library failed to load")));
    s.onerror = () => bad(new Error("Sign-in library failed to load"));
    document.head.append(s);
  });
}

// Start auth. Returns the signed-in user, or null. Also finishes a confirmation or password-reset link the person just opened.
export async function init() {
  if (!available()) return null;
  const lib = await loadLib();
  // The link from the email returns with tokens in the address (#access_token=… or ?code=…);
  // the client reads them, then we tidy the address so the app's own routes are unaffected.
  const fromLink = /access_token=|[?&]code=|error_description=/.test(location.href);
  init.recovery = /type=recovery/.test(location.href); // arrived from a "reset your password" email
  const linkError = /error_description=([^&]+)/.exec(location.href)?.[1];
  client = lib.createClient(SUPABASE.url, SUPABASE.key, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: "scripture.auth" },
  });
  const { data } = await client.auth.getSession();
  session = data.session;
  if (fromLink) history.replaceState(null, "", location.pathname + (session ? "#home" : "#profiles"));
  client.auth.onAuthStateChange((_ev, s) => {
    const before = session?.user?.id; session = s;
    if (before !== s?.user?.id) subs.forEach((f) => { try { f(s?.user || null); } catch (e) { console.error(e); } });
  });
  if (linkError) init.linkError = decodeURIComponent(linkError.replace(/\+/g, " "));
  return session?.user || null;
}

// ---- email + password
const here = () => location.origin + location.pathname;
function friendly(error) {
  const m = String(error?.message || error || "");
  if (/invalid login credentials/i.test(m)) return "That email and password don’t match. Check them and try again.";
  if (/already registered|already exists/i.test(m)) return "An account with this email already exists. Sign in instead.";
  if (/email not confirmed/i.test(m)) return "Please confirm your email address first. Check your inbox for the confirmation email.";
  if (/email rate limit|over_email_send/i.test(m)) return "We couldn’t send an email right now because the hourly email limit was reached. Please try again in an hour.";
  if (/security purposes/i.test(m)) return "Please wait a minute before trying again.";
  if (/rate|too many/i.test(m)) return "Too many attempts. Please wait a few minutes and try again.";
  if (/password/i.test(m) && /(weak|short|at least|characters)/i.test(m)) return "Please choose a longer password (at least 8 characters).";
  if (/fetch|network/i.test(m)) return "Couldn’t reach the server. Check your connection and try again.";
  return m || "Something went wrong. Please try again.";
}
const need = () => { if (!client) throw new Error("Accounts aren’t available right now."); };
export async function signIn(email, password) {
  need(); const { error } = await client.auth.signInWithPassword({ email, password }); if (error) throw new Error(friendly(error));
}
// Returns { confirm: true } when the project asks new users to confirm their email first.
export async function signUp(email, password) {
  need();
  const { data, error } = await client.auth.signUp({ email, password, options: { emailRedirectTo: here() } });
  if (error) throw new Error(friendly(error));
  // Supabase answers an existing, confirmed address with an empty identities list instead of an error
  if (data.user && Array.isArray(data.user.identities) && !data.user.identities.length) throw new Error(friendly("already registered"));
  return { confirm: !data.session };
}
export async function sendReset(email) {
  need(); const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo: here() }); if (error) throw new Error(friendly(error));
}
export async function setPassword(password) {
  need(); const { error } = await client.auth.updateUser({ password }); if (error) throw new Error(friendly(error));
}
export async function signOut() { if (client) await client.auth.signOut(); }

// Storage adapter for store.js: profiles in reader_profiles, library items in library_items.
export function adapter() {
  const uid = session?.user?.id; if (!uid) return null;
  const all = async (q) => { // page through results (the API returns at most 1000 rows at a time)
    const out = []; for (let from = 0; ; from += 1000) { const { data, error } = await q().range(from, from + 999); if (error) throw error; out.push(...data); if (data.length < 1000) return out; }
  };
  return {
    kind: "account", uid,
    async load() {
      const [ps, items] = await Promise.all([
        all(() => client.from("reader_profiles").select("id,name,color,photo,sort,created_at,updated_at").order("sort")),
        all(() => client.from("library_items").select("profile_id,item_id,data").order("item_id")),
      ]);
      return {
        profiles: ps.map((p) => ({ id: p.id, name: p.name, color: p.color, ...(p.photo ? { photo: p.photo } : {}), t: Date.parse(p.created_at), u: Date.parse(p.updated_at) })),
        items: items.map((r) => ({ ...r.data, id: r.item_id, _p: r.profile_id })),
      };
    },
    async putReg(list) {
      if (!list.length) return;
      const rows = list.map((p, i) => ({ user_id: uid, id: p.id, name: p.name, color: p.color || null, photo: p.photo || null, sort: i, updated_at: new Date(p.u || p.t || Date.now()).toISOString() }));
      const { error } = await client.from("reader_profiles").upsert(rows, { onConflict: "user_id,id" }); if (error) throw error;
    },
    async putItem(p, id, v) {
      const { error } = await client.from("library_items").upsert({ user_id: uid, profile_id: p, item_id: id, data: v, updated_at: new Date().toISOString() }, { onConflict: "user_id,profile_id,item_id" });
      if (error) throw error;
    },
    async delItem(p, id) { const { error } = await client.from("library_items").delete().match({ user_id: uid, profile_id: p, item_id: id }); if (error) throw error; },
    async delProfile(p) { const { error } = await client.from("reader_profiles").delete().match({ user_id: uid, id: p }); if (error) throw error; }, // items go with it (on delete cascade)
  };
}

// ---- group chat (one open room for everyone signed in)
const CHAT_COLS = "id,user_id,author_name,author_color,body,created_at";
export async function chatHistory(limit = 100) {
  const { data, error } = await client.from("chat_messages").select(CHAT_COLS).order("created_at", { ascending: false }).limit(limit);
  if (error) throw error; return data.reverse();
}
export async function chatPost(name, color, body) {
  const { data, error } = await client.from("chat_messages").insert({ author_name: name, author_color: color || null, body }).select(CHAT_COLS).single();
  if (error) throw new Error(/too quickly/.test(error.message) ? "You’re posting too quickly. Please wait a moment." : error.message);
  return data;
}
export async function chatDelete(id) { const { error } = await client.from("chat_messages").delete().eq("id", id); if (error) throw error; }
// live updates: onInsert(row), onDelete(id). Returns an unsubscribe function.
export function chatSubscribe(onInsert, onDelete) {
  const ch = client.channel("group-chat")
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "chat_messages" }, (p) => onInsert(p.new))
    .on("postgres_changes", { event: "DELETE", schema: "public", table: "chat_messages" }, (p) => onDelete(p.old?.id))
    .subscribe();
  return () => client.removeChannel(ch);
}
