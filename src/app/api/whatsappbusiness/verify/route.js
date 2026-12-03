import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const { phoneNumberId, accessToken } = await request.json();

    if (!phoneNumberId || !accessToken) {
      return NextResponse.json(
        { error: "Phone Number ID and Access Token are required." },
        { status: 400 }
      );
    }

    const metaRes = await fetch(
      `https://graph.facebook.com/v21.0/${phoneNumberId}?fields=display_phone_number,verified_name,quality_rating`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      }
    );

    const data = await metaRes.json();

    if (!metaRes.ok) {
      return NextResponse.json(
        { error: data?.error?.message || "Invalid Meta credentials." },
        { status: metaRes.status }
      );
    }

    return NextResponse.json({
      connected: true,
      display_phone_number: data.display_phone_number,
      verified_name: data.verified_name,
      quality_rating: data.quality_rating,
    });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}