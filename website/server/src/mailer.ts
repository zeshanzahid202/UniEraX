// Zero-dependency SMTP mailer for contact-form and meeting-booking emails.
// Configured exclusively via .env (SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS,
// SMTP_FROM). Never hardcodes secrets or falls back to fake "sent" statuses.

import * as net from "node:net";
import * as tls from "node:tls";

export interface EmailSendResult {
  ok: boolean;
  configured: boolean;
  reason: string;
}

function encodeBase64(str: string): string {
  return Buffer.from(str, "utf8").toString("base64");
}

function sanitizeHeader(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

async function readSmtpResponse(
  socket: net.Socket | tls.TLSSocket,
): Promise<{ code: number; text: string }> {
  return new Promise((resolve, reject) => {
    let buffer = "";
    const onData = (chunk: Buffer) => {
      buffer += chunk.toString("utf8");
      const lines = buffer.split(/\r?\n/);
      // Multi-line SMTP responses have '-' after the 3-digit code; the final line has ' '.
      for (let i = lines.length - 1; i >= 0; i--) {
        const line = lines[i];
        if (line && /^\d{3} /.test(line)) {
          cleanup();
          resolve({ code: Number(line.slice(0, 3)), text: buffer.trim() });
          return;
        }
      }
    };
    const onError = (err: Error) => {
      cleanup();
      reject(err);
    };
    const onClose = () => {
      cleanup();
      reject(new Error("SMTP connection closed unexpectedly."));
    };
    const cleanup = () => {
      socket.off("data", onData);
      socket.off("error", onError);
      socket.off("close", onClose);
    };
    socket.on("data", onData);
    socket.on("error", onError);
    socket.on("close", onClose);
  });
}

async function sendCmd(
  socket: net.Socket | tls.TLSSocket,
  cmd: string,
  expectedCodes: number[],
): Promise<void> {
  socket.write(`${cmd}\r\n`);
  const res = await readSmtpResponse(socket);
  if (!expectedCodes.includes(res.code)) {
    throw new Error(`SMTP ${cmd.split(" ")[0]} failed (${res.code}): ${res.text}`);
  }
}

export async function sendFounderEmail(opts: {
  to: string;
  replyTo: string;
  subject: string;
  body: string;
}): Promise<EmailSendResult> {
  const host = process.env.SMTP_HOST?.trim() ?? "";
  const port = Number(process.env.SMTP_PORT?.trim() || "465");
  const user = process.env.SMTP_USER?.trim() ?? "";
  const pass = process.env.SMTP_PASS?.trim() ?? "";
  const from = process.env.SMTP_FROM?.trim() || user;

  if (!host || !user || !pass) {
    return {
      ok: false,
      configured: false,
      reason: "SMTP environment variables (SMTP_HOST, SMTP_USER, SMTP_PASS) are not configured in .env.",
    };
  }

  let socket: net.Socket | tls.TLSSocket | null = null;
  try {
    const useImplicitTls = port === 465;
    if (useImplicitTls) {
      socket = await new Promise<tls.TLSSocket>((resolve, reject) => {
        const s = tls.connect({ host, port, servername: host }, () => resolve(s));
        s.once("error", reject);
      });
    } else {
      const plain = await new Promise<net.Socket>((resolve, reject) => {
        const s = net.connect({ host, port }, () => resolve(s));
        s.once("error", reject);
      });
      socket = plain;
    }

    const greeting = await readSmtpResponse(socket);
    if (greeting.code !== 220) {
      throw new Error(`Unexpected SMTP greeting (${greeting.code}): ${greeting.text}`);
    }

    await sendCmd(socket, "EHLO unierax.local", [250]);

    if (!useImplicitTls) {
      await sendCmd(socket, "STARTTLS", [220]);
      socket = await new Promise<tls.TLSSocket>((resolve, reject) => {
        const upgraded = tls.connect(
          { socket: socket as net.Socket, servername: host },
          () => resolve(upgraded),
        );
        upgraded.once("error", reject);
      });
      await sendCmd(socket, "EHLO unierax.local", [250]);
    }

    await sendCmd(socket, "AUTH LOGIN", [334]);
    await sendCmd(socket, encodeBase64(user), [334]);
    await sendCmd(socket, encodeBase64(pass), [235]);

    await sendCmd(socket, `MAIL FROM:<${sanitizeHeader(from)}>`, [250]);
    await sendCmd(socket, `RCPT TO:<${sanitizeHeader(opts.to)}>`, [250, 251]);
    await sendCmd(socket, "DATA", [354]);

    const message = [
      `From: UniEraX Website <${sanitizeHeader(from)}>`,
      `To: <${sanitizeHeader(opts.to)}>`,
      `Reply-To: <${sanitizeHeader(opts.replyTo)}>`,
      `Subject: ${sanitizeHeader(opts.subject)}`,
      `Date: ${new Date().toUTCString()}`,
      "MIME-Version: 1.0",
      "Content-Type: text/plain; charset=UTF-8",
      "",
      opts.body.replace(/\r?\n/g, "\r\n").replace(/^\./gm, ".."),
      ".",
    ].join("\r\n");

    await sendCmd(socket, message, [250]);
    await sendCmd(socket, "QUIT", [221]).catch(() => undefined);
    socket.destroy();
    return { ok: true, configured: true, reason: "" };
  } catch (err) {
    socket?.destroy();
    return {
      ok: false,
      configured: true,
      reason: err instanceof Error ? err.message : "SMTP delivery failed",
    };
  }
}
