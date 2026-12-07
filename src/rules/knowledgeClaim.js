'use strict';

const ID = 'knowledge-claim';
const DESCRIPTION = 'An "Explain why …" objective that states a claim is usually content (a key concept), not an ability';

// "Explain why agents make …", "Describe how standards keep …": the object is a whole
// proposition the participant should be able to repeat. That is content to teach, and it
// rarely needs its own learning objective.
const PATTERN = /^(explain|describe|outline|summari[sz]e)\s+(why|how|that)\s+\S+(\s+\S+){3,}/i;

function check(lo) {
  const text = String(lo.text || '').trim();
  if (!PATTERN.test(text)) return { status: 'pass' };
  return {
    status: 'warn',
    message: 'The objective states a claim to reproduce; consider making it a key concept under an ability-level objective',
    evidence: text.split(/\s+/).slice(0, 6).join(' ') + ' …'
  };
}

module.exports = { id: ID, description: DESCRIPTION, check };
