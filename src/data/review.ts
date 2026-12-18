import { CASE_IDS, NO_FEATURES, casesOf, initialCycle, listOf, outcomeOf, type CaseCall, type CaseId, type CycleState, type DirectionId, type Features, type RuleCase } from './cycle';

/* THE CHANGE REVIEW (2026-12-18): the front door.

   One change from a coding agent, and the question the product is for:
   which parts of it can go ahead, which need a designer's decision, and
   which belong to someone else. Until today the front door was the design
   cycle, whose middle stages compare three working fixes. Design Workbench
   (adamhickey.com/case-study/design-workbench.html) is now the project
   about comparing working versions, so this one opens on what it has that
   the Workbench doesn't: a change to review, an owner for each decision,
   and a rule the decision leaves behind. The cycle is unchanged at
   "/cycle", and the three fixes at "/compare".

   WHAT IS REAL. Three of the six changes happened in the experiment
   (docs/experiment/README.md), where Claude Code built bulk actions on
   this table: Run 1 reused the system's components, kept every value on
   the tokens, and changed the shared Table so a checkbox doesn't grow the
   head row, with the reason in writing. They carry `real`, and are
   replayed here inside a made-up change. The request,
   the review step, the reading of "active", the people, and everything a
   press does here are simulated: no agent runs and nobody is told.

   WHAT IT REUSES. The working screen is ArchiveFlow, the same one the
   cycle and "/compare" use. The rule's words are the cycle's (outcomeOf),
   and so are the three cases it is tried on (casesOf, from #128). Nothing
   here reads or writes the cycle's state: this screen's state is its own,
   and Start over clears it. */

export const REQUEST = 'An account manager archived a paying customer while clearing out old trials. Make bulk archive safer.';

export type OwnerId = 'agent' | 'designer' | 'system' | 'policy';

/** Who decides what, on this change. The people are part of the prototype. */
export const OWNERS: Record<OwnerId, { role: string; who: string; decides: string }> = {
  agent: { role: 'Coding agent', who: 'Claude Code', decides: 'Changes that follow a written rule and pass its check.' },
  designer: { role: 'Product designer', who: 'Adam Hickey, the role you’re playing', decides: 'How the product behaves for the person using it, and what that costs them.' },
  system: { role: 'Design systems lead', who: 'Priya Raman', decides: 'Anything that changes a component other screens share.' },
  policy: { role: 'Customer operations lead', who: 'Dana Whitfield', decides: 'Which customers the business treats as active.' },
};

export type GroupId = 'passed' | 'design' | 'system' | 'policy';

export const GROUPS: Record<GroupId, { name: string; says: string; owner: OwnerId }> = {
  passed: { name: 'Went through on the checks', says: 'Each follows a written rule, and the rule’s check passed. Nobody needs to look.', owner: 'agent' },
  design: { name: 'Needs your design decision', says: 'It passes every check. Whether it’s right for an account manager is yours to say.', owner: 'designer' },
  system: { name: 'Needs design system review', says: 'It reaches past this screen, so it isn’t yours or the agent’s to approve.', owner: 'system' },
  policy: { name: 'Needs a business answer', says: 'The request doesn’t say, and the agent picked a reading.', owner: 'policy' },
};

export interface Change {
  id: string;
  group: GroupId;
  /** What the agent did, as a past-tense clause. */
  what: string;
  /** What a designer needs to know about it. */
  why: string;
  /** The rule it was made under, from skills/ui-quality/SKILL.md. */
  rule?: { n: number; name: string };
  /** The check that held it. */
  check?: string;
  files: string[];
  /** From the experiment's record rather than made up for this review. */
  real?: boolean;
}

export const CHANGES: readonly Change[] = [
  {
    id: 'selection',
    group: 'passed',
    what: 'Built the review from the design system’s Checkbox, Toolbar, and Table.',
    why: 'No new component, so nothing new to review.',
    rule: { n: 1, name: 'Reuse a component before making one' },
    check: 'npm run lint:build',
    files: ['src/product/customers/CustomerTable.tsx'],
    real: true,
  },
  {
    id: 'tokens',
    group: 'passed',
    what: 'Used a token for every color and size.',
    why: 'An off-token value would have failed the lint and gone back to the agent.',
    rule: { n: 2, name: 'Use a token wherever one exists' },
    check: 'npm run lint:tokens',
    files: ['src/product/customers/CustomerTable.css'],
    real: true,
  },
  {
    id: 'keyboard',
    group: 'passed',
    what: 'Added keyboard support: the review takes focus when it opens, and Escape goes back to the selection.',
    why: 'Each state has a story, and the automated accessibility tests found no failures. That isn’t a full accessibility review.',
    rule: { n: 4, name: 'Keyboard first' },
    check: 'npm run test:stories',
    files: ['src/product/customers/ArchiveFlow.tsx', 'src/product/customers/ArchiveFlow.stories.tsx'],
  },
  {
    id: 'review-step',
    group: 'design',
    what: 'Added a review step before every archive.',
    why: 'The agent played it safe. It stops every batch, including one with nobody active in it.',
    files: ['src/product/customers/ArchiveFlow.tsx'],
  },
  {
    id: 'shared-table',
    group: 'system',
    what: 'Changed the shared Table so a checkbox doesn’t make the header row taller.',
    why: 'The fix is twelve lines in a component 40 screens draw. The agent wrote down why, as rule 9 asks.',
    rule: { n: 9, name: 'Don’t change a shared component for a local need' },
    files: ['src/components/Table/Table.css'],
    real: true,
  },
  {
    id: 'active',
    group: 'policy',
    what: 'Decided that “active” means a status of Active.',
    why: 'That names 4 of the 8 customers on this screen. A customer who is past due, or a trial that signed in today, isn’t one of them.',
    files: ['src/product/customers/ArchiveFlow.tsx'],
  },
];

export interface Check {
  says: string;
  how: string;
}

/** What ran, and passed. Each is a command in this repository. */
export const CHECKS: readonly Check[] = [
  { says: 'Built from the design system’s components', how: 'npm run lint:build' },
  { says: 'Every value is a design token', how: 'npm run lint:tokens' },
  { says: 'No failures in the automated accessibility tests', how: 'npm run test:stories' },
  { says: 'Screens match their visual baselines, except the shared Table', how: 'npm run test:visual' },
];

/** What no check here can say. */
export const UNSETTLED = 'Will an account manager notice that a paying customer is in the selection?';

/* THE DESIGN DECISION. Four answers, none marked right. Each is a build
   the reviewer can use on the spot: the working screen under the answers
   changes to what the answer would ship. */
export type Verdict = 'accept' | 'change' | 'condition' | 'ask';

export interface Answer {
  id: Verdict;
  name: string;
  says: string;
  /** What the choice did, said once it is made. */
  then: string;
  /** The build it leaves, for the working screen. Asking leaves the agent's build as it is. */
  direction: DirectionId;
  onlyWhenActive: boolean;
}

export const ANSWERS: readonly Answer[] = [
  {
    id: 'accept',
    name: 'Accept it as built',
    says: 'Every archive opens the review.',
    then: 'Accepted. Every archive opens the review, with or without an active customer in it.',
    direction: 'review',
    onlyWhenActive: false,
  },
  {
    id: 'change',
    name: 'Request a change',
    says: 'Send it back: archive at once, and offer Undo.',
    then: 'Sent back. The agent rebuilds without the review. Archive acts at once, with Undo until the next action.',
    direction: 'undo',
    onlyWhenActive: false,
  },
  {
    id: 'condition',
    name: 'Set a condition',
    says: 'Review only when the selection holds an active customer. Otherwise archive, with Undo.',
    then: 'Condition set. A selection with nobody active archives in one press. One with an active customer stops and names them.',
    direction: 'review',
    onlyWhenActive: true,
  },
  {
    id: 'ask',
    name: 'Ask for more information',
    says: 'How often does a selection hold an active customer?',
    then: 'The agent answers from last quarter’s usage: 1 in 14 archived customers was active, almost always in a batch of 5 or more. It can’t say whether a review shown every time gets read. The review step waits, as built.',
    direction: 'review',
    onlyWhenActive: false,
  },
];

export function answerOf(verdict: Verdict | null): Answer | null {
  return ANSWERS.find((a) => a.id === verdict) ?? null;
}

/* THE RULE. A decision that changes or accepts the behavior can be saved
   as a rule; a question can't. The words are the cycle's, so the rule on
   this screen and the one Learn saves are the same sentence. */
const REQUIRED: Record<Exclude<Verdict, 'ask'>, { direction: DirectionId; required: Features }> = {
  accept: { direction: 'review', required: { ...NO_FEATURES, 'names-active': true } },
  change: { direction: 'undo', required: NO_FEATURES },
  condition: { direction: 'review', required: { ...NO_FEATURES, 'names-active': true, 'only-active': true } },
};

function cycleFor(verdict: Exclude<Verdict, 'ask'>): CycleState {
  return { ...initialCycle(), ...REQUIRED[verdict], stops: verdict === 'condition' ? 'active' : 'every' };
}

/** A call on one of the three cases. The cycle has three; a reviewer here can also leave a case open. */
export type ReviewCall = CaseCall | 'ask';

export const REVIEW_CALL: Record<ReviewCall, string> = { keep: 'Keep the rule', revise: 'Revise it', limit: 'Limit its scope', ask: 'Ask for more' };

export type Calls = Record<CaseId, ReviewCall | null>;

export const NO_REVIEW_CALLS: Calls = { owing: null, closing: null, merge: null };

/** Why the rule exists, in the reviewer's words for each decision. */
const WHY: Record<Exclude<Verdict, 'ask'>, string> = {
  accept: 'A paying customer was archived in a routine cleanup. Naming who is at risk before every archive is the safest reading.',
  change: 'Most cleanups hold nobody active. A stop on every one slows the routine work, and Undo covers the mistake if someone sees it.',
  condition: 'A review on every cleanup teaches people to press through it. One that appears only with a reason should get read.',
};

export interface ReviewRule {
  text: string;
  why: string;
  applies: string;
  owner: string;
  limits: string[];
  /** Cases left open with a question. */
  asked: string[];
  tried: number;
  of: number;
}

export function casesFor(verdict: Verdict | null): RuleCase[] {
  return verdict && verdict !== 'ask' ? casesOf(cycleFor(verdict)) : [];
}

export function ruleFor(verdict: Verdict | null, calls: Calls): ReviewRule | null {
  if (!verdict || verdict === 'ask') return null;
  const guidance = outcomeOf(cycleFor(verdict))?.guidance;
  if (!guidance) return null;
  const cases = casesFor(verdict);
  const revisions = cases.filter((c) => calls[c.id] === 'revise').map((c) => c.revision);
  return {
    text: [guidance, ...revisions].join(' '),
    why: WHY[verdict],
    applies: 'Bulk actions that remove records, on customer screens',
    owner: 'Adam Hickey, product designer. The design systems lead is told when it’s saved.',
    limits: cases.filter((c) => calls[c.id] === 'limit').map((c) => c.limit),
    asked: cases.filter((c) => calls[c.id] === 'ask').map((c) => c.name),
    tried: CASE_IDS.filter((id) => calls[id] !== null).length,
    of: CASE_IDS.length,
  };
}

/** What a call on a case means, the open one included. */
export function callSays(c: RuleCase, call: ReviewCall): string {
  return call === 'ask' ? 'Left open. The rule is saved without an answer here, and the case goes on the list of questions.' : c.calls[call];
}

/* THE REVIEW'S STATE: the decision, the two hand-offs, the calls on the
   cases, and whether the rule is saved. */
export interface ReviewState {
  verdict: Verdict | null;
  /** The shared Table change, sent to its owner. */
  table: boolean;
  /** The reading of "active", sent to whoever owns the policy. */
  policy: boolean;
  calls: Calls;
  kept: boolean;
}

export function initialReview(): ReviewState {
  return { verdict: null, table: false, policy: false, calls: NO_REVIEW_CALLS, kept: false };
}

export type ReviewAction =
  | { type: 'verdict'; verdict: Verdict }
  | { type: 'send'; to: 'table' | 'policy' }
  | { type: 'case'; id: CaseId; call: ReviewCall }
  | { type: 'keep'; on: boolean }
  | { type: 'reset' };

export function reduceReview(state: ReviewState, action: ReviewAction): ReviewState {
  switch (action.type) {
    case 'verdict':
      /* A different decision is a different rule, so the calls made on the old one and its saved copy go with it. */
      return action.verdict === state.verdict ? state : { ...state, verdict: action.verdict, calls: NO_REVIEW_CALLS, kept: false };
    case 'send':
      return { ...state, [action.to]: true };
    case 'case':
      return { ...state, calls: { ...state.calls, [action.id]: state.calls[action.id] === action.call ? null : action.call } };
    case 'keep':
      return ruleFor(state.verdict, state.calls) ? { ...state, kept: action.on } : state;
    case 'reset':
      return initialReview();
  }
}

/** How many of the three changes that need a person have been dealt with. */
export function settled(state: ReviewState): number {
  return (state.verdict ? 1 : 0) + (state.table ? 1 : 0) + (state.policy ? 1 : 0);
}

export interface Line {
  id: string;
  /** Done, waiting on someone else, or still open. */
  state: 'done' | 'waiting' | 'open';
  says: string;
}

/** Where the change stands, one line a thing. */
export function summaryOf(state: ReviewState): Line[] {
  const rule = ruleFor(state.verdict, state.calls);
  const behavior: Record<Verdict, Line> = {
    accept: { id: 'behavior', state: 'done', says: 'Archive behavior accepted as the agent built it: a review before every archive.' },
    change: { id: 'behavior', state: 'waiting', says: 'Archive behavior sent back to the agent: archive at once, with Undo.' },
    condition: { id: 'behavior', state: 'waiting', says: 'Archive behavior revised: the review appears only when an active customer is selected. The agent rebuilds.' },
    ask: { id: 'behavior', state: 'open', says: 'Archive behavior: you asked for more, and the agent’s answer didn’t settle it. No decision yet.' },
  };
  return [
    { id: 'routine', state: 'done', says: '3 routine changes went through on the checks.' },
    state.verdict ? behavior[state.verdict] : { id: 'behavior', state: 'open', says: 'Archive behavior: no decision yet.' },
    state.table
      ? { id: 'table', state: 'waiting', says: `Shared Table change sent to ${OWNERS.system.who}, ${OWNERS.system.role.toLowerCase()}. It isn’t merged until she approves.` }
      : { id: 'table', state: 'open', says: 'Shared Table change: not sent to its owner yet.' },
    state.policy
      ? { id: 'policy', state: 'waiting', says: `What counts as active: asked of ${OWNERS.policy.who}, ${OWNERS.policy.role.toLowerCase()}. Until she answers, it’s a status of Active.` }
      : { id: 'policy', state: 'open', says: 'What counts as active: the agent’s reading stands, and nobody has been asked.' },
    !rule
      ? { id: 'rule', state: 'open', says: 'No rule recorded. The next agent will ask the same question.' }
      : state.kept
        ? { id: 'rule', state: 'done', says: `Rule saved for the next agent, tried on ${rule.tried} of ${rule.of} cases.` }
        : { id: 'rule', state: 'open', says: 'A rule is drafted and not saved. The next agent won’t see it.' },
  ];
}

/** What is still unanswered once the review is done. */
export function questionsOf(state: ReviewState): string[] {
  const rule = ruleFor(state.verdict, state.calls);
  const out = [UNSETTLED.replace(/\?$/, '? Nobody has watched one use it.')];
  if (state.verdict === 'ask') out.push('Does a review shown on every archive get read? Usage data can’t say.');
  if (rule?.limits.length) out.push(`The rule doesn’t cover ${listOf(rule.limits)}. There, the next agent asks.`);
  for (const name of rule?.asked ?? []) out.push(`Left open: ${name.replace(/\.$/, '')}.`);
  return out;
}
