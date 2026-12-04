import { useState, type ChangeEvent, type FormEvent } from "react";
import { toast } from "sonner";
import { Instagram, Mail, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Eyebrow, Reveal } from "@/components/Reveal";

const MAIL = "ryuga.aerospace@gmail.com";
const TIMEOUT_MS = 20000; // the free-tier backend can be asleep; do not leave "Sending…" hanging
const ENDPOINT = "https://ryuga-astro-nexus-1.onrender.com/api/contact";

const intents = ["Build something with us", "Hire an engineer", "Sponsorship", "Just a question"];

const fields = [
  { key: "name", label: "Name", type: "text", autoComplete: "name" },
  { key: "email", label: "Email", type: "email", autoComplete: "email" },
  { key: "subject", label: "Subject", type: "text", autoComplete: "off" },
] as const;

const inputClass = "rounded-xl border-white/10 bg-white/5 focus-visible:ring-offset-0";

const Contact = () => {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  const [trap, setTrap] = useState("");

  const set =
    (key: keyof typeof form) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (trap) return; // honeypot: real visitors never see or fill this field
    setLoading(true);
    setFailed(null);
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
        signal: ctl.signal,
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Message sent", { description: "We'll get back to you soon." });
        setForm({ name: "", email: "", subject: "", message: "" });
      } else {
        setFailed(data.message || "The server rejected the message.");
      }
    } catch (error) {
      console.error("Error sending contact form:", error);
      setFailed(ctl.signal.aborted ? "The server took too long to answer." : "We couldn't reach the server.");
    } finally {
      clearTimeout(timer);
      setLoading(false);
    }
  };

  return (
    <section id="contact" className="scroll-mt-24 py-28 md:py-44">
      <div className="container">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
          <Reveal>
            <Eyebrow index="v" label="Contact" />
            <h2 className="font-display text-6xl font-normal leading-[1] tracking-[-0.03em] md:text-8xl">
              Let&apos;s build <em className="text-primary">something.</em>
            </h2>
            <p className="mt-6 max-w-md text-lg text-muted-foreground">
              Collaborations, workshops, sponsorships or just a question — we read everything.
            </p>

            <ul className="mt-10 space-y-3">
              <li>
                <a
                  href={`mailto:${MAIL}`}
                  className="inline-flex min-h-11 items-center gap-3 text-lg transition-colors duration-150 hover:text-primary"
                >
                  <Mail className="h-5 w-5 text-primary" /> {MAIL}
                </a>
              </li>
              <li>
                <a
                  href="tel:+919145397634"
                  className="inline-flex min-h-11 items-center gap-3 text-lg transition-colors duration-150 hover:text-primary"
                >
                  <Phone className="h-5 w-5 text-primary" /> +91 91453 97634
                </a>
              </li>
              <li>
                <a
                  href="https://www.instagram.com/arc_pcce?igsh=czY3cHl6dHA5dnFp"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-3 text-lg transition-colors duration-150 hover:text-primary"
                >
                  <Instagram className="h-5 w-5 text-primary" /> Instagram
                </a>
              </li>
            </ul>
          </Reveal>

          <Reveal delay={0.08}>
            <form onSubmit={handleSubmit} className="glass relative space-y-5 rounded-3xl p-7 md:p-9">
              <fieldset className="space-y-2">
                <legend className="label">What is it about?</legend>
                <div className="flex flex-wrap gap-2">
                  {intents.map((t) => (
                    <button
                      key={t}
                      type="button"
                      aria-pressed={form.subject === t}
                      onClick={() => setForm((f) => ({ ...f, subject: t }))}
                      className={`min-h-11 rounded-full border px-4 text-sm transition-colors duration-200 ${
                        form.subject === t ? "border-primary bg-primary/15 text-primary" : "border-white/15 text-muted-foreground hover:bg-white/5 hover:text-foreground"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </fieldset>
              {fields.map((f) => (
                <div key={f.key} className="space-y-2">
                  <Label htmlFor={f.key} className="label">
                    {f.label}
                  </Label>
                  <Input
                    id={f.key}
                    type={f.type}
                    autoComplete={f.autoComplete}
                    required
                    value={form[f.key]}
                    onChange={set(f.key)}
                    className={`h-12 ${inputClass}`}
                  />
                </div>
              ))}
              <div className="space-y-2">
                <Label htmlFor="message" className="label">
                  Message
                </Label>
                <Textarea
                  id="message"
                  required
                  value={form.message}
                  onChange={set("message")}
                  className={`min-h-36 ${inputClass}`}
                />
              </div>
              <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                <label htmlFor="company">Company</label>
                <input id="company" tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} />
              </div>
              {failed && (
                <p role="alert" className="rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm">
                  {failed} Your message is still here.{" "}
                  <a
                    className="text-primary underline underline-offset-4"
                    href={`mailto:${MAIL}?subject=${encodeURIComponent(form.subject)}&body=${encodeURIComponent(form.message)}`}
                  >
                    Email it to us instead
                  </a>
                  .
                </p>
              )}
              <Button
                type="submit"
                disabled={loading}
                className="h-12 w-full"
              >
                {loading ? "Sending…" : "Send message"}
              </Button>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
};

export default Contact;
