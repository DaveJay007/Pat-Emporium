import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const ADMIN_USERNAME = "admin";
const ADMIN_PASSCODE = "PatEmporium@Sierra2025!Secure";

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const { action, username, passcode, ...params } = body;

    const isAdmin = username === ADMIN_USERNAME && passcode === ADMIN_PASSCODE;

    // Verify is just a string check — no DB needed
    if (action === "verify") {
      return jsonResponse({ valid: isAdmin }, 200);
    }

    if (!isAdmin) {
      return jsonResponse({ error: "Unauthorized" }, 403);
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceRoleKey);

    // Dashboard stats
    if (action === "stats") {
      const [productsRes, ordersRes, pendingRes, usersRes, complaintsRes] = await Promise.all([
        supabase.from("products").select("id", { count: "exact", head: true }),
        supabase.from("orders").select("id", { count: "exact", head: true }),
        supabase.from("orders").select("id", { count: "exact", head: true }).eq("status", "pending"),
        supabase.auth.admin.listUsers(),
        supabase.from("complaints").select("id", { count: "exact", head: true }).eq("status", "open"),
      ]);

      const totalRevenue = await supabase
        .from("orders")
        .select("total_amount")
        .neq("status", "cancelled");

      let revenue = 0;
      if (totalRevenue.data) {
        revenue = totalRevenue.data.reduce((sum: number, o: any) => sum + Number(o.total_amount), 0);
      }

      const trendingRes = await supabase
        .from("products")
        .select("id", { count: "exact", head: true })
        .eq("trending", true);

      return jsonResponse({
        productCount: productsRes.count ?? 0,
        orderCount: ordersRes.count ?? 0,
        pendingOrders: pendingRes.count ?? 0,
        userCount: usersRes.data?.users?.length ?? 0,
        openComplaints: complaintsRes.count ?? 0,
        trendingCount: trendingRes.count ?? 0,
        totalRevenue: revenue,
      }, 200);
    }

    // Users
    if (action === "users") {
      const { data, error } = await supabase.auth.admin.listUsers();
      if (error) return jsonResponse({ error: error.message }, 500);
      const users = (data.users || []).map((u: any) => ({
        id: u.id,
        email: u.email,
        created_at: u.created_at,
        full_name: u.user_metadata?.full_name || null,
        provider: u.app_metadata?.provider || "email",
        last_sign_in_at: u.last_sign_in_at || null,
      }));
      return jsonResponse({ users }, 200);
    }

    // Products
    if (action === "products") {
      const { data, error } = await supabase.from("products").select("*").order("created_at", { ascending: true });
      if (error) return jsonResponse({ error: error.message }, 500);
      return jsonResponse({ products: data }, 200);
    }

    if (action === "product-create") {
      const { product } = params;
      if (!product) return jsonResponse({ error: "Missing product data" }, 400);
      const { data, error } = await supabase.from("products").insert(product).select().single();
      if (error) return jsonResponse({ error: error.message }, 500);
      return jsonResponse({ product: data }, 200);
    }

    if (action === "product-update") {
      const { id, product } = params;
      if (!id || !product) return jsonResponse({ error: "Missing id or product data" }, 400);
      const { data, error } = await supabase.from("products").update(product).eq("id", id).select().single();
      if (error) return jsonResponse({ error: error.message }, 500);
      return jsonResponse({ product: data }, 200);
    }

    if (action === "product-delete") {
      const { id } = params;
      if (!id) return jsonResponse({ error: "Missing id" }, 400);
      const { error } = await supabase.from("products").delete().eq("id", id);
      if (error) return jsonResponse({ error: error.message }, 500);
      return jsonResponse({ success: true }, 200);
    }

    // Orders
    if (action === "orders") {
      const { data: orderData, error: orderError } = await supabase
        .from("orders").select("*").order("created_at", { ascending: false });
      if (orderError) return jsonResponse({ error: orderError.message }, 500);

      if (orderData && orderData.length > 0) {
        const orderIds = orderData.map((o: any) => o.id);
        const { data: itemData } = await supabase.from("order_items").select("*").in("order_id", orderIds);
        const itemsByOrder: Record<string, any[]> = {};
        if (itemData) {
          for (const item of itemData) {
            if (!itemsByOrder[item.order_id]) itemsByOrder[item.order_id] = [];
            itemsByOrder[item.order_id].push(item);
          }
        }
        return jsonResponse({ orders: orderData.map((o: any) => ({ ...o, items: itemsByOrder[o.id] ?? [] })) }, 200);
      }
      return jsonResponse({ orders: [] }, 200);
    }

    if (action === "order-status") {
      const { orderId, status } = params;
      if (!orderId || !status) return jsonResponse({ error: "Missing orderId or status" }, 400);
      const { error } = await supabase.from("orders").update({ status }).eq("id", orderId);
      if (error) return jsonResponse({ error: error.message }, 500);
      return jsonResponse({ success: true }, 200);
    }

    if (action === "verify-payment") {
      const { orderId, status } = params;
      if (!orderId || !status) return jsonResponse({ error: "Missing orderId or status" }, 400);
      const { error } = await supabase.from("orders").update({ payment_status: status }).eq("id", orderId);
      if (error) return jsonResponse({ error: error.message }, 500);
      return jsonResponse({ success: true }, 200);
    }

    // Complaints
    if (action === "complaints") {
      const { data, error } = await supabase.from("complaints").select("*").order("created_at", { ascending: false });
      if (error) return jsonResponse({ error: error.message }, 500);
      return jsonResponse({ complaints: data }, 200);
    }

    if (action === "complaint-status") {
      const { complaintId, status } = params;
      if (!complaintId || !status) return jsonResponse({ error: "Missing complaintId or status" }, 400);
      const { error } = await supabase.from("complaints").update({ status }).eq("id", complaintId);
      if (error) return jsonResponse({ error: error.message }, 500);
      return jsonResponse({ success: true }, 200);
    }

    // Receipt signed URL
    if (action === "receipt-url") {
      const { path } = params;
      if (!path) return jsonResponse({ error: "Missing path" }, 400);
      const { data, error } = await supabase.storage.from("payment-receipts").createSignedUrl(path, 3600);
      if (error) return jsonResponse({ error: error.message }, 500);
      return jsonResponse({ url: data?.signedUrl ?? null }, 200);
    }

    // Social links
    if (action === "social-links") {
      const { data, error } = await supabase.from("social_links").select("*").order("sort_order", { ascending: true });
      if (error) return jsonResponse({ error: error.message }, 500);
      return jsonResponse({ links: data }, 200);
    }

    if (action === "social-link-create") {
      const { link } = params;
      if (!link) return jsonResponse({ error: "Missing link data" }, 400);
      const { data, error } = await supabase.from("social_links").insert(link).select().single();
      if (error) return jsonResponse({ error: error.message }, 500);
      return jsonResponse({ link: data }, 200);
    }

    if (action === "social-link-update") {
      const { id, link } = params;
      if (!id || !link) return jsonResponse({ error: "Missing id or link data" }, 400);
      const { data, error } = await supabase.from("social_links").update(link).eq("id", id).select().single();
      if (error) return jsonResponse({ error: error.message }, 500);
      return jsonResponse({ link: data }, 200);
    }

    if (action === "social-link-delete") {
      const { id } = params;
      if (!id) return jsonResponse({ error: "Missing id" }, 400);
      const { error } = await supabase.from("social_links").delete().eq("id", id);
      if (error) return jsonResponse({ error: error.message }, 500);
      return jsonResponse({ success: true }, 200);
    }

    return jsonResponse({ error: "Unknown action: " + action }, 404);
  } catch (err) {
    return jsonResponse({ error: String(err) }, 500);
  }
});

function jsonResponse(data: any, status: number) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
