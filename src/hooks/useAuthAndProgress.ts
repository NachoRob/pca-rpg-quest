import { useCallback, useEffect, useRef, useState } from 'react';
import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  setDoc,
} from 'firebase/firestore';
import { auth, db, googleProvider, isFirebaseConfigured } from '../lib/firebase';
import { PCA_STAGES, getRankTitle } from '../data/pcaStages';
import type { LeaderboardEntry, PlayerProgress } from '../types/game';

const LOCAL_STORAGE_KEY = 'pca_rpg_progress_v1';
const PRACTICE_XP_BONUS = 15;

export const DEFAULT_PROGRESS: PlayerProgress = {
  displayName: 'Guest Architect',
  photoURL: null,
  xp: 0,
  unlockedStage: 1,
  completedStages: [],
  stageBestScores: {},
  badges: [],
  totalAttempts: 0,
  bestStreak: 0,
};

function sanitizeProgress(raw: Partial<PlayerProgress> | null | undefined): PlayerProgress {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_PROGRESS };
  }

  const completedStages = Array.isArray(raw.completedStages)
    ? Array.from(
        new Set(raw.completedStages.filter((id): id is number => typeof id === 'number' && Number.isFinite(id))),
      ).sort((a, b) => a - b)
    : [];

  const badges = Array.isArray(raw.badges)
    ? Array.from(new Set(raw.badges.filter((b): b is string => typeof b === 'string' && b.length > 0)))
    : [];

  const stageBestScores: PlayerProgress['stageBestScores'] = {};
  if (raw.stageBestScores && typeof raw.stageBestScores === 'object') {
    for (const [key, value] of Object.entries(raw.stageBestScores)) {
      const id = Number(key);
      if (
        Number.isFinite(id) &&
        value &&
        typeof value === 'object' &&
        typeof value.correct === 'number' &&
        typeof value.total === 'number' &&
        typeof value.xp === 'number'
      ) {
        stageBestScores[id] = {
          correct: value.correct,
          total: value.total,
          xp: value.xp,
        };
      }
    }
  }

  return {
    ...(typeof raw.uid === 'string' ? { uid: raw.uid } : {}),
    displayName:
      typeof raw.displayName === 'string' && raw.displayName.trim().length > 0
        ? raw.displayName.trim()
        : DEFAULT_PROGRESS.displayName,
    photoURL: typeof raw.photoURL === 'string' ? raw.photoURL : null,
    xp: typeof raw.xp === 'number' && Number.isFinite(raw.xp) ? Math.max(0, raw.xp) : 0,
    unlockedStage:
      typeof raw.unlockedStage === 'number' && Number.isFinite(raw.unlockedStage)
        ? Math.max(1, Math.floor(raw.unlockedStage))
        : 1,
    completedStages,
    stageBestScores,
    badges,
    totalAttempts:
      typeof raw.totalAttempts === 'number' && Number.isFinite(raw.totalAttempts)
        ? Math.max(0, Math.floor(raw.totalAttempts))
        : 0,
    bestStreak:
      typeof raw.bestStreak === 'number' && Number.isFinite(raw.bestStreak)
        ? Math.max(0, Math.floor(raw.bestStreak))
        : 0,
    ...(typeof raw.updatedAt === 'string' ? { updatedAt: raw.updatedAt } : {}),
  };
}

function readLocalProgress(): PlayerProgress {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_PROGRESS };
  }
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    return sanitizeProgress(JSON.parse(raw) as Partial<PlayerProgress>);
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

function writeLocalProgress(progress: PlayerProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota or privacy mode errors.
  }
}

function getAuthErrorMessage(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code ?? '')
      : '';

  switch (code) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Sign-in canceled.';
    case 'auth/unauthorized-domain':
      return 'Unauthorized domain in Firebase Auth. Add it in Firebase Console → Authentication → Settings → Authorized domains.';
    case 'auth/operation-not-allowed':
      return 'Google sign-in is not enabled in Firebase Console.';
    case 'auth/network-request-failed':
      return 'Network error while signing in with Google. Check your connection and try again.';
    case 'auth/account-exists-with-different-credential':
      return 'An account already exists with this email using a different sign-in method.';
    default:
      return 'Could not sign in with Google. Please try again.';
  }
}

export function useAuthAndProgress() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(isFirebaseConfigured);
  const [authError, setAuthError] = useState<string | null>(null);
  const [progress, setProgress] = useState<PlayerProgress>(() => readLocalProgress());
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);

  const progressRef = useRef<PlayerProgress>(progress);
  const userRef = useRef<User | null>(user);

  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth || !db) {
      setLoading(false);
      return;
    }

    const firebaseAuth = auth;
    const firestore = db;
    let cancelled = false;

    getRedirectResult(firebaseAuth).catch((error) => {
      if (!cancelled) {
        setAuthError(getAuthErrorMessage(error));
      }
    });

    const unsubscribeAuth = onAuthStateChanged(firebaseAuth, async (currentUser) => {
      if (cancelled) return;

      setUser(currentUser);
      userRef.current = currentUser;

      if (!currentUser) {
        const localProgress = readLocalProgress();
        progressRef.current = localProgress;
        setProgress(localProgress);
        setLoading(false);
        return;
      }

      setAuthError(null);
      setLoading(true);

      try {
        const playerRef = doc(firestore, 'players', currentUser.uid);
        const snapshot = await getDoc(playerRef);

        if (snapshot.exists()) {
          const remote = sanitizeProgress(snapshot.data() as Partial<PlayerProgress>);
          const synced: PlayerProgress = {
            ...remote,
            uid: currentUser.uid,
            displayName: currentUser.displayName || remote.displayName || 'Cloud Architect',
            photoURL: currentUser.photoURL ?? remote.photoURL ?? null,
          };
          if (!cancelled) {
            progressRef.current = synced;
            setProgress(synced);
          }
        } else {
          const localGuest = readLocalProgress();
          const merged: PlayerProgress = {
            ...localGuest,
            uid: currentUser.uid,
            displayName: currentUser.displayName || localGuest.displayName || 'Cloud Architect',
            photoURL: currentUser.photoURL ?? null,
            updatedAt: new Date().toISOString(),
          };
          await setDoc(playerRef, merged, { merge: true });
          if (!cancelled) {
            progressRef.current = merged;
            setProgress(merged);
          }
        }
      } catch (error) {
        console.warn('Failed to load progress from Firestore:', error);
        if (!cancelled) {
          const localFallback = readLocalProgress();
          const fallbackProgress: PlayerProgress = {
            ...localFallback,
            uid: currentUser.uid,
            displayName: currentUser.displayName || localFallback.displayName,
            photoURL: currentUser.photoURL ?? null,
          };
          progressRef.current = fallbackProgress;
          setProgress(fallbackProgress);
          setAuthError('Could not sync with the cloud. Using local progress temporarily.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    });

    return () => {
      cancelled = true;
      unsubscribeAuth();
    };
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured || !db) {
      setLeaderboard([]);
      return;
    }

    const leaderboardQuery = query(
      collection(db, 'players'),
      orderBy('xp', 'desc'),
      limit(10),
    );

    const unsubscribeLeaderboard = onSnapshot(
      leaderboardQuery,
      (snapshot) => {
        const entries: LeaderboardEntry[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data() as Partial<PlayerProgress>;
          const xp = typeof data.xp === 'number' && Number.isFinite(data.xp) ? Math.max(0, data.xp) : 0;
          const completedStagesCount = Array.isArray(data.completedStages) ? data.completedStages.length : 0;
          return {
            uid: docSnap.id,
            displayName:
              typeof data.displayName === 'string' && data.displayName.trim().length > 0
                ? data.displayName.trim()
                : 'Cloud Architect',
            photoURL: typeof data.photoURL === 'string' ? data.photoURL : null,
            xp,
            completedStagesCount,
            rankTitle: getRankTitle(xp),
          };
        });
        setLeaderboard(entries);
      },
      (error) => {
        console.warn('Failed to load leaderboard:', error);
      },
    );

    return () => {
      unsubscribeLeaderboard();
    };
  }, [user?.uid]);

  const persistProgress = useCallback(async (next: PlayerProgress) => {
    const activeUser = userRef.current;

    if (activeUser && db && isFirebaseConfigured) {
      try {
        await setDoc(
          doc(db, 'players', activeUser.uid),
          {
            ...next,
            uid: activeUser.uid,
            displayName: activeUser.displayName || next.displayName,
            photoURL: activeUser.photoURL ?? null,
          },
          { merge: true },
        );
      } catch (error) {
        console.warn('Failed to save progress to Firestore:', error);
        writeLocalProgress(next);
        setAuthError('Could not save to the cloud; your progress was backed up locally.');
      }
      return;
    }

    writeLocalProgress(next);
  }, []);

  const signInWithGoogle = useCallback(async () => {
    if (!isFirebaseConfigured || !auth || !googleProvider) {
      setAuthError('Firebase is not configured in this environment. You are playing in Local Mode.');
      return;
    }

    setAuthError(null);

    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code ?? '')
          : '';

      if (code === 'auth/popup-blocked') {
        try {
          await signInWithRedirect(auth, googleProvider);
          return;
        } catch (redirectError) {
          setAuthError(getAuthErrorMessage(redirectError));
          return;
        }
      }

      setAuthError(getAuthErrorMessage(error));
    }
  }, []);

  const signOutUser = useCallback(async () => {
    if (!auth) return;
    setAuthError(null);
    try {
      await signOut(auth);
      const localProgress = readLocalProgress();
      progressRef.current = localProgress;
      setProgress(localProgress);
    } catch (error) {
      setAuthError(getAuthErrorMessage(error));
    }
  }, []);

  const recordStageResult = useCallback(
    (
      stageId: number,
      correct: number,
      total: number,
      earnedXp: number,
      passed: boolean,
      maxStreak: number,
    ) => {
      const prev = progressRef.current;
      const prevBest = prev.stageBestScores[stageId];
      const prevBestXp = prevBest?.xp ?? 0;

      let xpDelta = 0;
      if (earnedXp > prevBestXp) {
        xpDelta = earnedXp - prevBestXp;
      } else if (correct >= 1) {
        xpDelta = PRACTICE_XP_BONUS;
      }

      const shouldUpdateBest =
        !prevBest || correct > prevBest.correct || earnedXp > prevBest.xp;

      const nextStageBestScores: PlayerProgress['stageBestScores'] = {
        ...prev.stageBestScores,
        ...(shouldUpdateBest
          ? {
              [stageId]: {
                correct: Math.max(prevBest?.correct ?? 0, correct),
                total: Math.max(prevBest?.total ?? 0, total),
                xp: Math.max(prevBestXp, earnedXp),
              },
            }
          : {}),
      };

      const stageMeta = PCA_STAGES.find((stage) => stage.id === stageId);

      const nextCompletedStages = passed
        ? Array.from(new Set([...prev.completedStages, stageId])).sort((a, b) => a - b)
        : prev.completedStages;

      const nextBadges =
        passed && stageMeta?.badgeName
          ? Array.from(new Set([...prev.badges, stageMeta.badgeName]))
          : prev.badges;

      const nextUnlockedStage = passed
        ? Math.max(prev.unlockedStage, stageId + 1)
        : prev.unlockedStage;

      const next: PlayerProgress = {
        ...prev,
        xp: prev.xp + xpDelta,
        unlockedStage: nextUnlockedStage,
        completedStages: nextCompletedStages,
        stageBestScores: nextStageBestScores,
        badges: nextBadges,
        totalAttempts: prev.totalAttempts + 1,
        bestStreak: Math.max(prev.bestStreak, maxStreak),
        updatedAt: new Date().toISOString(),
      };

      progressRef.current = next;
      setProgress(next);
      void persistProgress(next);
    },
    [persistProgress],
  );

  const resetProgress = useCallback(async () => {
    const activeUser = userRef.current;
    const fresh: PlayerProgress = {
      ...DEFAULT_PROGRESS,
      ...(activeUser
        ? {
            uid: activeUser.uid,
            displayName: activeUser.displayName || 'Cloud Architect',
            photoURL: activeUser.photoURL ?? null,
          }
        : {}),
      updatedAt: new Date().toISOString(),
    };

    progressRef.current = fresh;
    setProgress(fresh);

    if (activeUser && db && isFirebaseConfigured) {
      await persistProgress(fresh);
    } else {
      writeLocalProgress(fresh);
    }
  }, [persistProgress]);

  return {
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
  };
}
