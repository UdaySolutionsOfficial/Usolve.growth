'use client';

import React, { useState } from 'react';
import { CheckCircle2, AlertCircle, Loader2, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Turnstile } from '@/components/shared/turnstile';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';

export function ContactForm() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [serviceInterest, setServiceInterest] = useState('Website Development');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (honeypot) return;

    if (!fullName.trim() || !email.trim() || !message.trim()) {
      setErrorMessage('Please fill in all required fields.');
      return;
    }

    if (!turnstileToken) {
      setErrorMessage('Please complete the Cloudflare security check before submitting.');
      return;
    }

    setIsSubmitting(true);

    try {
      // Server-side Cloudflare Turnstile verification
      const verifyRes = await fetch('/api/turnstile/verify/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: turnstileToken,
          action: 'business_inquiry',
        }),
      });
      const verifyData = await verifyRes.json();

      if (!verifyRes.ok || !verifyData.success) {
        setTurnstileToken(null);
        setTurnstileResetKey((k) => k + 1);
        throw new Error(verifyData?.error || 'Security challenge failed. Please try again.');
      }

      const supabase = getSupabaseBrowserClient();
      if (supabase) {
        const { error } = await supabase.from('website_inquiries').insert({
          full_name: fullName.trim(),
          email: email.trim(),
          phone: phone.trim() || null,
          company_name: companyName.trim() || null,
          service_interest: serviceInterest,
          message: message.trim(),
          status: 'new',
        });

        if (error) throw new Error(error.message);
      }
      setIsSuccess(true);
    } catch (err: any) {
      console.error('Contact form submission error:', err);
      setTurnstileToken(null);
      setTurnstileResetKey((k) => k + 1);
      setErrorMessage(
        err.message || 'Failed to submit inquiry. Please try again or email us directly at contact@usolve.in.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-8 text-center space-y-3 animate-in fade-in-50">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h3 className="text-xl font-bold text-foreground">Inquiry Sent Successfully!</h3>
        <p className="text-xs text-muted-foreground max-w-md mx-auto leading-relaxed">
          Thank you for reaching out to USolve. A member of our solutions engineering team will review your project requirements and respond within 24 hours.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {errorMessage && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Submission Failed</AlertTitle>
          <AlertDescription className="text-xs">{errorMessage}</AlertDescription>
        </Alert>
      )}

      {/* Honeypot */}
      <input
        type="text"
        name="website_inquiry_fax"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        className="hidden"
        tabIndex={-1}
        autoComplete="off"
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-foreground" htmlFor="contactName">
            Full Name <span className="text-destructive">*</span>
          </label>
          <Input
            id="contactName"
            required
            placeholder="e.g. John Doe"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            disabled={isSubmitting}
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-foreground" htmlFor="contactEmail">
            Work Email <span className="text-destructive">*</span>
          </label>
          <Input
            id="contactEmail"
            type="email"
            required
            placeholder="john@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={isSubmitting}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-foreground" htmlFor="contactPhone">
            Phone / WhatsApp
          </label>
          <Input
            id="contactPhone"
            type="tel"
            placeholder="+91 98765 43210"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            disabled={isSubmitting}
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-foreground" htmlFor="contactCompany">
            Company / Organization
          </label>
          <Input
            id="contactCompany"
            placeholder="e.g. Acme Corp"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            disabled={isSubmitting}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-medium text-foreground" htmlFor="serviceInterest">
          Primary Service of Interest <span className="text-destructive">*</span>
        </label>
        <select
          id="serviceInterest"
          value={serviceInterest}
          onChange={(e) => setServiceInterest(e.target.value)}
          disabled={isSubmitting}
          className="w-full rounded-md border border-input bg-background p-2.5 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="Website Development">Website Development (Next.js, CMS, E-commerce)</option>
          <option value="Software Development">Software Development (Custom SaaS, CRM, Internal Systems)</option>
          <option value="Digital Marketing">Digital Marketing (Growth Strategy & SEO)</option>
          <option value="Content Creation">Content Creation (B2B Editorial, Motion & Branding)</option>
          <option value="Meta Advertising">Meta Advertising (Paid Social & Lead Acquisition)</option>
          <option value="Full-Service Retainer">Integrated Multi-Disciplinary Retainer</option>
        </select>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-medium text-foreground" htmlFor="contactMessage">
          Project Scope & Objectives <span className="text-destructive">*</span>
        </label>
        <textarea
          id="contactMessage"
          required
          rows={4}
          placeholder="Briefly describe your goals, timeline, and current challenges..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          disabled={isSubmitting}
          className="w-full rounded-md border border-input bg-background p-3 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </div>

      <Turnstile
        onVerify={(t) => setTurnstileToken(t)}
        onExpire={() => setTurnstileToken(null)}
        onError={() => setTurnstileToken(null)}
        resetTrigger={turnstileResetKey}
        action="business_inquiry"
      />

      <Button type="submit" size="lg" className="w-full gap-2 shadow-sm" disabled={isSubmitting}>
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Sending Inquiry...
          </>
        ) : (
          <>
            <Send className="h-4 w-4" />
            Submit Business Inquiry
          </>
        )}
      </Button>
    </form>
  );
}
