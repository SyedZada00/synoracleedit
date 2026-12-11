import { useRef } from 'react';
import { ArrowRight, Code2, Cpu, GitMerge, Workflow } from 'lucide-react';
import { useGlobeViewportZone } from '../context/SceneContext';
import { MagneticButton } from './MagneticButton';
import { RevealBlock, ScrollStaggerGroup, ScrollStaggerItem } from './MotionPrimitives';

interface CustomSoftwareSectionProps {
  onInquireCustom: () => void;
}

const CUSTOM_SOLUTIONS = [
  {
    id: 'tailored-apps',
    kicker: 'Bespoke Applications',
    title: 'Custom Business Software',
    description:
      'Internal portals, operational tools, and purpose-built desktop or web software shaped around how your team actually works.',
    detail: 'Scoped to your exact workflows',
    icon: Code2,
    variant: 'dark-glass' as const,
  },
  {
    id: 'workflow-automation',
    kicker: 'Operational Efficiency',
    title: 'Workflow & Process Automation',
    description:
      'Replace repetitive manual handoffs, spreadsheet reconciliations, and disconnected tasks with reliable automated pipelines.',
    detail: 'Fewer manual bottlenecks',
    icon: Workflow,
    variant: 'solid-amber' as const,
  },
  {
    id: 'api-integrations',
    kicker: 'Connected Systems',
    title: 'API & System Integrations',
    description:
      'Bridge accounting systems, payment gateways, storefronts, and existing databases through clean REST APIs and webhooks.',
    detail: 'Unified data synchronization',
    icon: GitMerge,
    variant: 'dark-glass' as const,
  },
  {
    id: 'end-to-end-delivery',
    kicker: 'Full Lifecycle',
    title: 'Architecture & Ongoing Delivery',
    description:
      'From initial technical discovery to production deployment and post-launch iteration, work directly with the engineers building your product.',
    detail: 'Clear milestones & maintainability',
    icon: Cpu,
    variant: 'amber-tinted' as const,
  },
];

export function CustomSoftwareSection({ onInquireCustom }: CustomSoftwareSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  useGlobeViewportZone('custom-software', sectionRef);

  return (
    <section
      id="custom-software"
      ref={sectionRef}
      aria-label="Custom Software and Digital Solutions"
      className="relative overflow-x-clip border-b border-amber-500/20 bg-[#080711]/86 py-16 text-white lg:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-[8%] h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(245,158,11,0.16)_0%,rgba(217,119,6,0.06)_48%,transparent_72%)]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <RevealBlock className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="min-w-0 max-w-3xl">
            <p className="text-xs font-semibold tracking-wide text-amber-300 sm:text-sm">
              Custom Software <span aria-hidden="true">·</span> Tailored Digital Solutions
            </p>
            <h2 className="mt-2 font-display text-[clamp(1.85rem,4.5vw,3rem)] font-bold leading-[1.1] tracking-tight text-white [text-wrap:balance]">
              Have an Idea? <span className="text-amber-400">Let&apos;s Build It.</span>
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#E8E8F0]/85 sm:text-base">
              Off-the-shelf tools do not fit every workflow. Synoracle partners with businesses to
              design and build custom software, automation systems, and tailored digital solutions.
            </p>
          </div>

          <div className="max-w-full lg:shrink-0">
            <MagneticButton
              variant="secondary"
              onClick={onInquireCustom}
              className="border-amber-400/45 bg-[#161009]/90 text-amber-200 hover:border-amber-300 hover:bg-[#21170B] hover:text-white"
            >
              <span>Start a Custom Project</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </MagneticButton>
          </div>
        </RevealBlock>

        <ScrollStaggerGroup className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {CUSTOM_SOLUTIONS.map((item) => {
            const Icon = item.icon;
            const isSolidAmber = item.variant === 'solid-amber';
            const isAmberTinted = item.variant === 'amber-tinted';

            const cardClass = isSolidAmber
              ? 'bg-gradient-to-br from-[#F59E0B] to-[#D97706] text-[#180E02] border-amber-300/60 shadow-[0_22px_48px_-20px_rgba(245,158,11,0.45)]'
              : isAmberTinted
                ? 'bg-[#17110A]/92 text-white border-amber-400/30 hover:border-amber-300/60'
                : 'syn-glass-amber text-white hover:border-amber-400/50';

            const kickerClass = isSolidAmber ? 'text-[#451A03]' : 'text-amber-300';
            const bodyClass = isSolidAmber ? 'text-[#291403]/90' : 'text-[#E8E8F0]/80';
            const dividerClass = isSolidAmber ? 'border-[#180E02]/15' : 'border-amber-400/15';
            const detailClass = isSolidAmber ? 'text-[#451A03]' : 'text-amber-200/90';
            const iconBoxClass = isSolidAmber
              ? 'bg-[#180E02]/12 border-[#180E02]/20 text-[#180E02]'
              : 'bg-amber-500/15 border-amber-400/30 text-amber-300';

            return (
              <ScrollStaggerItem key={item.id} className="h-full min-w-0">
                <article
                  className={`flex h-full flex-col justify-between rounded-2xl border p-5 transition-all duration-200 hover:-translate-y-0.5 sm:p-6 ${cardClass}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className={`text-xs font-semibold ${kickerClass}`}>{item.kicker}</span>
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${iconBoxClass}`}
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </div>
                    <h3 className="mt-4 font-display text-xl font-bold">{item.title}</h3>
                    <p className={`mt-2 text-sm leading-relaxed ${bodyClass}`}>
                      {item.description}
                    </p>
                  </div>

                  <div
                    className={`mt-5 border-t pt-4 font-mono-tabular text-xs font-semibold ${dividerClass} ${detailClass}`}
                  >
                    {item.detail}
                  </div>
                </article>
              </ScrollStaggerItem>
            );
          })}
        </ScrollStaggerGroup>
      </div>
    </section>
  );
}
