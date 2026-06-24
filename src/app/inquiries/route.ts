import { NextResponse } from "next/server";
import { z } from "zod";
import { apiError, escapeHtml, requireSeeker, sendEmail } from "@/lib/api/server";
import { getSupabaseAdmin } from "@/lib/supabase/server";

const schema = z.object({ listingId: z.string().uuid(), type: z.enum(["visit", "contact"]), message: z.string().max(4000).optional(), preferredAt: z.string().datetime({ offset: true }).optional() });

export async function POST(request: Request) {
  const auth = await requireSeeker(request);
  if (!auth.ok) return auth.response;
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return apiError("Invalid inquiry details", 422);
  const admin = getSupabaseAdmin();
  const listing = await admin.from("pg_listings").select("id,name,owner_id,status").eq("id", parsed.data.listingId).eq("status", "published").maybeSingle();
  if (listing.error) return apiError(listing.error.message, 500);
  if (!listing.data) return apiError("Listing not found or not published", 404);
  const owner = await admin.from("pg_owners").select("id,email,full_name,contact_phone").eq("id", listing.data.owner_id).maybeSingle();
  if (owner.error) return apiError(owner.error.message, 500);
  if (!owner.data) return apiError("Owner not found", 404);
  const inserted = await admin.from("listing_inquiries").insert({ listing_id: parsed.data.listingId, seeker_id: auth.seeker.id, type: parsed.data.type, message: parsed.data.message ?? null, preferred_at: parsed.data.preferredAt ?? null }).select("id").single();
  if (inserted.error || !inserted.data) return apiError(inserted.error?.message ?? "Could not save inquiry", 502);
  let emailsSent = false;
  try {
    const siteUrl = (process.env.PUBLIC_SITE_URL || new URL(request.url).origin).replace(/\/$/, "");
    const label = parsed.data.type === "visit" ? "visit request" : "contact request";
    const ownerSent = await sendEmail({ to: owner.data.email, subject: `[StayNest] ${label} — ${listing.data.name}`, html: `<h2>New ${label}</h2><p><strong>From:</strong> ${escapeHtml(auth.seeker.full_name?.trim() || "A seeker")} &lt;${escapeHtml(auth.seeker.email)}&gt;</p>${parsed.data.message ? `<p>${escapeHtml(parsed.data.message)}</p>` : ""}` });
    const seekerSent = await sendEmail({ to: auth.seeker.email, subject: `[StayNest] Owner contact details — ${listing.data.name}`, html: `<h2>Your inquiry was sent</h2><p><strong>Owner:</strong> ${escapeHtml(owner.data.full_name?.trim() || "Property owner")}</p><p><strong>Email:</strong> ${escapeHtml(owner.data.email)}</p><p><strong>Phone:</strong> ${escapeHtml(owner.data.contact_phone?.trim() || "Not provided")}</p><p><a href="${escapeHtml(`${siteUrl}/pg/${parsed.data.listingId}`)}">View listing</a></p>` });
    emailsSent = ownerSent && seekerSent;
  } catch {
    return apiError("Inquiry was saved but emails could not be sent.", 502);
  }
  return NextResponse.json({ id: inserted.data.id, emailsSent });
}
