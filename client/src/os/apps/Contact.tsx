import { Github, Linkedin, Mail, Phone } from "lucide-react";
import ContactForm from "@/components/ContactForm";
import { profile } from "@/data/profile";

const links = [
  { icon: Mail, label: "Email", text: profile.email, href: `mailto:${profile.email}` },
  { icon: Phone, label: "Phone", text: profile.phone, href: `tel:${profile.phone.replace(/\s/g, "")}` },
  { icon: Linkedin, label: "LinkedIn", text: "Connect professionally", href: profile.linkedin },
  { icon: Github, label: "GitHub", text: "Check out my repositories", href: profile.github },
];

export default function Contact() {
  return (
    <div className="space-y-6 p-6">
      <ul className="grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-3">
        {links.map(({ icon: Icon, label, text, href }, i) => (
          <li key={label} className="os-rise" style={{ "--i": i } as React.CSSProperties}>
            <a
              href={href}
              className="os-card flex items-center gap-3 p-4"
              {...(href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}
            >
              <Icon aria-hidden="true" className="h-5 w-5 shrink-0 text-primary" />
              <span className="min-w-0">
                <span className="block font-semibold">{label}</span>
                <span className="block break-words text-sm text-muted-foreground">{text}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
      <section className="space-y-4">
        <h3 className="text-xl font-bold">Send a Message</h3>
        <ContactForm />
      </section>
    </div>
  );
}
