export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { name, company, industry, whatsapp, monthlyLeads, source } = req.body;

    if (!name || !whatsapp) {
      return res.status(400).json({ error: "Name and WhatsApp number are required" });
    }

    const supabaseRes = await fetch(`${process.env.SUPABASE_URL}/rest/v1/website_leads`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: process.env.supabaseservice,
        Authorization: `Bearer ${process.env.supabaseservice}`,
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        name,
        company: company || "",
        industry: industry || "",
        whatsapp,
        monthly_leads: monthlyLeads || "",
        source: source || "growstackup-website",
      }),
    });

    if (!supabaseRes.ok) {
      const errText = await supabaseRes.text();
      console.error("Supabase Error:", errText);
      return res.status(500).json({ error: "Failed to save lead" });
    }

    return res.status(200).json({ success: true, message: "Lead saved successfully" });
  } catch (err) {
    console.error("Contact API Error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}
