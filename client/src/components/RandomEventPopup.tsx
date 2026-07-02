import { useBoardStore } from '../store/boardStore'
import { Icon, BtnIcon } from './ui'

export function RandomEventPopup() {
  const randomEventNotification = useBoardStore(s => s.randomEventNotification)
  const dismiss = useBoardStore(s => s.dismissRandomEventNotification)

  if (!randomEventNotification) return null

  const isNegative = randomEventNotification.effect?.value < 0

  return (
    <div className="fixed bottom-20 right-4 z-50 bg-surface border rounded-xl shadow-2xl p-4 max-w-xs animate-slide-in"
      style={{ borderColor: isNegative ? '#dc262660' : '#14b8a660' }}>
      <div className="flex items-start gap-3">
        <Icon name={isNegative ? 'warning-outline' : 'sparkles-outline'} size={20}
          className={`flex-shrink-0 ${isNegative ? 'text-red' : 'text-teal'}`} />
        <div className="flex-1 min-w-0">
          <div className={`text-[9px] uppercase tracking-wider font-bold ${isNegative ? 'text-red' : 'text-teal'}`}>
            RANDOM EVENT
          </div>
          <div className="text-[11px] text-text font-bold mt-0.5">{randomEventNotification.name}</div>
          <div className="text-[10px] text-text-dim mt-0.5">{randomEventNotification.description}</div>
        </div>
        <BtnIcon name="close-outline" size={14} onClick={dismiss} />
      </div>
    </div>
  )
}
