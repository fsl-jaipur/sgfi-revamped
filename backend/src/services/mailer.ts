import nodemailer from "nodemailer";
import { env } from "../config/env.js";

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
