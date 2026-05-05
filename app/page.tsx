import Link from 'next/link';

export default function Home() {
  return (
    <>
      {/* TopAppBar */}
      <header className="bg-bg-primary border-border-subtle sticky top-0 z-50 w-full border-b"></header>

      <main className="py-section-padding flex grow flex-col items-center justify-center px-6">
        <div className="max-w-max-width space-y-stack-lg mx-auto flex w-full flex-col items-center text-center">
          {/* Hero Section */}
          <div className="space-y-stack-md max-w-3xl">
            <h1 className="font-display-hero text-display-hero text-text-warm-white">
              Stop Prompting.
              <br />
              <span className="text-accent-gold italic">Start Commanding.</span>
            </h1>
            <p className="font-body-question text-body-question text-text-muted mx-auto max-w-2xl">
              Your messy idea deserves a precise prompt. We'll help you build
              one in 60 seconds, forging raw intent into weapon-grade
              instructions.
            </p>
            <div className="pt-stack-sm">
              <Link href="/optimize">
                <button className="gold-button bg-accent-gold text-bg-primary font-label-mono text-label-mono border-accent-gold mx-auto flex h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-none border px-8 tracking-widest uppercase sm:w-auto">
                  Start Optimizing
                  <span className="material-symbols-outlined text-sm">
                    arrow_forward
                  </span>
                </button>
              </Link>
            </div>
          </div>

          {/* How It Works Bento */}
          <div className="pt-section-padding w-full">
            <h2 className="font-label-mono text-label-mono text-text-muted mb-stack-lg border-border-subtle mx-auto max-w-[200px] border-b pb-4 text-center tracking-widest uppercase">
              Process
            </h2>
            <div className="gap-gutter grid grid-cols-1 md:grid-cols-3">
              {/* Step 1 */}
              <div className="bg-bg-surface border-border-subtle group hover:border-accent-gold relative flex flex-col border p-8 text-left transition-colors duration-300">
                <div className="font-label-numeric text-label-numeric text-accent-gold mb-stack-sm">
                  01
                </div>
                <h3 className="font-headline-panel text-text-warm-white mb-2 text-xl">
                  The Brain Dump
                </h3>
                <p className="font-body-output text-text-muted text-sm">
                  Pour your raw, unedited thoughts into the machine. Don't worry
                  about formatting or precision; just give us the raw material.
                </p>
                <div className="absolute right-4 bottom-4 opacity-30 transition-opacity group-hover:opacity-50">
                  <span className="material-symbols-outlined text-accent-gold text-4xl">
                    note_add
                  </span>
                </div>
              </div>

              {/* Step 2 */}
              <div className="bg-bg-surface border-border-subtle group hover:border-accent-gold relative flex flex-col border p-8 text-left transition-colors duration-300">
                <div className="font-label-numeric text-label-numeric text-accent-gold mb-stack-sm">
                  02
                </div>
                <h3 className="font-headline-panel text-text-warm-white mb-2 text-xl">
                  The Refinement
                </h3>
                <p className="font-body-output text-text-muted text-sm">
                  Our engine analyzes your intent, extracting the core objective
                  and structuring it against established, high-yield frameworks.
                </p>
                <div className="absolute right-4 bottom-4 opacity-30 transition-opacity group-hover:opacity-50">
                  <span className="material-symbols-outlined text-accent-gold text-4xl">
                    precision_manufacturing
                  </span>
                </div>
              </div>

              {/* Step 3 */}
              <div className="bg-bg-surface border-border-subtle group hover:border-accent-gold relative flex flex-col border p-8 text-left transition-colors duration-300">
                <div className="font-label-numeric text-label-numeric text-accent-gold mb-stack-sm">
                  03
                </div>
                <h3 className="font-headline-panel text-text-warm-white mb-2 text-xl">
                  The Command
                </h3>
                <p className="font-body-output text-text-muted text-sm">
                  Receive a perfectly calibrated prompt, ready to be deployed.
                  Clean, explicit, and engineered for optimal model
                  comprehension.
                </p>
                <div className="absolute right-4 bottom-4 opacity-30 transition-opacity group-hover:opacity-50">
                  <span className="material-symbols-outlined text-accent-gold text-4xl">
                    note
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-bg-primary border-border-subtle mt-auto w-full border-t py-12">
        <div className="max-w-max-width mx-auto flex flex-col items-center justify-between px-6 md:flex-row">
          <div className="font-label-mono text-text-muted hover:text-accent-gold mb-4 cursor-default text-[10px] tracking-widest uppercase transition-colors md:mb-0">
            © 2026 PromptOptimaAi. ALL RIGHTS RESERVED.
          </div>
          <div className="font-headline-panel text-accent-gold hidden font-bold tracking-widest uppercase">
            PromptOptimaAi
          </div>
          <div className="flex space-x-6">
            <p className="font-label-mono text-text-muted hover:text-accent-gold cursor-help text-[10px] tracking-widest uppercase transition-colors">
              <sup>66</sup> Make life easy for your AI and Self <sub>99</sub>
            </p>
            <Link
              className="font-label-mono text-text-muted hover:text-accent-gold cursor-pointer text-[10px] tracking-widest uppercase transition-colors"
              href="#"
            >
              Terms
            </Link>
          </div>
        </div>
      </footer>
    </>
  );
}
