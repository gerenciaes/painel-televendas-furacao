// Supabase Edge Function: admin-reset-password
// Deploy: supabase functions deploy admin-reset-password
// Required secret: SUPABASE_SERVICE_ROLE_KEY (never expose it in index.html).
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const respond = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return respond(405, { error: "Método não permitido." });

  const authorization = req.headers.get("Authorization");
  if (!authorization?.startsWith("Bearer ")) {
    return respond(401, { error: "Sessão de gestor necessária." });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    return respond(500, { error: "Configuração interna incompleta." });
  }

  // Validate the caller's JWT before using any administrative credential.
  const callerClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: authData, error: authError } = await callerClient.auth.getUser();
  if (authError || !authData.user) return respond(401, { error: "Sessão inválida ou expirada." });

  // The service-role client is server-side only. It is never sent to the browser.
  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: manager, error: managerError } = await admin
    .from("profiles")
    .select("id, perfil, ativo")
    .eq("id", authData.user.id)
    .maybeSingle();

  if (managerError || !manager || manager.perfil !== "gestor" || manager.ativo !== true) {
    return respond(403, { error: "Somente a Gerência ES ativa pode redefinir senhas." });
  }

  let body: { targetUserId?: string; newPassword?: string };
  try {
    body = await req.json();
  } catch {
    return respond(400, { error: "Corpo da solicitação inválido." });
  }

  const targetUserId = body.targetUserId?.trim();
  const newPassword = body.newPassword ?? "";
  if (!targetUserId || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(targetUserId)) {
    return respond(400, { error: "Selecione um vendedor válido." });
  }
  if (targetUserId === authData.user.id) {
    return respond(400, { error: "Esta rotina é exclusiva para redefinir senhas de vendedores." });
  }
  if (newPassword.length < 12 || newPassword.length > 72) {
    return respond(400, { error: "A senha provisória deve ter entre 12 e 72 caracteres." });
  }

  const { data: targetProfile, error: targetError } = await admin
    .from("profiles")
    .select("id, perfil, ativo")
    .eq("id", targetUserId)
    .maybeSingle();

  if (targetError || !targetProfile || targetProfile.perfil !== "vendedor" || targetProfile.ativo !== true) {
    return respond(404, { error: "Vendedor ativo não encontrado." });
  }

  const { error: updateError } = await admin.auth.admin.updateUserById(targetUserId, {
    password: newPassword,
  });
  if (updateError) return respond(400, { error: "Não foi possível atualizar a senha. Verifique a política de senhas do projeto." });

  return respond(200, { success: true, message: "Senha do vendedor atualizada. Oriente-o a alterá-la após o próximo acesso." });
});
