import { useEffect } from 'react'
import { ReactFlowProvider } from '@xyflow/react'
import { useBoardStore } from './store/boardStore'
import { NodePalette } from './components/NodePalette'
import { BoardCanvas } from './components/BoardCanvas'
import { SituationPanel } from './components/SituationPanel'
import { ReplayPanel } from './components/ReplayPanel'
import { TutorialOverlay } from './components/TutorialOverlay'
import { DeckManager } from './components/DeckManager'
import { CraftingPanel } from './components/CraftingPanel'
import { JournalDialog } from './components/JournalDialog'
import { AchievementPopup } from './components/AchievementPopup'
import { RandomEventPopup } from './components/RandomEventPopup'
import { PermadeathToggle } from './components/PermadeathToggle'
import { GhostReplayPanel } from './components/GhostReplayPanel'
import { DailyChallengePanel } from './components/DailyChallengePanel'
import { MentorPanel } from './components/MentorPanel'
import { TournamentPanel } from './components/TournamentPanel'
import { SabotagePanel } from './components/SabotagePanel'
import { HelpPanel } from './components/HelpPanel'
import { SettingsPanel } from './components/SettingsPanel'
import { Icon, BtnIcon, BtnAmber, BtnPurple, BtnRed, BtnPrimary, BtnGhost, ProgressBar } from './components/ui'

const LEVEL_TITLES: Record<number, string> = {
  1: 'Fitra Awakened', 2: 'Fitra Awakened',
  3: 'Persona Confronted', 4: 'Persona Confronted',
  5: 'Guilt Chain Broken', 6: 'Guilt Chain Broken',
  7: 'Reorientation Navigator', 8: 'Reorientation Navigator',
  9: 'SA×Humility Balanced', 10: 'SA×Humility Balanced',
  11: 'Ikhlas Anchored', 12: 'Ikhlas Anchored',
}

export default function App() {
  const loadFrameworkNodes = useBoardStore(s => s.loadFrameworkNodes)
  const loadPlayerNodes = useBoardStore(s => s.loadPlayerNodes)
  const loadProfile = useBoardStore(s => s.loadProfile)
  const createBoard = useBoardStore(s => s.createBoard)
  const boardId = useBoardStore(s => s.boardId)
  const openTutorial = useBoardStore(s => s.openTutorial)
  const profile = useBoardStore(s => s.profile)
  const resolution = useBoardStore(s => s.resolution)
  const buildingMode = useBoardStore(s => s.buildingMode)
  const toggleBuildingMode = useBoardStore(s => s.toggleBuildingMode)
  const checkStructure = useBoardStore(s => s.checkStructure)
  const structureResult = useBoardStore(s => s.structureResult)
  const loadGhostReplay = useBoardStore(s => s.loadGhostReplay)
  const ghostReplayOpen = useBoardStore(s => s.ghostReplayOpen)
  const loadDailyChallenge = useBoardStore(s => s.loadDailyChallenge)
  const setDailyChallengePanelOpen = useBoardStore(s => s.setDailyChallengePanelOpen)
  const setMentorPanelOpen = useBoardStore(s => s.setMentorPanelOpen)
  const mentorPanelOpen = useBoardStore(s => s.mentorPanelOpen)
  const setSabotagePanelOpen = useBoardStore(s => s.setSabotagePanelOpen)
  const sabotagePanelOpen = useBoardStore(s => s.sabotagePanelOpen)

  useEffect(() => {
    loadFrameworkNodes()
    loadPlayerNodes()
    loadProfile()
    createBoard()
  }, [])

  const title = LEVEL_TITLES[profile?.level || 1] || 'Muhasib'
  const xpPct = profile ? ((profile.xp % profile.next_level_xp) / profile.next_level_xp) * 100 : 0

  return (
    <div className="h-screen w-screen flex flex-col bg-base overflow-hidden select-none">
      {/* ─── Header ─── */}
      <header className="h-10 flex items-center px-3 bg-surface border-b border-border flex-shrink-0 gap-2">
        <h1 className="text-sm font-bold text-text tracking-[0.15em] flex-shrink-0">MUHASIB</h1>
        <span className="text-[9px] text-text-muted flex-shrink-0">v10</span>
        {profile && (
          <div className="flex items-center gap-2.5 text-[10px] min-w-0 px-2 py-1 bg-elevated/50 rounded">
            <span className="text-text font-bold flex-shrink-0">Lv.{profile.level}</span>
            <span className="text-text-muted italic truncate hidden sm:inline">{title}</span>
            <div className="w-12 h-1 bg-base rounded-full overflow-hidden flex-shrink-0">
              <ProgressBar value={xpPct} height={4} />
            </div>
            <span className="text-text-muted font-mono hidden md:inline">{Math.round(profile.xp)}xp</span>
            {profile.current_streak > 0 && (
              <span className="text-amber flex items-center gap-0.5 flex-shrink-0">
                <Icon name="flame-outline" size={11} />{profile.current_streak}
              </span>
            )}
            <span className={`font-mono flex-shrink-0 ${profile.calibration_score >= 0.7 ? 'text-teal' : 'text-amber'}`}>
              C:{Math.round(profile.calibration_score * 100)}%
            </span>
            <span className="text-amber flex items-center gap-0.5 flex-shrink-0">
              <Icon name="diamond-outline" size={10} />{profile.resources ?? 3}
            </span>
          </div>
        )}
        <div className="ml-auto flex items-center gap-1">
          {boardId && <span className="text-[9px] text-text-muted hidden lg:inline">#{boardId}</span>}
          <PermadeathToggle />
          <DeckManager />
          <BtnAmber onClick={() => { loadDailyChallenge(); setDailyChallengePanelOpen(true) }}>
            <Icon name="star-outline" size={10} /> DAILY
          </BtnAmber>
          <BtnPurple onClick={() => setMentorPanelOpen(true)}>
            <Icon name="school-outline" size={10} /> MENTOR
          </BtnPurple>
          <BtnRed onClick={() => setSabotagePanelOpen(true)}>
            <Icon name="flash-outline" size={10} /> SABOTAGE
          </BtnRed>
          <div className="w-px h-4 bg-border mx-0.5" />
          <SettingsPanel />
          <HelpPanel />
          <BtnIcon name="help-circle-outline" size={14} label="Tutorial" onClick={openTutorial} />
          <BtnIcon name="construct-outline" size={13} label={buildingMode ? 'Building mode on' : 'Building mode'}
            onClick={toggleBuildingMode} className={buildingMode ? 'text-amber' : ''} />
          <BtnGhost onClick={createBoard}><Icon name="add-circle-outline" size={10} /> NEW</BtnGhost>
        </div>
      </header>

      {/* ─── Main Area ─── */}
      <div className="flex-1 flex overflow-hidden">
        <ReactFlowProvider>
          <NodePalette />
          <CraftingPanel />
          <BoardCanvas />
          <div className="flex flex-col h-full overflow-y-auto">
            <SituationPanel />
            {buildingMode && (
              <div className="w-80 bg-surface border-l border-border p-3 flex flex-col gap-2">
                <div className="flex items-center gap-1.5 text-[10px] text-amber uppercase tracking-wider font-bold">
                  <Icon name="construct-outline" size={12} /> BUILDING MODE
                </div>
                <p className="text-[9px] text-text-muted">Design your own framework diagram and check its structural soundness.</p>
                <BtnAmber onClick={checkStructure}><Icon name="checkmark-circle-outline" size={10} /> CHECK STRUCTURE</BtnAmber>
                {structureResult && (
                  <div className={`p-2 rounded text-[10px] ${structureResult.sound ? 'bg-teal/20 text-teal' : 'bg-red/20 text-red'}`}>
                    {structureResult.sound ? '✓ STRUCTURALLY SOUND' : '✗ ISSUES FOUND'}
                    {structureResult.issues.length > 0 && (
                      <ul className="mt-1 list-disc pl-3">
                        {structureResult.issues.map((issue, i) => <li key={i} className="text-[9px]">{issue}</li>)}
                      </ul>
                    )}
                    <div className="text-[9px] text-text-muted mt-1">{structureResult.nodeCount} nodes, {structureResult.edgeCount} edges</div>
                  </div>
                )}
              </div>
            )}
            <ReplayPanel />
            <GhostReplayPanel />
            <DailyChallengePanel />
            <MentorPanel />
            <TournamentPanel />
            <SabotagePanel />
          </div>
        </ReactFlowProvider>
      </div>

      {/* ─── Footer ─── */}
      <footer className="h-6 flex items-center px-3 bg-surface border-t border-border flex-shrink-0">
        <span className="text-[9px] text-text-muted flex items-center gap-3">
          <span className="flex items-center gap-1"><Icon name="add-circle-outline" size={9} /> Add</span>
          <span className="flex items-center gap-1"><Icon name="git-branch-outline" size={9} /> Connect</span>
          <span className="flex items-center gap-1"><Icon name="document-text-outline" size={9} /> Load</span>
          <span className="flex items-center gap-1"><Icon name="flash-outline" size={9} /> Resolve</span>
          <span className="flex items-center gap-1"><Icon name="book-outline" size={9} /> Reflect</span>
        </span>
        {resolution?.profile && (
          <span className="ml-auto text-[9px] text-teal flex items-center gap-1">
            <Icon name="trending-up-outline" size={10} /> +{resolution.profile.xp_earned} XP
          </span>
        )}
      </footer>

      <TutorialOverlay />
      <JournalDialog />
      <AchievementPopup />
      <RandomEventPopup />
    </div>
  )
}
