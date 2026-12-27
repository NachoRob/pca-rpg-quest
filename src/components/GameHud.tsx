import { Award, Flame, Lock, RotateCcw, Trophy, Volume2, VolumeX } from 'lucide-react';
import { getRankTitle } from '../data/pcaStages';
import { HERO_SPRITE_PATH } from '../utils/sprites';
import type { LeaderboardEntry, PlayerProgress, StageConfig } from '../types/game';

export interface GameHudProps {
  stages: StageConfig[];
  progress: PlayerProgress;
  leaderboard: LeaderboardEntry[];
  currentUserId?: string;
  isFirebaseConfigured: boolean;
  muted: boolean;
  onToggleMute: () => void;
  onResetProgress: () => void;
}

export function GameHud({
  stages,
  progress,
  leaderboard,
  currentUserId,
  isFirebaseConfigured,
  muted,
  onToggleMute,
  onResetProgress,
}: GameHudProps) {
  const rankTitle = getRankTitle(progress.xp);
  const clearedCount = progress.completedStages.length;
  const pct = Math.round((clearedCount / stages.length) * 100);
  const shareUrl = `https://x.com/intent/tweet?text=${encodeURIComponent(
    `Training for the Google Cloud PCA exam in PCA Quest: Cloud Architect Realm! ⚔️☁️\n\nRank: ${rankTitle}\nXP: ${progress.xp}\nStrongholds: ${clearedCount}/${stages.length}\n\nPlay free: https://pca-rpg-quest-2026.web.app #GoogleCloud #PCAQuest`
  )}`;

  // When offline / leaderboard empty, display the local player as #1
  const displayBoard: LeaderboardEntry[] =
    leaderboard.length > 0
      ? leaderboard
      : [
          {
            uid: currentUserId ?? 'local-player',
            displayName: progress.displayName || 'Guest Architect',
            photoURL: progress.photoURL ?? null,
            xp: progress.xp,
            completedStagesCount: clearedCount,
            rankTitle,
          },
        ];

  const handleConfirmReset = () => {
    const ok = window.confirm(
      'Are you sure you want to reset your progress? You will return to Stage 1 with 0 XP.'
    );
    if (ok) onResetProgress();
  };

  return (
    <aside className="hud-sidebar" aria-label="Architect Panel">
      {/* Player Stats Card */}
      <section className="pixel-panel hud-card">
        <div className="hud-card-header">
          <h2 className="hud-section-title">
            <Award size={14} />
            <span>ARCHITECT</span>
          </h2>
          <button
            type="button"
            className="pixel-btn pixel-btn-sm"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute sound' : 'Mute sound'}
            title={muted ? 'Unmute 8-bit sound' : 'Mute 8-bit sound'}
          >
            {muted ? <VolumeX size={13} /> : <Volume2 size={13} />}
            <span>{muted ? 'OFF' : 'SFX'}</span>
          </button>
        </div>

        <div className="rank-banner rank-banner-hero">
          <div className="hero-hud-frame">
            <img
              src={HERO_SPRITE_PATH}
              alt="Cloud Architect Hero"
              className="hero-hud-portrait"
            />
          </div>
          <div>
            <div className="rank-label">Current Rank</div>
            <div className="rank-name">{rankTitle}</div>
          </div>
        </div>

        <div className="stat-grid">
          <div className="stat-box">
            <div className="stat-value" style={{ color: 'var(--accent-gold)' }}>
              {progress.xp}
            </div>
            <div className="stat-label">Total XP</div>
          </div>
          <div className="stat-box">
            <div className="stat-value" style={{ color: 'var(--accent-emerald)' }}>
              {clearedCount}/{stages.length}
            </div>
            <div className="stat-label">Stages</div>
          </div>
          <div className="stat-box">
            <div className="stat-value" style={{ color: 'var(--accent-orange)' }}>
              <Flame
                size={13}
                style={{ display: 'inline', verticalAlign: '-1px', marginRight: 3 }}
              />
              {progress.bestStreak}
            </div>
            <div className="stat-label">Best Streak</div>
          </div>
          <div className="stat-box">
            <div className="stat-value" style={{ color: 'var(--accent-cyan)' }}>
              {progress.totalAttempts}
            </div>
            <div className="stat-label">Attempts</div>
          </div>
        </div>

        <div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: 5,
              fontFamily: 'var(--font-mono)',
              fontSize: 11,
              color: 'var(--text-secondary)',
            }}
          >
            <span>PCA Mastery</span>
            <span>{pct}%</span>
          </div>
          <div className="pixel-progress-track">
            <div className="pixel-progress-fill" style={{ width: `${pct}%` }} />
          </div>
        </div>

        {/* Badges */}
        <div>
          <div
            className="rank-label"
            style={{ marginBottom: 7 }}
          >
            Badges ({progress.badges.length}/{stages.length})
          </div>
          <div className="badges-grid">
            {stages.map((stage) => {
              const unlocked = progress.badges.includes(stage.badgeName);
              return (
                <div
                  key={stage.id}
                  className={`badge-slot ${unlocked ? 'badge-slot-unlocked' : ''}`}
                  style={{ ['--badge-color' as string]: stage.themeColor }}
                  title={
                    unlocked
                      ? `${stage.badgeName} (Unlocked)`
                      : `${stage.badgeName} — Clear Stage ${stage.id}`
                  }
                  aria-label={unlocked ? stage.badgeName : `Locked badge: ${stage.badgeName}`}
                >
                  {unlocked ? (
                    <span style={{ fontSize: 18 }}>{stage.badgeIcon}</span>
                  ) : (
                    <Lock size={13} />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="hud-footer-actions" style={{ flexWrap: 'wrap' }}>
          <span className="muted-note">
            {currentUserId ? 'Cloud synced' : 'Saved locally'}
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <a
              href={shareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="pixel-btn pixel-btn-sm pixel-btn-x"
              title="Share your progress on X"
              aria-label="Share on X"
              style={{ textDecoration: 'none' }}
            >
              <svg
                width="11"
                height="11"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
              <span>Share on X</span>
            </a>
            <button
              type="button"
              className="pixel-btn pixel-btn-sm"
              onClick={handleConfirmReset}
              title="Reset progress"
            >
              <RotateCcw size={11} />
              <span>RESET</span>
            </button>
          </div>
        </div>
      </section>

      {/* Leaderboard Card */}
      <section className="pixel-panel hud-card">
        <div className="hud-card-header">
          <h2 className="hud-section-title">
            <Trophy size={14} />
            <span>LEADERBOARD</span>
          </h2>
          <span className="muted-note">
            {isFirebaseConfigured && leaderboard.length > 0 ? 'Firestore' : 'Local'}
          </span>
        </div>

        <ol className="leaderboard-list">
          {displayBoard.slice(0, 6).map((entry, idx) => {
            const isMe =
              (currentUserId && entry.uid === currentUserId) ||
              (!currentUserId && leaderboard.length === 0);
            const rankClass =
              idx === 0
                ? 'lb-rank-1'
                : idx === 1
                  ? 'lb-rank-2'
                  : idx === 2
                    ? 'lb-rank-3'
                    : '';

            return (
              <li
                key={entry.uid}
                className={`leaderboard-row ${isMe ? 'leaderboard-row-me' : ''}`}
              >
                <span className={`lb-rank ${rankClass}`}>#{idx + 1}</span>
                <div style={{ minWidth: 0 }}>
                  <div className="lb-name">
                    {entry.displayName} {isMe ? '(You)' : ''}
                  </div>
                  <div className="lb-sub">
                    {entry.rankTitle} · {entry.completedStagesCount}/{stages.length} stages
                  </div>
                </div>
                <span className="lb-xp">{entry.xp} XP</span>
              </li>
            );
          })}
        </ol>

        {!isFirebaseConfigured && (
          <p className="muted-note">
            Connect Firebase to compete on the global leaderboard.
          </p>
        )}
      </section>
    </aside>
  );
}
