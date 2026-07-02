import { useState, useEffect } from 'react'
import { Icon, Modal, ModalHeader, Btn, BtnPrimary, BtnIcon, Input } from './ui'

export function HelpPanel() {
  const [open, setOpen] = useState(false)
  const [tab, setTab] = useState('nodes')
  const [expanded, setExpanded] = useState<Set<string>>(new Set())

  const toggle = (key: string) => {
    const next = new Set(expanded)
    next.has(key) ? next.delete(key) : next.add(key)
    setExpanded(next)
  }

  const TabBtn = ({ k, label, icon }: { k: string; label: string; icon: string }) => (
    <button onClick={() => setTab(k)}
      className={`px-2.5 py-1.5 text-[9px] rounded font-bold transition-colors flex items-center gap-1 ${
        tab === k ? 'bg-teal text-black' : 'bg-elevated text-text-dim hover:bg-hovered'
      }`}>
      <Icon name={icon} size={10} /> {label}
    </button>
  )

  const ExpandSection = ({ title, children, id }: { title: string; children: React.ReactNode; id: string }) => (
    <div className="border border-border rounded overflow-hidden">
      <button onClick={() => toggle(id)}
        className="w-full flex items-center justify-between px-2.5 py-1.5 text-[10px] text-text bg-elevated/50 hover:bg-hovered transition-colors">
        <span>{title}</span>
        <Icon name={expanded.has(id) ? 'chevron-up-outline' : 'chevron-down-outline'} size={10} className="text-text-muted" />
      </button>
      {expanded.has(id) && <div className="px-2.5 py-2 text-[10px] text-text-dim space-y-1">{children}</div>}
    </div>
  )

  const NODES_DATA: Record<string, { icon: string; color: string; desc: string }[]> = {
    foundation: [
      { icon: 'layers-outline', color: '#a855f7', desc: 'Qadr, Al-Asma — the source layer. Divine decree and divine names anchor the entire framework.' },
    ],
    compass: [
      { icon: 'navigate-outline', color: '#14b8a6', desc: 'Fitra — innate moral compass. Signals dissonance before the intellect explains it.' },
    ],
    structure: [
      { icon: 'grid-outline', color: '#f43f5e', desc: 'Persona, Core Wound — the constructed self and its founding injury.' },
    ],
    cycle: [
      { icon: 'sync-outline', color: '#f59e0b', desc: 'Disruption, Isolation, Reorientation, Growth, Self-Actualization — the transformation cycle.' },
    ],
    mechanism: [
      { icon: 'settings-outline', color: '#06b6d4', desc: 'Guilt Chain, Ego-Driven Self-Awareness, Humility, Ikhlas, Reorientation Question — internal mechanics.' },
    ],
    desire: [
      { icon: 'heart-outline', color: '#ec4899', desc: 'Shahwa, Mahabba — the spectrum of desire from raw appetite to divine love.' },
    ],
    prohibition: [
      { icon: 'shield-outline', color: '#dc2626', desc: 'Fawahish, Ithm, Baghya, Shirk, Qawl bila Ilm — boundaries and transgressions.' },
    ],
    insight: [
      { icon: 'bulb-outline', color: '#8b5cf6', desc: 'Sabr, Imagination Redirected, Naseeha Readiness — faculties that enable wisdom.' },
    ],
  }

  return (
    <>
      <BtnIcon name="book-outline" size={14} label="Framework Reference" onClick={() => setOpen(true)} />
      <Modal open={open} onClose={() => setOpen(false)} width={600}>
        <ModalHeader title="Framework Reference" icon="book-outline" onClose={() => setOpen(false)} />
        <div className="max-h-[75vh] overflow-y-auto">
          <div className="flex gap-1.5 p-3 border-b border-border overflow-x-auto">
            <TabBtn k="nodes" label="Nodes" icon="cube-outline" />
            <TabBtn k="signals" label="Signals" icon="pulse-outline" />
            <TabBtn k="biomes" label="Biomes" icon="globe-outline" />
            <TabBtn k="mechanics" label="Mechanics" icon="settings-outline" />
            <TabBtn k="compounds" label="Compounds" icon="diamond-outline" />
            <TabBtn k="lenses" label="Lenses" icon="eye-outline" />
          </div>
          <div className="p-3 space-y-2">
            {tab === 'nodes' && (
              <>
                <p className="text-[10px] text-text-muted mb-2">Nodes are organized into 8 layers. Each node has a capacity, signal rule, affinities, and conflicts.</p>
                {Object.entries(NODES_DATA).map(([layer, nodes]) => (
                  <ExpandSection key={layer} title={layer.charAt(0).toUpperCase() + layer.slice(1)} id={`node-${layer}`}>
                    {nodes.map((n, i) => (
                      <p key={i} className="flex items-start gap-1.5"><Icon name={n.icon} size={10} style={{ color: n.color }} className="mt-0.5 flex-shrink-0" />{n.desc}</p>
                    ))}
                  </ExpandSection>
                ))}
              </>
            )}
            {tab === 'signals' && (
              <div className="space-y-1 text-[10px] text-text-dim">
                <p><span className="text-teal font-bold">Amplify (×1.5):</span> Increases signal strength. Use on entry nodes to propagate further.</p>
                <p><span className="text-teal font-bold">Dampen (×0.5):</span> Reduces signal strength. Useful for controlling cascades.</p>
                <p><span className="text-amber font-bold">Invert (−1):</span> Flips signal polarity. Can turn destructive signals constructive.</p>
                <p><span className="text-coral font-bold">Gate:</span> Blocks signal if it exceeds capacity. A safety valve.</p>
                <p><span className="text-purple font-bold">Absorb:</span> Consumes the signal entirely. Can protect downstream nodes.</p>
                <p><span className="text-cyan font-bold">Redirect:</span> Changes signal path. Useful for reorientation.</p>
                <p><span className="text-amber font-bold">Cascade:</span> Propagates to all adjacent nodes. Can trigger chain reactions.</p>
                <p><span className="text-violet font-bold">Stabilize:</span> Maintains signal at current strength. Prevents overload.</p>
                <div className="mt-2 p-2 bg-elevated rounded">
                  <span className="font-bold text-text">Overload:</span> Signal exceeds Capacity → Node becomes overloaded. If unresolved, collapses.
                </div>
              </div>
            )}
            {tab === 'biomes' && (
              <div className="space-y-2">
                {[
                  { name: 'Theological', icon: 'moon-outline', color: '#a855f7', desc: 'Faith, Qadr, divine decree. Use theological nodes (Qadr, Al-Asma, Ikhlas, Sabr).' },
                  { name: 'Psychological', icon: 'happy-outline', color: '#14b8a6', desc: 'Persona, trauma, growth. Use psychological nodes (Persona, Core Wound, Disruption, Growth).' },
                  { name: 'Philosophical', icon: 'school-outline', color: '#f59e0b', desc: 'Ethics, moral dilemmas. Use philosophical nodes (Reorientation Question, Humility, Ikhlas).' },
                ].map(b => (
                  <div key={b.name} className="p-2.5 rounded border" style={{ borderColor: b.color + '33', backgroundColor: b.color + '0a' }}>
                    <div className="flex items-center gap-1.5 text-[11px] font-bold" style={{ color: b.color }}>
                      <Icon name={b.icon} size={12} /> {b.name}
                    </div>
                    <p className="text-[10px] text-text-dim mt-0.5">{b.desc}</p>
                  </div>
                ))}
                <p className="text-[10px] text-text-muted italic">Cross-biome situations require a board valid in all three biomes.</p>
              </div>
            )}
            {tab === 'mechanics' && (
              <div className="space-y-1 text-[10px] text-text-dim">
                {[
                  'Traps — situations with no correct answer. Click REFUSE to win.',
                  'Persona Mode — the "feel-good" answer is the trap.',
                  'Fog of War — info comes in stages. Without Sabr, you fail.',
                  'Mutations — a node rule randomly changes. Adapt.',
                  'Permadeath — one wrong answer = start over. 5× XP.',
                  'Revenge Rounds — the system targets your weakest concept.',
                  'Mimic Errors — deliberate misuse of framework language.',
                  'Ghost Replays — watch the top scorer\'s board after a round.',
                  'Sabotage Cards — self-imposed challenges for extra risk.',
                  'Crafting — master two nodes to forge a compound.',
                  'Daily Challenge — one attempt per day. High stakes.',
                  'Tournaments — multi-round elimination format.',
                  'Confidence Bet — calibrate your self-assessment.',
                  'Hints — spend resources to reveal guidance.',
                  'Journal — reflect after each attempt for extra XP.',
                  'Calibration Score — measures how well you estimate your performance.',
                ].map((m, i) => (
                  <ExpandSection key={i} title={m.split(' — ')[0]} id={`mech-${i}`}>
                    <p>{m.split(' — ')[1]}</p>
                  </ExpandSection>
                ))}
              </div>
            )}
            {tab === 'compounds' && (
              <div className="space-y-1 text-[10px] text-text-dim">
                {[
                  { name: 'Ibn Taymiyyah Lens', pair: 'Qadr + Al-Asma', desc: 'Sharpens theological causation.' },
                  { name: 'Kant Lens', pair: 'Humility + Ikhlas', desc: 'Categorical Imperative test.' },
                  { name: 'Jung Lens', pair: 'Persona + Core Wound', desc: 'Surfaces shadow dynamics.' },
                  { name: 'Frankl Lens', pair: 'Disruption + Reorientation', desc: 'Forces meaning-orientation.' },
                  { name: 'Maltz Lens', pair: 'Guilt Chain + Self-Actualization', desc: 'Reframes self-concept mechanics.' },
                ].map(c => (
                  <div key={c.name} className="p-2 border border-purple/20 rounded bg-purple/5">
                    <div className="text-[11px] font-bold text-purple">{c.name}</div>
                    <div className="text-[9px] text-text-muted">{c.pair} — {c.desc}</div>
                  </div>
                ))}
              </div>
            )}
            {tab === 'lenses' && (
              <div className="text-[10px] text-text-dim space-y-2">
                <p>Lenses are special compound nodes that combine two mastered nodes. They provide unique signal rules and biome coverage.</p>
                {[
                  { name: 'Ibn Taymiyyah', pair: 'qadr + al-asma', biome: 'theological', rule: 'Amplify (all)' },
                  { name: 'Kant', pair: 'humility + ikhlas', biome: 'philosophical', rule: 'Gate (adjacent)' },
                  { name: 'Jung', pair: 'persona + core-wound', biome: 'psychological', rule: 'Amplify (adjacent)' },
                  { name: 'Frankl', pair: 'disruption + reorientation', biome: 'psychological', rule: 'Redirect (adjacent)' },
                  { name: 'Maltz', pair: 'guilt-chain + self-actualization', biome: 'psychological', rule: 'Invert (adjacent)' },
                ].map(l => (
                  <div key={l.name} className="flex items-center gap-2 p-2 bg-elevated rounded">
                    <Icon name="eye-outline" size={14} className="text-indigo flex-shrink-0" />
                    <div>
                      <span className="font-bold text-text">{l.name}</span>
                      <span className="block text-[9px] text-text-muted">{l.pair} · {l.biome} · {l.rule}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="px-3 py-2 border-t border-border text-[9px] text-text-muted text-center">
          The Complete Lifecycle Framework · v10 The Spire
        </div>
      </Modal>
    </>
  )
}
