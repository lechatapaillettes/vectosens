import process from "node:process";

const EMAIL_PATTERN = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const values = req.body;

  if (!values || typeof values !== "object" || Array.isArray(values)) {
    return res.status(400).json({ error: "Invalid request body" });
  }

  if (typeof values.company === "string" && values.company.trim()) {
    return res.status(200).json({ ok: true });
  }

  const name = typeof values.name === "string" ? values.name.trim() : "";
  const email = typeof values.email === "string" ? values.email.trim() : "";
  const message =
    typeof values.message === "string" ? values.message.trim() : "";

  if (
    name.length < 2 ||
    name.length > 100 ||
    !EMAIL_PATTERN.test(email) ||
    email.length > 254 ||
    !message ||
    message.length > 5000
  ) {
    return res.status(400).json({ error: "Invalid contact details" });
  }

  const { RESEND_API_KEY, CONTACT_FROM_EMAIL, CONTACT_TO_EMAIL } = process.env;

  if (!RESEND_API_KEY || !CONTACT_FROM_EMAIL || !CONTACT_TO_EMAIL) {
    console.error("Contact form email environment variables are not configured");
    return res.status(500).json({ error: "Contact form is not configured" });
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: CONTACT_FROM_EMAIL,
        to: [CONTACT_TO_EMAIL],
        reply_to: email,
        subject: "New message from the VectoSens contact form",
        text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
      }),
    });

    if (!response.ok) {
      console.error(`Resend rejected the contact email: HTTP ${response.status}`);
      return res.status(502).json({ error: "Unable to send message" });
    }

    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error("Contact email provider request failed", error);
    return res.status(502).json({ error: "Unable to send message" });
  }
}
