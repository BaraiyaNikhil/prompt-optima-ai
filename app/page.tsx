import Link from "next/link";

export default function Home() {
  return (
    <>
      {/* TopAppBar */}
      <header className="bg-bg-primary w-full top-0 border-b border-border-subtle sticky z-50">
      </header>

      <main className="grow flex flex-col items-center justify-center px-6 py-section-padding">
        <div className="w-full max-w-max-width mx-auto flex flex-col items-center text-center space-y-stack-lg">
          
          {/* Hero Section */}
          <div className="space-y-stack-md max-w-3xl">
            <h1 className="font-display-hero text-display-hero text-text-warm-white">
              Stop Prompting.<br />
              <span className="text-accent-gold italic">Start Commanding.</span>
            </h1>
            <p className="font-body-question text-body-question text-text-muted max-w-2xl mx-auto">
              Your messy idea deserves a precise prompt. We'll help you build one in 60 seconds, forging raw intent into weapon-grade instructions.
            </p>
            <div className="pt-stack-sm">
              <button className="gold-button w-full sm:w-auto px-8 h-[52px] bg-accent-gold text-bg-primary font-label-mono text-label-mono uppercase tracking-widest rounded-none border border-accent-gold flex items-center justify-center gap-2 mx-auto">
                Start Optimizing
                <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </button>
            </div>
          </div>

          {/* How It Works Bento */}
          <div className="w-full pt-section-padding">
            <h2 className="font-label-mono text-label-mono text-text-muted uppercase text-center mb-stack-lg tracking-widest border-b border-border-subtle pb-4 max-w-[200px] mx-auto">
              Process
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
              {/* Step 1 */}
              <div className="bg-bg-surface border border-border-subtle p-8 flex flex-col relative group hover:border-accent-gold transition-colors duration-300 text-left">
                <div className="font-label-numeric text-label-numeric text-accent-gold mb-stack-sm">01</div>
                <h3 className="font-headline-panel text-xl text-text-warm-white mb-2">The Brain Dump</h3>
                <p className="font-body-output text-sm text-text-muted">
                  Pour your raw, unedited thoughts into the machine. Don't worry about formatting or precision; just give us the raw material.
                </p>
                <div className="absolute bottom-4 right-4 opacity-30 group-hover:opacity-50 transition-opacity">
                  <span className="material-symbols-outlined text-4xl text-accent-gold">note_add</span>
                </div>
              </div>

              {/* Step 2 */}
              <div className="bg-bg-surface border border-border-subtle p-8 flex flex-col relative group hover:border-accent-gold transition-colors duration-300 text-left">
                <div className="font-label-numeric text-label-numeric text-accent-gold mb-stack-sm">02</div>
                <h3 className="font-headline-panel text-xl text-text-warm-white mb-2">The Refinement</h3>
                <p className="font-body-output text-sm text-text-muted">
                  Our engine analyzes your intent, extracting the core objective and structuring it against established, high-yield frameworks.
                </p>
                <div className="absolute bottom-4 right-4 opacity-30 group-hover:opacity-50 transition-opacity">
                  <span className="material-symbols-outlined text-4xl text-accent-gold">precision_manufacturing</span>
                </div>
              </div>

              {/* Step 3 */}
              <div className="bg-bg-surface border border-border-subtle p-8 flex flex-col relative group hover:border-accent-gold transition-colors duration-300 text-left">
                <div className="font-label-numeric text-label-numeric text-accent-gold mb-stack-sm">03</div>
                <h3 className="font-headline-panel text-xl text-text-warm-white mb-2">The Command</h3>
                <p className="font-body-output text-sm text-text-muted">
                  Receive a perfectly calibrated prompt, ready to be deployed. Clean, explicit, and engineered for optimal model comprehension.
                </p>
                <div className="absolute bottom-4 right-4 opacity-30 group-hover:opacity-50 transition-opacity">
                  <span className="material-symbols-outlined text-4xl text-accent-gold">note</span>
                </div>
              </div>
            </div>
          </div>
          
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-bg-primary w-full py-12 border-t border-border-subtle mt-auto">
        <div className="max-w-max-width mx-auto flex flex-col md:flex-row justify-between items-center px-6">
          <div className="font-label-mono text-[10px] tracking-widest uppercase text-text-muted hover:text-accent-gold transition-colors cursor-default mb-4 md:mb-0">
            © 2026 PromptOptimaAi. ALL RIGHTS RESERVED.
          </div>
          <div className="hidden font-headline-panel uppercase font-bold tracking-widest text-accent-gold">
            PromptOptimaAi
          </div>
          <div className="flex space-x-6">
            <p className="font-label-mono text-[10px] tracking-widest uppercase text-text-muted hover:text-accent-gold transition-colors cursor-help"><sup>66</sup> Make life easy for your AI and Self <sub>99</sub></p>
            <Link className="font-label-mono text-[10px] tracking-widest uppercase text-text-muted hover:text-accent-gold transition-colors cursor-pointer" href="#">
              Terms
            </Link>
          </div>
        </div>
      </footer>
    </>
  );
}
