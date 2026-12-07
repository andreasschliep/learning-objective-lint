'use strict';

const { normaliseLevel, levelIndex } = require('../util');

const ID = 'level-without-task';
const DESCRIPTION = 'From Analyse upwards the task needs material ("given"); from Evaluate upwards it needs criteria';

// Only for objectives written in the task format (they have a "task" field). Older
// catalogs without task fields are not penalised by this rule.
function check(lo) {
  if (!lo.task) return { status: 'pass' };
  const level = normaliseLevel(lo.level);
  if (!level) return { status: 'pass' };
  const missing = [];
  if (levelIndex(level) >= levelIndex('Analyse') && !lo.given) missing.push('given');
  const hasCriteria = Array.isArray(lo.criteria) ? lo.criteria.length > 0 : Boolean(lo.criteria);
  if (levelIndex(level) >= levelIndex('Evaluate') && !hasCriteria) missing.push('criteria');
  if (missing.length === 0) return { status: 'pass' };
  return {
    status: 'warn',
    message: `${level} needs ${missing.map(m => `"${m}"`).join(' and ')}: without it the level cannot be checked or assessed`,
    evidence: `task: ${lo.task}`
  };
}

module.exports = { id: ID, description: DESCRIPTION, check };
