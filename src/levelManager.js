import { LEVEL_DEFINITIONS, loadLevelInstance } from './levels.js';

export const TOTAL_LEVELS = LEVEL_DEFINITIONS.length;

export function getLevelDefinition(levelId) {
  return LEVEL_DEFINITIONS.find((l) => l.id === levelId) || null;
}

export function getNextLevelId(levelId) {
  return levelId < TOTAL_LEVELS ? levelId + 1 : null;
}

export function createLevelInstance(levelId) {
  return loadLevelInstance(levelId);
}
