import { useState, useEffect } from 'react'
import { Icon, Modal, ModalHeader, BtnPrimary, BtnRed, Btn, BtnIcon, Input } from './ui'

export function SettingsPanel() {
  const [open, setOpen] = useState(false)
  const [key, setKey] = useState('')
  const [saved, setSaved] = useState(false)
  const [testResult, setTestResult] = useState<{ ok: boolean; msg: string } | null>(null)
  const [testing, setTesting] = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem('muhasib_openai_key') || ''
    setKey(stored)
  }, [])

  const handleSave = () => {
    localStorage.setItem('muhasib_openai_key', key.trim())
    setKey(key.trim())
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleClear = () => {
    localStorage.removeItem('muhasib_openai_key')
    setKey('')
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleTest = async () => {
    const trimmed = key.trim()
    if (!trimmed) return
    setTesting(true)
    setTestResult(null)
    try {
      const res = await fetch('/api/situations/test-key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-openai-key': trimmed },
        body: '{}',
      })
      const data = await res.json()
      if (data.success) {
        setTestResult({ ok: true, msg: 'Connected! Response: ' + (data.response || 'ok') })
      } else {
        setTestResult({ ok: false, msg: data.error || 'Request failed' })
      }
    } catch {
      setTestResult({ ok: false, msg: 'Could not reach server' })
    }
    setTesting(false)
  }

  return (
    <>
      <BtnIcon name="settings-outline" size={14} label="Settings" onClick={() => setOpen(true)} />
      <Modal open={open} onClose={() => setOpen(false)} width={460}>
        <ModalHeader title="Settings" icon="settings-outline" onClose={() => setOpen(false)} />
        <div className="p-5 space-y-4">
          <div>
            <label className="text-[10px] text-text-dim uppercase tracking-wider font-bold flex items-center gap-1.5 mb-1">
              <Icon name="key-outline" size={11} /> OpenAI API Key
            </label>
            <p className="text-[9px] text-text-muted mb-2 leading-relaxed">
              Required for AI situation generation. Stored locally in your browser — never saved on our server.
            </p>
            <Input value={key} onChange={e => setKey(e.target.value)} type="password" placeholder="sk-..." />
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              <BtnPrimary onClick={handleSave} size="sm">{saved ? '✓ SAVED' : 'SAVE'}</BtnPrimary>
              {key && <BtnRed onClick={handleClear} size="sm">CLEAR</BtnRed>}
              <Btn onClick={handleTest} disabled={!key || testing}
                className="bg-indigo/15 text-indigo hover:bg-indigo/25">
                {testing ? 'TESTING...' : 'TEST'}
              </Btn>
              {testResult && (
                <span className={`text-[10px] ${testResult.ok ? 'text-teal' : 'text-red'}`}>
                  {testResult.ok ? <Icon name="checkmark-circle" size={12} /> : <Icon name="close-circle" size={12} />}
                  {' '}{testResult.msg}
                </span>
              )}
            </div>
          </div>
          <div className="border-t border-border pt-4">
            <label className="text-[10px] text-text-dim uppercase tracking-wider font-bold flex items-center gap-1.5 mb-1">
              <Icon name="information-circle-outline" size={11} /> About
            </label>
            <p className="text-[9px] text-text-muted leading-relaxed">
              Muhasib v10 — The Spire. Built on the Complete Lifecycle Framework.
              Progress is saved locally. No data is sent to any server except OpenAI when generating scenarios.
            </p>
          </div>
        </div>
      </Modal>
    </>
  )
}
