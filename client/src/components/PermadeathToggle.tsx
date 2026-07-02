import { useBoardStore } from '../store/boardStore'
import { Icon, Btn } from './ui'

export function PermadeathToggle() {
  const permadeathEnabled = useBoardStore(s => s.permadeathEnabled)
  const toggle = useBoardStore(s => s.togglePermadeath)

  return (
    <Btn onClick={toggle}
      className={permadeathEnabled ? 'bg-red/20 text-red animate-pulse-glow' : 'bg-elevated text-text-muted'}>
      {permadeathEnabled ? <Icon name="skull-outline" size={10} /> : <Icon name="shield-outline" size={10} />}
      {' '}PERMA
    </Btn>
  )
}
