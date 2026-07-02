import { useState, useEffect } from 'react'
import { useBoardStore } from '../store/boardStore'
import { Icon, BtnPrimary, BtnRed, Btn, Input, Section } from './ui'

export function DeckManager() {
  const [open, setOpen] = useState(false)
  const decks = useBoardStore(s => s.decks)
  const loadDecks = useBoardStore(s => s.loadDecks)
  const saveDeck = useBoardStore(s => s.saveDeck)
  const loadDeck = useBoardStore(s => s.loadDeck)
  const forkDeck = useBoardStore(s => s.forkDeck)
  const deleteDeck = useBoardStore(s => s.deleteDeck)
  const deckName = useBoardStore(s => s.deckName)
  const setDeckName = useBoardStore(s => s.setDeckName)

  useEffect(() => { if (open) loadDecks() }, [open])

  return (
    <div className="relative">
      <Btn onClick={() => setOpen(!open)} className={open ? 'bg-teal text-black' : 'bg-elevated text-text-muted'}>
        <Icon name="folder-outline" size={10} /> DECKS
      </Btn>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute top-full right-0 mt-1 w-72 z-50 bg-surface border border-border rounded-lg shadow-2xl max-h-80 overflow-y-auto">
            <div className="p-3 border-b border-border">
              <div className="flex items-center gap-1.5 mb-2">
                <Icon name="folder-outline" size={12} className="text-teal" />
                <span className="text-[10px] font-bold text-text tracking-wider uppercase">Decks</span>
              </div>
              <div className="flex gap-1">
                <Input value={deckName} onChange={e => setDeckName(e.target.value)} placeholder="Name your deck..." />
                <BtnPrimary onClick={saveDeck} disabled={!deckName.trim()}>
                  <Icon name="save-outline" size={9} /> SAVE
                </BtnPrimary>
              </div>
            </div>
            <div className="p-2 space-y-1">
              {decks.length === 0 && <p className="text-[10px] text-text-muted text-center py-3">No decks saved yet.</p>}
              {decks.map(d => (
                <div key={d.id} className="flex items-center gap-1 px-2 py-1.5 rounded bg-elevated/50">
                  <div className="flex-1 min-w-0">
                    <div className="text-[10px] text-text truncate">{d.name}</div>
                    <div className="text-[8px] text-text-muted">{d.forked_from ? 'Forked · ' : ''}${d.node_budget || '?'}</div>
                  </div>
                  <Btn onClick={() => { loadDeck(d.id); setOpen(false) }}
                    className="bg-teal/15 text-teal hover:bg-teal/25"><Icon name="download-outline" size={9} /></Btn>
                  <Btn onClick={() => forkDeck(d.id)}
                    className="bg-amber/15 text-amber hover:bg-amber/25"><Icon name="git-branch-outline" size={9} /></Btn>
                  <Btn onClick={() => deleteDeck(d.id)}
                    className="bg-red/15 text-red hover:bg-red/25"><Icon name="trash-outline" size={9} /></Btn>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
