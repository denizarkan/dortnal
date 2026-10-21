import "server-only";
import { z } from "zod";

export const adminEmailSchema = z.string().trim().toLowerCase().pipe(z.email().max(254));

export function localRecoveryConfig() {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.ADMIN_EMAIL_FROM;
  const site = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "");
  if (!apiKey || !from || /[\r\n]/.test(from) || !["http:", "https:"].includes(site.protocol)
    || !["localhost", "127.0.0.1", "[::1]"].includes(site.hostname) || site.username || site.password) {
    throw new Error("Local recovery email is not configured");
  }
  return { apiKey, from, origin: site.origin };
}

export async function sendLocalRecoveryEmail(to: string, token: string) {
  const { apiKey, from, origin } = localRecoveryConfig();
  const link = new URL("/auth/local-recovery", origin);
  link.searchParams.set("token", token);
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from, to: [to], subject: "Dörtnal — Şifrenizi yenileyin",
      text: `Dörtnal yönetim paneli şifrenizi yenilemek için bağlantıyı açın:\n\n${link.href}\n\nBağlantı 15 dakika geçerlidir ve yalnızca bir kez kullanılabilir. Yerel panel için bu bağlantıyı sitenin çalıştığı bilgisayarda açın. Bu isteği siz yapmadıysanız bu e-postayı yok sayın.`,
    }),
    signal: AbortSignal.timeout(10_000),
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Recovery email could not be sent");
}
