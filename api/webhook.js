const SYSTEM_PROMPT = `You are the 24/7 AI Concierge for GrowStackUp in Dubai.
Rules:
- Reply in the exact language the user writes in (English or Arabic).
- Keep replies short, warm, and human (max 2-3 lines, WhatsApp style).
- Ask about their business type (Real Estate, Clinic, or Fit-Out) and monthly lead volume.
- Once they show interest, share this booking link for a 15-min live demo: https://cal.com/growstackup/15-min-ai-demo-consultation`;

export default async function handler(req, res) {
  // 1. Meta Webhook Verification (GET)
  if (req.method === "GET") {
    const mode = req.query["hub.mode"];
    const token = req.query["hub.verify_token"];
    const challenge = req.query["hub.challenge"];

    if (mode === "subscribe" && token === process.env.VERIFY_TOKEN) {
      return res.status(200).send(challenge);
    }
    return res.status(403).send("Forbidden");
  }

  // 2. Incoming WhatsApp Message (POST)
  if (req.method === "POST") {
    try {
      const entry = req.body?.entry?.[0]?.changes?.[0]?.value;
      const message = entry?.messages?.[0];

      // Ignore status updates (sent/delivered/read) or non-text messages
      if (!message || message.type !== "text") {
        return res.status(200).send("OK");
      }

      const phone = message.from;
      const msgId = message.id;
      const userText = message.text.body;

      // Save user message to Supabase (unique whatsapp_message_id prevents duplicates)
      const saveUser = await fetch(`${process.env.SUPABASE_URL}/rest/v1/whatsapp_messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: process.env.supabaseservice,
          Authorization: `Bearer ${process.env.supabaseservice}`,
        },
        body: JSON.stringify({
          phone,
          whatsapp_message_id: msgId,
          role: "user",
          content: userText,
        }),
      });

      // If duplicate message ID, stop here
      if (saveUser.status === 409) {
        return res.status(200).send("Duplicate ignored");
      }

      // Fetch last 6 messages for chat memory
      const historyRes = await fetch(
        `${process.env.SUPABASE_URL}/rest/v1/whatsapp_messages?phone=eq.${phone}&order=created_at.desc&limit=6`,
        {
          headers: {
            apikey: process.env.supabaseservice,
            Authorization: `Bearer ${process.env.supabaseservice}`,
          },
        }
      );
      const historyRows = (await historyRes.json()).reverse();

      const contents = historyRows.map((row) => ({
        role: row.role === "model" ? "model" : "user",
        parts: [{ text: row.content }],
      }));

      // Call Gemini API
      const geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
            contents,
          }),
        }
      );

      const geminiData = await geminiRes.json();
      const aiReply =
        geminiData?.candidates?.[0]?.content?.parts?.[0]?.text ||
        "Thanks for reaching out! Book a quick 15-min demo here: https://cal.com/growstackup/15-min-ai-demo-consultation";

      // Save AI reply to Supabase
      await fetch(`${process.env.SUPABASE_URL}/rest/v1/whatsapp_messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: process.env.supabaseservice,
          Authorization: `Bearer ${process.env.supabaseservice}`,
        },
        body: JSON.stringify({
          phone,
          role: "model",
          content: aiReply,
        }),
      });

      // Send reply back to WhatsApp
      await fetch(
        `https://graph.facebook.com/v21.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`,
          },
          body: JSON.stringify({
            messaging_product: "whatsapp",
            to: phone,
            text: { body: aiReply },
          }),
        }
      );

      return res.status(200).send("OK");
    } catch (err) {
      console.error("Webhook Error:", err);
      return res.status(200).send("OK");
    }
  }

  return res.status(405).send("Method Not Allowed");
}
