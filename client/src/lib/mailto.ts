export interface ContactMessage {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export function buildMailto(to: string, m: ContactMessage): string {
  const body = `${m.message}\n\n${m.name} <${m.email}>`.replace(/\r?\n/g, "\r\n");
  return `mailto:${to}?subject=${encodeURIComponent(m.subject)}&body=${encodeURIComponent(body)}`;
}
