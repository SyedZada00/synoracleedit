import { useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useGlobeViewportZone } from '../context/SceneContext';
import { FAQ_ITEMS } from '../data/pricingData';
import { RevealBlock } from './MotionPrimitives';

export function FaqSection() {
  const [openId, setOpenId] = useState<string>(FAQ_ITEMS[0].id);
  const sectionRef = useRef<HTMLElement | null>(null);
  useGlobeViewportZone('faq-section', sectionRef);

  return (
    <section ref={sectionRef} id="faq" className="border-t border-violet-500/15 bg-[#080711]/92 py-16 lg:py-24">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <RevealBlock className="text-center">
          <p className="text-sm font-medium text-[#F6DFB8]">Frequently Asked Questions</p>
          <h2 className="mt-2 font-display text-[clamp(1.6rem,4.5vw,2.5rem)] font-bold tracking-tight text-white [text-wrap:balance]">Billing, scaling, and support clarity</h2>
        </RevealBlock>

        <RevealBlock delay={0.08}>
          <div className="mt-10 divide-y divide-violet-500/15 rounded-2xl border border-[#A8A5E8]/28 bg-gradient-to-br from-[#121122]/94 via-[#0E091E]/95 to-[#090616]/98 shadow-[0_24px_60px_-24px_rgba(79,70,229,0.28)]">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div key={item.id} className={`px-5 py-4 transition-colors sm:px-6 sm:py-5 ${isOpen ? 'bg-white/[0.025]' : ''}`}>
                  <button type="button" onClick={() => setOpenId(isOpen ? '' : item.id)} aria-expanded={isOpen} className="flex w-full items-center justify-between gap-4 rounded-md text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400">
                    <span className={`min-w-0 font-display text-base font-semibold transition-colors sm:text-lg ${isOpen ? 'text-[#DDA7FF]' : 'text-white'}`}>{item.question}</span>
                    <ChevronDown className={`h-5 w-5 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180 text-[#F6DFB8]' : 'text-[#A8A5E8]'}`} aria-hidden="true" />
                  </button>
                  
                  <div className={`accordion-content ${isOpen ? 'open' : ''}`}>
                    <div className="accordion-inner">
                      <p className="mt-3 pr-2 text-sm leading-relaxed text-[#E8E8F0]/85 sm:pr-6">{item.answer}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </RevealBlock>
      </div>
    </section>
  );
}