export const STAGES = ['lead', 'prospect', 'negotiation', 'client', 'lost', 'inactive'];

export const SOURCES = ['linkedin', 'manual', 'web', 'import', 'referral', 'other', 'scraped'];

const STAGE_COLORS = {
  lead: 'blue',
  prospect: 'amber',
  negotiation: 'amber',
  client: 'green',
  lost: 'red',
  inactive: 'slate',
};

const SOURCE_LABELS = {
  linkedin: 'LinkedIn',
  manual: 'Manual',
  web: 'Web',
  import: 'Import',
  referral: 'Referral',
  other: 'Other',
  scraped: 'Scraped',
};

export function stageColor(stage) {
  return STAGE_COLORS[stage] ?? 'slate';
}

export function stageLabel(stage) {
  if (!stage) return 'Unknown';
  return stage.charAt(0).toUpperCase() + stage.slice(1);
}

export function sourceLabel(source) {
  return SOURCE_LABELS[source] ?? source ?? 'Other';
}

export function scoreColor(score) {
  if (score >= 80) return 'amber';
  if (score >= 50) return 'blue';
  return 'slate';
}
