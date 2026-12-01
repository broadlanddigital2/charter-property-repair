// Website enquiry form -> SendGrid email to Charter.
//   POST /functions/v1/send-enquiry  (JSON: name, email, phone, postcode, type, reference, message, page, company)
// Public endpoint (no login). Protected by a honeypot field, validation and a
// per-IP rate limit. Every submission is logged in private.enquiries first.
// Captcha: Cloudflare Turnstile, verified with the TURNSTILE_SECRET_KEY secret.
// Secret: SENDGRID_API_KEY. Settings (app_config): ENQUIRY_TO, ENQUIRY_COPY (bcc reference copy),
// ENQUIRY_FROM, ENQUIRY_FROM_NAME, ENQUIRY_REPLY_TO (reply address on the customer confirmation).
// The customer also gets a confirmation email with a copy of their enquiry.
import { config, corsHeaders, json, serviceClient } from "../_shared/http.ts";

const LIMITS = { name: 120, email: 200, phone: 40, postcode: 15, address: 300, type: 60, reference: 80, message: 2500, page: 200 };
const MAX_PER_HOUR = 5;

async function captchaOk(token: string, ip: string): Promise<boolean> {
  if (!token) return false;
  const secret = Deno.env.get("TURNSTILE_SECRET_KEY");
  if (!secret) {
    // Not configured yet: accept, but say so in the logs (the widget token is still required).
    console.warn("send-enquiry: TURNSTILE_SECRET_KEY not set, captcha not verified");
    return true;
  }
  const form = new FormData();
  form.append("secret", secret);
  form.append("response", token);
  if (ip) form.append("remoteip", ip);
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: form });
    const out = await res.json();
    return Boolean(out.success);
  } catch {
    return false;
  }
}

const clean = (v: unknown, max: number) => String(v ?? "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, max);
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

async function sha256(s: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ detail: "Method not allowed" }, 405);

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return json({ detail: "Invalid request" }, 400);
  }

  // Honeypot: real visitors never fill the hidden "company" field.
  if (clean(body.company, 200)) return json({ ok: true });

  const f = {
    name: clean(body.name, LIMITS.name),
    email: clean(body.email, LIMITS.email).toLowerCase(),
    phone: clean(body.phone, LIMITS.phone),
    postcode: clean(body.postcode, LIMITS.postcode).toUpperCase(),
    address: clean(body.address, LIMITS.address),
    type: clean(body.type, LIMITS.type) || "General enquiry",
    reference: clean(body.reference, LIMITS.reference),
    message: clean(body.message, LIMITS.message),
    page: clean(body.page, LIMITS.page),
  };
  if (!f.name || !f.message) return json({ detail: "Please add your name and a message." }, 422);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) return json({ detail: "Please check your email address." }, 422);

  const admin = serviceClient();
  const ip = (req.headers.get("cf-connecting-ip") ?? req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim();
  if (!(await captchaOk(clean(body["cf-turnstile-response"], 4096), ip))) {
    return json({ detail: "Please complete the security check and try again." }, 403);
  }
  const ipHash = ip ? await sha256(ip + (Deno.env.get("SUPABASE_URL") ?? "")) : null;

  const { data: id, error: insErr } = await admin.rpc("enquiry_log", {
    p_name: f.name, p_email: f.email, p_phone: f.phone, p_postcode: f.postcode, p_type: f.type,
    p_reference: f.reference, p_message: f.message, p_page: f.page, p_ip_hash: ipHash, p_max_per_hour: MAX_PER_HOUR,
    p_address: f.address,
  });
  if (insErr) return json({ detail: "We couldn't send your enquiry. Please call 01603 944 080." }, 500);
  if (!id) return json({ detail: "Too many enquiries from this connection. Please call 01603 944 080." }, 429);

  const apiKey = Deno.env.get("SENDGRID_API_KEY");
  const to = (await config(admin, "ENQUIRY_TO")) ?? "mail@charterpropertyrepairs.co.uk";
  const copy = (await config(admin, "ENQUIRY_COPY")) ?? "";
  const from = (await config(admin, "ENQUIRY_FROM")) ?? "noreply@charterpropertyrepairs.co.uk";
  const fromName = (await config(admin, "ENQUIRY_FROM_NAME")) ?? "Charter Property Repairs website";
  const replyTo = (await config(admin, "ENQUIRY_REPLY_TO")) ?? "mail@charterpropertyrepairs.co.uk";

  const rows: [string, string][] = [
    ["Name", f.name], ["Email", f.email], ["Phone", f.phone], ["Property address", f.address], ["Postcode", f.postcode],
    ["Enquiry type", f.type], ["Claim / job reference", f.reference],
  ];
  const filled = rows.filter(([, v]) => v);
  const detailsText = filled.map(([k, v]) => `${k}: ${v}`).join("\n") + `\n\nMessage:\n${f.message}\n`;
  const detailsHtml =
    `<table style="border-collapse:collapse;width:100%;font-size:14px">` +
    filled.map(([k, v]) =>
      `<tr><td style="padding:6px 12px 6px 0;color:#625c68;white-space:nowrap;vertical-align:top">${esc(k)}</td><td style="padding:6px 0">${esc(v)}</td></tr>`).join("") +
    `</table><p style="margin:16px 0 6px;color:#625c68;font-size:14px">Message</p>` +
    `<p style="white-space:pre-wrap;margin:0;padding:14px 16px;background:#f4f0f7;border-radius:8px">${esc(f.message)}</p>`;
  const wrap = (inner: string) =>
    `<div style="font-family:Arial,Helvetica,sans-serif;color:#29232f;max-width:600px;margin:0 auto;line-height:1.55">${inner}` +
    `<hr style="border:0;border-top:1px solid #e3dce9;margin:28px 0 14px"><p style="color:#625c68;font-size:12px;margin:0">` +
    `Charter Property Repairs · Technova House, Technova Court, Earl Road, Rackheath, Norwich NR13 6NT · 01603 944 080</p></div>`;

  // 1. Enquiry to Charter (plus a reference copy), reply goes to the customer.
  const notice = {
    personalizations: [{
      to: [{ email: to }],
      ...(copy && copy.toLowerCase() !== to.toLowerCase() ? { bcc: [{ email: copy }] } : {}),
    }],
    from: { email: from, name: fromName },
    reply_to: { email: f.email, name: f.name },
    subject: `Website enquiry – ${f.type} – ${f.name}`,
    content: [
      { type: "text/plain", value: `New website enquiry (sent from ${f.page || "the website"})\n\n${detailsText}` },
      { type: "text/html", value: wrap(`<h2 style="color:#662d91;margin:0 0 6px">New website enquiry</h2><p style="margin:0 0 18px;color:#625c68;font-size:13px">Sent from ${esc(f.page || "the website")}. Reply to this email to answer ${esc(f.name)} directly.</p>${detailsHtml}`) },
    ],
  };

  // 2. Confirmation to the customer with a copy of what they sent.
  const first = f.name.split(/\s+/)[0];
  const ackText =
    `Dear ${first},\n\nThank you for contacting Charter Property Repairs. We've received your enquiry and a member of our team will be in touch within 24 hours.\n\n` +
    `If your property is unsafe or open to the weather, please call us now on 01603 944 080. If anyone is in immediate danger, call 999.\n\n` +
    `For your records, here is a copy of your enquiry:\n\n${detailsText}\n` +
    `Kind regards,\nThe Charter Property Repairs team\n01603 944 080 · mail@charterpropertyrepairs.co.uk\n`;
  const ackHtml = wrap(
    `<h2 style="color:#662d91;margin:0 0 16px">Thank you for your enquiry</h2>` +
    `<p>Dear ${esc(first)},</p>` +
    `<p>Thank you for contacting Charter Property Repairs. We’ve received your enquiry and a member of our team will be in touch <strong>within 24 hours</strong>.</p>` +
    `<p style="padding:12px 16px;border-left:4px solid #662d91;background:#faf9fc">If your property is unsafe or open to the weather, please call us now on <a href="tel:01603944080" style="color:#662d91;font-weight:bold">01603 944 080</a>. If anyone is in immediate danger, call 999.</p>` +
    `<p style="margin:24px 0 10px;font-weight:bold">For your records, here is a copy of your enquiry:</p>${detailsHtml}` +
    `<p style="margin-top:24px">Kind regards,<br>The Charter Property Repairs team<br>` +
    `<a href="tel:01603944080" style="color:#662d91">01603 944 080</a> · <a href="mailto:mail@charterpropertyrepairs.co.uk" style="color:#662d91">mail@charterpropertyrepairs.co.uk</a></p>`);
  const ack = {
    personalizations: [{ to: [{ email: f.email, name: f.name }] }],
    from: { email: from, name: "Charter Property Repairs" },
    reply_to: { email: replyTo, name: "Charter Property Repairs" },
    subject: "Thank you for contacting Charter Property Repairs",
    content: [{ type: "text/plain", value: ackText }, { type: "text/html", value: ackHtml }],
  };

  const send = async (msg: Record<string, unknown>): Promise<string | null> => {
    const res = await fetch("https://api.sendgrid.com/v3/mail/send", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ ...msg, tracking_settings: { click_tracking: { enable: false }, open_tracking: { enable: false } } }),
    });
    return res.ok ? null : `SendGrid ${res.status}: ${(await res.text()).slice(0, 400)}`;
  };

  let status = "sent";
  let error: string | null = null;
  if (!apiKey) {
    status = "failed";
    error = "SENDGRID_API_KEY not set";
  } else {
    error = await send(notice);
    if (error) status = "failed";
    else {
      const ackErr = await send(ack);   // the enquiry has reached Charter; a failed confirmation is only logged
      if (ackErr) error = `Confirmation to customer failed: ${ackErr}`;
    }
  }

  await admin.rpc("enquiry_set_status", { p_id: id, p_status: status, p_error: error });
  if (status !== "sent") {
    console.error("send-enquiry failed", id, error);
    return json({ detail: "We couldn't send your enquiry just now. Please call 01603 944 080 or email mail@charterpropertyrepairs.co.uk." }, 502);
  }
  return json({ ok: true });
});
