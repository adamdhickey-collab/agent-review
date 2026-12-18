import { useReducer, useState, type ReactNode } from 'react';
import { Badge, Button, Checkbox, Disclosure, Icon, SegmentedControl, TestStatus, type IconName } from '../../components';
import { href } from '../../app/router';
import { listOf, type CaseId } from '../../data/cycle';
import { QUICK_CUSTOMERS, RISKY_BATCH, ROUTINE_BATCH } from '../../data/quick';
import {
  ANSWERS,
  CHANGES,
  CHECKS,
  GROUPS,
  OWNERS,
  REQUEST,
  REVIEW_CALL,
  UNSETTLED,
  answerOf,
  callSays,
  casesFor,
  initialReview,
  questionsOf,
  reduceReview,
  ruleFor,
  settled,
  summaryOf,
  type Change,
  type GroupId,
  type OwnerId,
  type ReviewCall,
  type ReviewState,
  type Verdict,
} from '../../data/review';
import { ArchiveFlow } from '../../product/customers/ArchiveFlow';
import { Choice, Product } from '../CycleScreen/stages';
import '../CycleScreen/CycleScreen.css';
import '../QuickScreen/QuickScreen.css';
import './ReviewScreen.css';

/* THE CHANGE REVIEW (2026-12-18), the front door. data/review.ts says why
   and what is real. This file is the screen: one column, read top to
   bottom, in the order a reviewer needs it.

     1. The request, and what the checks settled and didn't.
     2. The six changes, grouped by who has to look. Three need nobody.
     3. The one that is a design decision, on a working screen, with four
        answers and none marked right.
     4. The two that belong to someone else, which the reviewer can only
        send on. There is no Approve button for them, on purpose.
     5. The rule the decision leaves, and three cases to try it on.
     6. Where the change stands.

   It adds no component and no pattern. The answers are the cycle's Choice,
   the working screen is ArchiveFlow in the cycle's Product frame, the
   cases are drawn as Learn draws them, and the type is the cycle's
   classes, so this screen and the six stages read as one product. */

const RECORD = 'https://github.com/adamdhickey-collab/agent-review/blob/main/docs/experiment/README.md';
const RULES = 'https://github.com/adamdhickey-collab/agent-review/blob/main/skills/ui-quality/SKILL.md';

const OWNER_ICON: Record<OwnerId, IconName> = { agent: 'bot', designer: 'user', system: 'layers', policy: 'flag' };

function Owner({ id }: { id: OwnerId }) {
  const o = OWNERS[id];
  return (
    <span className="cycle__owner">
      <Icon name={OWNER_ICON[id]} size={14} />
      <span>
        Decides: <strong>{o.role}</strong>
        {id === 'agent' ? null : `, ${o.who}`}
      </span>
    </span>
  );
}

function Real() {
  return (
    <Badge variant="quiet" icon="circle-check">
      Happened in the real experiment
    </Badge>
  );
}

/** What a press did. */
function Then({ children }: { children: ReactNode }) {
  return (
    <p className="cycle__consequence" role="status">
      <Icon name="arrow-right" size={14} />
      <span>{children}</span>
    </p>
  );
}

function Detail({ change }: { change: Change }) {
  return (
    <Disclosure className="review__detail" summary="Technical detail">
      <dl className="review__detail-list">
        {change.rule ? (
          <div>
            <dt>Rule</dt>
            <dd>
              {change.rule.n}. {change.rule.name}
            </dd>
          </div>
        ) : null}
        {change.check ? (
          <div>
            <dt>Check</dt>
            <dd>
              <code>{change.check}</code>
            </dd>
          </div>
        ) : null}
        <div>
          <dt>{change.files.length > 1 ? 'Files' : 'File'}</dt>
          <dd>
            {change.files.map((f) => (
              <code key={f}>{f}</code>
            ))}
          </dd>
        </div>
      </dl>
    </Disclosure>
  );
}

function Group({ id, done, children }: { id: GroupId; done?: boolean; children: ReactNode }) {
  const g = GROUPS[id];
  const changes = CHANGES.filter((c) => c.group === id);
  return (
    <section className="review__group" data-group={id} data-done={done || undefined} aria-labelledby={`review-${id}`}>
      <div className="review__group-head">
        <h3 id={`review-${id}`} className="review__group-name">
          {g.name}
          <span className="review__count">
            {changes.length}
            <span className="visually-hidden"> {changes.length === 1 ? 'change' : 'changes'}</span>
          </span>
        </h3>
        <Owner id={g.owner} />
      </div>
      <p className="review__group-says">{g.says}</p>
      {children}
    </section>
  );
}

function ChangeLine({ change, children }: { change: Change; children?: ReactNode }) {
  return (
    <div className="review__change" data-change={change.id}>
      <p className="review__what">
        {change.group === 'passed' ? <TestStatus state="passed" iconOnly /> : null}
        <span>{change.what}</span>
      </p>
      {change.real ? (
        <p className="review__real">
          <Real />
        </p>
      ) : null}
      <p className="review__why">{change.why}</p>
      {children}
      <Detail change={change} />
    </div>
  );
}

type Batch = 'routine' | 'active';

const BATCH_OPTIONS = [
  { value: 'routine' as const, label: 'Routine cleanup' },
  { value: 'active' as const, label: 'Active customer included' },
];

/** The design decision: the agent's build on a working screen, and four answers. */
function Behavior({ state, choose }: { state: ReviewState; choose: (v: Verdict) => void }) {
  const [batch, setBatch] = useState<Batch>('routine');
  const [run, setRun] = useState(0);
  const change = CHANGES.find((c) => c.id === 'review-step')!;
  const answer = answerOf(state.verdict);
  const build = answer ?? ANSWERS[0];
  const active = batch === 'active';
  const showing = !answer || answer.id === 'accept' || answer.id === 'ask' ? 'The agent’s build' : answer.id === 'change' ? 'After your change' : 'With your condition';
  return (
    <ChangeLine change={change}>
      <div className="review__try">
        <div className="quick__try-head">
          <p className="review__try-says">
            <strong>{showing}.</strong> Press Archive on each selection to see what an account manager is asked to do.
          </p>
          <SegmentedControl
            label="Selection"
            options={BATCH_OPTIONS}
            value={batch}
            onChange={(b) => {
              setRun(0);
              setBatch(b);
            }}
          />
        </div>
        <Product label={`Relay · customers · ${active ? 'a selection with Northside Trucking, active' : 'a routine cleanup, nobody active'}, working`}>
          <ArchiveFlow
            key={`${build.id}-${batch}-${run}`}
            direction={build.direction}
            features={{ onlyWhenActive: build.onlyWhenActive }}
            customers={QUICK_CUSTOMERS}
            initialSelection={active ? RISKY_BATCH : ROUTINE_BATCH}
          />
        </Product>
        <p className="quick__again">
          <Button size="compact" variant="ghost" leadingIcon="undo" onClick={() => setRun(run + 1)}>
            Reset this screen
          </Button>
        </p>
      </div>

      <p className="review__unsettled">
        <Icon name="alert" size={16} />
        <span>
          <strong>No check answers this:</strong> {UNSETTLED}
        </span>
      </p>

      <p className="cycle__h3" id="review-answers">
        Your decision
      </p>
      <ul className="cycle__choices review__answers" role="list" aria-labelledby="review-answers">
        {ANSWERS.map((a) => (
          <Choice key={a.id} name={a.name} says={a.says} chosen={state.verdict === a.id} onChoose={() => choose(a.id)} />
        ))}
      </ul>
      {answer ? <Then>{answer.then}</Then> : null}
      <p className="cycle__from">
        The agent built two other versions of this screen. <a href={href({ name: 'compare' })}>Compare all three</a>, or see{' '}
        <a href={href({ name: 'decision' })}>the decision Adam made</a>.
      </p>
    </ChangeLine>
  );
}

/** The rule a decision leaves, and the three cases it can be tried on. */
function Rule({ state, call, keep }: { state: ReviewState; call: (id: CaseId, c: ReviewCall) => void; keep: (on: boolean) => void }) {
  const rule = ruleFor(state.verdict, state.calls);
  const cases = casesFor(state.verdict);
  if (!rule) {
    return (
      <section className="cycle__section review__rule" aria-labelledby="review-rule">
        <h2 id="review-rule" className="cycle__h2">
          The rule this decision leaves
        </h2>
        <p className="cycle__lead">
          {state.verdict === 'ask'
            ? 'A question isn’t a decision, so there’s nothing to save yet. The next agent will stop at the same place.'
            : 'Decide the archive behavior above, and the decision can be saved as a rule the next agent reads.'}
        </p>
      </section>
    );
  }
  return (
    <section className="cycle__section review__rule" aria-labelledby="review-rule">
      <h2 id="review-rule" className="cycle__h2">
        The rule this decision leaves
      </h2>
      <p className="cycle__lead">A coding agent doesn’t learn from one answer. Saved as a rule, your decision reaches the next build without being asked again.</p>
      <blockquote className="cycle__rule">{rule.text}</blockquote>
      <dl className="cycle__rule-facts review__rule-facts">
        <div>
          <dt>Why</dt>
          <dd>{rule.why}</dd>
        </div>
        <div>
          <dt>Applies to</dt>
          <dd>{rule.applies}</dd>
        </div>
        {rule.limits.length ? (
          <div>
            <dt>Doesn’t cover</dt>
            <dd>{listOf(rule.limits).replace(/^./, (c) => c.toUpperCase())}. There, the agent asks.</dd>
          </div>
        ) : null}
        <div>
          <dt>Owner</dt>
          <dd>{rule.owner}</dd>
        </div>
        <div>
          <dt>Validated</dt>
          <dd>
            No. Tried on {rule.tried} of {rule.of} cases below, and no account manager has used it.
          </dd>
        </div>
      </dl>

      <Disclosure className="review__cases" summary="Try the rule on three cases it wasn’t written from" meta={`${rule.tried} of ${rule.of} tried · optional`}>
        <p className="cycle__lead">
          These are made-up cases, and none has a right answer. A rule that fixes one incident can be wrong somewhere else, so each asks where this one should stop.
        </p>
        <ol className="cycle__cases" role="list">
          {cases.map((c) => {
            const made = state.calls[c.id];
            return (
              <li key={c.id} className="cycle__case" data-case={c.id} data-called={made ?? undefined}>
                <h3 className="cycle__h3">{c.name}</h3>
                <p className="cycle__case-written">
                  <span className="cycle__case-label">As written</span>
                  <span>{c.asWritten}</span>
                </p>
                <div className="cycle__case-calls" role="group" aria-label={`Your call: ${c.name}`}>
                  {(Object.keys(REVIEW_CALL) as ReviewCall[]).map((k) => (
                    <Button key={k} variant="secondary" data-call={k} aria-pressed={made === k} leadingIcon={made === k ? 'check' : undefined} onClick={() => call(c.id, k)}>
                      {REVIEW_CALL[k]}
                    </Button>
                  ))}
                </div>
                {made ? <Then>{callSays(c, made)}</Then> : null}
              </li>
            );
          })}
        </ol>
        <p className="cycle__from">
          In{' '}
          <a className="cycle__cite" href="https://arxiv.org/abs/2612.27948">
            one 2026 study
          </a>
          , a rule cleared its own incident in 6 runs of 6 and changed nothing on a related task. That was one agent and one pair of tasks, so it’s a reason to check, not proof.
        </p>
      </Disclosure>

      <Checkbox label="Save the rule for customer screens (simulated)" checked={state.kept} onChange={(e) => keep(e.currentTarget.checked)} />
      {state.kept ? <Then>Saved. Anyone on the team can read it. Clear the box to revoke it; revoking won’t change what was already built.</Then> : null}
    </section>
  );
}

const LINE_STATE = { done: 'passed', waiting: 'running', open: 'inconclusive' } as const;
const LINE_WORD = { done: 'Done', waiting: 'Waiting', open: 'Open' } as const;

export function ReviewScreen({ initial }: { initial?: ReviewState }) {
  const [state, act] = useReducer(reduceReview, initial ?? initialReview());
  const table = CHANGES.find((c) => c.id === 'shared-table')!;
  const policy = CHANGES.find((c) => c.id === 'active')!;
  const done = settled(state);
  const questions = questionsOf(state);
  return (
    <div className="quick review">
      <div className="quick__head">
        <p className="quick__label">
          <Badge variant="outline" icon="play">
            Simulated
          </Badge>
          A change from a coding agent, waiting for review
        </p>
        <h1 className="cycle__title" tabIndex={-1}>
          The agent changed bulk archive. What can go ahead?
        </h1>
        <blockquote className="review__request">
          <span className="review__request-label">The request</span>
          {REQUEST}
        </blockquote>
        <p className="cycle__setup">
          The agent built it, and every automated check passed. Three of its six changes went through on the checks. Three need a person, and only one of those is yours to
          decide.
        </p>
        <div className="review__progress">
          <p role="status">
            <strong>{done} of 3</strong> dealt with
          </p>
          <Button size="compact" variant="ghost" leadingIcon="undo" onClick={() => act({ type: 'reset' })}>
            Start over
          </Button>
        </div>
      </div>

      <section className="cycle__section" aria-labelledby="review-checks">
        <h2 id="review-checks" className="cycle__h2">
          What the checks settled
        </h2>
        <ul className="cycle__checks" role="list">
          {CHECKS.map((c) => (
            <li key={c.how}>
              <TestStatus state="passed" />
              <span>
                {c.says} <code className="cycle__from">{c.how}</code>
              </span>
            </li>
          ))}
        </ul>
        <p className="cycle__from">Passing means the screen is built to the system’s rules. It doesn’t mean the screen is usable, or fully accessible.</p>
      </section>

      <section className="cycle__section" aria-labelledby="review-changes">
        <h2 id="review-changes" className="cycle__h2">
          What the agent changed
        </h2>

        <Group id="design" done={!!state.verdict}>
          <Behavior state={state} choose={(verdict) => act({ type: 'verdict', verdict })} />
        </Group>

        <Group id="system" done={state.table}>
          <ChangeLine change={table}>
            <p className="review__not-yours">
              <Icon name="lock" size={14} />
              <span>
                You can’t approve this one. The Table belongs to the design system. <a href={href({ name: 'delegation', run: 'shared-table' })}>See a fuller run of a shared-table change</a>.
              </span>
            </p>
            <Button variant="secondary" leadingIcon={state.table ? 'check' : 'send'} aria-pressed={state.table} onClick={() => act({ type: 'send', to: 'table' })}>
              {state.table ? 'Sent for review' : `Send to ${OWNERS.system.who}`}
            </Button>
            {state.table ? <Then>Sent, in this prototype only. The rest of the change can go ahead; the Table fix waits for {OWNERS.system.who}.</Then> : null}
          </ChangeLine>
        </Group>

        <Group id="policy" done={state.policy}>
          <ChangeLine change={policy}>
            <Button variant="secondary" leadingIcon={state.policy ? 'check' : 'message-question'} aria-pressed={state.policy} onClick={() => act({ type: 'send', to: 'policy' })}>
              {state.policy ? 'Question sent' : `Ask ${OWNERS.policy.who}`}
            </Button>
            {state.policy ? <Then>Asked, in this prototype only. The build keeps the agent’s reading until she answers, and the question stays on the list.</Then> : null}
          </ChangeLine>
        </Group>

        <Group id="passed" done>
          <div className="review__passed">
            {CHANGES.filter((c) => c.group === 'passed').map((c) => (
              <ChangeLine key={c.id} change={c} />
            ))}
          </div>
        </Group>
      </section>

      <Rule state={state} call={(id, c) => act({ type: 'case', id, call: c })} keep={(on) => act({ type: 'keep', on })} />

      <section className="cycle__section review__summary" aria-labelledby="review-summary">
        <h2 id="review-summary" className="cycle__h2">
          Where this change stands
        </h2>
        <ul className="cycle__checks review__lines" role="list">
          {summaryOf(state).map((l) => (
            <li key={l.id} data-line={l.id} data-state={l.state}>
              <TestStatus state={LINE_STATE[l.state]} label={LINE_WORD[l.state]} />
              <span>{l.says}</span>
            </li>
          ))}
        </ul>
        <h3 className="cycle__h3">Still unanswered</h3>
        <ul className="cycle__list cycle__list--open" role="list">
          {questions.map((q) => (
            <li key={q}>{q}</li>
          ))}
        </ul>
        <p className="cycle__from">Simulated: no agent ran, nobody was notified, and nothing was merged. The working screens are real, and so are the checks named above.</p>
      </section>

      <section className="cycle__section" aria-labelledby="review-more">
        <h2 id="review-more" className="cycle__h2">
          More of the prototype
        </h2>
        <ul className="cycle__links" role="list">
          <li>
            <a href={href({ name: 'cycle', stage: 'discover' })}>The longer story: the same mistake through six design stages, with a guided tour</a>
          </li>
          <li>
            <a href={href({ name: 'delegation' })}>Another review: a cancel link the checks can’t judge</a>
          </li>
          <li>
            <a href={href({ name: 'queue' })}>The review queue, with the experiment’s three real changes</a>
          </li>
          <li>
            <a href={href({ name: 'about' })}>About the experiment, and what is real here</a>
          </li>
          <li>
            <a href={RULES} target="_blank" rel="noopener">
              The twelve rules the agent reads
              <Icon name="arrow-up-right" size={12} />
              <span className="visually-hidden"> (opens in a new tab)</span>
            </a>
          </li>
          <li>
            <a href={RECORD} target="_blank" rel="noopener">
              The experiment’s full record
              <Icon name="arrow-up-right" size={12} />
              <span className="visually-hidden"> (opens in a new tab)</span>
            </a>
          </li>
        </ul>
      </section>
    </div>
  );
}
