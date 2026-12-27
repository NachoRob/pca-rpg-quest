import { useState } from 'react';
import { Crown, Shield } from 'lucide-react';
import { AuthBar } from './components/AuthBar';
import { GameHud } from './components/GameHud';
import { RpgWorldCanvas } from './components/RpgWorldCanvas';
import { StageChallengeModal } from './components/StageChallengeModal';
import { PCA_STAGES, getRankTitle } from './data/pcaStages';
import { useAuthAndProgress } from './hooks/useAuthAndProgress';
import type { StageConfig } from './types/game';
import { sound } from './utils/sound';

export function App() {
  const {
    user,
    loading,
    isFirebaseConfigured,
    authError,
    progress,
    leaderboard,
    signInWithGoogle,
    signOutUser,
    recordStageResult,
    resetProgress,
  } = useAuthAndProgress();

  const [activeStage, setActiveStage] = useState<StageConfig | null>(null);
  const [muted, setMuted] = useState<boolean>(() => sound.isMuted());

  const allCleared = progress.completedStages.length >= PCA_STAGES.length;
  const rankTitle = getRankTitle(progress.xp);
  const victoryShareUrl = `https://x.com/intent/tweet?text=${encodeURIComponent(
    `I conquered all ${PCA_STAGES.length}/${PCA_STAGES.length} strongholds and defeated Drakon Cloud in PCA Quest: Cloud Architect Realm! ⚔️☁️\n\nRank: ${rankTitle}\nTotal XP: ${progress.xp}\n\nPlay free: https://pca-rpg-quest-2026.web.app #GoogleCloud #PCAQuest`
  )}`;

  const handleToggleMute = () => {
    setMuted(sound.toggleMute());
  };

  return (
    <div className="app-shell">
      <header className="pixel-panel app-header">
        <div className="brand-group">
          <div className="brand-crest" aria-hidden="true">
            <Shield size={24} />
          </div>
          <div>
            <h1 className="brand-title">PCA QUEST: CLOUD REALM</h1>
            <p className="brand-subtitle">
              Conquer all 5 strongholds · Score at least 3/4 per stage to unlock the next gate
            </p>
          </div>
        </div>

        <div className="header-actions auth-bar-scope">
          <AuthBar
            user={user}
            loading={loading}
            isFirebaseConfigured={isFirebaseConfigured}
            authError={authError}
            onSignIn={signInWithGoogle}
            onSignOut={signOutUser}
          />
        </div>
      </header>

      {allCleared && (
        <div className="realm-victory-bar" role="status">
          <div className="realm-victory-text">
            <Crown size={20} />
            <span>YOU HAVE CONQUERED ALL 5 STAGES OF THE PCA REALM!</span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
            <span className="pixel-mono" style={{ fontSize: 12, color: '#fef08a' }}>
              Total XP: {progress.xp} · Replay any stronghold to beat your streak.
            </span>
            <a
              href={victoryShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="pixel-btn pixel-btn-sm pixel-btn-x"
              style={{ textDecoration: 'none' }}
            >
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
              <span>Share Victory on X</span>
            </a>
          </div>
        </div>
      )}

      <main className="main-grid">
        <RpgWorldCanvas
          stages={PCA_STAGES}
          progress={progress}
          paused={activeStage !== null}
          onOpenStage={(stage) => setActiveStage(stage)}
        />

        <GameHud
          stages={PCA_STAGES}
          progress={progress}
          leaderboard={leaderboard}
          currentUserId={user?.uid}
          isFirebaseConfigured={isFirebaseConfigured}
          muted={muted}
          onToggleMute={handleToggleMute}
          onResetProgress={() => void resetProgress()}
        />
      </main>

      {activeStage && (
        <StageChallengeModal
          stage={activeStage}
          onClose={() => setActiveStage(null)}
          onComplete={recordStageResult}
        />
      )}
    </div>
  );
}

export default App;
