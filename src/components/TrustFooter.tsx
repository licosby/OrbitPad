import { useEffect, useState } from 'react';
import { ExternalLink, Mail, ShieldCheck, X } from 'lucide-react';

type LegalModalTopic = 'about' | 'privacy' | 'terms' | 'contact' | null;

const MODAL_CONTENT: Record<
  Exclude<LegalModalTopic, null>,
  { title: string; subtitle: string; paragraphs: string[]; highlight?: string }
> = {
  about: {
    title: 'About OrbitPad & Hestia OS',
    subtitle: 'Local-first wall console software for private homes',
    highlight: 'Designed to work with zero internet connection.',
    paragraphs: [
      'OrbitPad is a wall-mounted smart home interface powered by Hestia OS. It brings lighting, climate, shutters, room intercom, kitchen safety, and local cameras into one calm console.',
      'Unlike cloud-dependent hubs, core automations, fail-open safety rules, and activity logs run directly on your home network so an ISP outage never locks you out of your own house.',
    ],
  },
  privacy: {
    title: 'Privacy Policy — 0 KB Cloud Architecture',
    subtitle: 'Your home telemetry stays inside your walls',
    highlight: '0 KB outbound cloud traffic · Zero account tracking · Zero bathroom cameras',
    paragraphs: [
      'OrbitPad and Hestia OS follow a strict local-only architecture. Device commands, temperature readings, activity logs, and custom room settings stay on your local device and are never uploaded to third-party cloud servers.',
      'Security camera feeds stay on your closed local NVR or RAM-only buffer, and every room camera has a quick privacy shutter toggle. Bathrooms are strictly camera-free by design.',
      'This interactive web preview stores custom room configurations solely in your browser’s local storage. You can remove custom rooms at any time from the console.',
    ],
  },
  terms: {
    title: 'Terms of Use',
    subtitle: 'Resident-first control and safety guidelines',
    paragraphs: [
      'This web interface demonstrates the OrbitPad / Hestia OS wall console experience using simulated local sensors and relays. Do not rely on a browser simulation as a substitute for certified smoke alarms, CO detectors, or licensed electrical shutoffs.',
      'Physical wall switches and the Local Override control always take priority over automated schedules. Safety interlocks such as the fail-open fire door rule remain active during local operation.',
      'OrbitPad / Hestia OS software concepts and interface components are provided “as is” without warranty of any kind.',
    ],
  },
  contact: {
    title: 'Contact OrbitPad',
    subtitle: 'Questions, pilot feedback, and accessibility notes',
    paragraphs: [
      'Have feedback about the local-first wall console, hardware compatibility, or an accessibility improvement? Reach the project team directly by email or browse the public links below.',
      'Because this console avoids cloud analytics and telemetry forms, we do not collect message submissions inside the app.',
    ],
  },
};

export function TrustFooter() {
  const [topic, setTopic] = useState<LegalModalTopic>(null);

  useEffect(() => {
    if (!topic) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setTopic(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [topic]);

  const activeContent = topic ? MODAL_CONTENT[topic] : null;

  return (
    <>
      <footer className="w-full rounded-2xl bg-ivory border border-stone-border shadow-[var(--shadow-card)] px-4 py-3.5 sm:px-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-taupe">
            <span className="font-semibold text-charcoal-ink whitespace-nowrap">
              © 2026 OrbitPad / Hestia OS
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5 text-pine font-medium whitespace-nowrap">
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Local-only · 0 KB cloud</span>
            </span>
          </div>

          <nav
            aria-label="Footer links"
            className="flex flex-wrap items-center gap-2"
          >
            <button
              type="button"
              onClick={() => setTopic('about')}
              className="inline-flex min-h-[44px] items-center rounded-lg px-2.5 text-[13px] font-medium text-charcoal-ink underline-offset-4 hover:underline hover:text-cobalt cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt whitespace-nowrap"
            >
              About
            </button>
            <button
              type="button"
              onClick={() => setTopic('privacy')}
              className="inline-flex min-h-[44px] items-center rounded-lg px-2.5 text-[13px] font-medium text-charcoal-ink underline-offset-4 hover:underline hover:text-cobalt cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt whitespace-nowrap"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => setTopic('terms')}
              className="inline-flex min-h-[44px] items-center rounded-lg px-2.5 text-[13px] font-medium text-charcoal-ink underline-offset-4 hover:underline hover:text-cobalt cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt whitespace-nowrap"
            >
              Terms
            </button>
            <button
              type="button"
              onClick={() => setTopic('contact')}
              className="inline-flex min-h-[44px] items-center rounded-lg px-2.5 text-[13px] font-medium text-charcoal-ink underline-offset-4 hover:underline hover:text-cobalt cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt whitespace-nowrap"
            >
              Contact
            </button>
            <a
              href="https://github.com/licosby"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1 rounded-lg px-2.5 text-[13px] font-medium text-charcoal-ink underline-offset-4 hover:underline hover:text-cobalt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt whitespace-nowrap"
            >
              <span>GitHub</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </a>
          </nav>
        </div>
      </footer>

      {activeContent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/55 p-4 backdrop-blur-xs"
          onClick={() => setTopic(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="trust-modal-title"
            className="w-full max-w-lg rounded-2xl bg-ivory text-charcoal-ink border border-stone-border shadow-[0_24px_60px_-12px_rgba(31,36,33,0.45)] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-stone-border bg-stone-soft/55 px-5 py-4">
              <div>
                <h2
                  id="trust-modal-title"
                  className="text-[18px] font-bold tracking-tight text-charcoal-ink leading-tight"
                >
                  {activeContent.title}
                </h2>
                <p className="mt-1 text-[13px] text-taupe">
                  {activeContent.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTopic(null)}
                aria-label="Close dialog"
                className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl bg-ivory border border-stone-border text-charcoal-ink hover:bg-stone-soft cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-3 px-5 py-4 text-[14px] leading-relaxed text-charcoal-ink">
              {activeContent.highlight && (
                <div className="rounded-xl bg-[#E3EAE0] border border-pine/25 px-3.5 py-2.5 text-[13px] font-semibold text-pine">
                  {activeContent.highlight}
                </div>
              )}

              {activeContent.paragraphs.map((text, idx) => (
                <p key={idx} className="text-taupe">
                  {text}
                </p>
              ))}

              {topic === 'contact' && (
                <div className="pt-1 flex flex-wrap items-center gap-2">
                  <a
                    href="mailto:hello@orbitpad.local"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-cobalt px-4 py-2 text-[13px] font-bold text-white hover:bg-cobalt-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt"
                  >
                    <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Email hello@orbitpad.local</span>
                  </a>
                  <a
                    href="https://github.com/licosby"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-stone-soft border border-stone-border px-4 py-2 text-[13px] font-semibold text-charcoal-ink hover:bg-[#DFD9CE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt"
                  >
                    <span>GitHub</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              )}
            </div>

            <div className="flex justify-end border-t border-stone-border bg-stone-soft/45 px-5 py-3">
              <button
                type="button"
                onClick={() => setTopic(null)}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-charcoal px-5 py-2 text-[13px] font-bold text-white hover:bg-[#343936] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cobalt"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
