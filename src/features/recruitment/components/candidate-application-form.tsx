'use client';

import React, { useState } from 'react';
import {
  CheckCircle2,
  AlertCircle,
  Loader2,
  Send,
  User,
  Mail,
  Phone,
  Globe,
  Briefcase,
  GraduationCap,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Turnstile } from '@/components/shared/turnstile';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import type { ParticipationPreference } from '@/types/database';
import Link from 'next/link';

interface CandidateApplicationFormProps {
  onSuccess?: (applicationNumber: string) => void;
  className?: string;
}

export function CandidateApplicationForm({
  onSuccess,
  className,
}: CandidateApplicationFormProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneCountryCode, setPhoneCountryCode] = useState('+91');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [country, setCountry] = useState('India');
  const [city, setCity] = useState('');
  const [participationPreference, setParticipationPreference] =
    useState<ParticipationPreference>('flexible');
  const [qualification, setQualification] = useState('');
  const [skills, setSkills] = useState('');
  const [languages, setLanguages] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [experienceDescription, setExperienceDescription] = useState('');
  const [interestReason, setInterestReason] = useState('');
  const [additionalComments, setAdditionalComments] = useState('');
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [honeypot, setHoneypot] = useState(''); // Anti-bot honeypot

  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submittedAppNumber, setSubmittedAppNumber] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    // 1. Honeypot bot protection
    if (honeypot) {
      console.warn('Bot detected via honeypot.');
      return;
    }

    // 2. Client-side field validations
    if (!fullName.trim()) {
      setErrorMessage('Please enter your full name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }
    if (!phoneNumber.trim() || phoneNumber.length < 8) {
      setErrorMessage('Please enter a valid contact phone number.');
      return;
    }
    if (!interestReason.trim()) {
      setErrorMessage('Please share why you are interested in joining USolve.');
      return;
    }
    if (!privacyConsent) {
      setErrorMessage(
        'Please acknowledge the privacy policy and referral program terms to proceed.'
      );
      return;
    }
    if (!turnstileToken) {
      setErrorMessage(
        'Please complete the Cloudflare security verification before submitting your application.'
      );
      return;
    }

    setIsSubmitting(true);

    try {
      // 2.5 Server-side Cloudflare Turnstile Verification
      const verifyRes = await fetch('/api/turnstile/verify/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: turnstileToken,
          action: 'candidate_application',
        }),
      });
      const verifyData = await verifyRes.json();

      if (!verifyRes.ok || !verifyData.success) {
        setTurnstileToken(null);
        setTurnstileResetKey((k) => k + 1);
        setErrorMessage(
          verifyData?.error ||
            'Security challenge verification failed. Please complete the check again.'
        );
        setIsSubmitting(false);
        return;
      }

      const supabase = getSupabaseBrowserClient();
      const normalizedEmail = email.trim().toLowerCase();

      if (supabase) {
        // 3. Duplicate Prevention Check
        const { data: existingApps, error: checkError } = await supabase
          .from('applications')
          .select('id, application_number, status')
          .eq('normalized_email', normalizedEmail)
          .in('status', ['new', 'under_review', 'shortlisted', 'interview_scheduled']);

        if (!checkError && existingApps && existingApps.length > 0) {
          setTurnstileToken(null);
          setTurnstileResetKey((k) => k + 1);
          setErrorMessage(
            'An active application under this email address has already been submitted and is currently being reviewed by our team. We will communicate any updates directly to your inbox.'
          );
          setIsSubmitting(false);
          return;
        }

        // 4. Parse skills & languages
        const parsedSkills = skills
          ? skills.split(',').map((s) => s.trim()).filter(Boolean)
          : [];
        const parsedLanguages = languages
          ? languages.split(',').map((l) => l.trim()).filter(Boolean)
          : [];

        // 5. Generate client application tracking number
        const appNum = `APP-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;

        // 6. Insert Application (Insert-only to adhere to strict RLS policies for anonymous submissions)
        const { error: insertError } = await supabase
          .from('applications')
          .insert({
            application_number: appNum,
            full_name: fullName.trim(),
            email: email.trim(),
            normalized_email: normalizedEmail,
            phone_country_code: phoneCountryCode.trim(),
            phone_number: phoneNumber.trim(),
            country: country.trim(),
            city: city.trim() || null,
            participation_preference: participationPreference,
            qualification: qualification.trim() || null,
            experience_description: experienceDescription.trim() || null,
            skills: parsedSkills,
            languages: parsedLanguages,
            portfolio_url: portfolioUrl.trim() || null,
            interest_reason: interestReason.trim(),
            additional_comments: additionalComments.trim() || null,
            privacy_consent: true,
            status: 'new',
          });

        if (insertError) {
          throw new Error(insertError.message);
        }

        // Trigger transactional acknowledgment email
        try {
          fetch('/api/email/application-received', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              candidateName: fullName.trim(),
              candidateEmail: email.trim(),
              applicationNumber: appNum,
            }),
          });
        } catch (emailErr) {
          console.warn('Application confirmation email dispatch skipped:', emailErr);
        }

        setSubmittedAppNumber(appNum);
        if (onSuccess) onSuccess(appNum);
      } else {
        // Graceful fallback for offline / unconfigured demo
        const fallbackNum = `APP-2026-${Math.floor(10000 + Math.random() * 90000)}`;
        setSubmittedAppNumber(fallbackNum);
        if (onSuccess) onSuccess(fallbackNum);
      }
    } catch (err: any) {
      console.error('Application submission error:', err);
      setTurnstileToken(null);
      setTurnstileResetKey((k) => k + 1);
      setErrorMessage(
        err.message ||
          'Failed to record your application. Please check your network and try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Success view
  if (submittedAppNumber) {
    return (
      <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-8 text-center space-y-4 animate-in fade-in-50">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h3 className="text-2xl font-bold text-foreground">
          Application Received Successfully!
        </h3>
        <p className="text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">
          Thank you for applying to the USolve Growth Associate program. Your candidate profile has been recorded in our recruitment system.
        </p>

        <div className="inline-block rounded-lg bg-card border border-border p-4 shadow-sm my-2">
          <p className="text-xs text-muted-foreground uppercase font-semibold tracking-wider">
            Your Application Reference
          </p>
          <p className="text-xl font-mono font-bold text-primary mt-0.5">
            {submittedAppNumber}
          </p>
        </div>

        <div className="text-xs text-muted-foreground max-w-lg mx-auto space-y-2 text-left bg-muted/40 p-4 rounded-xl border border-border/60">
          <div className="flex items-start gap-2">
            <span className="h-2 w-2 rounded-full bg-primary mt-1 shrink-0" />
            <span>Our recruitment directors review submissions daily.</span>
          </div>
          <div className="flex items-start gap-2">
            <span className="h-2 w-2 rounded-full bg-primary mt-1 shrink-0" />
            <span>If shortlisted, you will receive an invitation to select an introductory interview slot.</span>
          </div>
          <div className="flex items-start gap-2">
            <span className="h-2 w-2 rounded-full bg-primary mt-1 shrink-0" />
            <span>Upon approval, your official onboarding invitation link will be dispatched to <strong>{email}</strong>.</span>
          </div>
        </div>

        <div className="pt-4">
          <Button asChild variant="outline" size="sm">
            <Link href="/">Return to Homepage</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={className}>
      <div className="space-y-6">
        {errorMessage && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Submission Error</AlertTitle>
            <AlertDescription className="text-xs">{errorMessage}</AlertDescription>
          </Alert>
        )}

        {/* Hidden Honeypot Field */}
        <input
          type="text"
          name="user_note_confirmation"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          className="hidden"
          tabIndex={-1}
          autoComplete="off"
        />

        {/* Section 1: Candidate Contact Info */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary border-b border-border/60 pb-2">
            <User className="h-4 w-4" />
            1. Personal & Contact Details
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground" htmlFor="fullName">
                Full Legal Name <span className="text-destructive">*</span>
              </label>
              <Input
                id="fullName"
                required
                placeholder="e.g. Rahul Sharma / Sarah Jenkins"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                disabled={isSubmitting}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground" htmlFor="email">
                Primary Email Address <span className="text-destructive">*</span>
              </label>
              <Input
                id="email"
                type="email"
                required
                placeholder="name@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isSubmitting}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5 sm:col-span-1">
              <label className="text-xs font-medium text-foreground" htmlFor="phoneCountryCode">
                Country Code <span className="text-destructive">*</span>
              </label>
              <Input
                id="phoneCountryCode"
                required
                placeholder="+91"
                value={phoneCountryCode}
                onChange={(e) => setPhoneCountryCode(e.target.value)}
                disabled={isSubmitting}
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-medium text-foreground" htmlFor="phoneNumber">
                Contact Phone / WhatsApp <span className="text-destructive">*</span>
              </label>
              <Input
                id="phoneNumber"
                type="tel"
                required
                placeholder="98765 43210"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                disabled={isSubmitting}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground" htmlFor="country">
                Country of Residence <span className="text-destructive">*</span>
              </label>
              <Input
                id="country"
                required
                placeholder="India, United States, UAE, UK, etc."
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                disabled={isSubmitting}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground" htmlFor="city">
                City / Region
              </label>
              <Input
                id="city"
                placeholder="e.g. Mumbai, Bengaluru, Dubai"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                disabled={isSubmitting}
              />
            </div>
          </div>
        </div>

        {/* Section 2: Participation & Professional Profile */}
        <div className="space-y-4 pt-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary border-b border-border/60 pb-2">
            <Briefcase className="h-4 w-4" />
            2. Engagement Model & Capabilities
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-foreground">
              Preferred Participation Schedule <span className="text-destructive">*</span>
            </label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { value: 'flexible', label: 'Flexible', desc: 'Own hours / Part-time' },
                { value: 'part_time', label: 'Part-Time', desc: '10–20 hrs / week' },
                { value: 'full_time', label: 'Dedicated', desc: 'Full commercial focus' },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() =>
                    setParticipationPreference(opt.value as ParticipationPreference)
                  }
                  className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all ${
                    participationPreference === opt.value
                      ? 'border-primary bg-primary/10 text-primary font-semibold ring-1 ring-primary'
                      : 'border-border bg-card text-muted-foreground hover:bg-muted/50 hover:text-foreground'
                  }`}
                >
                  <span className="text-xs">{opt.label}</span>
                  <span className="text-[10px] opacity-75 mt-0.5">{opt.desc}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground" htmlFor="qualification">
                Highest Qualification
              </label>
              <Input
                id="qualification"
                placeholder="e.g. Bachelor's / Diploma / Professional"
                value={qualification}
                onChange={(e) => setQualification(e.target.value)}
                disabled={isSubmitting}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground" htmlFor="portfolioUrl">
                LinkedIn / Portfolio URL
              </label>
              <Input
                id="portfolioUrl"
                type="url"
                placeholder="https://linkedin.com/in/username"
                value={portfolioUrl}
                onChange={(e) => setPortfolioUrl(e.target.value)}
                disabled={isSubmitting}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground" htmlFor="skills">
                Key Skills / Industries of Network (comma-separated)
              </label>
              <Input
                id="skills"
                placeholder="e.g. Real Estate, Healthcare, SaaS, E-commerce"
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                disabled={isSubmitting}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground" htmlFor="languages">
                Languages Spoken
              </label>
              <Input
                id="languages"
                placeholder="e.g. English, Hindi, Tamil, Arabic"
                value={languages}
                onChange={(e) => setLanguages(e.target.value)}
                disabled={isSubmitting}
              />
            </div>
          </div>
        </div>

        {/* Section 3: Motivation & Experience */}
        <div className="space-y-4 pt-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary border-b border-border/60 pb-2">
            <Sparkles className="h-4 w-4" />
            3. Alignment & Experience
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground" htmlFor="experienceDescription">
              Relevant Background or Business Experience
            </label>
            <textarea
              id="experienceDescription"
              rows={2}
              className="w-full rounded-md border border-input bg-background p-3 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              placeholder="Briefly describe your current professional role, client consulting history, or sales experience..."
              value={experienceDescription}
              onChange={(e) => setExperienceDescription(e.target.value)}
              disabled={isSubmitting}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-foreground" htmlFor="interestReason">
              Why are you interested in becoming a USolve Growth Associate? <span className="text-destructive">*</span>
            </label>
            <textarea
              id="interestReason"
              required
              rows={3}
              className="w-full rounded-md border border-input bg-background p-3 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              placeholder="How do you plan to introduce prospective clients who need websites, custom software, digital marketing, or Meta ads?"
              value={interestReason}
              onChange={(e) => setInterestReason(e.target.value)}
              disabled={isSubmitting}
            />
          </div>
        </div>

        {/* Section 4: Legal Consent & Turnstile Spam Verification */}
        <div className="space-y-4 pt-2 border-t border-border/60">
          <div className="flex items-start gap-3 p-3.5 rounded-xl border bg-muted/20">
            <input
              type="checkbox"
              id="privacyConsent"
              checked={privacyConsent}
              onChange={(e) => setPrivacyConsent(e.target.checked)}
              disabled={isSubmitting}
              className="mt-0.5 h-4 w-4 rounded border-input text-primary focus:ring-ring"
            />
            <label htmlFor="privacyConsent" className="text-xs text-muted-foreground leading-relaxed cursor-pointer select-none">
              I acknowledge that the USolve Growth Associate opportunity is an <strong>independent, commission-based referral partner relationship</strong>, not guaranteed salaried employment. Commissions are paid on verified qualifying paying clients. I agree to the{' '}
              <Link href="/privacy-policy" className="text-primary underline underline-offset-2">
                Privacy Policy
              </Link>{' '}
              and{' '}
              <Link href="/associate-terms" className="text-primary underline underline-offset-2">
                Associate Terms
              </Link>.
            </label>
          </div>

          {/* Cloudflare Turnstile Verification Widget */}
          <Turnstile
            onVerify={(token) => setTurnstileToken(token)}
            onExpire={() => setTurnstileToken(null)}
            onError={() => setTurnstileToken(null)}
            resetTrigger={turnstileResetKey}
            action="candidate_application"
          />

          <Button type="submit" size="lg" className="w-full gap-2 shadow-sm" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Submitting Application...
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                Submit Application
              </>
            )}
          </Button>

          <p className="text-center text-[11px] text-muted-foreground">
            No bank or financial details are requested during application. Verified partners configure payout details inside the private portal.
          </p>
        </div>
      </div>
    </form>
  );
}
