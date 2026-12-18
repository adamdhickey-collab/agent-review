/* THE DESIGN CYCLE (2026-10-25): one feature followed from a support ticket
   to what ships and what to measure, so the designer's work is visible
   before and after the moments an agent stops for him.

   The two delegated runs (billing.ts, table.ts) show where an agent should
   stop. They made the designer look like someone who comes by to approve
   things. This scenario asks the bigger question: if an agent can build the
   interface, what does the designer spend the day doing? It answers with
   one feature on Relay's customer table, archiving customers without losing
   control of them, in six stages, and a person makes a choice in each one
   that the later stages read.

   Everything here is simulated, and the screen says so once per stage: the
   tickets, the product signals, the session notes and the agent's build
   are written to agree with each other and are played back through one pure
   reducer, so the same presses end in the same place. Nothing in it was
   researched or measured. What is real is the product: the three directions
   in Explore are working interfaces built from the system's components
   (product/customers/ArchiveFlow.tsx), and their stories run through axe
   like every other.

   The causal chain, each link read by a function below:
     Discover  the agent's summary says archiving loses data; the engineering
               note says it doesn't. Correct the summary or keep it (readingOf).
     Define    which wins when pace and safety pull apart (priority). Sets
               the success criteria and what the agent recommends later.
     Explore   three working directions. What the person tried is kept.
     Evaluate  a direction, a reason, and the findings made requirements.
     Delegate  the brief is written from all of the above (briefOf); the
               agent builds, checks, and stops once, a different stop for
               each direction (stopOf); the answer changes what is built.
     Learn     what was built, what was verified, what is unknown, and what
               to measure, each read from the choices (outcomeOf). */

export type StageId = 'discover' | 'define' | 'explore' | 'evaluate' | 'delegate' | 'learn';

export interface Stage {
  id: StageId;
  /** The stage's name, one word, as the rail shows it. */
  name: string;
  /** The question the stage's screen opens on. */
  question: string;
  /** What the designer does here, in a line. */
  designer: string;
  /** What the agent does here, in a line. */
  agent: string;
  /** Which of the person's two jobs the stage's move is (2026-11-19, the
      case study's two words): orchestration sets the agent up, with its
      evidence, its brief, its boundaries and its rules; judgment is the
      call on what the agent made. The move's kicker and the tour's label
      on a decision say it. */
  work: Work;
}

export type Work = 'orchestration' | 'judgment';
export const WORK: Record<Work, string> = { orchestration: 'Orchestration', judgment: 'Judgment' };

export const STAGES: readonly Stage[] = [
  {
    id: 'discover',
    work: 'orchestration',
    name: 'Discover',
    question: 'Something is wrong with archiving. What, exactly?',
    designer: 'Checks the agent’s summary against the evidence.',
    agent: 'Collects the tickets, usage data, and engineering note, and writes a summary.',
  },
  {
    id: 'define',
    work: 'orchestration',
    name: 'Define',
    question: 'What problem are we solving?',
    designer: 'Writes down the problem and picks the priority every later choice follows.',
    agent: 'Drafts the brief from the summary.',
  },
  {
    id: 'explore',
    work: 'judgment',
    name: 'Explore',
    question: 'Three ways to archive. Try each one.',
    designer: 'Uses each direction as a person would, and looks for where it breaks.',
    agent: 'Built all three as working screens from the design system.',
  },
  {
    id: 'evaluate',
    work: 'judgment',
    name: 'Evaluate',
    question: 'Which direction, and when does it stop?',
    designer: 'Weighs the findings, chooses a direction, decides when it stops, and turns findings into requirements.',
    agent: 'Ran the checks and compared the findings with the brief.',
  },
  {
    id: 'delegate',
    work: 'orchestration',
    name: 'Delegate',
    question: 'What does the agent need from you while it builds?',
    designer: 'Sets the boundaries and answers the one question the agent can’t.',
    agent: 'Builds inside the boundaries, runs the checks, and asks before crossing one.',
  },
  {
    id: 'learn',
    work: 'orchestration',
    name: 'Learn',
    question: 'The feature is built. What is still unknown?',
    designer: 'Decides what to measure, and tries the rule on new cases before saving it.',
    agent: 'Lists what was verified and what wasn’t.',
  },
];

export function stageOf(id: StageId): Stage {
  return STAGES.find((s) => s.id === id) ?? STAGES[0];
}

export function stageIndex(id: StageId): number {
  return STAGES.findIndex((s) => s.id === id);
}

export function isStage(s: string): s is StageId {
  return STAGES.some((st) => st.id === s);
}

/* ---------- DISCOVER: the evidence, and the agent's readings of it ---------- */

export type EvidenceKind = 'ticket' | 'signal' | 'note' | 'request';

export interface Evidence {
  id: string;
  kind: EvidenceKind;
  /** Who it came from, by role: nobody here is a real person. */
  from: string;
  /** The words, as they arrived. */
  says: string;
  /** The number the words carry, drawn large over them: a count out of a
      whole is also a row of dots, one per thing counted. */
  figure?: { value: string; on?: number; of?: number; tone?: 'accent' | 'warning' };
}

export const EVIDENCE_KIND: Record<EvidenceKind, string> = {
  ticket: 'Support ticket',
  signal: 'Product signal',
  note: 'Engineering note',
  request: 'Request',
};

export const EVIDENCE: readonly Evidence[] = [
  {
    id: 'ticket-okafor',
    kind: 'ticket',
    from: 'Account manager',
    says: 'I archived Northside Trucking by accident while clearing out old trials. It’s one of our biggest accounts. How do I get it back?',
  },
  {
    id: 'ticket-quarterly',
    kind: 'ticket',
    from: 'Operations lead',
    says: 'Every quarter I archive a couple of hundred churned accounts, a page at a time. Please don’t make it slower.',
  },
  {
    id: 'request-audit',
    kind: 'request',
    from: 'Administrator',
    says: 'Our auditor asked who archived Pinecrest Credit Union, and when. I couldn’t answer.',
  },
  {
    id: 'signal-tickets',
    kind: 'signal',
    from: 'Support, last quarter',
    says: '9 tickets mention archiving. 6 ask to restore an archived customer.',
    figure: { value: '6 of 9', on: 6, of: 9 },
  },
  {
    id: 'signal-active',
    kind: 'signal',
    from: 'Usage, last quarter',
    says: 'Most archived customers were Churned or Trial. 1 in 14 was Active when it was archived, almost always in a batch of 5 or more.',
    figure: { value: '1 in 14', on: 1, of: 14, tone: 'warning' },
  },
  {
    id: 'note-retention',
    kind: 'note',
    from: 'Engineering',
    says: 'Archived customers stay in the database for 90 days. There’s no screen for restoring, so support restores each customer by hand.',
    figure: { value: '90 days' },
  },
];

/* What a statement in the agent's summary is. The difference is the first
   thing the screen teaches: an observation is in the evidence, an
   interpretation is a reading of it, and an assumption is a claim nobody
   checked. */
export type ReadingKind = 'observation' | 'interpretation' | 'assumption';

export const READING_KIND: Record<ReadingKind, string> = {
  observation: 'Observation',
  interpretation: 'Interpretation',
  assumption: 'Assumption',
};

export interface Reading {
  id: string;
  kind: ReadingKind;
  says: string;
  /** The evidence it rests on. */
  from: string[];
}

export const READINGS: readonly Reading[] = [
  { id: 'r-back', kind: 'observation', says: 'Most archiving tickets ask to restore a customer.', from: ['signal-tickets', 'ticket-okafor'] },
  { id: 'r-support', kind: 'observation', says: 'Only support can restore a customer today. There’s no screen for restoring.', from: ['note-retention'] },
  { id: 'r-batch', kind: 'interpretation', says: 'Mistakes happen in batches: an active customer gets swept up with churned ones.', from: ['signal-active', 'ticket-okafor'] },
  { id: 'r-loss', kind: 'assumption', says: 'Archiving deletes customer data, so a mistake is permanent.', from: ['ticket-okafor'] },
];

/** The one reading the evidence contradicts, and what contradicts it. */
export const DISPUTED = {
  reading: 'r-loss',
  by: 'note-retention',
  /** What the summary says once the designer corrects it. */
  corrected: 'Relay keeps archived customers for 90 days. No screen shows or restores an archived customer.',
} as const;

/** What the designer does with the disputed reading. */
export type ReadingCall = 'correct' | 'keep';

/* ---------- DEFINE: the brief ---------- */

/** What wins when pace and safety pull apart. */
export type Priority = 'pace' | 'recovery';

export const PRIORITY: Record<Priority, { name: string; says: string }> = {
  pace: {
    name: 'Speed comes first',
    says: 'Fewer presses for people who archive in bulk. A mistake gets fixed after it happens, not prevented.',
  },
  recovery: {
    name: 'Safety comes first',
    says: 'Relay names every active customer before archiving, even if that adds a press.',
  },
};

export interface Person {
  who: string;
  needs: string;
}

export const PEOPLE: readonly Person[] = [
  { who: 'Account manager', needs: 'Clear out old trials without worrying about the big accounts.' },
  { who: 'Operations lead', needs: 'Archive hundreds a quarter without extra steps.' },
  { who: 'Administrator', needs: 'See who archived each customer, and restore archived customers.' },
  { who: 'Relay’s product team', needs: 'Keep routine work quick.' },
  { who: 'Engineering', needs: 'One accessible pattern the design system can reuse.' },
];

export const CONSTRAINTS: readonly string[] = [
  'Archived customers are kept for 90 days. We can’t change that.',
  'Built from the design system’s components: Table, Toolbar, Button, Badge.',
  'Works with a keyboard and a screen reader.',
  'A destructive action needs a confirmation step or an Undo (rule 6).',
];

export const NOT_SOLVING: readonly string[] = ['Deleting data for good', 'Who is allowed to archive', 'Archiving from a customer’s own page'];

export const OPEN_QUESTIONS: readonly string[] = ['How many batches hold an active customer?', 'How often does someone archive more than a page at a time?', 'Does an administrator need to restore, or only to see who archived?'];

/* The problem statement, as the Discover call leaves it. Keeping the
   disputed reading frames the work around data loss, which the engineering
   note says does not happen; correcting it frames it around what does. */
export function problemOf(call: ReadingCall | null): string {
  if (call === 'keep') return 'Archiving deletes customer data for good, so one wrong press can’t be undone.';
  return 'Nobody can see or restore an archived customer. Cleanup feels risky, and mistakes become support tickets.';
}

export interface Criterion {
  id: string;
  says: string;
}

/* Success, as the priority sets it. One criterion holds either way, the
   administrator's; the other two are the priority's. */
export function criteriaOf(priority: Priority | null, call: ReadingCall | null): Criterion[] {
  const shared: Criterion = { id: 'c-who', says: 'An administrator can see who archived a customer, and when.' };
  const loss: Criterion[] = call === 'keep' ? [{ id: 'c-loss', says: 'No archive can lose data.' }] : [];
  if (priority === 'pace')
    return [...loss, { id: 'c-presses', says: 'Archiving a page of churned customers takes two presses.' }, { id: 'c-self', says: 'A person who archives by mistake can restore without calling support.' }, shared];
  if (priority === 'recovery')
    return [...loss, { id: 'c-named', says: 'No active customer is archived without being named first.' }, { id: 'c-restore', says: 'Any archived customer can be restored from the table for 90 days.' }, shared];
  return [...loss, shared];
}

/* ---------- EXPLORE: three directions ---------- */

export type DirectionId = 'undo' | 'confirm' | 'review';

export interface Direction {
  id: DirectionId;
  name: string;
  /** What it does, in a sentence. */
  does: string;
  /** Its real advantage, and its real cost. Neither direction is free. */
  gains: string;
  costs: string;
  /** Presses to archive a page of churned customers, counted from the working screen. */
  presses: number;
}

export const DIRECTIONS: readonly Direction[] = [
  {
    id: 'undo',
    name: 'Archive now, undo after',
    does: 'Archive acts at once. A bar says how many were archived and offers Undo until the next action.',
    gains: 'Fastest for routine cleanup. Nothing to read before the press.',
    costs: 'The Undo bar names no customer, so an active one archived by mistake is caught only if someone notices.',
    presses: 2,
  },
  {
    id: 'confirm',
    name: 'Confirm first, naming who',
    does: 'Archive asks first, and names any active customer in the selection.',
    gains: 'An active customer is named before anything happens. Closest to what ships today.',
    costs: 'A question on every batch is likely to stop being read.',
    presses: 3,
  },
  {
    id: 'review',
    name: 'Review batch, then archive',
    does: 'Archive opens a review of the selection, sorted into blocked, active, and routine customers.',
    gains: 'Catches blocked and active customers before the press. Suits a large batch.',
    costs: 'The most steps, and a new pattern for the design system to maintain.',
    presses: 3,
  },
];

/* THE BATCH (2026-11-08): the case study's three. Alder & Finch on trial,
   Northside Trucking, active and paying $5,040 a month, and Juniper Foods,
   churned: the batch the story's account manager archives by accident, the
   one the site's opener and its "Which fix would you ship?" draw. Until
   today Explore selected the first five rows, three of them active, with
   Monarch Dental Group, which can't be archived, so a reader who came from
   the case study met a different batch than the one they had just read.
   Monarch stays in the table a row away for anyone who wants to see what a
   direction says about a customer it can't archive. */
export const STORY_BATCH = ['c_01HZKB', 'c_01HZKJ', 'c_01HZL3'];

/** The five rows the case study's opener shows, the batch first: the three
    selected, then two active customers left alone. */
export const STORY_ROWS = [...STORY_BATCH, 'c_01HZK3', 'c_01HZK7'];

/** What each direction showed with the batch Explore selects (STORY_BATCH:
    Northside Trucking, active, with a trial and a churned customer), said
    once it has been tried. Read off ArchiveFlow, not written beside it:
    if a direction changes what it says, this changes with it. */
export const SHOWED: Record<DirectionId, string> = {
  undo: 'Archived all three at once, Northside Trucking with the rest, with no warning. Undo lasted until the next action.',
  confirm: 'Named Northside Trucking as active before archiving, and offered to archive all three.',
  review: 'Named Northside Trucking before the press, with a box to keep it. Took the most steps.',
};

/** What a direction says once Archive is pressed and before anything leaves,
    for the two that ask: the move says it beside the screen, with the press
    that answers. Undo asks nothing, so it says nothing. */
export const ASKING: Record<DirectionId, string | null> = {
  undo: null,
  confirm: 'Relay asks before archiving and names Northside Trucking, the active customer.',
  review: 'Relay sorts the three first: Northside Trucking is active. To keep it, clear its box.',
};

export function directionOf(id: DirectionId): Direction {
  return DIRECTIONS.find((d) => d.id === id) ?? DIRECTIONS[0];
}

/** What a person did in a working direction, as ArchiveFlow reports it. */
export type TrialEvent = 'archived' | 'undone' | 'restored' | 'blocked' | 'active-archived';

export type Trials = Record<DirectionId, TrialEvent[]>;

/* ---------- EVALUATE: findings that can become requirements ---------- */

export type FeatureId = 'names-active' | 'restore' | 'who' | 'blocked-first' | 'only-active';

export type Features = Record<FeatureId, boolean>;

export const NO_FEATURES: Features = { 'names-active': false, restore: false, who: false, 'blocked-first': false, 'only-active': false };

export type FindingSource = 'evidence' | 'session' | 'trying' | 'check';

export const FINDING_SOURCE: Record<FindingSource, string> = {
  evidence: 'Evidence',
  session: 'Session notes (simulated)',
  trying: 'Tried in Explore',
  check: 'Automated check',
};

export interface Finding {
  id: string;
  source: FindingSource;
  says: string;
  /** The requirement it can become; a finding with none informs the choice but asks nothing of the build. */
  becomes?: FeatureId;
  /** The directions it is about, when it is not about all three. */
  about?: DirectionId[];
  /** A count the finding carries, drawn as one dot per thing counted. */
  figure?: { on: number; of: number; tone?: 'warning' };
}

export const REQUIREMENT: Record<FeatureId, string> = {
  'names-active': 'Name any active customer before it’s archived.',
  restore: 'An Archived view where archived customers can be restored for 90 days.',
  who: 'The Archived view says who archived each customer, and when.',
  'blocked-first': 'Say which customers can’t be archived before the press, not after.',
  'only-active': 'Stop only for a batch with an active customer. A batch with none archives in one press, with Undo.',
};

/* The condition (2026-11-02). Adam's call in the case study is the agent's
   review, kept, stopping only when the batch has an active customer: the
   review on every batch doubled the quarterly cleanup and got pressed
   through, and undo's bar names nobody. It is a requirement on a direction,
   not a fourth direction, because it changes when a direction stops, not
   what it does when it does; the three names stay, as the site quotes
   them. A direction that stops, built with it, takes this name. */
const ONLY_ACTIVE_NAME: Partial<Record<DirectionId, string>> = {
  confirm: 'Confirm only when someone’s active',
  review: 'Review only when someone’s active',
};

/* WHEN IT STOPS (2026-11-09). The condition was a box among five under
   the findings, and a reader went through Evaluate without seeing it was
   the decision the case study is about. Now it is the move's second
   question, asked once a direction that stops is chosen: on every batch,
   which is what the agent recommends because it read the brief, or only
   when the batch holds an active customer, which is what the session notes
   argue for. The answer sets the only-active requirement; `stops` keeps
   whether it was answered, since "every batch" and "not yet" both leave the
   requirement off. Undo never stops, so it has no second question. */
export type StopWhen = 'every' | 'active';

/** Whether a direction stops before archiving, so the second question applies. */
export function stopsFirst(direction: DirectionId | null): direction is 'confirm' | 'review' {
  return direction === 'confirm' || direction === 'review';
}

/** The second question's verb: what the direction does when it stops. */
export function stopVerb(direction: 'confirm' | 'review'): string {
  return direction === 'confirm' ? 'ask' : 'review';
}

export const STOP_WHEN: Record<StopWhen, { name: string; says: (d: 'confirm' | 'review') => string }> = {
  every: {
    name: 'On every batch',
    says: (d) => (d === 'confirm' ? 'Every archive stops for the question, even a page of churned customers.' : 'Every archive opens the review, even a page of churned customers.'),
  },
  active: {
    name: 'Only when someone’s active',
    says: () => 'A batch with no active customer archives in one press, with Undo. A batch with Northside Trucking stops and names it.',
  },
};

/** Two batches, to show what the build does with each: a routine cleanup with nobody active, and the story's three. */
export const BATCHES = [
  { id: 'routine', name: 'A routine cleanup', who: 'Juniper Foods, Kestrel Aviation, and Verity Labs', active: false },
  { id: 'story', name: 'The story’s three', who: 'Alder & Finch, Northside Trucking, and Juniper Foods', active: true },
] as const;

/** What a build does with a batch, in a sentence. */
export function onBatch(direction: DirectionId, f: Features, active: boolean): string {
  const once = 'Archives in one press. Undo until the next action.';
  if (direction === 'undo') {
    if (!active) return once;
    return f['names-active'] ? 'Shades Northside Trucking before the press, then archives all three in one press. Undo until the next action.' : 'Archives all three in one press, Northside Trucking too. Undo until the next action.';
  }
  if (!active && f['only-active']) return once;
  if (direction === 'confirm') return active ? 'Asks first, and names Northside Trucking as active.' : 'Asks first, with nobody to name.';
  return active ? 'Opens the review, with a box to keep Northside Trucking.' : 'Opens the review, with nothing in it to check.';
}

/** What the build is called: the direction's name, or the conditional one when the condition applies. */
export function buildNameOf(direction: DirectionId, f: Features): string {
  return (f['only-active'] && ONLY_ACTIVE_NAME[direction]) || directionOf(direction).name;
}

export const FINDINGS: readonly Finding[] = [
  { id: 'f-active', source: 'session', figure: { on: 2, of: 5, tone: 'warning' }, says: 'In 2 of 5 sessions, someone archived an active customer in a batch of churned ones and didn’t notice. The Undo bar said how many were archived, not who.', becomes: 'names-active', about: ['undo'] },
  { id: 'f-habit', source: 'session', says: 'By the third batch, people pressed through the question without reading it.', about: ['confirm'] },
  { id: 'f-bulk', source: 'session', says: 'The operations lead’s quarterly cleanup took twice as long with the review step, and not one of those batches had an active customer.', becomes: 'only-active', about: ['review'] },
  { id: 'f-back', source: 'evidence', figure: { on: 6, of: 9 }, says: '6 of 9 archiving tickets ask to restore a customer.', becomes: 'restore' },
  { id: 'f-audit', source: 'evidence', says: 'An auditor asked who archived a customer. Nobody could say.', becomes: 'who' },
  { id: 'f-blocked', source: 'trying', says: 'Monarch Dental Group has an open invoice and can’t be archived. Two directions only say so after the press.', becomes: 'blocked-first', about: ['undo', 'confirm'] },
  { id: 'f-axe', source: 'check', says: 'All three pass the accessibility checks and work with a keyboard. No check can say whether people notice what changed.' },
];

/** What each direction already does, before any requirement is added.
    Undo never stops, so a batch with no active customer is one press already. */
export const BUILT_IN: Record<DirectionId, Partial<Features>> = {
  undo: { 'only-active': true },
  confirm: { 'names-active': true },
  review: { 'names-active': true, 'blocked-first': true },
};

/** The direction the agent recommends, as the priority sets it: it reads the brief, not the screens. */
export function recommendedFor(priority: Priority | null): DirectionId {
  return priority === 'recovery' ? 'review' : 'undo';
}

/* ---------- DELEGATE: the brief, the build, and the one stop ---------- */

export type StopKind = 'judgment' | 'approval';

export interface StopAnswer {
  id: string;
  name: string;
  /** What it means beyond this change. */
  means: string;
  recommended?: boolean;
}

/* WHO DECIDES (2026-11-20, after Babbel's account of designers working
   in the repo). Four roles, illustrative rather than job boundaries: the
   agent builds inside its boundaries and reports what it couldn't settle;
   the product designer owns the experience and its trade-offs; the design
   systems lead owns what every screen shares; the engineer owns production:
   data, architecture, performance and integration. A stop names whose
   decision it is, so the person reading it knows whether it's theirs. */
export type Owner = 'agent' | 'designer' | 'system' | 'engineer';

export const OWNER: Record<Owner, { name: string; owns: string }> = {
  agent: { name: 'Agent', owns: 'Builds scoped changes from existing components, runs the checks, and says what it couldn’t settle.' },
  designer: { name: 'Product designer', owns: 'Sets the intent, uses the result, decides the trade-offs, and owns how the interaction feels.' },
  system: { name: 'Design systems lead', owns: 'Approves anything that changes what every screen shares: a component, a token, a pattern.' },
  engineer: { name: 'Engineer', owns: 'Owns the production build: data, permissions, architecture, performance, and integration.' },
};

export interface Stop {
  kind: StopKind;
  /** Whose decision the stop is. */
  owner: Owner;
  question: string;
  /** Why the agent can't settle it from the brief and the checks. */
  why: string;
  answers: StopAnswer[];
}

/* One stop for each direction, of the two kinds the runs teach: judgment,
   where the brief doesn't say what the product means, and approval, where
   the fix reaches past the delegation. */
export function stopOf(direction: DirectionId): Stop {
  switch (direction) {
    case 'undo':
      return {
        kind: 'approval',
        owner: 'system',
        question: 'Keep the Undo bar on this screen, or propose it for the design system?',
        why: 'The Undo bar is a new pattern, and the agent can’t add one to the design system (rule 12). The design systems lead decides.',
        answers: [
          { id: 'local', name: 'Keep the bar on this screen', means: 'The agent can do this alone. Other screens don’t get the Undo bar yet.', recommended: true },
          { id: 'system', name: 'Propose the bar for the design system', means: 'The agent drafts a component and a story. The design systems lead decides.' },
        ],
      };
    case 'confirm':
      return {
        kind: 'judgment',
        owner: 'designer',
        question: 'Who counts as an active customer for the warning?',
        why: 'The brief says “active.” The table has an Active status and a Last active date. Either reading passes every check.',
        answers: [
          { id: 'status', name: 'Status is Active', means: 'Warns about 6 of the 12. Matches the Active badge people already see.', recommended: true },
          { id: 'recent', name: 'Active in the last week', means: 'Warns about 9 of the 12, trials included. Catches more, but warns more often.' },
        ],
      };
    case 'review':
      return {
        kind: 'approval',
        owner: 'system',
        question: 'Build the review panel from existing parts, or add a Panel component?',
        why: 'The review step needs a panel. A new shared component needs a written reason and the design systems lead’s approval (rule 10).',
        answers: [
          { id: 'inline', name: 'Build from existing parts', means: 'The agent can do this alone, with the Toolbar and Table.', recommended: true },
          { id: 'panel', name: 'Propose a Panel', means: 'The agent drafts a Panel with stories. The design systems lead decides, and until then the screen uses existing parts.' },
        ],
      };
  }
}

/** The agent's boundaries for this delegation, in three groups, as the runs write them. */
export const BOUNDARIES = {
  own: ['Change the customer table and its stories', 'Add an Archived view to the customers screen', 'Use any design system component'],
  judgment: ['Any question the brief doesn’t answer'],
  approval: ['A change to a shared component in src/components', 'A new interaction pattern (rule 12)'],
} as const;

/* WHAT GUIDES THE AGENT (2026-11-20). The agent doesn't invent the
   screen: it builds from the components in src/components and reads the
   twelve rules in skills/ui-quality/SKILL.md, each of which names its
   check. One rule is shown, with the check that holds it, because one
   followed end to end says more than twelve listed. The finding it quotes
   is real: the experiment's hand-seeded branch, where the token lint
   reported seventeen literals (data/scenario.ts, f3-tokens). */
export const GUIDE = {
  components: ['Button', 'IconButton', 'Badge', 'StatusIndicator', 'TestStatus', 'Checkbox', 'TextArea', 'SegmentedControl', 'Tabs', 'Disclosure', 'Table', 'Toolbar', 'EmptyState', 'LoadingState', 'ErrorState'],
  rule: {
    n: 2,
    name: 'Never write a value where a token exists',
    says: 'A stylesheet writes var(--space-3), not 12px.',
    check: 'npm run lint:tokens',
    real: 'On the experiment’s seeded branch, this check found 17 values off the token layer. Nobody had to decide anything: each one went back to the agent.',
  },
};

/** Where the direction's build meets something the system doesn't have, by the rule that says so. */
export function unsupportedOf(direction: DirectionId): { rule: number; says: string } | null {
  if (direction === 'undo') return { rule: 12, says: 'The Undo bar isn’t in the design system. Rule 12 says a new pattern needs a person, so the agent builds it on this screen only and asks.' };
  if (direction === 'review') return { rule: 10, says: 'The review step wants a Panel the system doesn’t have. Rule 10 says a new component needs a written reason and approval, so the agent asks.' };
  return null;
}

export interface Brief {
  title: string;
  problem: string;
  direction: Direction;
  priority: Priority | null;
  requirements: { id: FeatureId; says: string; builtIn: boolean }[];
}

/** The features a build has: what its direction does anyway, and what the designer required. */
export function featuresOf(direction: DirectionId, required: Features): Features {
  const builtIn = BUILT_IN[direction];
  return {
    'names-active': required['names-active'] || !!builtIn['names-active'],
    restore: required.restore,
    who: required.who && required.restore,
    'blocked-first': required['blocked-first'] || !!builtIn['blocked-first'],
    'only-active': required['only-active'] || !!builtIn['only-active'],
  };
}

/* What a build checks and what it can't. Each requirement is held by a
   story the agent writes for it, and the one thing the checks can't say
   (whether a person notices) stays open. */
export interface Verification {
  says: string;
  /** passed, or inconclusive when no check can answer it. */
  state: 'passed' | 'changed' | 'inconclusive';
  how: string;
}

export interface Build {
  /** The changes the agent made on its own. */
  changes: string[];
  verified: Verification[];
}

export function buildOf(state: CycleState): Build | null {
  if (!state.direction) return null;
  const f = featuresOf(state.direction, state.required);
  const changes = [
    `CustomerTable: ${buildNameOf(state.direction, f).toLowerCase()}`,
    ...(f['only-active'] && !BUILT_IN[state.direction]['only-active'] ? ['A batch with no active customer archives at once, with Undo until the next action'] : []),
    ...(f['names-active'] && !BUILT_IN[state.direction]['names-active'] ? ['The bulk bar names active customers before the press'] : []),
    ...(f['blocked-first'] && !BUILT_IN[state.direction]['blocked-first'] ? ['Blocked customers are named before the press'] : []),
    ...(f.restore ? ['An Archived view with Restore'] : []),
    ...(f.who ? ['Who archived and when, on each archived row'] : []),
    'Stories for every new state, and a test for each requirement',
  ];
  const verified: Verification[] = [
    { says: 'Every story renders, and axe finds nothing', state: 'passed', how: 'npm run test:stories' },
    { says: 'Every value is a token', state: 'passed', how: 'npm run lint:tokens' },
    { says: 'No toolbar overflows at 768px', state: 'passed', how: 'tests/visual.spec.ts' },
    { says: 'The customers screen looks different, as intended', state: 'changed', how: 'Visual baselines' },
    ...(Object.keys(REQUIREMENT) as FeatureId[])
      .filter((id) => f[id])
      .map((id) => ({ says: REQUIREMENT[id], state: 'passed' as const, how: 'A story asserts it' })),
    { says: 'Whether people notice what changed', state: 'inconclusive', how: 'No check can answer this' },
  ];
  return { changes, verified };
}

export function briefOf(state: CycleState): Brief | null {
  if (!state.direction) return null;
  const f = featuresOf(state.direction, state.required);
  const builtIn = BUILT_IN[state.direction];
  return {
    title: 'Archiving customers without losing control',
    problem: problemOf(state.reading),
    direction: directionOf(state.direction),
    priority: state.priority,
    requirements: (Object.keys(REQUIREMENT) as FeatureId[]).filter((id) => f[id]).map((id) => ({ id, says: REQUIREMENT[id], builtIn: !!builtIn[id] && !state.required[id] })),
  };
}

/* ---------- LEARN: what's known, what isn't, what to measure ---------- */

export interface Measure {
  what: string;
  /** Which way it should move, as the priority reads it. */
  target: string;
}

/* THE HANDOFF (2026-11-20). A working build in the repo is a
   specification an engineer can trust, not a shipped feature. Learn says
   which is which: the design intent, what was verified in the prototype
   (and whether that check really ran here or is the simulated agent's
   report), and the production work nobody has done. */
export interface Handoff {
  intent: { problem: string; outcome: string; pattern: string; why: string; tradeoff: string };
  production: string[];
}

export interface Outcome {
  handoff: Handoff;
  unknowns: string[];
  measures: Measure[];
  research: string[];
  nextTime: string[];
  /** The guidance the decision could leave for the next agent. */
  guidance: string;
  /** That guidance after the three cases: what the designer added, and where they said it stops. */
  rule: Rule;
}

/* THE CHALLENGE (2026-12-18). A rule written from one batch has only been
   tried on that batch. Before it is saved, Learn puts three cases to it
   that it wasn't written from, and the designer says of each whether the
   rule holds, needs a change, or stops short of it. A revision is a
   sentence the rule gains; a limit is a place the rule names as not its
   own, where the next agent asks. No call is marked right: the cases are
   there to find the rule's edge, and where it lies is the designer's to
   say. The reason is a 2026 study (arXiv 2612.27948) in which a rule
   cleared its own incident, 6 runs of 6, and changed nothing on a related
   task: one agent and one pair of tasks, so a prompt to check, not proof. */
export type CaseId = 'owing' | 'closing' | 'merge';
export type CaseCall = 'keep' | 'revise' | 'limit';

export const CASE_CALL: Record<CaseCall, string> = { keep: 'Keep', revise: 'Revise', limit: 'Limit' };

export interface RuleCase {
  id: CaseId;
  name: string;
  /** What the rule, as written, does with it. */
  asWritten: string;
  /** What each call means here. */
  calls: Record<CaseCall, string>;
  /** The sentence a revision adds to the rule. */
  revision: string;
  /** What a limit puts outside the rule, as the end of "It doesn't cover ...". */
  limit: string;
}

export const CASE_IDS: readonly CaseId[] = ['owing', 'closing', 'merge'];

/** The three cases, for a rule that does or doesn't speak of records at risk. */
export function casesOf(state: CycleState): RuleCase[] {
  if (!state.direction) return [];
  const f = featuresOf(state.direction, state.required);
  const risk = f['names-active'];
  const back = f.restore ? 'Restore' : 'Undo';
  return [
    {
      id: 'owing',
      name: 'A churned customer in the batch still owes an invoice.',
      asWritten: risk ? 'It isn’t active, so the rule doesn’t count it at risk. It’s archived with the rest.' : 'The rule doesn’t look at who’s in the batch. It’s archived with the rest.',
      calls: {
        keep: 'Archive it. The invoice stays in billing.',
        revise: 'Name it before the press, like an active customer.',
        limit: 'Money owed is outside the rule. The agent asks.',
      },
      revision: 'A record that owes money is named before the press.',
      limit: 'records that owe money',
    },
    {
      id: 'closing',
      name: 'An active customer in the batch asked to close its account.',
      asWritten: risk ? 'It’s active, so the rule names it as at risk, although it asked to go.' : 'The rule doesn’t look at who’s in the batch. It’s archived with the rest.',
      calls: {
        keep: risk ? 'Still name it. Someone confirms the request.' : 'Archive it with the rest. It asked to go.',
        revise: 'Archive it, and note the request on the record.',
        limit: 'Requests to close are outside the rule. The agent asks.',
      },
      revision: risk ? 'A customer who asked to close isn’t at risk, and the request is noted on the record.' : 'A request to close is noted on the archived record.',
      limit: 'customers who asked to close',
    },
    {
      id: 'merge',
      name: 'A different action: merging duplicate customers.',
      asWritten: `Merging removes a record, so the rule applies. But it was written for archiving, and ${back} can’t split a merged record.`,
      calls: {
        keep: 'Treat a merge like an archive.',
        revise: 'Show which record survives before the press.',
        limit: 'Merging is outside the rule. The agent asks.',
      },
      revision: 'A merge shows which record survives before the press.',
      limit: 'merging records',
    },
  ];
}

export interface Rule {
  /** The guidance, with each revision the designer made. */
  text: string;
  /** What the designer put outside it. */
  limits: string[];
  /** How many of the cases have a call. */
  tried: number;
}

export function ruleOf(state: CycleState, guidance: string): Rule {
  const cases = casesOf(state);
  const revisions = cases.filter((c) => state.challenge[c.id] === 'revise').map((c) => c.revision);
  const limits = cases.filter((c) => state.challenge[c.id] === 'limit').map((c) => c.limit);
  return { text: [guidance, ...revisions].join(' '), limits, tried: cases.filter((c) => state.challenge[c.id] !== null).length };
}

/** Whether every case has a call, which is what saving the rule waits for. */
export function challenged(state: CycleState): boolean {
  return CASE_IDS.every((id) => state.challenge[id] !== null);
}

/** "a, b, and c", for the limits. */
export function listOf(items: readonly string[]): string {
  if (items.length < 3) return items.join(' and ');
  return `${items.slice(0, -1).join(', ')}, and ${items[items.length - 1]}`;
}

export function outcomeOf(state: CycleState): Outcome | null {
  if (!state.direction) return null;
  const f = featuresOf(state.direction, state.required);
  const unknowns: string[] = [];
  if (state.reading === 'keep') unknowns.push('The brief assumed data loss, but the engineering note says archived customers are kept 90 days. Part of the build solves a problem nobody has.');
  if (!f['names-active']) unknowns.push('Nothing stops an active customer being archived in a batch. The Undo bar is the only protection.');
  if (!f.restore) unknowns.push('Restoring is still a support ticket.');
  if (f.restore && !f.who) unknowns.push('The auditor’s question, who archived a customer, still has no answer on screen.');
  /* What the direction stops with, for the lines that ask whether it's read. */
  const step = state.direction === 'confirm' ? 'question' : 'review';
  const conditional = state.direction !== 'undo' && f['only-active'];
  if (conditional) unknowns.push(`Whether people read the ${step} when it does appear, or press straight through it.`);
  else if (state.direction === 'confirm') unknowns.push('Whether people read the question by the third batch. The session notes say they don’t.');
  else if (state.direction === 'review') unknowns.push('Whether the operations lead tolerates the review for a couple of hundred rows a quarter.');
  unknowns.push(challenged(state) ? 'Whether the rule holds on a case nobody listed. Three were tried here, and an agent meets more.' : 'Whether the rule holds anywhere but the batch it came from.');
  unknowns.push('Whether any of this holds with real people. Nothing here was tested with anyone.');

  const pace = state.priority !== 'recovery';
  const measures: Measure[] = [
    { what: 'Tickets asking to restore a customer', target: 'Fewer than the 6 of 9 last quarter' },
    { what: 'Active customers archived', target: pace ? 'No higher than 1 in 14' : 'Down from 1 in 14' },
    { what: 'Restores within a week of an archive', target: f.restore ? 'Counted, to see how often mistakes happen' : 'Not measurable: there’s no Restore' },
    { what: 'Time to archive a page of churned customers', target: pace || conditional ? 'No slower than today' : 'Accept a few seconds more' },
    ...(conditional
      ? [
          { what: `How often the ${step} appears`, target: 'Only for batches with an active customer' },
          { what: `${step === 'review' ? 'Reviews' : 'Questions'} pressed straight through`, target: `Few: a ${step} that’s rare should get read` },
        ]
      : []),
  ];

  const research = ['Watch five operations leads do a real quarterly cleanup.', 'Ask two administrators what an auditor actually needs to see.'];
  if (state.direction === 'undo') research.push('Check whether people notice the Undo bar after archiving from the bottom of a long list.');

  const nextTime: string[] = [];
  if (state.direction === 'undo') nextTime.push('Try naming active customers in the bar before the press, if the measure moves the wrong way.');
  if (state.direction === 'confirm' && !conditional) nextTime.push('Ask only when the batch holds an active customer, so the question means something.');
  if (state.direction === 'review' && !conditional) nextTime.push('Skip the review when the batch is all churned, to give the operations lead back their speed.');
  if (conditional) nextTime.push(`Put the condition in the brief. The agent read the brief, not the session notes, so it recommended a ${step} on every batch.`);
  if (state.reading === 'keep') nextTime.push('Check the summary against the engineering note before writing the brief.');

  const before = conditional && f['names-active'] ? 'stops only when the batch holds a record at risk, and names those records' : f['names-active'] ? 'names the records at risk before the press' : null;
  const guidance = before && f.restore
    ? `A bulk action that removes records ${before}, and offers Restore after.`
    : f.restore
      ? 'A bulk action that removes records offers Restore after.'
      : before
        ? `A bulk action that removes records ${before}.`
        : 'A bulk action that removes records names what was removed, and offers Undo until the next action.';

  const d = directionOf(state.direction);
  const handoff: Handoff = {
    intent: {
      problem: problemOf(state.reading),
      outcome: f.restore ? 'People archive in bulk without losing an active customer, and can restore one without a support ticket.' : 'People archive in bulk without losing an active customer.',
      pattern: buildNameOf(state.direction, f),
      /* The designer's reason, or the priority it follows: the agent's
         draft carries its own trade-off, which the line under this one
         says better for a conditional build. */
      why: state.reason ?? (state.priority ? `Because ${PRIORITY[state.priority].name.toLowerCase()}.` : 'It fits the brief.'),
      tradeoff: conditional ? 'A batch with no active customer archives in one press, with only Undo behind it. The rarer stop still has to be read when it comes.' : d.costs,
    },
    production: [
      'Real archive and restore endpoints, and the job that clears customers after 90 days.',
      ...(f.who ? ['Who archived and when, recorded on the server. The prototype reads it from sample data.'] : []),
      'Permissions: who may archive and restore. Define left it out of scope.',
      'Integration and performance testing on real accounts, at real table sizes.',
      'Research with real operations leads and administrators.',
      'Engineering review and acceptance before it ships.',
    ],
  };

  return { handoff, unknowns, measures, research, nextTime, guidance, rule: ruleOf(state, guidance) };
}

/* ---------- THE STATE, AND THE ONE REDUCER THAT MOVES IT ---------- */

export interface CycleState {
  /** Evidence the person has opened, in the order they opened it. */
  opened: string[];
  reading: ReadingCall | null;
  priority: Priority | null;
  /** The direction shown in Explore. */
  exploring: DirectionId;
  trials: Trials;
  direction: DirectionId | null;
  /** The designer's reason for the direction, once they write one; the agent's draft until then. */
  reason: string | null;
  required: Features;
  /** When a direction that stops does so: the answer to Evaluate's second question, or null until it's answered. */
  stops: StopWhen | null;
  /** Whether the brief has been handed to the agent. */
  delegated: boolean;
  /** The answer to the agent's one stop. */
  answer: string | null;
  /** The designer's call on each case the rule is tried on, or null until it's made. */
  challenge: Record<CaseId, CaseCall | null>;
  /** Whether the guidance was kept for the next agent. */
  kept: boolean;
}

const NO_CALLS: Record<CaseId, CaseCall | null> = { owing: null, closing: null, merge: null };

export function initialCycle(): CycleState {
  return {
    opened: [],
    reading: null,
    priority: null,
    exploring: 'undo',
    trials: { undo: [], confirm: [], review: [] },
    direction: null,
    reason: null,
    required: NO_FEATURES,
    stops: null,
    delegated: false,
    answer: null,
    challenge: NO_CALLS,
    kept: false,
  };
}

export type CycleAction =
  | { type: 'open'; evidence: string }
  | { type: 'read'; call: ReadingCall }
  | { type: 'prioritize'; priority: Priority }
  | { type: 'explore'; direction: DirectionId }
  | { type: 'try'; direction: DirectionId; event: TrialEvent }
  | { type: 'choose'; direction: DirectionId }
  | { type: 'reason'; text: string }
  | { type: 'require'; feature: FeatureId; on: boolean }
  | { type: 'stop'; when: StopWhen }
  | { type: 'delegate' }
  | { type: 'answer'; answer: string }
  | { type: 'case'; id: CaseId; call: CaseCall }
  | { type: 'keep'; on: boolean }
  | { type: 'reset' };

/* A choice upstream clears what was built on it downstream, so the screen
   never shows a build the person's current choices wouldn't produce: a new
   direction un-sends the brief, and a new brief clears the agent's answer.
   A new rule is a rule nobody has tried, so its three cases clear too. */
export function reduceCycle(s: CycleState, a: CycleAction): CycleState {
  switch (a.type) {
    case 'open':
      return s.opened.includes(a.evidence) ? s : { ...s, opened: [...s.opened, a.evidence] };
    case 'read':
      return s.reading === a.call ? s : { ...s, reading: a.call, delegated: false, answer: null };
    case 'prioritize':
      return s.priority === a.priority ? s : { ...s, priority: a.priority, delegated: false, answer: null };
    case 'explore':
      return s.exploring === a.direction ? s : { ...s, exploring: a.direction };
    case 'try':
      return { ...s, trials: { ...s.trials, [a.direction]: [...s.trials[a.direction], a.event] } };
    case 'choose':
      return s.direction === a.direction ? s : { ...s, direction: a.direction, reason: null, delegated: false, answer: null, challenge: NO_CALLS, kept: false };
    case 'reason':
      return { ...s, reason: a.text };
    case 'require':
      return s.required[a.feature] === a.on ? s : { ...s, required: { ...s.required, [a.feature]: a.on }, delegated: false, answer: null, challenge: NO_CALLS, kept: false };
    case 'stop':
      return s.stops === a.when ? s : { ...s, stops: a.when, required: { ...s.required, 'only-active': a.when === 'active' }, delegated: false, answer: null, challenge: NO_CALLS, kept: false };
    case 'delegate':
      return s.direction ? { ...s, delegated: true } : s;
    case 'answer':
      return s.delegated ? { ...s, answer: a.answer } : s;
    case 'case':
      return s.challenge[a.id] === a.call ? s : { ...s, challenge: { ...s.challenge, [a.id]: a.call } };
    case 'keep':
      /* A rule is saved once it has been tried on all three cases, and can always be revoked. */
      return a.on && !challenged(s) ? s : { ...s, kept: a.on };
    case 'reset':
      return initialCycle();
  }
}

/** The agent's draft reason for a direction, until the person writes their own. */
export function draftReason(direction: DirectionId, priority: Priority | null): string {
  const d = directionOf(direction);
  const p = priority ? PRIORITY[priority].name.toLowerCase() : 'it fits the brief';
  return `Because ${p}. The trade-off: ${d.costs.charAt(0).toLowerCase()}${d.costs.slice(1)}`;
}

/** Whether a stage has had its decision, for the rail. */
export function decided(s: CycleState, stage: StageId): boolean {
  switch (stage) {
    case 'discover':
      return s.reading !== null;
    case 'define':
      return s.priority !== null;
    case 'explore':
      return DIRECTIONS.every((d) => s.trials[d.id].length > 0);
    case 'evaluate':
      return s.direction !== null && (!stopsFirst(s.direction) || s.stops !== null);
    case 'delegate':
      return s.answer !== null;
    case 'learn':
      return s.kept;
  }
}

/** Which rows the build names as active, by the confirm direction's answer. */
/** The first stage whose move is not made yet, or STAGES.length when all
    six are. The cycle is a script, not a sandbox (since 2026-10-26): a stage
    opens once every stage before it is decided, so each one meets the
    choices it reads, and nobody arrives at Delegate to be sent back. */
export function firstOpen(s: CycleState): number {
  const i = STAGES.findIndex((st) => !decided(s, st.id));
  return i === -1 ? STAGES.length : i;
}

/** Whether a stage can be opened yet: every stage before it is decided. */
export function reachable(s: CycleState, stage: StageId): boolean {
  return stageIndex(stage) <= firstOpen(s);
}

export function activeRule(direction: DirectionId, answer: string | null): 'status' | 'recent' {
  return direction === 'confirm' && answer === 'recent' ? 'recent' : 'status';
}
