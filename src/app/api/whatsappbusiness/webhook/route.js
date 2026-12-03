import { NextResponse } from "next/server";

// Meta Webhook Verification (GET)
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  const expectedToken =
    process.env.META_WEBHOOK_VERIFY_TOKEN || "iskcon_warangal_verify_2026";

  if (mode === "subscribe" && token === expectedToken) {
    return new Response(challenge, { status: 200 });
  }

  return new Response("Forbidden", { status: 403 });
}

// Meta Delivery Statuses & Incoming Replies (POST)
export async function POST(request) {
  try {
    const body = await request.json();

    const entries = body?.entry || [];
    for (const entry of entries) {
      for (const change of entry?.changes || []) {
        const value = change?.value;

        // Status updates: sent, delivered, read, failed
        if (value?.statuses) {
          for (const status of value.statuses) {
            console.log("[WA Status]", {
              id: status.id,
              recipient: status.recipient_id,
              status: status.status,
              errors: status.errors,
            });
          }
        }

        // Incoming messages (e.g., devotee replies "STOP")
        if (value?.messages) {
          for (const msg of value.messages) {
            console.log("[WA Incoming]", {
              from: msg.from,
              text: msg.text?.body,
            });
          }
        }
      }
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}