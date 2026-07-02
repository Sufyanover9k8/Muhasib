import { useState } from 'react'
import { useBoardStore } from '../store/boardStore'
import { Icon, Modal, ModalHeader, BtnPrimary, BtnGhost, Input } from './ui'

export function JournalDialog() {
  const journalPromptOpen = useBoardStore(s => s.journalPromptOpen)
  const submitJournal = useBoardStore(s => s.submitJournal)
  const closeJournalPrompt = useBoardStore(s => s.closeJournalPrompt)
  const [text, setText] = useState('')

  if (!journalPromptOpen) return null

  const handleLog = () => {
    if (!text.trim()) return
    submitJournal(text.trim())
    setText('')
  }

  return (
    <Modal open={journalPromptOpen} onClose={closeJournalPrompt} width={420}>
      <ModalHeader title="Framework Journal" icon="book-outline" onClose={closeJournalPrompt} />
      <div className="p-4 space-y-3">
        <p className="text-[10px] text-text-dim">Record your reflection on this attempt. What did the framework reveal about the situation?</p>
        <Input value={text} onChange={e => setText(e.target.value)} placeholder="Type your reflection..." autoFocus onKeyDown={e => e.key === 'Enter' && handleLog()} />
        <div className="flex gap-2">
          <BtnPrimary onClick={handleLog} disabled={!text.trim()}>
            <Icon name="book-outline" size={10} /> LOG REFLECTION
          </BtnPrimary>
          <BtnGhost onClick={() => { closeJournalPrompt(); setText('') }}>
            SKIP
          </BtnGhost>
        </div>
      </div>
    </Modal>
  )
}
