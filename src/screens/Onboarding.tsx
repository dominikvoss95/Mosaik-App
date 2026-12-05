import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { de } from '@/content/de'
import { useApp } from '@/state/AppState'
import { HelpCard, useTitle } from '@/components/ui'

export function Onboarding() {
  const { repo, refresh } = useApp()
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const page = de.onboarding.steps[step]!
  useTitle(page.title)

  async function finish() {
    await repo.completeOnboarding()
    await refresh()
    navigate('/hub', { replace: true })
  }

  return (
    <div className="flex h-full min-h-0 flex-col px-6 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))]">
      <p className="text-xs font-semibold tracking-[0.08em] text-mute uppercase">{page.kicker}</p>
      <h1 className="display mt-2 text-[2rem] leading-tight">{page.title}</h1>
      <p className="mt-3 text-[15.5px] leading-relaxed text-soft">{page.body}</p>
      {step === 0 && (
        <ul className="mt-5 space-y-2 text-sm">
          <li className="rounded-2xl bg-past-soft px-3 py-2 text-past">{de.hub.pastKicker}: {de.hub.pastTitle}</li>
          <li className="rounded-2xl bg-now-soft px-3 py-2 text-now">{de.hub.nowKicker}: {de.hub.nowTitle}</li>
          <li className="rounded-2xl bg-fut-soft px-3 py-2 text-fut">{de.hub.futKicker}: {de.hub.futTitle}</li>
        </ul>
      )}
      {step === 2 && (
        <div className="-mx-2 mt-2">
          <HelpCard />
        </div>
      )}
      <div className="mt-auto pt-6">
        <div className="mb-4 flex justify-center gap-1.5" aria-hidden="true">
          {de.onboarding.steps.map((item, index) => (
            <i key={item.kicker} className={`block h-1.5 rounded-full ${index === step ? 'w-5 bg-ink' : 'w-1.5 bg-line-strong'}`} />
          ))}
        </div>
        {step < de.onboarding.steps.length - 1 ? (
          <button className="btn btn-primary btn-block" type="button" data-testid="onboarding-next" onClick={() => setStep((value) => value + 1)}>
            {de.onboarding.next}
          </button>
        ) : (
          <button className="btn btn-primary btn-block" type="button" data-testid="onboarding-start" onClick={() => void finish()}>
            {de.onboarding.start}
          </button>
        )}
      </div>
    </div>
  )
}
