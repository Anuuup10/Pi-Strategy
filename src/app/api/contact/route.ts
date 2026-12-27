import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

interface ContactPayload {
  name?: string;
  email?: string;
  service?: string;
  message?: string;
  website?: string; // honeypot
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function escapeHtml(str: string) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ContactPayload;

    // Honeypot check: silently accept bot submissions without sending
    if (body.website && body.website.trim().length > 0) {
      return NextResponse.json({ ok: true });
    }

    const name = (body.name ?? '').trim();
    const email = (body.email ?? '').trim();
    const service = (body.service ?? '').trim() || 'Not specified';
    const message = (body.message ?? '').trim();

    if (name.length < 2) {
      return NextResponse.json(
        { ok: false, error: 'Please enter your name.' },
        { status: 400 }
      );
    }
    if (!EMAIL_RE.test(email)) {
      return NextResponse.json(
        { ok: false, error: 'Please enter a valid email address.' },
        { status: 400 }
      );
    }
    if (message.length < 5) {
      return NextResponse.json(
        { ok: false, error: 'Please tell us a bit about your project.' },
        { status: 400 }
      );
    }

    const toEmail = process.env.CONTACT_TO_EMAIL || 'pistrategies0@gmail.com';
    const subject = `New Project Inquiry from ${name} (${service})`;
    const textContent = [
      `New inquiry from Pi Strategies website`,
      ``,
      `Name: ${name}`,
      `Email: ${email}`,
      `Service: ${service}`,
      ``,
      `Message:`,
      message,
    ].join('\n');

    const htmlContent = `
      <div style="font-family:Inter,system-ui,sans-serif;max-width:600px;margin:0 auto;padding:24px;background:#12141b;color:#ffffff;border-radius:12px;">
        <p style="margin:0 0 8px;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:#ddad95;">Pi Strategies · New Inquiry</p>
        <h2 style="margin:0 0 20px;font-size:22px;font-weight:600;color:#ffffff;">${escapeHtml(name)} wants to start a project</h2>
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          <tr><td style="padding:8px 0;color:#8c8f9a;width:110px;">Name</td><td style="padding:8px 0;color:#ffffff;">${escapeHtml(name)}</td></tr>
          <tr><td style="padding:8px 0;color:#8c8f9a;">Email</td><td style="padding:8px 0;color:#efcebe;">${escapeHtml(email)}</td></tr>
          <tr><td style="padding:8px 0;color:#8c8f9a;">Service</td><td style="padding:8px 0;color:#ffffff;">${escapeHtml(service)}</td></tr>
        </table>
        <div style="margin-top:20px;padding:16px;background:rgba(255,255,255,0.05);border-radius:8px;border:1px solid rgba(255,255,255,0.1);">
          <p style="margin:0 0 6px;font-size:12px;text-transform:uppercase;letter-spacing:1.5px;color:#8c8f9a;">Project Details</p>
          <p style="margin:0;font-size:14px;line-height:1.6;color:#ffffff;white-space:pre-wrap;">${escapeHtml(message)}</p>
        </div>
      </div>
    `;

    // Option A: SMTP via Nodemailer (Gmail App Password or custom SMTP)
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;
    if (smtpUser && smtpPass) {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: Number(process.env.SMTP_PORT || 465),
        secure: (process.env.SMTP_SECURE ?? 'true') === 'true',
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });

      await transporter.sendMail({
        from: `"Pi Strategies Website" <${smtpUser}>`,
        to: toEmail,
        replyTo: email,
        subject,
        text: textContent,
        html: htmlContent,
      });

      return NextResponse.json({ ok: true });
    }

    // Option B: Resend HTTP API
    const resendKey = process.env.RESEND_API_KEY;
    if (resendKey) {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM_EMAIL || 'Pi Strategies <onboarding@resend.dev>',
          to: [toEmail],
          reply_to: email,
          subject,
          text: textContent,
          html: htmlContent,
        }),
      });

      if (!res.ok) {
        const errText = await res.text();
        console.error('Resend API error:', errText);
        return NextResponse.json(
          { ok: false, error: 'Failed to send email via Resend.' },
          { status: 502 }
        );
      }

      return NextResponse.json({ ok: true });
    }

    return NextResponse.json(
      {
        ok: false,
        error:
          'Email backend not configured yet. Add SMTP_USER & SMTP_PASS (or RESEND_API_KEY) to .env.local.',
      },
      { status: 503 }
    );
  } catch (err) {
    console.error('Contact API error:', err);
    return NextResponse.json(
      { ok: false, error: 'Unable to send message right now. Please try WhatsApp or email directly.' },
      { status: 500 }
    );
  }
}
