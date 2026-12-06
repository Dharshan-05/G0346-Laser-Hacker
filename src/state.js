import { TOTAL_LEVELS } from './levelManager.js';

export const SAVE_STORAGE_KEY = 'g0346_laser_hacker_save_v2';

export function getDefaultProgress() {
  return {
    unlockedLevels: [1],
    completedLevels: [],
    bestScores: {},
    bestTimes: {},
    bestStars: {},
    campaignCompleted: false,
    settings: {
      muted: false,
      sfxVolume: 0.75,
      ambienceVolume: 0.4,
      showHints: true
    }
  };
}

export function loadProgress(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  const fallback = getDefaultProgress();
  if (!storage) return fallback;

  try {
    const raw = storage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return fallback;

    return {
      unlockedLevels: Array.isArray(parsed.unlockedLevels) && parsed.unlockedLevels.length
        ? Array.from(new Set([1, ...parsed.unlockedLevels.filter((n) => Number.isInteger(n) && n >= 1 && n <= TOTAL_LEVELS)]))
        : [1],
      completedLevels: Array.isArray(parsed.completedLevels)
        ? Array.from(new Set(parsed.completedLevels.filter((n) => Number.isInteger(n) && n >= 1 && n <= TOTAL_LEVELS)))
        : [],
      bestScores: parsed.bestScores && typeof parsed.bestScores === 'object' ? parsed.bestScores : {},
      bestTimes: parsed.bestTimes && typeof parsed.bestTimes === 'object' ? parsed.bestTimes : {},
      bestStars: parsed.bestStars && typeof parsed.bestStars === 'object' ? parsed.bestStars : {},
      campaignCompleted: Boolean(parsed.campaignCompleted),
      settings: {
        muted: Boolean(parsed.settings?.muted),
        sfxVolume: typeof parsed.settings?.sfxVolume === 'number' ? Math.max(0, Math.min(1, parsed.settings.sfxVolume)) : 0.75,
        ambienceVolume: typeof parsed.settings?.ambienceVolume === 'number' ? Math.max(0, Math.min(1, parsed.settings.ambienceVolume)) : 0.4,
        showHints: parsed.settings?.showHints !== false
      }
    };
  } catch {
    return fallback;
  }
}

export function saveProgress(progress, storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (!storage) return false;
  try {
    storage.setItem(SAVE_STORAGE_KEY, JSON.stringify(progress));
    return true;
  } catch {
    return false;
  }
}

export function calculateScore({ levelId, elapsedSec, moves, optimalMoves }) {
  const baseReward = 500 + levelId * 25;
  const extraMoves = Math.max(0, moves - optimalMoves);
  const efficiencyBonus = levelId <= 4
    ? Math.max(100, 200 - extraMoves * 10)
    : Math.max(0, 250 - extraMoves * 25);

  const timeBonus = Math.max(0, Math.round(250 - elapsedSec * 2.5));
  const totalScore = baseReward + efficiencyBonus + timeBonus;

  let stars = 1;
  if (totalScore >= baseReward + 280) stars = 3;
  else if (totalScore >= baseReward + 140) stars = 2;

  return { totalScore, stars };
}

export function recordLevelCompletion(progress, levelId, score, stars, elapsedSec = null) {
  if (!progress.completedLevels.includes(levelId)) {
    progress.completedLevels.push(levelId);
  }
  const nextLevel = levelId + 1;
  if (nextLevel <= TOTAL_LEVELS && !progress.unlockedLevels.includes(nextLevel)) {
    progress.unlockedLevels.push(nextLevel);
  }
  if (levelId === TOTAL_LEVELS) {
    progress.campaignCompleted = true;
  }
  const prevBest = progress.bestScores[levelId] || 0;
  if (score > prevBest) {
    progress.bestScores[levelId] = score;
  }
  if (typeof elapsedSec === 'number' && elapsedSec > 0) {
    const prevTime = progress.bestTimes[levelId];
    if (prevTime === undefined || elapsedSec < prevTime) {
      progress.bestTimes[levelId] = Math.round(elapsedSec);
    }
  }
  const prevStars = progress.bestStars[levelId] || 0;
  if (stars > prevStars) {
    progress.bestStars[levelId] = stars;
  }
}
