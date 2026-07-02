import { useBoardStore } from '../store/boardStore'
import { Icon, BtnIcon } from './ui'

export function AchievementPopup() {
  const achievementNotification = useBoardStore(s => s.achievementNotification)
  const dismiss = useBoardStore(s => s.dismissAchievementNotification)

  if (!achievementNotification) return null

  return (
    <div className="fixed top-20 right-4 z-50 bg-surface border border-amber rounded-xl shadow-2xl p-4 max-w-xs animate-slide-in">
      <div className="flex items-start gap-3">
        <Icon name="trophy-outline" size={20} className="text-amber flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <div className="text-[9px] text-amber uppercase tracking-wider font-bold">
            {achievementNotification.hidden ? 'HIDDEN ACHIEVEMENT' : 'ACHIEVEMENT UNLOCKED'}
          </div>
          <div className="text-[11px] text-text font-bold mt-0.5">{achievementNotification.name}</div>
          <div className="text-[10px] text-text-dim mt-0.5">{achievementNotification.description}</div>
        </div>
        <BtnIcon name="close-outline" size={14} onClick={dismiss} />
      </div>
    </div>
  )
}
