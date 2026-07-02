import { useBoardStore } from '../store/boardStore'
import { Icon, BtnPurple, BtnIcon, Section } from './ui'

export function CraftingPanel() {
  const availableCompounds = useBoardStore(s => s.availableCompounds)
  const discoveredCompounds = useBoardStore(s => s.discoveredCompounds)
  const craftCompound = useBoardStore(s => s.craftCompound)
  const craftNotification = useBoardStore(s => s.craftNotification)
  const dismissCraftNotification = useBoardStore(s => s.dismissCraftNotification)

  if (craftNotification) {
    return (
      <div className="fixed top-20 right-4 z-50 bg-surface border border-purple/40 rounded-xl shadow-2xl p-4 max-w-xs animate-slide-in">
        <div className="flex items-start gap-3">
          <Icon name="diamond-outline" size={18} className="text-purple flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <div className="text-[9px] text-purple uppercase tracking-wider font-bold">CRAFT DISCOVERED</div>
            <div className="text-[11px] text-text font-bold mt-0.5">{craftNotification}</div>
          </div>
          <BtnIcon name="close-outline" size={14} onClick={dismissCraftNotification} />
        </div>
      </div>
    )
  }

  if (!availableCompounds?.length && !discoveredCompounds?.length) return null

  return (
    <div className="w-64 bg-surface border-r border-border overflow-y-auto flex-shrink-0">
      <div className="px-3 py-2.5 border-b border-border bg-elevated/30">
        <div className="flex items-center gap-2">
          <Icon name="diamond-outline" size={14} className="text-purple" />
          <h2 className="text-[11px] font-bold text-text tracking-wider uppercase">Crafting</h2>
        </div>
      </div>
      {availableCompounds?.map(c => (
        <Section key={c.id} title={c.name} icon="sparkles-outline">
          <p className="text-[9px] text-text-muted">{c.description}</p>
          <div className="text-[8px] text-text-muted mt-0.5">{c.node_a_key} + {c.node_b_key}</div>
          <BtnPurple onClick={() => craftCompound(c.compound_key)} size="sm" className="mt-1.5">
            <Icon name="flask-outline" size={9} /> FORGE
          </BtnPurple>
        </Section>
      ))}
      {discoveredCompounds?.length > 0 && (
        <Section title="Discovered" icon="checkmark-circle-outline">
          <div className="flex flex-wrap gap-1">
            {discoveredCompounds.map((d: any) => (
              <span key={d.id} className="text-[9px] px-1.5 py-0.5 rounded bg-purple/10 text-purple">{d.name || d.compound_key}</span>
            ))}
          </div>
        </Section>
      )}
    </div>
  )
}
