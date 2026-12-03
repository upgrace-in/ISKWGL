import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const {
      phoneNumberId,
      accessToken,
      to,
      templateName = "hello_world",
      languageCode = "en_US",
      bodyParams = [],
    } = await request.json();

    const activePhoneId = phoneNumberId || process.env.META_PHONE_NUMBER_ID;
    const activeToken = accessToken || process.env.META_ACCESS_TOKEN;

    if (!activePhoneId || !activeToken || !to) {
      return NextResponse.json(
        { error: "Missing phoneNumberId, accessToken, or recipient number." },
        { status: 400 }
      );
    }

    const payload = {
      messaging_product: "whatsapp",
      to,
      type: "template",
      template: {
        name: templateName,
        language: { code: languageCode },
      },
    };

    if (bodyParams.length > 0) {
      payload.template.components = [
        {
          type: "body",
          parameters: bodyParams.map((text) => ({ type: "text", text: String(text) })),
        },
      ];
    }

    const metaRes = await fetch(
      `https://graph.facebook.com/v21.0/${activePhoneId}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${activeToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );

    const data = await metaRes.json();

    if (!metaRes.ok) {
      return NextResponse.json(
        { error: data?.error?.message || "Meta API send failed." },
        { status: metaRes.status }
      );
    }

    return NextResponse.json({
      success: true,
      messageId: data?.messages?.[0]?.id,
    });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}