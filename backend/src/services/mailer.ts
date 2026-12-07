import nodemailer from "nodemailer";
import { env } from "../config/env.js";
import { SiteSettings } from "../models/globals.js";

// SMTP in staging/production. Without SMTP_HOST (development) messages are
// printed to the console instead of being sent.
const transport = env.smtp.host
  ? nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.port === 465,
      auth: env.smtp.user ? { user: env.smtp.user, pass: env.smtp.pass } : undefined,
    })
  : null;

export async function sendMail(msg: { to: string; replyTo?: string; subject: string; text: string; html: string }) {
  if (!transport) {
    console.log(`[mail] (console, no SMTP_HOST)\nTo: ${msg.to}\nReply-To: ${msg.replyTo ?? ""}\nSubject: ${msg.subject}\n\n${msg.text}\n`);
    return;
  }
  await transport.sendMail({ from: `SGFI website <${env.smtp.from}>`, ...msg });
}

const escapeHtml = (x: string) => x.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/**
 * A short table of facts to SGFI's staff inbox (Site settings → Email recipients),
 * with a link to the record in the admin panel. Callers have already saved the
 * record, so they log a failure here rather than failing the request.
 */
export async function notifyStaff(msg: { subject: string; rows: [string, string][]; adminPath: string; replyTo?: string }) {
  const settings = (await SiteSettings.findOne({ _key: "site-settings" }).lean()) as Record<string, any> | null;
  const to = settings?.contactRecipients || env.contactTo || settings?.email;
  if (!to) return;
  const link = `${env.frontendUrl}/admin/${msg.adminPath}`;
  await sendMail({
    to,
    replyTo: msg.replyTo,
    subject: `[SGFI website] ${msg.subject}`,
    text: `${msg.rows.map(([k, x]) => `${k}: ${x}`).join("\n")}\n\nOpen in the admin panel: ${link}`,
    html: `<table>${msg.rows.map(([k, x]) => `<tr><th align="left">${escapeHtml(k)}</th><td>${escapeHtml(x)}</td></tr>`).join("")}</table><p><a href="${link}">Open in the admin panel</a></p>`,
  });
}
