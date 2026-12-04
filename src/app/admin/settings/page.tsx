'use client';

import React, { useState, useEffect } from 'react';
import {
  Settings,
  Building2,
  DollarSign,
  ShieldCheck,
  Bell,
  Database,
  Save,
  CheckCircle2,
  Volume2,
  VolumeX,
  Lock,
  Globe,
  Mail,
  Phone,
  FileText,
  AlertCircle,
  RefreshCw,
  Clock,
  Sparkles,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { playNotificationSound, unlockAudioContext } from '@/lib/sound';

const SETTINGS_STORAGE_KEY = 'usolve_platform_settings';

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<'company' | 'finance' | 'security' | 'notifications' | 'backup'>('company');
  const [isSaved, setIsSaved] = useState(false);
  const [soundTesting, setSoundTesting] = useState(false);
  const [lastSavedTime, setLastSavedTime] = useState<string | null>(null);

  // Form States (pre-filled with production enterprise defaults)
  const [companyDetails, setCompanyDetails] = useState({
    legalName: 'USolve Digital Solutions Private Limited',
    brandName: 'USolve Growth Platform',
    cin: 'U72900TG2026PTC189201',
    gstin: '36AAACU1234A1Z5',
    pan: 'AAACU1234A',
    address: 'Level 4, Cyber Gateway, HITEC City, Hyderabad, Telangana 500081, India',
    supportEmail: 'support@usolve.com',
    billingEmail: 'billing@usolve.com',
    phone: '+91 98765 43210',
    website: 'https://usolve.in',
  });

  const [financeSettings, setFinanceSettings] = useState({
    defaultCurrency: 'INR',
    tdsRate: '5.0',
    minPayoutThreshold: '500',
    settlementCycle: 'Every Monday (Midnight IST)',
    directSettlementLimit: '50000',
    autoVerifyThreshold: '10000',
  });

  const [securitySettings, setSecuritySettings] = useState({
    sessionTimeout: '60',
    mfaRequirement: 'optional',
    passwordMinLength: '8',
    requireSpecialChars: true,
    rlsEnforcement: true,
  });

  const [notificationSettings, setNotificationSettings] = useState({
    chimeSoundEnabled: true,
    notifyOnNewReferral: true,
    notifyOnPaymentReceived: true,
    notifyOnEmergencyPayout: true,
    notifyOnWeeklyBatch: true,
    emailAlertsEnabled: true,
  });

  // Hydrate settings from localStorage on initial load
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const stored = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.companyDetails) setCompanyDetails(parsed.companyDetails);
        if (parsed.financeSettings) setFinanceSettings(parsed.financeSettings);
        if (parsed.securitySettings) setSecuritySettings(parsed.securitySettings);
        if (parsed.notificationSettings) setNotificationSettings(parsed.notificationSettings);
        if (parsed.updatedAt) {
          const d = new Date(parsed.updatedAt);
          setLastSavedTime(d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }));
        }
      }
    } catch (err) {
      console.error('Failed to parse saved settings from localStorage:', err);
    }
  }, []);

  const handleSave = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const timestamp = new Date().toISOString();
    const payload = {
      companyDetails,
      financeSettings,
      securitySettings,
      notificationSettings,
      updatedAt: timestamp,
    };

    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(payload));
      const d = new Date(timestamp);
      setLastSavedTime(d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }));
    } catch (err) {
      console.error('Failed to save settings to localStorage:', err);
    }

    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3500);
  };

  const handleTestSound = () => {
    setSoundTesting(true);
    unlockAudioContext();
    playNotificationSound();
    setTimeout(() => setSoundTesting(false), 1200);
  };

  const toggleNotificationSetting = (key: keyof typeof notificationSettings) => {
    setNotificationSettings((prev) => {
      const updated = { ...prev, [key]: !prev[key] };
      // Save directly to localStorage for instant responsiveness
      try {
        const stored = localStorage.getItem(SETTINGS_STORAGE_KEY);
        const current = stored ? JSON.parse(stored) : {};
        localStorage.setItem(
          SETTINGS_STORAGE_KEY,
          JSON.stringify({ ...current, notificationSettings: updated, updatedAt: new Date().toISOString() })
        );
      } catch {}
      return updated;
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform Settings & Corporate Configuration"
        description="Enterprise legal entity records, localization and currency parameters, security baseline policies, and notification dispatch rules."
        breadcrumbs={[
          { label: 'Admin', href: '/admin' },
          { label: 'Settings' },
        ]}
        actions={
          <div className="flex items-center gap-2">
            {lastSavedTime && (
              <span className="text-[11px] text-muted-foreground hidden sm:flex items-center gap-1 font-mono">
                <Clock className="h-3 w-3" />
                Saved at {lastSavedTime}
              </span>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleTestSound}
              disabled={soundTesting}
              className="gap-1.5 text-xs font-semibold hover:border-primary/50"
            >
              <Volume2 className={`h-4 w-4 ${soundTesting ? 'text-primary animate-bounce' : 'text-muted-foreground'}`} />
              {soundTesting ? 'Playing Chime...' : 'Test Sound'}
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => handleSave()}
              className="gap-1.5 text-xs shadow-sm font-semibold whitespace-nowrap"
            >
              <Save className="h-4 w-4" />
              Save Configuration
            </Button>
          </div>
        }
      />

      {/* Success Notification Alert */}
      {isSaved && (
        <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-3.5 text-xs text-emerald-700 dark:text-emerald-400 flex items-center justify-between animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
            <span className="font-semibold">Platform configuration successfully updated and synced across modules.</span>
          </div>
          <Badge variant="outline" className="text-[10px] bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-mono">
            SYNCED
          </Badge>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex items-center gap-1 border-b border-border text-xs sm:text-sm overflow-x-auto pb-px">
        <button
          type="button"
          onClick={() => setActiveTab('company')}
          className={`pb-3 px-3.5 font-medium transition-colors border-b-2 flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'company'
              ? 'border-primary text-primary font-semibold'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          <Building2 className="h-4 w-4" />
          <span>Legal Entity & Brand</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('finance')}
          className={`pb-3 px-3.5 font-medium transition-colors border-b-2 flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'finance'
              ? 'border-primary text-primary font-semibold'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          <DollarSign className="h-4 w-4" />
          <span>Financial Defaults & TDS</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('security')}
          className={`pb-3 px-3.5 font-medium transition-colors border-b-2 flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'security'
              ? 'border-primary text-primary font-semibold'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          <ShieldCheck className="h-4 w-4" />
          <span>Security & Sessions</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('notifications')}
          className={`pb-3 px-3.5 font-medium transition-colors border-b-2 flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'notifications'
              ? 'border-primary text-primary font-semibold'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          <Bell className="h-4 w-4" />
          <span>Notifications & Sound</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('backup')}
          className={`pb-3 px-3.5 font-medium transition-colors border-b-2 flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'backup'
              ? 'border-primary text-primary font-semibold'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          <Database className="h-4 w-4" />
          <span>Database & Backups</span>
        </button>
      </div>

      {/* TAB 1: COMPANY & LEGAL ENTITY */}
      {activeTab === 'company' && (
        <Card className="border-border/80">
          <CardHeader className="bg-muted/20 border-b border-border/50">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <Building2 className="h-4 w-4 text-primary" />
              Corporate Identity & Legal Entity
            </CardTitle>
            <CardDescription className="text-xs">
              Official corporate information appearing on client contracts, GST invoices, and associate onboarding agreements.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="font-semibold text-foreground block mb-1.5">Official Registered Legal Name</label>
                  <Input
                    value={companyDetails.legalName}
                    onChange={(e) => setCompanyDetails({ ...companyDetails, legalName: e.target.value })}
                    className="h-9 text-xs"
                  />
                </div>
                <div>
                  <label className="font-semibold text-foreground block mb-1.5">Commercial Brand Title</label>
                  <Input
                    value={companyDetails.brandName}
                    onChange={(e) => setCompanyDetails({ ...companyDetails, brandName: e.target.value })}
                    className="h-9 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="font-semibold text-foreground block mb-1.5">Corporate Identification (CIN)</label>
                  <Input
                    value={companyDetails.cin}
                    onChange={(e) => setCompanyDetails({ ...companyDetails, cin: e.target.value })}
                    className="h-9 font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="font-semibold text-foreground block mb-1.5">GSTIN Registration</label>
                  <Input
                    value={companyDetails.gstin}
                    onChange={(e) => setCompanyDetails({ ...companyDetails, gstin: e.target.value })}
                    className="h-9 font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="font-semibold text-foreground block mb-1.5">Corporate PAN</label>
                  <Input
                    value={companyDetails.pan}
                    onChange={(e) => setCompanyDetails({ ...companyDetails, pan: e.target.value })}
                    className="h-9 font-mono text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-foreground block mb-1.5">Registered Corporate Office Address</label>
                <Input
                  value={companyDetails.address}
                  onChange={(e) => setCompanyDetails({ ...companyDetails, address: e.target.value })}
                  className="h-9 text-xs"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="font-semibold text-foreground block mb-1.5">Official Support Email</label>
                  <Input
                    type="email"
                    value={companyDetails.supportEmail}
                    onChange={(e) => setCompanyDetails({ ...companyDetails, supportEmail: e.target.value })}
                    className="h-9 text-xs"
                  />
                </div>
                <div>
                  <label className="font-semibold text-foreground block mb-1.5">Finance & Invoicing Email</label>
                  <Input
                    type="email"
                    value={companyDetails.billingEmail}
                    onChange={(e) => setCompanyDetails({ ...companyDetails, billingEmail: e.target.value })}
                    className="h-9 text-xs"
                  />
                </div>
                <div>
                  <label className="font-semibold text-foreground block mb-1.5">Corporate Helpline / Support Phone</label>
                  <Input
                    value={companyDetails.phone}
                    onChange={(e) => setCompanyDetails({ ...companyDetails, phone: e.target.value })}
                    className="h-9 text-xs"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <Button type="submit" size="sm" className="gap-1.5 text-xs font-semibold">
                  <Save className="h-4 w-4" />
                  Save Legal Details
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* TAB 2: FINANCIAL DEFAULTS & TDS */}
      {activeTab === 'finance' && (
        <Card className="border-border/80">
          <CardHeader className="bg-muted/20 border-b border-border/50">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-emerald-500" />
              Financial Operating Parameters & Regulatory Compliance
            </CardTitle>
            <CardDescription className="text-xs">
              Tax deductions at source, minimum disbursement thresholds, and weekly banking settlement cadence.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="font-semibold text-foreground block mb-1.5">Base Domestic Currency</label>
                  <div className="flex items-center gap-2">
                    <Input value="INR (₹) Indian Rupee" disabled className="h-9 bg-muted/30 font-semibold text-xs" />
                    <Badge variant="outline" className="text-[10px] text-emerald-600 bg-emerald-500/10 shrink-0 font-mono">
                      ACTIVE BASE
                    </Badge>
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-1">Multi-currency USD international billing is converted and tracked separately.</p>
                </div>

                <div>
                  <label className="font-semibold text-foreground block mb-1.5">Standard TDS Withholding Rate (%)</label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      step="0.1"
                      value={financeSettings.tdsRate}
                      onChange={(e) => setFinanceSettings({ ...financeSettings, tdsRate: e.target.value })}
                      className="h-9 font-mono text-xs"
                    />
                    <Badge variant="secondary" className="text-[10px] shrink-0 font-mono">
                      SEC 194H
                    </Badge>
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-1">Applicable to associate commission payouts above statutory PAN thresholds.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="font-semibold text-foreground block mb-1.5">Minimum Associate Payout Threshold (₹)</label>
                  <Input
                    type="number"
                    value={financeSettings.minPayoutThreshold}
                    onChange={(e) => setFinanceSettings({ ...financeSettings, minPayoutThreshold: e.target.value })}
                    className="h-9 font-mono text-xs"
                  />
                  <p className="text-[10px] text-muted-foreground mt-1">Minimum accrued commission required to generate an emergency payout request.</p>
                </div>

                <div>
                  <label className="font-semibold text-foreground block mb-1.5">Weekly Settlement Batch Cycle</label>
                  <Input
                    value={financeSettings.settlementCycle}
                    onChange={(e) => setFinanceSettings({ ...financeSettings, settlementCycle: e.target.value })}
                    className="h-9 text-xs"
                  />
                  <p className="text-[10px] text-muted-foreground mt-1">Automated batch compilation day for bulk associate ledger disbursements.</p>
                </div>

                <div>
                  <label className="font-semibold text-foreground block mb-1.5">Single-Transaction Direct Settlement Cap (₹)</label>
                  <Input
                    type="number"
                    value={financeSettings.directSettlementLimit}
                    onChange={(e) => setFinanceSettings({ ...financeSettings, directSettlementLimit: e.target.value })}
                    className="h-9 font-mono text-xs"
                  />
                  <p className="text-[10px] text-muted-foreground mt-1">Maximum instant payout allowed without dual-admin executive authorization.</p>
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <Button type="submit" size="sm" className="gap-1.5 text-xs font-semibold">
                  <Save className="h-4 w-4" />
                  Save Financial Defaults
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* TAB 3: SECURITY & SESSIONS */}
      {activeTab === 'security' && (
        <Card className="border-border/80">
          <CardHeader className="bg-muted/20 border-b border-border/50">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-primary" />
              Platform Security Posture & Role Baselines
            </CardTitle>
            <CardDescription className="text-xs">
              Session life-cycles, PostgreSQL Row-Level Security policies, and super admin privilege boundaries.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="space-y-4 text-xs">
              {/* Security Health Summary */}
              <div className="rounded-xl border border-border/80 bg-muted/20 p-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-500 shrink-0">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="font-semibold text-foreground block">PostgreSQL RLS Active</span>
                    <span className="text-[11px] text-muted-foreground">100% database tables isolated</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                    <Lock className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="font-semibold text-foreground block">Super Admin Active</span>
                    <span className="text-[11px] text-muted-foreground">udaysolutions.us@gmail.com</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-500 shrink-0">
                    <Globe className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="font-semibold text-foreground block">TLS 1.3 Transport</span>
                    <span className="text-[11px] text-muted-foreground">End-to-end encrypted connections</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="font-semibold text-foreground block mb-1.5">Admin Inactivity Auto-Logout Timeout</label>
                  <select
                    value={securitySettings.sessionTimeout}
                    onChange={(e) => setSecuritySettings({ ...securitySettings, sessionTimeout: e.target.value })}
                    className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-xs shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option value="30">30 Minutes (High Security)</option>
                    <option value="60">60 Minutes (Recommended)</option>
                    <option value="240">4 Hours (Standard Workday)</option>
                    <option value="720">12 Hours (Extended Session)</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-foreground block mb-1.5">Growth Associate Password Policy</label>
                  <select
                    className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-xs shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    defaultValue="strict"
                  >
                    <option value="strict">Strict (8+ Characters, Numbers & Special Symbols)</option>
                    <option value="standard">Standard (8+ Characters)</option>
                  </select>
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <Button type="button" onClick={() => handleSave()} size="sm" className="gap-1.5 text-xs font-semibold">
                  <Save className="h-4 w-4" />
                  Save Security Policies
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* TAB 4: NOTIFICATIONS & SOUND */}
      {activeTab === 'notifications' && (
        <Card className="border-border/80">
          <CardHeader className="bg-muted/20 border-b border-border/50">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <Bell className="h-4 w-4 text-primary" />
              Notifications & Signature Audio Chime
            </CardTitle>
            <CardDescription className="text-xs">
              Configure real-time audio sound chimes and transactional email dispatches for critical events.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="space-y-4 text-xs">
              {/* Sound Card with Live Test */}
              <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm transition-colors ${
                    notificationSettings.chimeSoundEnabled ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                  }`}>
                    {notificationSettings.chimeSoundEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-foreground text-sm">USolve Signature Harmonic Chime</h4>
                      <Badge variant="outline" className={`text-[10px] font-mono ${
                        notificationSettings.chimeSoundEnabled
                          ? 'border-emerald-500/30 text-emerald-600 bg-emerald-500/10'
                          : 'border-border text-muted-foreground bg-muted/40'
                      }`}>
                        {notificationSettings.chimeSoundEnabled ? 'CHIME ACTIVE' : 'MUTED'}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5 max-w-md leading-relaxed">
                      E5 &rarr; A5 &rarr; B5 &rarr; E6 synthesized musical bell that plays whenever client referrals, payouts, or chat messages arrive.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => toggleNotificationSetting('chimeSoundEnabled')}
                    className="gap-1.5 text-xs font-semibold"
                  >
                    {notificationSettings.chimeSoundEnabled ? (
                      <>
                        <VolumeX className="h-3.5 w-3.5 text-muted-foreground" />
                        Mute Chime
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-3.5 w-3.5 text-emerald-500" />
                        Enable Chime
                      </>
                    )}
                  </Button>
                  <Button
                    type="button"
                    onClick={handleTestSound}
                    disabled={soundTesting}
                    className="gap-2 text-xs font-semibold shadow-xs"
                  >
                    <Volume2 className={`h-4 w-4 ${soundTesting ? 'animate-ping' : ''}`} />
                    {soundTesting ? 'Playing Chime...' : 'Test Signature Chime'}
                  </Button>
                </div>
              </div>

              {/* Notification Triggers Checklist */}
              <div className="space-y-3 pt-2">
                <span className="font-bold text-foreground uppercase tracking-wider text-[11px] block">
                  Automated Event Dispatch Rules (Click to Toggle)
                </span>

                {[
                  {
                    key: 'notifyOnNewReferral' as const,
                    title: 'New Client Referral Submission',
                    desc: 'Notify sales admins when an associate submits a prospective lead.',
                  },
                  {
                    key: 'notifyOnPaymentReceived' as const,
                    title: 'Customer Payment Awaiting Verification',
                    desc: 'Instant chime and alert when a new bank transfer UTR is recorded.',
                  },
                  {
                    key: 'notifyOnEmergencyPayout' as const,
                    title: 'Associate Emergency Payout Request',
                    desc: 'High-priority alert when an associate files for an early commission transfer.',
                  },
                  {
                    key: 'notifyOnWeeklyBatch' as const,
                    title: 'Weekly Settlement Batch Generation',
                    desc: 'Notification summary when the weekly banking payout batch is compiled.',
                  },
                ].map((item) => {
                  const isEnabled = notificationSettings[item.key];
                  return (
                    <div
                      key={item.key}
                      onClick={() => toggleNotificationSetting(item.key)}
                      className="p-3 rounded-lg border border-border/70 bg-card hover:bg-muted/30 cursor-pointer transition-colors flex items-center justify-between gap-3"
                    >
                      <div>
                        <span className="font-semibold text-foreground text-xs block">{item.title}</span>
                        <p className="text-[11px] text-muted-foreground mt-0.5">{item.desc}</p>
                      </div>
                      <Badge
                        variant="outline"
                        className={`text-[10px] font-semibold shrink-0 cursor-pointer ${
                          isEnabled
                            ? 'text-emerald-600 bg-emerald-500/10 border-emerald-500/30'
                            : 'text-muted-foreground bg-muted/40 border-border'
                        }`}
                      >
                        {isEnabled ? 'ENABLED (CHIME + POPUP)' : 'DISABLED'}
                      </Badge>
                    </div>
                  );
                })}
              </div>

              <div className="pt-2 flex justify-end">
                <Button type="button" onClick={() => handleSave()} size="sm" className="gap-1.5 text-xs font-semibold">
                  <Save className="h-4 w-4" />
                  Save Audio & Alerts
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* TAB 5: DATABASE & BACKUPS */}
      {activeTab === 'backup' && (
        <Card className="border-border/80">
          <CardHeader className="bg-muted/20 border-b border-border/50">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <Database className="h-4 w-4 text-primary" />
              Database Engine & Immutable Audit Ledger
            </CardTitle>
            <CardDescription className="text-xs">
              Automated snapshot frequency, storage lifecycle policies, and audit log immutability.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-border bg-card">
                  <span className="text-[10px] text-muted-foreground uppercase tracking-wider block font-semibold">Database Engine</span>
                  <span className="text-sm font-bold text-foreground mt-1 block">Supabase PostgreSQL 15+</span>
                  <p className="text-[11px] text-muted-foreground mt-1">Multi-tenant row-level access control active across all tables.</p>
                </div>

                <div className="p-4 rounded-xl border border-border bg-card">
                  <span className="text-[10px] text-muted-foreground uppercase tracking-wider block font-semibold">Snapshot Cadence</span>
                  <span className="text-sm font-bold text-foreground mt-1 block">Daily Point-In-Time Backup</span>
                  <p className="text-[11px] text-muted-foreground mt-1">Retained for 30 rolling days with instant disaster recovery.</p>
                </div>
              </div>

              <div className="p-4 rounded-xl border border-border/80 bg-muted/20 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <h4 className="font-semibold text-foreground">Immutable Audit Trail Retention</h4>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    Security events, payments verified, and payout settlements are stored in immutable write-only audit logs.
                  </p>
                </div>
                <Badge variant="outline" className="text-[10px] text-emerald-600 bg-emerald-500/10 font-mono shrink-0">
                  ACTIVE
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}