import nodemailer from "nodemailer";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

// Minimal in-memory rate limit (per server instance): 5 submissions / 10 min / IP.
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60 * 1000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 5;
}

const LABELS: Record<string, string> = {
  "your-name": "Name",
  "your-email": "Email",
  "your-phone": "Phone",
  "your-interest": "Interest",
  "your-message": "Message",
  "application-role": "Position applying for",
  "linkedin-url": "LinkedIn",
  "portfolio-url": "Portfolio",
};
const MAX_RESUME = 10 * 1024 * 1024;
const RESUME_OK = /\.(pdf|docx?|DOCX?|PDF)$/;
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (limited(ip)) return NextResponse.json({ error: "Too many submissions. Please try again later." }, { status: 429 });

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "Invalid submission." }, { status: 400 });
  }
  if (String(form.get("_hp") ?? "") !== "") return NextResponse.json({ message: "Thank you for your message." }); // bot: pretend success

  const field = (k: string) => String(form.get(k) ?? "").trim().slice(0, 5000);
  const name = field("your-name");
  const email = field("your-email");
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: "Please provide your name and a valid email address." }, { status: 400 });

  const resume = form.get("your-resume");
  const hasResume = resume instanceof File && resume.size > 0;
  if (hasResume) {
    if (resume.size > MAX_RESUME) return NextResponse.json({ error: "Résumé is larger than 10 MB." }, { status: 400 });
    if (!RESUME_OK.test(resume.name)) return NextResponse.json({ error: "Résumé must be a PDF, DOC or DOCX file." }, { status: 400 });
  }
  const isApplication = form.has("your-resume");
  const rows = Object.keys(LABELS).filter((k) => field(k)).map((k) => [LABELS[k], field(k)] as const);
  const page = field("_page");
  const subject = isApplication ? `Job application from ${name}` : `Website enquiry from ${name}`;
  const text = rows.map(([l, v]) => `${l}: ${v}`).join("\n") + `\n\nSent from: ${page}`;
  const html = `<table cellpadding="6">${rows.map(([l, v]) => `<tr><td><b>${esc(l)}</b></td><td>${esc(v).replace(/\n/g, "<br>")}</td></tr>`).join("")}</table><p>Sent from: ${esc(page)}</p>`;

  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, CONTACT_TO, CONTACT_FROM } = process.env;
  if (!SMTP_HOST || !CONTACT_TO) {
    // Not configured (local/dev): log so the flow can be demonstrated without sending anything.
    console.log(`[contact] SMTP not configured; submission logged only.\n${subject}\n${text}${hasResume ? `\nResume: ${resume.name} (${resume.size} bytes)` : ""}`);
    return NextResponse.json({ message: "Thank you for your message. It has been sent." });
  }
  try {
    const transport = nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT || 587),
      secure: Number(SMTP_PORT) === 465,
      auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASS } : undefined,
    });
    await transport.sendMail({
      from: CONTACT_FROM || SMTP_USER || CONTACT_TO,
      to: CONTACT_TO,
      replyTo: `${name.replace(/[<>"]/g, "")} <${email}>`,
      subject,
      text,
      html,
      attachments: hasResume ? [{ filename: resume.name, content: Buffer.from(await resume.arrayBuffer()) }] : [],
    });
    return NextResponse.json({ message: "Thank you for your message. It has been sent." });
  } catch (err) {
    console.error("[contact] send failed", err);
    return NextResponse.json({ error: "We could not send your message right now. Please try again later." }, { status: 502 });
  }
}
