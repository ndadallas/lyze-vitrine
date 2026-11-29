// Mail à Lyze via l'API HTTP de Resend (pas de dépendance).
// Variables : RESEND_API_KEY (sans elle : rien n'est envoyé), CONTACT_TO, CONTACT_FROM (expéditeur d'un domaine vérifié chez Resend).
export async function mailLyze(sujet: string, texte: string, replyTo?: string): Promise<boolean> {
  const cle = process.env.RESEND_API_KEY;
  if (!cle) return false;
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${cle}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM || "Site Lyze <onboarding@resend.dev>",
      to: [process.env.CONTACT_TO || "contact@lyzeconciergerie.com"],
      ...(replyTo ? { reply_to: replyTo } : {}),
      subject: sujet.slice(0, 150),
      text: texte,
    }),
  }).catch(() => null);
  if (!r?.ok) console.error("Mail : échec de l'envoi Resend", r?.status, await r?.text().catch(() => ""));
  return !!r?.ok;
}
