import { useEffect, useRef, useState, FormEvent } from 'react';
import {
  CheckCircle2,
  Send,
  Building2,
  Mail,
  PhoneCall,
  Sparkles,
  Download,
  X,
} from 'lucide-react';
import { PLAN_TIERS, YEARLY_DISCOUNT_PERCENT } from '../data/pricingData';
import { getPlanAmount, subscriptionService } from '../services/subscriptionService';
import { BillingCycle, PlanId } from '../types/subscription';
import { useGlobeViewportZone } from '../context/SceneContext';
import { MagneticButton } from './MagneticButton';
import { RevealBlock } from './MotionPrimitives';

export type InquiryTopic = 'pos' | 'web' | 'custom' | 'plans';

interface ContactSalesSectionProps {
  defaultBillingCycle: BillingCycle;
  selectedPlanId?: PlanId | null;
  selectedCycle?: BillingCycle | null;
  onClearSelectedPlan?: () => void;
  selectedTopic?: InquiryTopic;
  onChangeTopic?: (topic: InquiryTopic) => void;
  sectionId?: string;
}

const INQUIRY_TOPICS: Array<{ id: InquiryTopic; label: string; accentClass: string }> = [
  {
    id: 'pos',
    label: 'Synoracle POS',
    accentClass: 'border-[#00C896]/60 bg-[#00C896]/15 text-[#00C896]',
  },
  {
    id: 'web',
    label: 'Website Development',
    accentClass: 'border-blue-400/60 bg-blue-500/15 text-blue-300',
  },
  {
    id: 'custom',
    label: 'Custom Software',
    accentClass: 'border-amber-400/60 bg-amber-500/15 text-amber-300',
  },
  {
    id: 'plans',
    label: 'Subscription Plans',
    accentClass: 'border-violet-400/60 bg-violet-500/20 text-violet-200',
  },
];

export function ContactSalesSection({
  defaultBillingCycle,
  selectedPlanId = null,
  selectedCycle = null,
  onClearSelectedPlan,
  selectedTopic = 'pos',
  onChangeTopic,
  sectionId = 'contact-sales',
}: ContactSalesSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  useGlobeViewportZone(sectionId, sectionRef);
  const effectiveCycle = selectedCycle ?? defaultBillingCycle;
  const activePlan = selectedPlanId
    ? PLAN_TIERS.find((p) => p.id === selectedPlanId) ?? null
    : null;

  const [topic, setTopic] = useState<InquiryTopic>(selectedPlanId ? 'plans' : selectedTopic);
  const [fullName, setFullName] = useState('');
  const [workEmail, setWorkEmail] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [phone, setPhone] = useState('');
  const [teamSize, setTeamSize] = useState('');
  const [branchCount, setBranchCount] = useState('');
  const [billingPreference, setBillingPreference] = useState<BillingCycle>(effectiveCycle);
  const [requirements, setRequirements] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedPlanId) {
      setTopic(selectedTopic);
    } else {
      setTopic('plans');
    }
  }, [selectedTopic, selectedPlanId]);

  useEffect(() => {
    setBillingPreference(selectedCycle ?? defaultBillingCycle);
    if (selectedPlanId === 'starter') {
      setTeamSize('Up to 5 users');
      setBranchCount('1 branch');
    } else if (selectedPlanId === 'professional') {
      setTeamSize('Up to 25 users');
      setBranchCount('Up to 5 branches');
    } else {
      setTeamSize('');
      setBranchCount('');
    }
  }, [selectedPlanId, selectedCycle, defaultBillingCycle]);

  const handleTopicSelect = (nextTopic: InquiryTopic) => {
    setTopic(nextTopic);
    onChangeTopic?.(nextTopic);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!fullName.trim() || !companyName.trim()) {
      setError('Please enter your full name and company name.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(workEmail.trim())) {
      setError('Please enter a valid work email address.');
      return;
    }

    const topicLabel = INQUIRY_TOPICS.find((t) => t.id === topic)?.label ?? 'General Inquiry';
    const planSummary = activePlan
      ? `[Selected Plan: ${activePlan.name} — ${billingPreference.toUpperCase()}] `
      : `[Topic: ${topicLabel}] `;

    const result = subscriptionService.submitSalesInquiry({
      fullName: fullName.trim(),
      workEmail: workEmail.trim(),
      companyName: companyName.trim(),
      phone: phone.trim(),
      teamSize,
      branchCount,
      billingPreference,
      requirements: `${planSummary}${requirements.trim()}`.trim(),
    });

    setSubmittedRef(result.inquiryId);
  };

  const handleDownloadQuotePreview = () => {
    if (!activePlan || activePlan.id === 'enterprise') return;
    const today = new Date().toISOString().split('T')[0];
    const amount = getPlanAmount(activePlan.id, billingPreference);
    const currentSub = subscriptionService.getSubscription();

    subscriptionService.downloadInvoice(
      {
        id: `quote_${Date.now()}`,
        invoiceNumber: submittedRef || `SYN-EST-${today.replace(/-/g, '')}`,
        date: today,
        planName: `${activePlan.name} (${
          billingPreference === 'yearly' ? 'Yearly' : 'Monthly'
        })`,
        billingCycle: billingPreference,
        amount,
        currency: 'PKR',
        status: 'Scheduled',
        paymentReference: 'PENDING-PROVISIONING',
      },
      {
        ...currentSub,
        companyName: companyName.trim() || 'Prospective Organization',
        contactEmail: workEmail.trim() || 'billing@organization.example',
      }
    );
  };

  const resetForm = () => {
    setSubmittedRef(null);
    setFullName('');
    setWorkEmail('');
    setCompanyName('');
    setPhone('');
    setRequirements('');
    setError(null);
  };

  const selectedMonthlyRate =
    activePlan && activePlan.monthlyPrice !== null
      ? billingPreference === 'yearly' && activePlan.yearlyMonthlyEquivalent !== null
        ? activePlan.yearlyMonthlyEquivalent
        : activePlan.monthlyPrice
      : null;

  return (
    <section
      ref={sectionRef}
      id={sectionId}
      className="overflow-x-clip border-t border-violet-500/15 bg-[#080711]/90 py-14 lg:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <RevealBlock className="syn-glass relative overflow-hidden rounded-3xl p-5 sm:p-10 lg:p-12">
          <div className="relative grid gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Left Column: Selected Plan Summary + Sales Value Proposition */}
            <div className="min-w-0 lg:col-span-5">
              {activePlan && (
                <div className="syn-glass-featured mb-7 rounded-2xl p-4 sm:p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-300">
                      <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#00C896]" aria-hidden="true" />
                      <span>Selected Subscription Tier</span>
                    </div>
                    {onClearSelectedPlan && (
                      <button
                        type="button"
                        onClick={onClearSelectedPlan}
                        aria-label="Clear selected plan"
                        className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium text-slate-300 transition-colors hover:bg-violet-500/20 hover:text-white cursor-pointer"
                      >
                        <X className="h-3 w-3" aria-hidden="true" />
                        <span>Clear</span>
                      </button>
                    )}
                  </div>

                  <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-display text-lg font-bold text-white sm:text-xl">
                      Synoracle {activePlan.name}
                    </h3>
                    {billingPreference === 'yearly' && activePlan.yearlyTotal !== null ? (
                      <span className="font-mono-tabular text-lg font-bold text-[#00C896]">
                        Rs. {activePlan.yearlyTotal.toLocaleString('en-PK')}/year
                      </span>
                    ) : selectedMonthlyRate !== null ? (
                      <span className="font-mono-tabular text-lg font-bold text-[#00C896]">
                        Rs. {selectedMonthlyRate.toLocaleString('en-PK')}/month
                      </span>
                    ) : (
                      <span className="font-mono-tabular text-sm font-semibold text-violet-200">
                        Custom Quote
                      </span>
                    )}
                  </div>

                  {typeof activePlan.installationCharge === 'number' && (
                    <p className="font-mono-tabular mt-1 text-xs font-medium text-violet-200">
                      + Rs. {activePlan.installationCharge.toLocaleString('en-PK')} one-time installation charge
                    </p>
                  )}

                  <p className="mt-1 text-xs text-slate-300">
                    {activePlan.limits.users} · {activePlan.limits.branches}
                    {billingPreference === 'yearly' && activePlan.yearlyTotal !== null && activePlan.annualSavingsAmount !== null
                      ? ` · Save Rs. ${activePlan.annualSavingsAmount.toLocaleString('en-PK')} (${YEARLY_DISCOUNT_PERCENT}% off Rs. ${((activePlan.monthlyPrice ?? 0) * 12).toLocaleString('en-PK')})`
                      : ''}
                  </p>
                </div>
              )}

              <p className="text-xs font-semibold tracking-wide text-[#00C896] sm:text-sm">
                {activePlan ? 'Subscription Onboarding & Sales' : 'Project & Product Inquiry'}
              </p>
              <h2 className="mt-2 font-display text-[clamp(1.6rem,4.5vw,2.45rem)] font-bold tracking-tight text-white [text-wrap:balance]">
                {activePlan
                  ? `Activate your ${activePlan.name} deployment`
                  : 'Let’s build your next software or web solution'}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#E8E8F0]/80 sm:text-base">
                Explore Synoracle POS for your business, discuss website or e-commerce
                development, or request a custom software solution tailored to your workflows.
              </p>

              {!activePlan && (
                <div className="mt-6">
                  <p className="text-xs font-medium text-slate-400">What are you looking for?</p>
                  <div
                    role="tablist"
                    aria-label="Inquiry focus"
                    className="mt-2.5 flex flex-wrap gap-2"
                  >
                    {INQUIRY_TOPICS.map((item) => {
                      const isSelected = topic === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="tab"
                          aria-selected={isSelected}
                          onClick={() => handleTopicSelect(item.id)}
                          className={`max-w-full min-h-[38px] rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-normal min-[360px]:whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
                            isSelected
                              ? item.accentClass
                              : 'border-violet-500/20 bg-[#0B0819]/85 text-slate-300 hover:border-violet-400/45 hover:text-white'
                          }`}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="mt-8 space-y-5 border-t border-violet-500/15 pt-7 text-sm">
                <div className="flex items-start gap-3.5">
                  <Building2 className="mt-0.5 h-5 w-5 shrink-0 text-[#00C896]" aria-hidden="true" />
                  <div>
                    <div className="font-semibold text-white">POS, Web &amp; Custom Scoping</div>
                    <div className="mt-0.5 text-xs text-slate-400">
                      Clear technical scope, rollout guidance, or plan onboarding within 1 business day.
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3.5">
                  <PhoneCall className="mt-0.5 h-5 w-5 shrink-0 text-indigo-400" aria-hidden="true" />
                  <div>
                    <div className="font-semibold text-white">Direct Engineering Contact</div>
                    <div className="mt-0.5 text-xs text-slate-400">
                      +1 (800) 555-0194 · Mon–Sat, 09:00–20:00 UTC
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3.5">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-violet-400" aria-hidden="true" />
                  <div>
                    <div className="font-semibold text-white">Sales &amp; Project Desk</div>
                    <div className="mt-0.5 text-xs text-slate-400 break-all">
                      enterprise@synoracle.example
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Validated Scoping & Subscription Request Form */}
            <div className="min-w-0 lg:col-span-7">
              {submittedRef ? (
                <div className="flex h-full flex-col justify-center rounded-2xl border border-violet-500/35 bg-[#0A071A]/95 p-5 text-center sm:p-8">
                  <CheckCircle2
                    className="mx-auto h-11 w-11 text-violet-300"
                    aria-hidden="true"
                  />
                  <h3 className="mt-4 font-display text-2xl font-bold text-white">
                    {activePlan ? `${activePlan.name} request received` : 'Enterprise request received'}
                  </h3>
                  <p className="mt-2 text-sm text-slate-300 break-words">
                    Thank you, <span className="font-semibold text-white">{fullName}</span>. Our
                    solutions team will contact{' '}
                    <span className="text-violet-300 break-all">{workEmail}</span> with onboarding and
                    checkout details for <span className="text-white">{companyName}</span>.
                  </p>
                  <p className="font-mono-tabular mt-4 text-xs text-slate-400">
                    Reference ID: {submittedRef}
                  </p>
                  <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row sm:flex-wrap">
                    {activePlan && activePlan.id !== 'enterprise' && (
                      <button
                        type="button"
                        onClick={handleDownloadQuotePreview}
                        className="syn-btn-primary inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-white cursor-pointer sm:w-auto"
                      >
                        <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>Download Quote Invoice</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={resetForm}
                      className="min-h-[42px] w-full rounded-lg border border-violet-500/30 bg-[#120D28] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:border-violet-400/60 cursor-pointer sm:w-auto"
                    >
                      Submit Another Inquiry
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="space-y-4 rounded-2xl border border-violet-500/20 bg-[#070513]/95 p-4 sm:p-7"
                >
                  {error && (
                    <div
                      role="alert"
                      className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs font-medium text-rose-200"
                    >
                      {error}
                    </div>
                  )}

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="sales-name" className="block text-xs font-medium text-slate-300">
                        Full Name *
                      </label>
                      <input
                        id="sales-name"
                        type="text"
                        autoComplete="name"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-violet-500/25 bg-[#0D0920]/90 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-violet-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="sales-email" className="block text-xs font-medium text-slate-300">
                        Work Email *
                      </label>
                      <input
                        id="sales-email"
                        type="email"
                        autoComplete="email"
                        required
                        value={workEmail}
                        onChange={(e) => setWorkEmail(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-violet-500/25 bg-[#0D0920]/90 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-violet-400 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="sales-company" className="block text-xs font-medium text-slate-300">
                        Company Name *
                      </label>
                      <input
                        id="sales-company"
                        type="text"
                        autoComplete="organization"
                        required
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-violet-500/25 bg-[#0D0920]/90 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-violet-400 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="sales-phone" className="block text-xs font-medium text-slate-300">
                        Phone Number
                      </label>
                      <input
                        id="sales-phone"
                        type="tel"
                        autoComplete="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-violet-500/25 bg-[#0D0920]/90 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-violet-400 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="min-w-0">
                      <label htmlFor="sales-users" className="block text-xs font-medium text-slate-300">
                        Estimated Users
                      </label>
                      <select
                        id="sales-users"
                        value={teamSize}
                        onChange={(e) => setTeamSize(e.target.value)}
                        className="mt-1.5 min-h-[42px] w-full rounded-lg border border-violet-500/25 bg-[#0D0920]/90 px-3 py-2.5 text-sm text-white focus:border-violet-400 focus:outline-none"
                      >
                        <option value="" disabled>
                          Select estimated users
                        </option>
                        <option>Up to 5 users</option>
                        <option>Up to 25 users</option>
                        <option>25–100 users</option>
                        <option>100–500 users</option>
                        <option>500+ users</option>
                      </select>
                    </div>
                    <div className="min-w-0">
                      <label htmlFor="sales-branches" className="block text-xs font-medium text-slate-300">
                        Branches
                      </label>
                      <select
                        id="sales-branches"
                        value={branchCount}
                        onChange={(e) => setBranchCount(e.target.value)}
                        className="mt-1.5 min-h-[42px] w-full rounded-lg border border-violet-500/25 bg-[#0D0920]/90 px-3 py-2.5 text-sm text-white focus:border-violet-400 focus:outline-none"
                      >
                        <option value="" disabled>
                          Select branch count
                        </option>
                        <option>1 branch</option>
                        <option>Up to 5 branches</option>
                        <option>5–15 branches</option>
                        <option>15–50 branches</option>
                        <option>50+ branches</option>
                      </select>
                    </div>
                    <div className="min-w-0">
                      <label htmlFor="sales-cycle" className="block text-xs font-medium text-slate-300">
                        Billing Preference
                      </label>
                      <select
                        id="sales-cycle"
                        value={billingPreference}
                        onChange={(e) => setBillingPreference(e.target.value as BillingCycle)}
                        className="mt-1.5 min-h-[42px] w-full rounded-lg border border-violet-500/25 bg-[#0D0920]/90 px-3 py-2.5 text-sm text-white focus:border-violet-400 focus:outline-none"
                      >
                        <option value="monthly">Monthly (PKR)</option>
                        <option value="yearly">
                          {YEARLY_DISCOUNT_PERCENT > 0 ? `Yearly (${YEARLY_DISCOUNT_PERCENT}% savings)` : 'Yearly'}
                        </option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="sales-req" className="block text-xs font-medium text-slate-300">
                      Integration &amp; Deployment Notes
                    </label>
                    <textarea
                      id="sales-req"
                      rows={3}
                      value={requirements}
                      onChange={(e) => setRequirements(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-violet-500/25 bg-[#0D0920]/90 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-violet-400 focus:outline-none"
                    />
                  </div>

                  <MagneticButton variant="primary" type="submit" className="w-full">
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {activePlan
                        ? `Request ${activePlan.name} Activation`
                        : topic === 'pos'
                          ? 'Request Synoracle POS Inquiry'
                          : topic === 'web'
                            ? 'Request Website Proposal'
                            : topic === 'custom'
                              ? 'Request Custom Software Scoping'
                              : 'Submit Sales Inquiry'}
                    </span>
                  </MagneticButton>
                </form>
              )}
            </div>
          </div>
        </RevealBlock>
      </div>
    </section>
  );
}
