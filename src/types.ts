export type IdItem = { id: string; text: string };

export type TierName = 'need' | 'love' | 'dream';

export type Idea = {
  id: string;
  text: string;
  tags: string[];
  promotedTier: TierName | null;
  createdAt: string;
};

export type GoalStatus = 'not_started' | 'in_progress' | 'done';

export type Goal = { id: string; text: string; status: GoalStatus };

export type Question = { id: string; text: string; resolved: boolean };

export type BudgetItem = { id: string; label: string; amount: number };

export type HireKind = 'hire' | 'ai' | 'later';

export type Freelancer = {
  id: string;
  role: string;
  kind: HireKind;
  why: string;
  cost: number;
  phase: string;
};

export type HirePhase = {
  id: string;
  title: string;
  detail: string;
  amount: number | null;
};

export type Spend = {
  id: string;
  date: string;
  item: string;
  category: string;
  amount: number;
  against: 'reserve' | 'planned';
};

export type Budget = {
  total: number;
  items: BudgetItem[];
  reserveNote: string;
  steamNote: string;
  spends: Spend[];
  freelancers: Freelancer[];
  hirePhases: HirePhase[];
};

export type Workflow = {
  aiHandles: IdItem[];
  clayHandles: IdItem[];
  antiSlop: IdItem[];
  buildOrder: IdItem[];
  note: string;
};

export type Phase = {
  id: string;
  title: string;
  detail: string;
  targetDate: string;
  status: GoalStatus;
  kind: 'phase' | 'milestone';
};

export type Timeline = { note: string; items: Phase[] };

export type ContentPolicy = {
  approach: string;
  included: IdItem[];
  excluded: IdItem[];
  gamblingNote: string;
  source: string;
  sourceChecked: string;
};

export type Wipes = {
  model: string;
  openings: string;
  wiped: string;
  kept: string;
  designChoice: string;
  timers: string;
  source: string;
  sourceChecked: string;
};

export type Confidence = 'official' | 'secondary' | 'conflicting' | 'unverified';

export type HousingFinding = {
  id: string;
  topic: string;
  confidence: Confidence;
  fact: string;
  sources: string;
};

export type HousingDistrict = { id: string; name: string; tier: string; note: string };

export type HousingRule = { id: string; label: string; basis: 'mapped' | 'proposal'; text: string };

export type Housing = {
  summary: string;
  robRunStructure: string;
  findings: HousingFinding[];
  notInRobRun: IdItem[];
  clayDistricts: HousingDistrict[];
  clayRules: HousingRule[];
  openQuestions: IdItem[];
  source: string;
  sourceChecked: string;
};

export type RoadmapStatus = 'not_started' | 'in_progress' | 'done';

export type RoadmapSpend = {
  ai: number;
  assets: number;
  freelance: number;
  steamMarketing: number;
  hostingTests: number;
  total: number;
};

export type RoadmapPhase = {
  id: string;
  name: string;
  weeks: string;
  startWeek: number;
  endWeek: number;
  start: string;
  end: string;
  status: RoadmapStatus;
  goal: string;
  deliverables: IdItem[];
  exit: IdItem[];
  tools: IdItem[];
  spend: RoadmapSpend;
  spendNote: string;
};

export type RoadmapWeek = {
  id: string;
  week: number;
  start: string;
  phase: string;
  focus: string;
  clay: string;
  status: RoadmapStatus;
};

export type RoadmapResearch = { id: string; topic: string; finding: string; cost: string; url: string };

export type Roadmap = {
  summary: string;
  engineVerdict: string;
  firstPhaseId: string;
  firstPhaseFocus: string;
  startDate: string;
  demoLockDate: string;
  pacing: string;
  phases: RoadmapPhase[];
  weekly: RoadmapWeek[];
  workflow: IdItem[];
  risks: IdItem[];
  cuts: IdItem[];
  research: RoadmapResearch[];
  notVerified: IdItem[];
  sourceChecked: string;
};

export type NameShortlistItem = {
  id: string;
  title: string;
  picked: boolean;
  rationale: string;
  conflict: string;
};

export type TermRename = {
  id: string;
  from: string;
  to: string;
  note: string;
};

export type NameShortlist = {
  drafted: string;
  status: string;
  note: string;
  items: NameShortlistItem[];
  termRenames: TermRename[];
};

export type LoopStatus = 'adapt' | 'replace' | 'undecided';

export type LoopBasis = 'recorded' | 'brief' | 'proposal' | 'none';

export type LoopStep = {
  id: string;
  order: number;
  title: string;
  confidence: Confidence;
  status: LoopStatus;
  basis: LoopBasis;
  description: string;
  sources: string;
  clayNote: string;
  housingRef: string;
};

export type RobrunLoop = {
  summary: string;
  howToRead: string;
  steps: LoopStep[];
  gaps: IdItem[];
  clayContext: IdItem[];
  source: string;
  sourceChecked: string;
};

export type ConflictAdapt = {
  id: string;
  topic: string;
  proposal: string;
  reason: string;
};

export type ConflictCapital = {
  recorded: string;
  verdict: string;
};

export type RobrunConflict = {
  summary: string;
  howToRead: string;
  findings: HousingFinding[];
  notInRobRun: IdItem[];
  capitalAssault: ConflictCapital;
  adaptNotes: ConflictAdapt[];
  openQuestions: IdItem[];
  source: string;
  sourceChecked: string;
};

export type Decision = {
  id: string;
  date: string;
  text: string;
  status: 'chosen' | 'killed';
  reason: string;
  seq: number;
};

export type Features = { need: IdItem[]; love: IdItem[]; dream: IdItem[] };

export type Scope = { p0: IdItem[]; p1: IdItem[]; p2: IdItem[]; cut: IdItem[] };

export type Loops = { moment: string; session: string; cycle: string };

export type Hub = {
  name: string;
  workingLabels: string[];
  nameShortlist: NameShortlist;
  concept: string;
  hook: string;
  pillars: IdItem[];
  features: Features;
  philosophy: IdItem[];
  multiplayer: IdItem[];
  art: IdItem[];
  loops: Loops;
  world: IdItem[];
  tribute: IdItem[];
  death: IdItem[];
  scope: Scope;
  questions: Question[];
  risks: IdItem[];
  ipNote: string;
  budget: Budget;
  workflow: Workflow;
  ideas: Idea[];
  goals: Goal[];
  plans: IdItem[];
  timeline: Timeline;
  decisions: Decision[];
  wipes: Wipes;
  contentPolicy: ContentPolicy;
  housing: Housing;
  roadmap: Roadmap;
  robrunLoop: RobrunLoop;
  robrunConflict: RobrunConflict;
  updatedAt: string;
};

export type Section =
  | 'name'
  | 'concept'
  | 'features'
  | 'philosophy'
  | 'multiplayer'
  | 'art'
  | 'loops'
  | 'world'
  | 'tribute'
  | 'death'
  | 'scope'
  | 'questions'
  | 'risks'
  | 'ip'
  | 'ideas'
  | 'goals'
  | 'plans'
  | 'budget'
  | 'freelancers'
  | 'workflow'
  | 'timeline'
  | 'decisions'
  | 'wipes'
  | 'contentPolicy'
  | 'housing'
  | 'roadmap'
  | 'robrunLoop'
  | 'robrunConflict';

export type EditorProps = {
  hub: Hub;
  edit: (section: Section, recipe: (hub: Hub) => Hub, immediate?: boolean) => void;
  hold: (section: Section) => void;
  release: (section: Section) => void;
  onJump?: (id: string) => void;
};
