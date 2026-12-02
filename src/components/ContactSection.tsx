import { useState, type FormEvent, type RefObject } from 'react';
import { CheckCircle2, AlertCircle, Mail, Send } from 'lucide-react';
import type { ContactFormInput, ContactSubmissionResult, ProfileData } from '../types/portfolio';
import { ApiRequestError, portfolioApi } from '../services/api';

interface ContactSectionProps {
  profile: ProfileData;
  nameInputRef: RefObject<HTMLInputElement | null>;
}

const INITIAL_FORM: ContactFormInput = {
  name: '',
  email: '',
  company: '',
  inquiryType: 'Engineering Role',
  subject: '',
  message: '',
};

export function ContactSection({ profile, nameInputRef }: ContactSectionProps) {
  const [form, setForm] = useState<ContactFormInput>(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<ContactSubmissionResult | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFieldErrors({});
    setGeneralError(null);

    const localErrors: Record<string, string> = {};
    if (form.name.trim().length < 2) localErrors.name = 'Please enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      localErrors.email = 'Please enter a valid email address.';
    }
    if (form.subject.trim().length < 3) localErrors.subject = 'Please add a short subject.';
    if (form.message.trim().length < 15) {
      localErrors.message = 'Please include at least 15 characters describing your inquiry.';
    }

    if (Object.keys(localErrors).length > 0) {
      setFieldErrors(localErrors);
      return;
    }

    setSubmitting(true);
    try {
      const result = await portfolioApi.submitContact(form);
      setReceipt(result);
      setForm(INITIAL_FORM);
    } catch (err) {
      if (err instanceof ApiRequestError) {
        if (err.details && err.details.length > 0) {
          const mapped: Record<string, string> = {};
          err.details.forEach((d) => {
            mapped[d.field] = d.message;
          });
          setFieldErrors(mapped);
        } else {
          setGeneralError(err.message);
        }
      } else {
        setGeneralError('Unable to reach the server. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left Column: Direct Details */}
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold tracking-wide text-[#2563EB]">04. Contact</p>
            <h2
              style={{ textWrap: 'balance' }}
              className="mt-2 font-display text-3xl font-bold tracking-tight text-[#111113] sm:text-4xl"
            >
              Start a conversation
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#52525B] sm:text-base">
              Submissions are validated on the server, persisted to the portfolio database, and
              dispatched directly via server-side SMTP email integration.
            </p>

            <div className="mt-8 space-y-5 border-t border-[#E4E4E7] pt-6 text-sm">
              <div>
                <span className="block text-xs font-medium text-[#52525B]">Direct Email</span>
                <a
                  href={`mailto:${profile.email}`}
                  className="mt-1 inline-flex items-center gap-2 font-medium text-[#111113] hover:text-[#2563EB]"
                >
                  <Mail className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
                  {profile.email}
                </a>
              </div>
              <div>
                <span className="block text-xs font-medium text-[#52525B]">Based In</span>
                <span className="mt-1 block font-medium text-[#111113]">{profile.location}</span>
              </div>
              <div>
                <span className="block text-xs font-medium text-[#52525B]">Current Availability</span>
                <span className="mt-1 block font-medium text-[#111113]">{profile.availability}</span>
              </div>
            </div>
          </div>

          {/* Right Column: Validated Form */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-[#E4E4E7] bg-[#FAFAFA] p-6 sm:p-8">
              {receipt ? (
                <div className="space-y-4">
                  <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-950">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                    <div>
                      <h3 className="font-display text-base font-bold">
                        Inquiry Saved &amp; Dispatched
                      </h3>
                      <p className="mt-1 text-sm text-emerald-900">
                        Thank you for reaching out. Your message has been stored in the portfolio
                        database and routed through the email notification service.
                      </p>
                      <div className="mt-3 flex flex-wrap items-center gap-3 font-mono text-xs text-emerald-800 tabular-nums">
                        <span>Reference ID: {receipt.submission.id}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          Email:{' '}
                          {receipt.submission.emailDeliveryStatus === 'sent_smtp'
                            ? 'Delivered via SMTP'
                            : receipt.submission.emailDeliveryStatus === 'simulated_preview'
                              ? 'Dispatched via preview mail transport'
                              : 'Queued (SMTP retry)'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setReceipt(null)}
                    className="min-h-10 rounded-lg border border-[#D4D4D8] bg-white px-4 py-2 text-xs font-semibold text-[#111113] hover:border-[#111113] cursor-pointer"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  {generalError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-900"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
                      <span>{generalError}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-name" className="block text-xs font-semibold text-[#111113]">
                        Full Name
                      </label>
                      <input
                        ref={nameInputRef}
                        id="contact-name"
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                        aria-invalid={Boolean(fieldErrors.name)}
                        placeholder="Priya Nair"
                        className="mt-1.5 w-full rounded-lg border border-[#D4D4D8] bg-white px-3.5 py-2.5 text-sm text-[#111113] placeholder:text-[#A1A1AA] focus:border-[#2563EB] focus:outline-none"
                      />
                      {fieldErrors.name && (
                        <p className="mt-1 text-xs text-red-700">{fieldErrors.name}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="contact-email" className="block text-xs font-semibold text-[#111113]">
                        Email Address
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                        aria-invalid={Boolean(fieldErrors.email)}
                        placeholder="priya@company.com"
                        className="mt-1.5 w-full rounded-lg border border-[#D4D4D8] bg-white px-3.5 py-2.5 text-sm text-[#111113] placeholder:text-[#A1A1AA] focus:border-[#2563EB] focus:outline-none"
                      />
                      {fieldErrors.email && (
                        <p className="mt-1 text-xs text-red-700">{fieldErrors.email}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-company" className="block text-xs font-semibold text-[#111113]">
                        Company / Organization (Optional)
                      </label>
                      <input
                        id="contact-company"
                        type="text"
                        value={form.company}
                        onChange={(e) => setForm((prev) => ({ ...prev, company: e.target.value }))}
                        placeholder="Acme Engineering"
                        className="mt-1.5 w-full rounded-lg border border-[#D4D4D8] bg-white px-3.5 py-2.5 text-sm text-[#111113] placeholder:text-[#A1A1AA] focus:border-[#2563EB] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="contact-type" className="block text-xs font-semibold text-[#111113]">
                        Inquiry Category
                      </label>
                      <select
                        id="contact-type"
                        value={form.inquiryType}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            inquiryType: e.target.value as ContactFormInput['inquiryType'],
                          }))
                        }
                        className="mt-1.5 w-full rounded-lg border border-[#D4D4D8] bg-white px-3.5 py-2.5 text-sm text-[#111113] focus:border-[#2563EB] focus:outline-none"
                      >
                        <option value="Engineering Role">Engineering Role</option>
                        <option value="Architecture Advisory">Architecture Advisory</option>
                        <option value="Full-Stack Build">Full-Stack Build</option>
                        <option value="General">General</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-subject" className="block text-xs font-semibold text-[#111113]">
                      Subject
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      required
                      value={form.subject}
                      onChange={(e) => setForm((prev) => ({ ...prev, subject: e.target.value }))}
                      aria-invalid={Boolean(fieldErrors.subject)}
                      placeholder="Distributed payments architecture review"
                      className="mt-1.5 w-full rounded-lg border border-[#D4D4D8] bg-white px-3.5 py-2.5 text-sm text-[#111113] placeholder:text-[#A1A1AA] focus:border-[#2563EB] focus:outline-none"
                    />
                    {fieldErrors.subject && (
                      <p className="mt-1 text-xs text-red-700">{fieldErrors.subject}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="contact-message" className="block text-xs font-semibold text-[#111113]">
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      required
                      value={form.message}
                      onChange={(e) => setForm((prev) => ({ ...prev, message: e.target.value }))}
                      aria-invalid={Boolean(fieldErrors.message)}
                      placeholder="Share scope, timeline, or engineering context..."
                      className="mt-1.5 w-full rounded-lg border border-[#D4D4D8] bg-white px-3.5 py-2.5 text-sm text-[#111113] placeholder:text-[#A1A1AA] focus:border-[#2563EB] focus:outline-none"
                    />
                    {fieldErrors.message && (
                      <p className="mt-1 text-xs text-red-700">{fieldErrors.message}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                    <span className="text-xs text-[#52525B]">
                      Validated via Express &amp; Zod · Stored in MongoDB
                    </span>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-6 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#1D4ED8] disabled:opacity-60 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Send className="h-4 w-4" aria-hidden="true" />
                      {submitting ? 'Sending...' : 'Send Message'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
