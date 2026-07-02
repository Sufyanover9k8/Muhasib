import { useState } from 'react'
import { useBoardStore } from '../store/boardStore'
import { api } from '../api'
import { Icon, Panel, PanelHeader, BtnPurple, BtnRed, Input, Select, Textarea } from './ui'

export function MentorPanel() {
  const mentorPanelOpen = useBoardStore(s => s.mentorPanelOpen)
  const setMentorPanelOpen = useBoardStore(s => s.setMentorPanelOpen)
  const profile = useBoardStore(s => s.profile)
  const [title, setTitle] = useState('')
  const [biome, setBiome] = useState('psychological')
  const [tier, setTier] = useState('isolation')
  const [prompt, setPrompt] = useState('')
  const [question, setQuestion] = useState('')
  const [hint, setHint] = useState('')
  const [requiredNodes, setRequiredNodes] = useState('')
  const [expectedOutcome, setExpectedOutcome] = useState('stable')
  const [description, setDescription] = useState('')
  const [saving, setSaving] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState('')

  if (!mentorPanelOpen) return null

  const canMentor = (profile?.level || 0) >= 3

  if (!canMentor) {
    return (
      <Panel>
        <PanelHeader title="Mentor Mode" icon="school-outline">
          <BtnRed onClick={() => setMentorPanelOpen(false)} size="sm"><Icon name="close-outline" size={9} /></BtnRed>
        </PanelHeader>
        <div className="p-3">
          <div className="p-3 rounded bg-elevated text-[11px] text-text-muted">
            Mentor Mode unlocks at <span className="text-amber font-bold">Level 3</span>.
            Current level: <span className="text-text font-bold">{profile?.level || 1}</span>
          </div>
        </div>
      </Panel>
    )
  }

  const handleSave = async () => {
    if (!title || !prompt || !question || !requiredNodes) {
      setError('Title, prompt, question, and required nodes are required.')
      return
    }
    setSaving(true)
    setError('')
    try {
      const nodes = requiredNodes.split(',').map(s => s.trim()).filter(Boolean)
      const res = await api.mentor.create({
        title, biome, difficulty_tier: tier,
        body_json: { prompt, question, scenarioType: 'scenario-analysis', hint, signalInput: { entryNodes: [], strength: 1 } },
        correct_resolution_json: { requiredNodes: nodes, requiredEdges: [], expectedOutcome, description },
      })
      setResult(res)
      setTitle(''); setPrompt(''); setQuestion(''); setHint(''); setRequiredNodes(''); setDescription('')
    } catch (err) { setError('Failed to create situation.') }
    setSaving(false)
  }

  return (
    <Panel>
      <PanelHeader title="Mentor Mode" icon="school-outline">
        <BtnRed onClick={() => setMentorPanelOpen(false)} size="sm"><Icon name="close-outline" size={9} /></BtnRed>
      </PanelHeader>
      <div className="p-3 space-y-2">
        {result ? (
          <div className="p-3 rounded bg-teal/20 text-[11px] text-teal flex items-center gap-2">
            <Icon name="checkmark-circle" size={14} /> Situation created! ID: {result.id}
            <button onClick={() => setResult(null)} className="ml-auto text-[10px] text-text-muted hover:text-text">Create another</button>
          </div>
        ) : (
          <>
            <p className="text-[10px] text-text-muted">Design a situation for other players.</p>
            <div className="space-y-1.5">
              <div>
                <label className="text-[9px] text-text-muted uppercase tracking-wider">Title</label>
                <Input value={title} onChange={e => setTitle(e.target.value)} />
              </div>
              <div className="flex gap-2">
                <div className="flex-1">
                  <label className="text-[9px] text-text-muted uppercase tracking-wider">Biome</label>
                  <Select value={biome} onChange={e => setBiome(e.target.value)}>
                    <option value="psychological">Psychological</option>
                    <option value="theological">Theological</option>
                    <option value="philosophical">Philosophical</option>
                  </Select>
                </div>
                <div className="flex-1">
                  <label className="text-[9px] text-text-muted uppercase tracking-wider">Tier</label>
                  <Select value={tier} onChange={e => setTier(e.target.value)}>
                    <option value="isolation">Isolation</option>
                    <option value="connection">Connection</option>
                    <option value="application">Application</option>
                    <option value="precision">Precision</option>
                  </Select>
                </div>
              </div>
              <div>
                <label className="text-[9px] text-text-muted uppercase tracking-wider">Prompt</label>
                <Textarea value={prompt} onChange={e => setPrompt(e.target.value)} rows={3} />
              </div>
              <div>
                <label className="text-[9px] text-text-muted uppercase tracking-wider">Question</label>
                <Textarea value={question} onChange={e => setQuestion(e.target.value)} rows={2} />
              </div>
              <div>
                <label className="text-[9px] text-text-muted uppercase tracking-wider">Hint</label>
                <Input value={hint} onChange={e => setHint(e.target.value)} />
              </div>
              <div>
                <label className="text-[9px] text-text-muted uppercase tracking-wider">Required Nodes (comma-separated)</label>
                <Input value={requiredNodes} onChange={e => setRequiredNodes(e.target.value)} placeholder="fitra, sabr, humility" />
              </div>
              <div>
                <label className="text-[9px] text-text-muted uppercase tracking-wider">Expected Outcome</label>
                <Select value={expectedOutcome} onChange={e => setExpectedOutcome(e.target.value)}>
                  <option value="stable">Stable</option>
                  <option value="collapsed">Collapsed</option>
                  <option value="total_collapse">Total Collapse</option>
                  <option value="dormant">Dormant</option>
                </Select>
              </div>
              <div>
                <label className="text-[9px] text-text-muted uppercase tracking-wider">Description</label>
                <Input value={description} onChange={e => setDescription(e.target.value)} />
              </div>
              {error && <div className="text-[10px] text-red">{error}</div>}
              <BtnPurple onClick={handleSave} loading={saving} className="w-full" size="sm">
                <Icon name="sparkles-outline" size={11} /> PUBLISH SITUATION
              </BtnPurple>
            </div>
          </>
        )}
      </div>
    </Panel>
  )
}
