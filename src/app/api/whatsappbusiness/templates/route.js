import { NextResponse } from "next/server";

// GET: Fetch message templates from Meta for a WABA ID
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const wabaId = searchParams.get("wabaId") || process.env.META_WABA_ID;
    const accessToken =
      request.headers.get("x-meta-token") || process.env.META_ACCESS_TOKEN;

    if (!wabaId || !accessToken) {
      return NextResponse.json(
        { error: "WABA ID and Access Token are required to sync templates." },
        { status: 400 }
      );
    }

    const metaRes = await fetch(
      `https://graph.facebook.com/v21.0/${wabaId}/message_templates?limit=50`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      }
    );

    const data = await metaRes.json();

    if (!metaRes.ok) {
      return NextResponse.json(
        { error: data?.error?.message || "Failed to fetch templates from Meta." },
        { status: metaRes.status }
      );
    }

    return NextResponse.json({
      templates: data.data || [],
    });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST: Submit a new message template to Meta for approval
export async function POST(request) {
  try {
    const {
      wabaId,
      accessToken,
      name,
      category = "UTILITY",
      language = "en_US",
      bodyText,
      footerText,
    } = await request.json();

    const activeWabaId = wabaId || process.env.META_WABA_ID;
    const activeToken = accessToken || process.env.META_ACCESS_TOKEN;

    if (!activeWabaId || !activeToken || !name || !bodyText) {
      return NextResponse.json(
        { error: "WABA ID, Access Token, template name, and body text are required." },
        { status: 400 }
      );
    }

    const components = [
      {
        type: "BODY",
        text: bodyText,
      },
    ];

    if (footerText && footerText.trim()) {
      components.push({
        type: "FOOTER",
        text: footerText.trim(),
      });
    }

    const metaRes = await fetch(
      `https://graph.facebook.com/v21.0/${activeWabaId}/message_templates`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${activeToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.toLowerCase().replace(/[^a-z0-9_]/g, "_"),
          category,
          language,
          components,
        }),
      }
    );

    const data = await metaRes.json();

    if (!metaRes.ok) {
      return NextResponse.json(
        { error: data?.error?.message || "Failed to create template on Meta." },
        { status: metaRes.status }
      );
    }

    return NextResponse.json({
      success: true,
      id: data.id,
      status: data.status,
      category: data.category,
    });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}