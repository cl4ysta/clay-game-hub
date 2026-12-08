import { randomBytes } from 'node:crypto';
import { HttpError } from './errors.js';
import { seedRoadmap } from './roadmapSeed.js';
import { seedRobrunLoop } from './robrunLoopSeed.js';
import { seedRobrunConflict } from './robrunConflictSeed.js';
import { emptyNameShortlist, seedNameShortlist } from './nameShortlist.js';

export const SECTIONS = [
  'name',
  'concept',
  'features',
  'philosophy',
  'multiplayer',
  'art',
  'loops',
  'world',
  'tribute',
  'death',
  'scope',
  'questions',
  'risks',
  'ip',
  'ideas',
  'goals',
  'plans',
  'budget',
  'freelancers',
  'workflow',
  'timeline',
  'decisions',
  'wipes',
  'contentPolicy',
  'housing',
  'roadmap',
  'robrunLoop',
  'robrunConflict',
];

const HUB_KEYS = [
  'name',
  'workingLabels',
  'concept',
  'hook',
  'pillars',
  'features',
  'philosophy',
  'multiplayer',
  'art',
  'loops',
  'world',
  'tribute',
  'death',
  'scope',
  'questions',
  'risks',
  'ipNote',
  'budget',
  'workflow',
  'ideas',
  'goals',
  'plans',
  'timeline',
  'decisions',
  'wipes',
  'contentPolicy',
  'housing',
];

function expect(condition, message) {
  if (!condition) throw new HttpError(400, message);
}

function isObj(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function nid() {
  return randomBytes(6).toString('base64url');
}

function cleanId(id, seen) {
  const ok = typeof id === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(id) && !seen.has(id);
  const next = ok ? id : nid();
  seen.add(next);
  return next;
}

function text(value, max, field) {
  expect(typeof value === 'string', `${field} must be text.`);
  const trimmed = value.replace(/\r\n/g, '\n').trim();
  expect(trimmed.length <= max, `${field} is too long (max ${max} characters).`);
  return trimmed;
}

function requiredText(value, max, field) {
  const trimmed = text(value ?? '', max, field);
  expect(trimmed.length > 0, `${field} cannot be empty.`);
  return trimmed;
}

function oneOf(value, allowed, field) {
  expect(allowed.includes(value), `${field} must be ${allowed.join(' or ')}.`);
  return value;
}

function money(value, field) {
  const number = typeof value === 'string' && value.trim() !== '' ? Number(value) : value;
  expect(typeof number === 'number' && Number.isFinite(number), `${field} must be a number.`);
  expect(number >= 0 && number <= 1_000_000_000, `${field} must be zero or a positive number.`);
  return Math.round(number * 100) / 100;
}

function dateOrEmpty(value, field) {
  if (value == null || value === '') return '';
  expect(typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value), `${field} must be a date as YYYY-MM-DD.`);
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  expect(
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day,
    `${field} must be a real date.`,
  );
  return value;
}

function seqOf(value, fallback) {
  const number = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.round(number);
}

function requireKeys(value, keys, label) {
  expect(isObj(value), `${label} must be a JSON object.`);
  for (const key of keys) {
    expect(Object.prototype.hasOwnProperty.call(value, key), `${label} is missing "${key}".`);
  }
}

function parseItems(value, field, { max = 200, textMax = 500 } = {}) {
  expect(Array.isArray(value), `${field} must be a JSON array.`);
  expect(value.length <= max, `${field} has too many rows.`);
  const seen = new Set();
  return value.map((entry) => ({
    id: cleanId(isObj(entry) ? entry.id : undefined, seen),
    text: text(typeof entry === 'string' ? entry : (isObj(entry) ? entry.text ?? '' : ''), textMax, field),
  }));
}

function parseLabels(value) {
  expect(Array.isArray(value), 'Working labels must be a JSON array.');
  expect(value.length <= 12, 'Too many working labels.');
  const labels = [];
  for (const entry of value) {
    expect(typeof entry === 'string', 'Each working label must be text.');
    const label = entry.trim();
    if (!label) continue;
    expect(label.length <= 40, 'Working labels must be 40 characters or fewer.');
    if (!labels.some((existing) => existing.toLowerCase() === label.toLowerCase())) labels.push(label);
  }
  return labels;
}

function parseName(value) {
  const name = text(typeof value === 'string' ? value : '', 80, 'Name');
  return name || 'Black Draw';
}

function parseNameShortlist(value) {
  if (value == null) return emptyNameShortlist();
  const src = Array.isArray(value) ? { items: value } : value;
  expect(isObj(src), 'Name shortlist must be a JSON object or array.');
  expect(Array.isArray(src.items ?? []), 'Name shortlist items must be a JSON array.');
  expect((src.items ?? []).length <= 16, 'Too many name shortlist items.');
  expect(Array.isArray(src.termRenames ?? []), 'Term renames must be a JSON array.');
  expect((src.termRenames ?? []).length <= 16, 'Too many term renames.');
  const itemIds = new Set();
  const renameIds = new Set();
  return {
    drafted: dateOrEmpty(src.drafted ?? '', 'Shortlist drafted'),
    status: text(src.status ?? '', 200, 'Shortlist status'),
    note: text(src.note ?? '', 1500, 'Shortlist note'),
    items: (src.items ?? []).map((entry) => {
      expect(isObj(entry), 'Each shortlist item must be an object.');
      return {
        id: cleanId(entry.id, itemIds),
        title: requiredText(entry.title ?? '', 80, 'Shortlist title'),
        picked: Boolean(entry.picked),
        rationale: text(entry.rationale ?? '', 500, 'Shortlist rationale'),
        conflict: text(entry.conflict ?? '', 1200, 'Shortlist conflict'),
      };
    }),
    termRenames: (src.termRenames ?? []).map((entry) => {
      expect(isObj(entry), 'Each term rename must be an object.');
      return {
        id: cleanId(entry.id, renameIds),
        from: requiredText(entry.from ?? '', 80, 'Rename from'),
        to: requiredText(entry.to ?? '', 80, 'Rename to'),
        note: text(entry.note ?? '', 500, 'Rename note'),
      };
    }),
  };
}


function parsePillars(value) {
  return parseItems(value, 'Pillars', { textMax: 300 });
}

function parseFeatures(value) {
  requireKeys(value, ['need', 'love', 'dream'], 'Features');
  return {
    need: parseItems(value.need, 'Need to have'),
    love: parseItems(value.love, 'Would love to have'),
    dream: parseItems(value.dream, 'Absolute dream'),
  };
}

function parseLoops(value) {
  requireKeys(value, ['moment', 'session', 'cycle'], 'Loops');
  return {
    moment: text(value.moment, 1000, 'Moment to moment'),
    session: text(value.session, 1000, 'Session loop'),
    cycle: text(value.cycle, 1000, 'Cycle'),
  };
}

function parseScope(value) {
  requireKeys(value, ['p0', 'p1', 'p2', 'cut'], 'Scope');
  return {
    p0: parseItems(value.p0, 'P0'),
    p1: parseItems(value.p1, 'P1'),
    p2: parseItems(value.p2, 'P2'),
    cut: parseItems(value.cut, 'Cut'),
  };
}

function parseQuestions(value) {
  expect(Array.isArray(value), 'Questions must be a JSON array.');
  expect(value.length <= 200, 'Too many questions.');
  const seen = new Set();
  return value.map((entry) => ({
    id: cleanId(isObj(entry) ? entry.id : undefined, seen),
    text: text(typeof entry === 'string' ? entry : (isObj(entry) ? entry.text ?? '' : ''), 500, 'Question'),
    resolved: Boolean(isObj(entry) && entry.resolved),
  }));
}

function parseTags(value) {
  expect(Array.isArray(value), 'Tags must be a JSON array.');
  const tags = [];
  for (const entry of value) {
    expect(typeof entry === 'string', 'Each tag must be text.');
    const tag = entry.trim();
    if (!tag) continue;
    expect(tag.length <= 24, 'Tags must be 24 characters or fewer.');
    if (!tags.some((existing) => existing.toLowerCase() === tag.toLowerCase())) tags.push(tag);
    expect(tags.length <= 8, 'An idea can have at most 8 tags.');
  }
  return tags;
}

function parseIdeas(value) {
  expect(Array.isArray(value), 'Ideas must be a JSON array.');
  expect(value.length <= 300, 'Too many ideas.');
  const seen = new Set();
  return value.map((entry) => {
    expect(isObj(entry) || typeof entry === 'string', 'Each idea must be an object.');
    const source = typeof entry === 'string' ? { text: entry } : entry;
    const promoted = source.promotedTier == null || source.promotedTier === '' ? null : source.promotedTier;
    return {
      id: cleanId(source.id, seen),
      text: text(source.text ?? '', 500, 'Idea'),
      tags: parseTags(source.tags ?? []),
      promotedTier: promoted == null ? null : oneOf(promoted, ['need', 'love', 'dream'], 'Promoted tier'),
      createdAt: dateOrEmpty(source.createdAt ?? '', 'Idea date'),
    };
  });
}

function parseGoals(value) {
  expect(Array.isArray(value), 'Goals must be a JSON array.');
  expect(value.length <= 200, 'Too many goals.');
  const seen = new Set();
  return value.map((entry) => {
    expect(isObj(entry), 'Each goal must be an object with text and status.');
    return {
      id: cleanId(entry.id, seen),
      text: text(entry.text ?? '', 500, 'Goal'),
      status: oneOf(entry.status ?? 'not_started', ['not_started', 'in_progress', 'done'], 'Goal status'),
    };
  });
}

function moneyOrNull(value, field) {
  if (value == null || value === '') return null;
  return money(value, field);
}

function parseFreelancers(value) {
  expect(Array.isArray(value), 'Freelancers must be a JSON array.');
  expect(value.length <= 100, 'Too many freelancer rows.');
  const seen = new Set();
  return value.map((entry) => {
    expect(isObj(entry), 'Each freelancer row must be an object.');
    return {
      id: cleanId(entry.id, seen),
      role: text(entry.role ?? '', 200, 'Role'),
      kind: oneOf(entry.kind ?? 'hire', ['hire', 'ai', 'later'], 'Freelancer kind'),
      why: text(entry.why ?? '', 1000, 'Why'),
      cost: money(entry.cost ?? 0, 'Estimated cost'),
      phase: text(entry.phase ?? '', 300, 'Phase'),
    };
  });
}

function parseHirePhases(value) {
  expect(Array.isArray(value), 'Hire phases must be a JSON array.');
  expect(value.length <= 20, 'Too many hire phases.');
  const seen = new Set();
  return value.map((entry) => {
    expect(isObj(entry), 'Each hire phase must be an object.');
    return {
      id: cleanId(entry.id, seen),
      title: text(entry.title ?? '', 80, 'Phase title'),
      detail: text(entry.detail ?? '', 500, 'Phase detail'),
      amount: moneyOrNull(entry.amount, 'Phase amount'),
    };
  });
}

function parseBudget(value) {
  requireKeys(value, ['total', 'items', 'reserveNote', 'steamNote', 'spends', 'freelancers', 'hirePhases'], 'Budget');
  expect(Array.isArray(value.items), 'Planned items must be a JSON array.');
  expect(value.items.length <= 100, 'Too many planned items.');
  expect(Array.isArray(value.spends), 'The spend ledger must be a JSON array.');
  expect(value.spends.length <= 500, 'Too many spend rows.');
  const itemIds = new Set();
  const spendIds = new Set();
  return {
    total: money(value.total, 'Budget total'),
    items: value.items.map((entry) => {
      expect(isObj(entry), 'Each planned item must be an object.');
      return {
        id: cleanId(entry.id, itemIds),
        label: text(entry.label ?? '', 120, 'Planned item'),
        amount: money(entry.amount, 'Planned amount'),
      };
    }),
    reserveNote: text(value.reserveNote ?? '', 2000, 'Reserve note'),
    steamNote: text(value.steamNote ?? '', 2000, 'Steam note'),
    freelancers: parseFreelancers(value.freelancers),
    hirePhases: parseHirePhases(value.hirePhases),
    spends: value.spends.map((entry) => {
      expect(isObj(entry), 'Each spend row must be an object.');
      return {
        id: cleanId(entry.id, spendIds),
        date: dateOrEmpty(entry.date ?? '', 'Spend date'),
        item: text(entry.item ?? '', 200, 'Spend item'),
        category: text(entry.category ?? '', 60, 'Category'),
        amount: money(entry.amount, 'Spend amount'),
        against: oneOf(entry.against ?? 'reserve', ['reserve', 'planned'], 'Spend against'),
      };
    }),
  };
}

function parseWorkflow(value) {
  requireKeys(value, ['aiHandles', 'clayHandles', 'antiSlop', 'buildOrder', 'note'], 'Workflow');
  return {
    aiHandles: parseItems(value.aiHandles, 'AI handles'),
    clayHandles: parseItems(value.clayHandles, 'Clay handles'),
    antiSlop: parseItems(value.antiSlop, 'Anti-slop rules'),
    buildOrder: parseItems(value.buildOrder, 'Build order'),
    note: text(value.note ?? '', 2000, 'Workflow note'),
  };
}

function parseTimeline(value) {
  requireKeys(value, ['note', 'items'], 'Timeline');
  expect(Array.isArray(value.items), 'Timeline items must be a JSON array.');
  expect(value.items.length <= 100, 'Too many timeline rows.');
  const seen = new Set();
  return {
    note: text(value.note ?? '', 2000, 'Timeline note'),
    items: value.items.map((entry) => {
      expect(isObj(entry), 'Each timeline row must be an object.');
      return {
        id: cleanId(entry.id, seen),
        title: text(entry.title ?? '', 200, 'Timeline title'),
        detail: text(entry.detail ?? '', 1000, 'Timeline detail'),
        targetDate: dateOrEmpty(entry.targetDate ?? '', 'Target date'),
        status: oneOf(entry.status ?? 'not_started', ['not_started', 'in_progress', 'done'], 'Timeline status'),
        kind: oneOf(entry.kind ?? 'phase', ['phase', 'milestone'], 'Timeline kind'),
      };
    }),
  };
}

export function sortDecisions(list) {
  return [...list].sort((a, b) => {
    const left = a.date || '0000-00-00';
    const right = b.date || '0000-00-00';
    if (left !== right) return left < right ? 1 : -1;
    return (b.seq || 0) - (a.seq || 0);
  });
}

function parseDecisions(value) {
  expect(Array.isArray(value), 'Decisions must be a JSON array.');
  expect(value.length <= 300, 'Too many decisions.');
  const seen = new Set();
  const parsed = value.map((entry, index) => {
    expect(isObj(entry), 'Each decision must be an object.');
    return {
      id: cleanId(entry.id, seen),
      date: dateOrEmpty(entry.date ?? '', 'Decision date'),
      text: requiredText(entry.text, 500, 'Decision'),
      status: oneOf(entry.status, ['chosen', 'killed'], 'Decision status'),
      reason: text(entry.reason ?? '', 1000, 'Reason'),
      seq: seqOf(entry.seq, index + 1),
    };
  });
  return sortDecisions(parsed);
}

function parseWipes(value) {
  requireKeys(value, ['model', 'openings', 'wiped', 'kept', 'designChoice', 'timers', 'source', 'sourceChecked'], 'Wipes');
  return {
    model: text(value.model, 2000, 'Wipe model'),
    openings: text(value.openings, 2000, 'Server openings'),
    wiped: text(value.wiped, 2000, 'Wiped'),
    kept: text(value.kept, 2000, 'Kept'),
    designChoice: text(value.designChoice, 2000, 'Design choice'),
    timers: text(value.timers, 2000, 'Timers'),
    source: text(value.source, 500, 'Source'),
    sourceChecked: dateOrEmpty(value.sourceChecked ?? '', 'Source checked'),
  };
}

const CONFIDENCE = ['official', 'secondary', 'conflicting', 'unverified'];

function parseHousing(value) {
  requireKeys(value, ['summary', 'robRunStructure', 'findings', 'notInRobRun', 'clayDistricts', 'clayRules', 'openQuestions', 'source', 'sourceChecked'], 'Housing');
  expect(Array.isArray(value.findings), 'Findings must be a JSON array.');
  expect(value.findings.length <= 100, 'Too many findings.');
  expect(Array.isArray(value.clayDistricts), 'Districts must be a JSON array.');
  expect(value.clayDistricts.length <= 30, 'Too many districts.');
  expect(Array.isArray(value.clayRules), 'Rules must be a JSON array.');
  expect(value.clayRules.length <= 100, 'Too many rules.');
  const findingIds = new Set();
  const districtIds = new Set();
  const ruleIds = new Set();
  return {
    summary: text(value.summary, 3000, 'Summary'),
    robRunStructure: text(value.robRunStructure, 4000, 'ROB RUN structure'),
    findings: value.findings.map((entry) => {
      expect(isObj(entry), 'Each finding must be an object.');
      return {
        id: cleanId(entry.id, findingIds),
        topic: text(entry.topic ?? '', 200, 'Finding topic'),
        confidence: oneOf(entry.confidence ?? 'unverified', CONFIDENCE, 'Confidence'),
        fact: text(entry.fact ?? '', 3000, 'Finding'),
        sources: text(entry.sources ?? '', 2000, 'Finding sources'),
      };
    }),
    notInRobRun: parseItems(value.notInRobRun, 'Not in ROB RUN'),
    clayDistricts: value.clayDistricts.map((entry) => {
      expect(isObj(entry), 'Each district must be an object.');
      return {
        id: cleanId(entry.id, districtIds),
        name: text(entry.name ?? '', 200, 'District name'),
        tier: text(entry.tier ?? '', 100, 'District tier'),
        note: text(entry.note ?? '', 1000, 'District note'),
      };
    }),
    clayRules: value.clayRules.map((entry) => {
      expect(isObj(entry), 'Each rule must be an object.');
      return {
        id: cleanId(entry.id, ruleIds),
        label: text(entry.label ?? '', 200, 'Rule label'),
        basis: oneOf(entry.basis ?? 'proposal', ['mapped', 'proposal'], 'Rule basis'),
        text: text(entry.text ?? '', 2000, 'Rule'),
      };
    }),
    openQuestions: parseItems(value.openQuestions, 'Housing questions'),
    source: text(value.source, 500, 'Source'),
    sourceChecked: dateOrEmpty(value.sourceChecked ?? '', 'Source checked'),
  };
}

function parseRobrunConflict(value) {
  requireKeys(value, ['summary', 'howToRead', 'findings', 'notInRobRun', 'capitalAssault', 'adaptNotes', 'openQuestions', 'source', 'sourceChecked'], 'ROB RUN conflict');
  expect(Array.isArray(value.findings), 'Findings must be a JSON array.');
  expect(value.findings.length <= 100, 'Too many findings.');
  expect(Array.isArray(value.adaptNotes), 'Adapt notes must be a JSON array.');
  expect(value.adaptNotes.length <= 100, 'Too many adapt notes.');
  const findingIds = new Set();
  const adaptIds = new Set();
  const capital = isObj(value.capitalAssault) ? value.capitalAssault : {};
  return {
    summary: text(value.summary, 3000, 'Summary'),
    howToRead: text(value.howToRead, 3000, 'How to read'),
    findings: value.findings.map((entry) => {
      expect(isObj(entry), 'Each finding must be an object.');
      return {
        id: cleanId(entry.id, findingIds),
        topic: text(entry.topic ?? '', 200, 'Finding topic'),
        confidence: oneOf(entry.confidence ?? 'unverified', CONFIDENCE, 'Confidence'),
        fact: text(entry.fact ?? '', 3000, 'Finding'),
        sources: text(entry.sources ?? '', 2000, 'Finding sources'),
      };
    }),
    notInRobRun: parseItems(value.notInRobRun, 'Not in ROB RUN', { textMax: 1000 }),
    capitalAssault: {
      recorded: text(capital.recorded ?? '', 6000, 'Capital assault record'),
      verdict: text(capital.verdict ?? '', 2000, 'Capital assault verdict'),
    },
    adaptNotes: value.adaptNotes.map((entry) => {
      expect(isObj(entry), 'Each adapt note must be an object.');
      return {
        id: cleanId(entry.id, adaptIds),
        topic: text(entry.topic ?? '', 200, 'Adapt topic'),
        proposal: text(entry.proposal ?? '', 2000, 'Proposal'),
        reason: text(entry.reason ?? '', 2000, 'Reason'),
      };
    }),
    openQuestions: parseItems(value.openQuestions, 'Conflict questions', { textMax: 1000 }),
    source: text(value.source, 500, 'Source'),
    sourceChecked: dateOrEmpty(value.sourceChecked ?? '', 'Source checked'),
  };
}

function parseRobrunLoop(value) {
  requireKeys(value, ['summary', 'howToRead', 'steps', 'gaps', 'clayContext', 'source', 'sourceChecked'], 'ROB RUN loop');
  expect(Array.isArray(value.steps), 'Steps must be a JSON array.');
  expect(value.steps.length <= 100, 'Too many steps.');
  const seen = new Set();
  return {
    summary: text(value.summary, 3000, 'Summary'),
    howToRead: text(value.howToRead, 3000, 'How to read'),
    steps: value.steps.map((entry, index) => {
      expect(isObj(entry), 'Each step must be an object.');
      return {
        id: cleanId(entry.id, seen),
        order: index + 1,
        title: text(entry.title ?? '', 300, 'Step title'),
        confidence: oneOf(entry.confidence ?? 'unverified', ['official', 'secondary', 'conflicting', 'unverified'], 'Confidence'),
        status: oneOf(entry.status ?? 'undecided', ['adapt', 'replace', 'undecided'], 'Status'),
        basis: oneOf(entry.basis ?? 'none', ['recorded', 'brief', 'proposal', 'none'], 'Basis'),
        description: text(entry.description ?? '', 4000, 'Step description'),
        sources: text(entry.sources ?? '', 3000, 'Step sources'),
        clayNote: text(entry.clayNote ?? '', 2000, 'Clay note'),
        housingRef: text(entry.housingRef ?? '', 100, 'Housing reference'),
      };
    }),
    gaps: parseItems(value.gaps, 'Loop gaps', { textMax: 1000 }),
    clayContext: parseItems(value.clayContext, 'Loop context', { textMax: 1500 }),
    source: text(value.source, 500, 'Source'),
    sourceChecked: dateOrEmpty(value.sourceChecked ?? '', 'Source checked'),
  };
}

function parseContentPolicy(value) {
  requireKeys(value, ['approach', 'included', 'excluded', 'gamblingNote', 'source', 'sourceChecked'], 'Content policy');
  return {
    approach: text(value.approach, 2000, 'Approach'),
    included: parseItems(value.included, 'Included content'),
    excluded: parseItems(value.excluded, 'Excluded content'),
    gamblingNote: text(value.gamblingNote, 1000, 'Gambling note'),
    source: text(value.source, 500, 'Source'),
    sourceChecked: dateOrEmpty(value.sourceChecked ?? '', 'Source checked'),
  };
}

function intIn(value, min, max, field) {
  const number = typeof value === 'string' && value.trim() !== '' ? Number(value) : value;
  expect(typeof number === 'number' && Number.isInteger(number) && number >= min && number <= max, `${field} must be a whole number from ${min} to ${max}.`);
  return number;
}

const ROADMAP_STATUS = ['not_started', 'in_progress', 'done'];

function parseRoadmap(value) {
  requireKeys(
    value,
    ['summary', 'engineVerdict', 'firstPhaseId', 'firstPhaseFocus', 'startDate', 'demoLockDate', 'pacing', 'phases', 'weekly', 'workflow', 'risks', 'cuts', 'research', 'notVerified', 'sourceChecked'],
    'Roadmap',
  );
  expect(Array.isArray(value.phases), 'Phases must be a JSON array.');
  expect(value.phases.length >= 1 && value.phases.length <= 40, 'Phases must have 1 to 40 rows.');
  expect(Array.isArray(value.weekly), 'Weekly plan must be a JSON array.');
  expect(value.weekly.length <= 120, 'Too many weekly rows.');
  expect(Array.isArray(value.research), 'Research must be a JSON array.');
  expect(value.research.length <= 100, 'Too many research rows.');
  const phaseIds = new Set();
  const weekIds = new Set();
  const researchIds = new Set();
  const phases = value.phases.map((entry) => {
    expect(isObj(entry), 'Each phase must be an object.');
    const spend = isObj(entry.spend) ? entry.spend : {};
    const parts = {
      ai: money(spend.ai ?? 0, 'AI spend'),
      assets: money(spend.assets ?? 0, 'Asset spend'),
      freelance: money(spend.freelance ?? 0, 'Freelance spend'),
      steamMarketing: money(spend.steamMarketing ?? 0, 'Steam and marketing spend'),
      hostingTests: money(spend.hostingTests ?? 0, 'Hosting and playtest spend'),
    };
    return {
      id: cleanId(entry.id, phaseIds),
      name: text(entry.name ?? '', 200, 'Phase name'),
      weeks: text(entry.weeks ?? '', 40, 'Phase weeks'),
      startWeek: intIn(entry.startWeek ?? 1, 1, 520, 'Start week'),
      endWeek: intIn(entry.endWeek ?? 1, 1, 520, 'End week'),
      start: dateOrEmpty(entry.start ?? '', 'Phase start'),
      end: dateOrEmpty(entry.end ?? '', 'Phase end'),
      status: oneOf(entry.status ?? 'not_started', ROADMAP_STATUS, 'Phase status'),
      goal: text(entry.goal ?? '', 1500, 'Phase goal'),
      deliverables: parseItems(entry.deliverables ?? [], 'Deliverables', { max: 40, textMax: 600 }),
      exit: parseItems(entry.exit ?? [], 'Exit criteria', { max: 40, textMax: 600 }),
      tools: parseItems(entry.tools ?? [], 'Tools', { max: 40, textMax: 300 }),
      spend: { ...parts, total: Math.round(Object.values(parts).reduce((sum, part) => sum + part, 0) * 100) / 100 },
      spendNote: text(entry.spendNote ?? '', 1000, 'Spend note'),
    };
  });
  return {
    summary: text(value.summary, 3000, 'Summary'),
    engineVerdict: text(value.engineVerdict, 3000, 'Engine verdict'),
    firstPhaseId: text(value.firstPhaseId, 40, 'First phase'),
    firstPhaseFocus: text(value.firstPhaseFocus, 1500, 'First phase focus'),
    startDate: dateOrEmpty(value.startDate, 'Start date'),
    demoLockDate: dateOrEmpty(value.demoLockDate, 'Demo lock date'),
    pacing: text(value.pacing, 1500, 'Pacing'),
    phases,
    weekly: value.weekly.map((entry) => {
      expect(isObj(entry), 'Each weekly row must be an object.');
      return {
        id: cleanId(entry.id, weekIds),
        week: intIn(entry.week ?? 1, 1, 520, 'Week'),
        start: dateOrEmpty(entry.start ?? '', 'Week start'),
        phase: text(entry.phase ?? '', 40, 'Week phase'),
        focus: text(entry.focus ?? '', 1500, 'Week focus'),
        clay: text(entry.clay ?? '', 600, "Clay's part"),
        status: oneOf(entry.status ?? 'not_started', ROADMAP_STATUS, 'Week status'),
      };
    }),
    workflow: parseItems(value.workflow, 'Workflow', { textMax: 800 }),
    risks: parseItems(value.risks, 'Roadmap risks', { textMax: 800 }),
    cuts: parseItems(value.cuts, 'Scope cuts', { textMax: 500 }),
    research: value.research.map((entry) => {
      expect(isObj(entry), 'Each research row must be an object.');
      const url = text(entry.url ?? '', 500, 'Research link');
      expect(url === '' || /^https?:\/\//.test(url), 'Research link must start with http:// or https://.');
      return {
        id: cleanId(entry.id, researchIds),
        topic: text(entry.topic ?? '', 200, 'Research topic'),
        finding: text(entry.finding ?? '', 2000, 'Research finding'),
        cost: text(entry.cost ?? '', 500, 'Research cost'),
        url,
      };
    }),
    notVerified: parseItems(value.notVerified, 'Not verified', { textMax: 600 }),
    sourceChecked: dateOrEmpty(value.sourceChecked ?? '', 'Source checked'),
  };
}

export function parseHub(body) {
  expect(isObj(body), 'The hub must be a JSON object.');
  for (const key of HUB_KEYS) {
    expect(Object.prototype.hasOwnProperty.call(body, key), `Missing "${key}". GET /api/hub, edit that document, and PUT it back.`);
  }
  return {
    name: parseName(body.name),
    workingLabels: parseLabels(body.workingLabels),
    nameShortlist: body.nameShortlist === undefined ? seedNameShortlist() : parseNameShortlist(body.nameShortlist),
    concept: text(body.concept, 4000, 'Concept'),
    hook: text(body.hook, 2000, 'Hook'),
    pillars: parsePillars(body.pillars),
    features: parseFeatures(body.features),
    philosophy: parseItems(body.philosophy, 'Philosophy'),
    multiplayer: parseItems(body.multiplayer, 'Multiplayer'),
    art: parseItems(body.art, 'Art direction'),
    loops: parseLoops(body.loops),
    world: parseItems(body.world, 'World'),
    tribute: parseItems(body.tribute, 'Tribute'),
    death: parseItems(body.death, 'Death rule'),
    scope: parseScope(body.scope),
    questions: parseQuestions(body.questions),
    risks: parseItems(body.risks, 'Risks'),
    ipNote: text(body.ipNote, 2000, 'IP note'),
    budget: parseBudget(body.budget),
    workflow: parseWorkflow(body.workflow),
    ideas: parseIdeas(body.ideas),
    goals: parseGoals(body.goals),
    plans: parseItems(body.plans, 'Plans'),
    timeline: parseTimeline(body.timeline),
    decisions: parseDecisions(body.decisions),
    wipes: parseWipes(body.wipes),
    contentPolicy: parseContentPolicy(body.contentPolicy),
    housing: parseHousing(body.housing),
    roadmap: body.roadmap === undefined ? seedRoadmap() : parseRoadmap(body.roadmap),
    robrunLoop: body.robrunLoop === undefined ? seedRobrunLoop() : parseRobrunLoop(body.robrunLoop),
    robrunConflict: body.robrunConflict === undefined ? seedRobrunConflict() : parseRobrunConflict(body.robrunConflict),
  };
}

export function applySection(hub, section, body) {
  expect(SECTIONS.includes(section), 'Unknown section.');
  if (body === undefined || body === null) {
    throw new HttpError(400, 'Send a JSON body with Content-Type: application/json.');
  }
  switch (section) {
    case 'name':
      requireKeys(body, ['value', 'workingLabels'], 'Name');
      return {
        ...hub,
        name: parseName(body.value),
        workingLabels: parseLabels(body.workingLabels),
        nameShortlist: body.shortlist === undefined ? (hub.nameShortlist || seedNameShortlist()) : parseNameShortlist(body.shortlist),
      };
    case 'concept':
      requireKeys(body, ['value', 'hook', 'pillars'], 'Concept');
      return {
        ...hub,
        concept: text(body.value, 4000, 'Concept'),
        hook: text(body.hook, 2000, 'Hook'),
        pillars: parsePillars(body.pillars),
      };
    case 'features':
      return { ...hub, features: parseFeatures(body) };
    case 'philosophy':
      return { ...hub, philosophy: parseItems(body, 'Philosophy') };
    case 'multiplayer':
      return { ...hub, multiplayer: parseItems(body, 'Multiplayer') };
    case 'art':
      return { ...hub, art: parseItems(body, 'Art direction') };
    case 'loops':
      return { ...hub, loops: parseLoops(body) };
    case 'world':
      return { ...hub, world: parseItems(body, 'World') };
    case 'tribute':
      return { ...hub, tribute: parseItems(body, 'Tribute') };
    case 'death':
      return { ...hub, death: parseItems(body, 'Death rule') };
    case 'scope':
      return { ...hub, scope: parseScope(body) };
    case 'questions':
      return { ...hub, questions: parseQuestions(body) };
    case 'risks':
      return { ...hub, risks: parseItems(body, 'Risks') };
    case 'ip':
      requireKeys(body, ['value'], 'IP note');
      return { ...hub, ipNote: text(body.value, 2000, 'IP note') };
    case 'ideas':
      return { ...hub, ideas: parseIdeas(body) };
    case 'goals':
      return { ...hub, goals: parseGoals(body) };
    case 'plans':
      return { ...hub, plans: parseItems(body, 'Plans') };
    case 'budget':
      return { ...hub, budget: parseBudget(body) };
    case 'freelancers':
      requireKeys(body, ['freelancers', 'hirePhases'], 'Freelancers');
      return {
        ...hub,
        budget: {
          ...hub.budget,
          freelancers: parseFreelancers(body.freelancers),
          hirePhases: parseHirePhases(body.hirePhases),
        },
      };
    case 'workflow':
      return { ...hub, workflow: parseWorkflow(body) };
    case 'timeline':
      return { ...hub, timeline: parseTimeline(body) };
    case 'decisions':
      return { ...hub, decisions: parseDecisions(body) };
    case 'wipes':
      return { ...hub, wipes: parseWipes(body) };
    case 'contentPolicy':
      return { ...hub, contentPolicy: parseContentPolicy(body) };
    case 'housing':
      return { ...hub, housing: parseHousing(body) };
    case 'roadmap':
      return { ...hub, roadmap: parseRoadmap(body) };
    case 'robrunLoop':
      return { ...hub, robrunLoop: parseRobrunLoop(body) };
    case 'robrunConflict':
      return { ...hub, robrunConflict: parseRobrunConflict(body) };
    default:
      throw new HttpError(404, 'Unknown section.');
  }
}

export function sectionPayload(hub, section) {
  switch (section) {
    case 'name':
      return { value: hub.name, workingLabels: hub.workingLabels, shortlist: hub.nameShortlist || seedNameShortlist() };
    case 'concept':
      return { value: hub.concept, hook: hub.hook, pillars: hub.pillars };
    case 'features':
      return hub.features;
    case 'philosophy':
      return hub.philosophy;
    case 'multiplayer':
      return hub.multiplayer;
    case 'art':
      return hub.art;
    case 'loops':
      return hub.loops;
    case 'world':
      return hub.world;
    case 'tribute':
      return hub.tribute;
    case 'death':
      return hub.death;
    case 'scope':
      return hub.scope;
    case 'questions':
      return hub.questions;
    case 'risks':
      return hub.risks;
    case 'ip':
      return { value: hub.ipNote };
    case 'ideas':
      return hub.ideas;
    case 'goals':
      return hub.goals;
    case 'plans':
      return hub.plans;
    case 'budget':
      return hub.budget;
    case 'freelancers':
      return { freelancers: hub.budget.freelancers, hirePhases: hub.budget.hirePhases };
    case 'workflow':
      return hub.workflow;
    case 'timeline':
      return hub.timeline;
    case 'decisions':
      return hub.decisions;
    case 'wipes':
      return hub.wipes;
    case 'contentPolicy':
      return hub.contentPolicy;
    case 'housing':
      return hub.housing;
    case 'roadmap':
      return hub.roadmap;
    case 'robrunLoop':
      return hub.robrunLoop;
    case 'robrunConflict':
      return hub.robrunConflict;
    default:
      return null;
  }
}
