import { useState } from 'react'
import { useBoardStore } from '../store/boardStore'
import { Icon, BtnPrimary, BtnGhost } from './ui'

const STEPS = [
  {
    title: 'Welcome!',
    icon: 'hand-left-outline',
    text: `You are a MUHASIB — someone who looks inside themselves.\n\nYour job: build a "circuit board" of ideas, then test it against real-life situations.\n\nIf your circuit holds → you win.\nIf it breaks → you watch the replay and learn.`,
    graphic: (
      <div className="flex items-center justify-center gap-4 py-4">
        <div className="w-16 h-16 rounded-full bg-teal/20 border-2 border-teal flex items-center justify-center"><Icon name="brain-outline" size={28} className="text-teal" /></div>
        <Icon name="arrow-forward-outline" size={20} className="text-text-muted" />
        <div className="w-14 h-14 rounded-lg bg-amber/20 border-2 border-amber flex items-center justify-center"><Icon name="flash-outline" size={22} className="text-amber" /></div>
        <Icon name="arrow-forward-outline" size={20} className="text-text-muted" />
        <div className="w-16 h-16 rounded-full bg-purple/20 border-2 border-purple flex items-center justify-center"><Icon name="checkmark-circle-outline" size={28} className="text-purple" /></div>
      </div>
    ),
  },
  {
    title: 'Nodes = Building Blocks',
    icon: 'cube-outline',
    text: `Each idea is a NODE. Nodes have:\n\n• Capacity — how much signal they can hold\n• Rule — amplify, dampen, gate, etc.\n• Affinities — nodes they work well with\n\nMaster a node and you can CRAFT it with another to make something stronger!`,
    graphic: (
      <div className="flex flex-wrap items-center justify-center gap-2 py-2">
        <div className="w-24 h-16 rounded-lg bg-teal/20 border-2 border-teal flex flex-col items-center justify-center">
          <Icon name="flash-outline" size={16} className="text-teal" />
          <span className="text-text font-bold text-[9px]">Disruption</span>
          <span className="text-text-muted text-[8px]">Cap: 3 • Amplify</span>
        </div>
        <Icon name="arrow-forward-outline" size={14} className="text-text-muted" />
        <div className="w-24 h-16 rounded-lg bg-amber/20 border-2 border-amber flex flex-col items-center justify-center">
          <Icon name="lock-closed-outline" size={16} className="text-amber" />
          <span className="text-text font-bold text-[9px]">Isolation</span>
          <span className="text-text-muted text-[8px]">Cap: 3 • Gate</span>
        </div>
        <Icon name="arrow-forward-outline" size={14} className="text-text-muted" />
        <div className="w-24 h-16 rounded-lg bg-purple/20 border-2 border-purple flex flex-col items-center justify-center">
          <Icon name="compass-outline" size={16} className="text-purple" />
          <span className="text-text font-bold text-[9px]">Reorientation</span>
          <span className="text-text-muted text-[8px]">Cap: 3 • Redirect</span>
        </div>
      </div>
    ),
  },
  {
    title: 'The Circuit Board',
    icon: 'git-network-outline',
    text: `Drag nodes onto the CANVAS (center). Connect them by dragging from CORAL handle → TEAL handle.\n\nDirection matters! Signals flow one way.\n\nPress BACKSPACE to delete a node or wire.\n\nDormant → Active → Overloaded → Collapsed`,
    graphic: (
      <div className="flex flex-col items-center gap-2 py-2">
        <div className="flex items-center justify-center gap-1">
          <div className="w-12 h-12 rounded-lg bg-node-dormant border-2 border-teal flex items-center justify-center"><Icon name="radio-button-off-outline" size={18} className="text-teal" /></div>
          <div className="w-5 h-0.5 bg-amber relative"><span className="absolute right-0 top-1 text-[8px] text-amber">1.0</span></div>
          <div className="w-12 h-12 rounded-lg bg-node-dormant border-2 border-amber flex items-center justify-center"><Icon name="radio-button-on-outline" size={18} className="text-amber" /></div>
          <div className="w-5 h-0.5 bg-coral" />
          <div className="w-12 h-12 rounded-lg bg-node-dormant border-2 border-coral flex items-center justify-center"><Icon name="warning-outline" size={18} className="text-coral" /></div>
        </div>
        <div className="flex gap-3 text-[9px] text-text-muted">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-teal" /> Dormant</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber" /> Active</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-coral" /> Overloaded</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red" /> Collapsed</span>
        </div>
      </div>
    ),
  },
  {
    title: 'Signal Flow',
    icon: 'pulse-outline',
    text: `When you click RESOLVE, an electrical signal flows through your circuit.\n\nEach node transforms the signal:\n\n📢 Amplify (×1.5) — makes it stronger\n🔇 Dampen (×0.5) — makes it weaker\n🔄 Invert (−1) — flips it\n🚪 Gate — blocks if too strong\n🧽 Absorb — eats the signal\n\nIf signal > capacity → OVERLOAD → COLLAPSE`,
    graphic: (
      <div className="flex flex-col items-center gap-1.5 py-2">
        <div className="flex items-center gap-1 text-[14px]">
          <Icon name="flash-outline" size={14} className="text-amber" />3
          <Icon name="arrow-forward-outline" size={12} className="text-text-muted" />
          <div className="bg-teal/30 rounded px-2 py-0.5 border border-teal text-[10px]">Amplify <span className="text-amber">×1.5</span></div>
          <Icon name="arrow-forward-outline" size={12} className="text-text-muted" />
          <Icon name="flash-outline" size={14} className="text-amber" />4.5
        </div>
        <div className="flex items-center gap-1 text-[14px]">
          <Icon name="flash-outline" size={14} className="text-amber" />3
          <Icon name="arrow-forward-outline" size={12} className="text-text-muted" />
          <div className="bg-amber/30 rounded px-2 py-0.5 border border-amber text-[10px]">Dampen <span className="text-teal">×0.5</span></div>
          <Icon name="arrow-forward-outline" size={12} className="text-text-muted" />
          <Icon name="flash-outline" size={14} className="text-amber" />1.5
        </div>
        <div className="flex items-center gap-1 text-[14px]">
          <Icon name="flash-outline" size={14} className="text-amber" />4
          <Icon name="arrow-forward-outline" size={12} className="text-text-muted" />
          <div className="bg-red/30 rounded px-2 py-0.5 border border-red text-[10px]">Capacity <span className="text-red">3</span></div>
          <Icon name="arrow-forward-outline" size={12} className="text-text-muted" />
          <span className="text-red text-[10px] font-bold">OVERLOAD</span>
        </div>
      </div>
    ),
  },
  {
    title: 'How To Play',
    icon: 'play-outline',
    text: `1. Click a node on the LEFT panel to add it\n2. Wire nodes together (coral → teal handles)\n3. Pick a SITUATION on the RIGHT panel\n4. Set your CONFIDENCE BET (0-100%)\n5. Click RESOLVE BOARD\n6. See your score. If you fail, REPLAY to learn.`,
    graphic: (
      <div className="flex items-center justify-center gap-1.5 py-2">
        {[
          { icon: 'cube-outline', label: 'Add', color: 'teal' },
          { icon: 'git-branch-outline', label: 'Wire', color: 'amber' },
          { icon: 'flash-outline', label: 'Resolve', color: 'purple' },
          { icon: 'stats-chart-outline', label: 'Score', color: 'teal' },
        ].map((s, i) => (
          <div key={i} className="flex items-center gap-1.5">
            <div className={`flex flex-col items-center gap-0.5`}>
              <div className={`w-12 h-9 rounded bg-${s.color}/20 border border-${s.color} flex items-center justify-center`}>
                <Icon name={s.icon} size={14} className={`text-${s.color}`} />
              </div>
              <span className="text-[8px] text-text-muted">{s.label}</span>
            </div>
            {i < 3 && <Icon name="arrow-forward-outline" size={12} className="text-text-muted" />}
          </div>
        ))}
      </div>
    ),
  },
  {
    title: 'How Scoring Works',
    icon: 'stats-chart-outline',
    text: `Your score depends on THREE things:\n\n🧩 Nodes matched (40%) — did you use the right concepts?\n🔗 Edges matched (40%) — did you wire them correctly?\n🎯 Outcome match (20%) — did the board resolve correctly?\n\n≥70% = CORRECT • ≥40% = PARTIAL • <40% = INCORRECT`,
    graphic: (
      <div className="flex flex-col items-center gap-2 py-2">
        <div className="flex items-center gap-3">
          {[
            { label: 'Nodes', pct: 40, color: 'teal' },
            { label: 'Edges', pct: 40, color: 'amber' },
            { label: 'Outcome', pct: 20, color: 'purple' },
          ].map(s => (
            <div key={s.label} className="flex flex-col items-center">
              <div className={`w-12 h-12 rounded-full bg-${s.color}/20 border-2 border-${s.color} flex items-center justify-center text-[11px] font-bold text-${s.color}`}>{s.pct}%</div>
              <span className="text-[8px] text-text-muted mt-0.5">{s.label}</span>
            </div>
          ))}
        </div>
        <div className="flex gap-1.5 text-[9px]">
          <span className="px-2 py-0.5 rounded bg-teal/15 text-teal font-bold">≥70% Correct</span>
          <span className="px-2 py-0.5 rounded bg-amber/15 text-amber font-bold">≥40% Partial</span>
          <span className="px-2 py-0.5 rounded bg-red/15 text-red font-bold">&lt;40% Incorrect</span>
        </div>
      </div>
    ),
  },
  {
    title: 'Special Mechanics',
    icon: 'flask-outline',
    text: `The game has TRAPS — situations with no right answer. Click REFUSE to win.\n\n🎭 PERSONA MODE — the "feel-good" answer is the trap.\n🌫️ FOG OF WAR — info comes in stages. Without SABR, you fail.\n🔀 MUTATIONS — a node's rule randomly changes. Adapt!\n\n💀 PERMADEATH — one wrong answer = start over. 5× XP though!`,
    graphic: (
      <div className="grid grid-cols-2 gap-1.5 py-2">
        {[
          { icon: 'warning-outline', label: 'TRAP', desc: 'Refuse to win', color: 'red' },
          { icon: 'person-outline', label: 'PERSONA', desc: 'Ego = trap', color: 'amber' },
          { icon: 'cloudy-outline', label: 'FOG', desc: 'Use Sabr!', color: 'indigo' },
          { icon: 'shuffle-outline', label: 'MUTATE', desc: 'Rule changes!', color: 'coral' },
        ].map(s => (
          <div key={s.label} className={`bg-${s.color}/10 rounded p-1.5 text-center border border-${s.color}/20`}>
            <Icon name={s.icon} size={16} className={`text-${s.color}`} />
            <div className={`text-[9px] text-${s.color} font-bold`}>{s.label}</div>
            <div className="text-[8px] text-text-muted">{s.desc}</div>
          </div>
        ))}
      </div>
    ),
  },
  {
    title: 'Three Biomes',
    icon: 'globe-outline',
    text: `Situations live in three WORLDS (biomes):\n\n🟣 THEOLOGICAL — faith, Qadr, divine decree\n🟢 PSYCHOLOGICAL — Persona, trauma, growth\n🟡 PHILOSOPHICAL — ethics, moral dilemmas\n\nSome nodes behave DIFFERENTLY per biome!\n\n🌟 CROSS-BIOME situations need a deck that works in ALL THREE.`,
    graphic: (
      <div className="flex items-center justify-center gap-3 py-2">
        {[
          { icon: 'moon-outline', label: 'THEO', color: '#a855f7' },
          { icon: 'happy-outline', label: 'PSYCH', color: '#14b8a6' },
          { icon: 'school-outline', label: 'PHIL', color: '#f59e0b' },
        ].map(b => (
          <div key={b.label} className="w-16 h-16 rounded-xl flex flex-col items-center justify-center border-2" style={{ backgroundColor: b.color + '18', borderColor: b.color }}>
            <Icon name={b.icon} size={18} style={{ color: b.color }} />
            <span className="text-[8px] font-bold mt-0.5" style={{ color: b.color }}>{b.label}</span>
          </div>
        ))}
      </div>
    ),
  },
  {
    title: 'Multiplayer Fun',
    icon: 'people-outline',
    text: `★ DAILY CHALLENGE — one situation per day. Single attempt.\n\n👻 GHOST REPLAY — watch the top scorer's board replay.\n\n🗡️ SABOTAGE CARDS — self-imposed challenges for extra risk.\n\n🎓 MENTOR MODE — design your own situations (level 3+).`,
    graphic: (
      <div className="flex items-center justify-center gap-2 py-2">
        {[
          { icon: 'star-outline', label: 'Daily', color: 'amber' },
          { icon: 'eye-outline', label: 'Ghost', color: 'teal' },
          { icon: 'flash-outline', label: 'Sabotage', color: 'coral' },
          { icon: 'school-outline', label: 'Mentor', color: 'purple' },
        ].map(s => (
          <div key={s.label} className="flex flex-col items-center">
            <div className={`w-12 h-12 rounded-full bg-${s.color}/15 border-2 border-${s.color} flex items-center justify-center`}>
              <Icon name={s.icon} size={18} className={`text-${s.color}`} />
            </div>
            <span className={`text-[8px] text-${s.color} mt-0.5`}>{s.label}</span>
          </div>
        ))}
      </div>
    ),
  },
  {
    title: "You're Ready!",
    icon: 'rocket-outline',
    text: `You are now ready to begin your muhasaba journey.\n\nRemember:\n• Build your circuit\n• Wire it correctly\n• Test it against life\n• Learn from failures\n\n"The one who knows himself knows his Lord."`,
    graphic: (
      <div className="flex flex-col items-center gap-2 py-2">
        <Icon name="rocket-outline" size={40} className="text-teal" />
        <div className="flex gap-1">
          {['cube-outline', 'git-branch-outline', 'flash-outline', 'book-outline', 'trophy-outline'].map((icon, i) => (
            <div key={i} className={`w-8 h-8 rounded-lg flex items-center justify-center ${i % 2 === 0 ? 'bg-teal/15 border border-teal' : 'bg-amber/15 border border-amber'}`}>
              <Icon name={icon} size={14} className={i % 2 === 0 ? 'text-teal' : 'text-amber'} />
            </div>
          ))}
        </div>
      </div>
    ),
  },
]

export function TutorialOverlay() {
  const [step, setStep] = useState(0)
  const showTutorial = useBoardStore(s => s.showTutorial)
  const dismissTutorial = useBoardStore(s => s.dismissTutorial)

  if (!showTutorial) return null

  const current = STEPS[step]
  const isLast = step === STEPS.length - 1

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-base/70 backdrop-blur-sm animate-fade-in">
      <div className="w-[500px] max-w-[92vw] bg-surface border border-border rounded-xl shadow-2xl overflow-hidden">
        {/* Dots */}
        <div className="flex gap-1.5 justify-center pt-4 pb-2">
          {STEPS.map((_, i) => (
            <div key={i} onClick={() => setStep(i)}
              className={`h-1.5 rounded-full cursor-pointer transition-all duration-300 ${i === step ? 'w-7 bg-teal' : 'w-1.5 bg-node-dormant hover:bg-hovered'}`} />
          ))}
        </div>

        <div className="px-5 pb-4">
          {/* Step counter */}
          <div className="text-center text-[9px] text-text-muted mb-2">{step + 1} / {STEPS.length}</div>

          {/* Title */}
          <div className="flex items-center justify-center gap-2 mb-2">
            <Icon name={current.icon} size={18} className="text-teal" />
            <h2 className="text-[15px] font-bold text-text">{current.title}</h2>
          </div>

          {/* Graphic */}
          {current.graphic && <div className="mb-3">{current.graphic}</div>}

          {/* Text */}
          <div className="mb-4 px-1">
            {current.text.split('\n').filter(Boolean).map((line, i) => {
              const isBullet = line.trim().startsWith('•') || line.trim().startsWith('—') || line.trim().match(/^\d+\./)
              const isHeader = line.trim().endsWith(':') && !line.includes('—')
              return (
                <p key={i} className={`text-[11px] leading-relaxed ${isHeader ? 'text-amber font-bold mt-1.5' : isBullet ? 'text-text-dim pl-3' : 'text-text-dim'}`}>
                  {line}
                </p>
              )
            })}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between">
            <button onClick={dismissTutorial} className="text-[10px] text-text-muted hover:text-text px-2 py-1 transition-colors">SKIP</button>
            <div className="flex gap-2">
              {step > 0 && <BtnGhost onClick={() => setStep(s => s - 1)}><Icon name="arrow-back-outline" size={10} /> BACK</BtnGhost>}
              <BtnPrimary onClick={() => { isLast ? dismissTutorial() : setStep(s => s + 1) }}>
                {isLast ? <><Icon name="rocket-outline" size={10} /> START</> : <>NEXT <Icon name="arrow-forward-outline" size={10} /></>}
              </BtnPrimary>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
