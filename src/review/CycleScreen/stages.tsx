import { useCallback, useLayoutEffect, useRef, useState, type ReactNode, type Ref } from 'react';
import { Badge, Button, Cell, Checkbox, Disclosure, EmptyState, HeaderCell, Icon, IconSetContext, Row, Table, Tabs, TestStatus, TextArea } from '../../components';
import { href } from '../../app/router';
import { useStore } from '../../app/store';
import {
  WORK,
  GUIDE,
  OWNER,
  unsupportedOf,
  type Owner,
  activeRule,
  ASKING,
  BOUNDARIES,
  briefOf,
  buildOf,
  BATCHES,
  BUILT_IN,
  buildNameOf,
  CASE_CALL,
  casesOf,
  challenged,
  listOf,
  type CaseCall,
  CONSTRAINTS,
  decided,
  criteriaOf,
  DIRECTIONS,
  directionOf,
  DISPUTED,
  draftReason,
  EVIDENCE,
  EVIDENCE_KIND,
  featuresOf,
  FINDING_SOURCE,
  FINDINGS,
  NOT_SOLVING,
  OPEN_QUESTIONS,
  outcomeOf,
  PEOPLE,
  PRIORITY,
  problemOf,
  READING_KIND,
  READINGS,
  recommendedFor,
  REQUIREMENT,
  SHOWED,
  STAGES,
  stageIndex,
  stageOf,
  onBatch,
  STOP_WHEN,
  stopOf,
  stopsFirst,
  stopVerb,
  type StopWhen,
  type CycleState,
  type DirectionId,
  type FeatureId,
  type Priority,
  type ReadingCall,
  type StageId,
  STORY_BATCH,
} from '../../data/cycle';
import { ArchiveFlow, type ArchiveFeatures, type ArchiveFlowHandle, type ArchivePhase } from '../../product/customers/ArchiveFlow';
import { drawMarkOn } from '../ComponentPreview/mark';

/* The six stages' content (CycleScreen.tsx frames them). Each is the work
   on the left, large, and the person's move on the right: one choice, said
   as a question, whose consequence a later stage shows. Data and the
   functions that carry a choice forward are in data/cycle.ts; this file
   only draws them. */

/* ---------- parts ---------- */

/** The person's move: the one raised panel on a stage, as the decision is on
    the desk, and like the desk's its question sits on the band, the one solid
    ground the light scheme has, so it is the first thing the eye finds. Once
    the stage's call is made, the way on is here, where the eye already is;
    the foot offers only Back (since 2026-10-28; its Next was a second
    button for the same step). */
function Move({ stage, title, children }: { stage: StageId; title: string; children: ReactNode }) {
  const { cycle } = useStore();
  const next = STAGES[stageIndex(stage) + 1];
  return (
    <aside className="cycle__move" aria-labelledby="cycle-move">
      <div className="cycle__move-head">
        <p className="cycle__move-kicker">
          <Icon name="user" size={14} />
          Your move · {WORK[stageOf(stage).work]}
        </p>
        <h2 id="cycle-move" className="cycle__move-title">
          {title}
        </h2>
      </div>
      <div className="cycle__move-body">
        {children}
        {next && decided(cycle, stage) ? (
          <Button className="cycle__move-next" variant="primary" trailingIcon="arrow-right" onClick={() => (location.hash = href({ name: 'cycle', stage: next.id }))}>
            Continue to {next.name}
          </Button>
        ) : null}
      </div>
    </aside>
  );
}

/* An answer, as the delegated work draws one: what it is and means, and a
   Button that says whether it is chosen (aria-pressed), because a card is
   not a control and the Button is the system's one way to press. */
export function Choice({ name, says, chosen, recommended, onChoose, children }: { name: string; says: ReactNode; chosen: boolean; recommended?: boolean; onChoose: () => void; children?: ReactNode }) {
  return (
    <li className="cycle__choice" data-chosen={chosen || undefined}>
      <p className="cycle__choice-name">
        {name}
        {recommended ? (
          <Badge variant="quiet" tone="accent" icon="bot">
            Agent recommends
          </Badge>
        ) : null}
      </p>
      <p className="cycle__choice-says">{says}</p>
      {children}
      <Button className="cycle__choice-pick" variant="secondary" aria-pressed={chosen} leadingIcon={chosen ? 'check' : undefined} onClick={onChoose}>
        {chosen ? 'Chosen' : 'Choose'}
        <span className="visually-hidden"> {name}</span>
      </Button>
    </li>
  );
}

/** What a choice did, said once it is made. */
function Consequence({ children }: { children: ReactNode }) {
  return (
    <p className="cycle__consequence" role="status">
      <Icon name="arrow-right" size={14} />
      <span>{children}</span>
    </p>
  );
}

/** A stage whose work depends on an earlier choice, before that choice is made. */
export function Needs({ stage, what, description }: { stage: StageId; what: string; description?: string }) {
  return (
    <div className="cycle__needs">
      <EmptyState icon="info" title={what} description={description ?? `You make that choice in ${stageOf(stage).name}.`} action={{ label: `Go to ${stageOf(stage).name}`, onClick: () => (location.hash = href({ name: 'cycle', stage })) }} />
    </div>
  );
}

/** Relay, inside the review: the product's surface and icons, always light.
    A stage that marks something in the screen draws the mark in the frame,
    over the screen, as the preview does (mark.ts). */
export function Product({ label, frameRef, mark, children }: { label: string; frameRef?: Ref<HTMLDivElement>; mark?: ReactNode; children: ReactNode }) {
  return (
    <figure className="cycle__product">
      <figcaption className="cycle__product-label">
        <Icon name="monitor" size={14} />
        {label}
      </figcaption>
      <div ref={frameRef} className="cycle__product-frame" data-surface="product">
        <IconSetContext.Provider value="product">{children}</IconSetContext.Provider>
        {mark}
      </div>
    </figure>
  );
}

function Section({ title, children, id }: { title: string; children: ReactNode; id?: string }) {
  const h = id ?? `cycle-${title.toLowerCase().replace(/[^a-z]+/g, '-')}`;
  return (
    <section className="cycle__section" aria-labelledby={h}>
      <h2 id={h} className="cycle__h2">
        {title}
      </h2>
      {children}
    </section>
  );
}

function toFlow(f: Record<FeatureId, boolean>): ArchiveFeatures {
  return { namesActive: f['names-active'], blockedFirst: f['blocked-first'], restore: f.restore, who: f.who, onlyWhenActive: f['only-active'] };
}

/** A count, drawn: one dot per thing counted, the counted ones filled. The
    words beside it say the number, so the dots are decoration to a reader. */
function Dots({ on, of, tone }: { on: number; of: number; tone?: 'accent' | 'warning' }) {
  return (
    <span className="cycle__dots" data-tone={tone} aria-hidden="true">
      {Array.from({ length: of }, (_, i) => (
        <i key={i} data-on={i < on || undefined} />
      ))}
    </span>
  );
}

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- 1. DISCOVER ---------- */

export function Discover() {
  const { cycle, cycleDo } = useStore();
  const [lit, setLit] = useState<string | null>(null);

  function show(id: string) {
    cycleDo({ type: 'open', evidence: id });
    setLit(id);
    const el = document.getElementById(`ev-${id}`);
    el?.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' });
    el?.focus({ preventScroll: true });
  }

  const calls: { id: ReadingCall; name: string; says: string }[] = [
    { id: 'correct', name: 'Correct the summary', says: DISPUTED.corrected },
    { id: 'keep', name: 'Keep the summary', says: 'Plan as if an archived customer is deleted for good.' },
  ];

  return (
    <div className="cycle__work">
      <Move stage="discover" title="Does archiving really delete customer data?">
        <p className="cycle__move-lead">
          The agent’s summary says yes, based on one support ticket. Read the <Button size="compact" variant="ghost" onClick={() => show(DISPUTED.by)}>engineering note</Button> before you decide.
        </p>
        <ul className="cycle__choices" role="list">
          {calls.map((c) => (
            <Choice key={c.id} name={c.name} says={c.says} chosen={cycle.reading === c.id} onChoose={() => cycleDo({ type: 'read', call: c.id })} />
          ))}
        </ul>
        {cycle.reading ? <Consequence>The brief will say: “{problemOf(cycle.reading)}”</Consequence> : null}
      </Move>

      <div className="cycle__main">
        <Section title="The agent’s summary">
          <p className="cycle__lead">Each claim is labeled by kind. Press a source to read it.</p>
          <ul className="cycle__readings" role="list">
            {READINGS.map((r) => {
              const disputed = r.id === DISPUTED.reading;
              const corrected = disputed && cycle.reading === 'correct';
              const from = corrected ? [DISPUTED.by] : r.from;
              return (
                <li key={r.id} className="cycle__reading" data-kind={r.kind} data-disputed={disputed || undefined} data-corrected={corrected || undefined}>
                  {corrected ? (
                    <Badge tone="success" variant="outline" icon="check">
                      Corrected
                    </Badge>
                  ) : (
                    <Badge tone={r.kind === 'observation' ? 'neutral' : r.kind === 'interpretation' ? 'accent' : 'warning'} variant="outline">
                      {READING_KIND[r.kind]}
                    </Badge>
                  )}
                  {corrected ? (
                    <p className="cycle__reading-says cycle__reading-was">
                      <span className="visually-hidden">The summary said: </span>
                      <del>{r.says}</del>
                    </p>
                  ) : (
                    <p className="cycle__reading-says">{r.says}</p>
                  )}
                  {corrected ? <p className="cycle__reading-says cycle__reading-fix">{DISPUTED.corrected}</p> : null}
                  <p className="cycle__reading-from">
                    <span>Based on</span>
                    {from.map((id) => {
                      const e = EVIDENCE.find((x) => x.id === id)!;
                      return (
                        <Button key={id} size="compact" variant="ghost" onClick={() => show(id)}>
                          {EVIDENCE_KIND[e.kind]}, {e.from.toLowerCase()}
                        </Button>
                      );
                    })}
                  </p>
                </li>
              );
            })}
          </ul>
        </Section>
        <Section title="The evidence">
          <ul className="cycle__evidence" role="list">
            {EVIDENCE.map((e) => {
              const voice = e.kind === 'ticket' || e.kind === 'request';
              return (
                <li key={e.id} id={`ev-${e.id}`} tabIndex={-1} className="cycle__ev" data-kind={e.kind} data-voice={voice || undefined} data-lit={lit === e.id || undefined} data-opened={cycle.opened.includes(e.id) || undefined}>
                  {voice ? <blockquote className="cycle__ev-quote">{e.says}</blockquote> : null}
                  <p className="cycle__ev-kind">
                    {e.kind === 'note' ? <Icon name="code" size={14} /> : null}
                    {EVIDENCE_KIND[e.kind]} <span>· {e.from}</span>
                  </p>
                  {e.figure ? (
                    <p className="cycle__ev-figure">
                      <strong>{e.figure.value}</strong>
                      {e.figure.of ? <Dots on={e.figure.on ?? 0} of={e.figure.of} tone={e.figure.tone} /> : null}
                    </p>
                  ) : null}
                  {voice ? null : <p className="cycle__ev-says">{e.says}</p>}
                </li>
              );
            })}
          </ul>
        </Section>
      </div>
    </div>
  );
}

/* ---------- 2. DEFINE ---------- */

export function Define() {
  const { cycle, cycleDo } = useStore();
  const criteria = criteriaOf(cycle.priority, cycle.reading);
  return (
    <div className="cycle__work">
      <Move stage="define" title="When speed and safety conflict, which comes first?">
        <p className="cycle__move-lead">The operations lead wants fewer presses. The account manager wants a warning before an active customer is archived.</p>
        <ul className="cycle__choices" role="list">
          {(Object.keys(PRIORITY) as Priority[]).map((p) => (
            <Choice key={p} name={PRIORITY[p].name} says={PRIORITY[p].says} chosen={cycle.priority === p} onChoose={() => cycleDo({ type: 'prioritize', priority: p })} />
          ))}
        </ul>
        {cycle.priority ? (
          <Consequence>
            Your answer adds two success criteria to the brief, and the agent will recommend <strong>{directionOf(recommendedFor(cycle.priority)).name}</strong>.
          </Consequence>
        ) : null}
      </Move>

      <div className="cycle__main">
        <article className="cycle__brief" aria-labelledby="cycle-brief">
          <p className="cycle__brief-kicker">Brief · drafted by the agent, edited by Adam</p>
          <h2 id="cycle-brief" className="cycle__brief-title">
            Archiving customers without losing control
          </h2>
          <dl className="cycle__facts">
            <div>
              <dt>The problem</dt>
              <dd>
                {problemOf(cycle.reading)}
              </dd>
            </div>
            <div>
              <dt>Who it’s for</dt>
              <dd>
                <ul className="cycle__list" role="list">
                  {PEOPLE.map((p) => (
                    <li key={p.who}>
                      <strong>{p.who}.</strong> {p.needs}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
            <div>
              <dt>Success looks like</dt>
              <dd>
                <ul className="cycle__list" role="list">
                  {criteria.map((c) => {
                    const added = cycle.priority !== null && c.id !== 'c-who' && c.id !== 'c-loss';
                    return (
                      <li key={c.id} className={added ? 'cycle__added' : undefined}>
                        {c.says}
                        {added ? (
                          <>
                            {' '}
                            <Badge tone="accent" variant="quiet">
                              Your priority
                            </Badge>
                          </>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
                {cycle.priority === null ? <p className="cycle__from">Two more come from the priority you pick.</p> : null}
              </dd>
            </div>
            <div>
              <dt>Constraints</dt>
              <dd>
                <ul className="cycle__list" role="list">
                  {CONSTRAINTS.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </dd>
            </div>
            <div>
              <dt>Not solving</dt>
              <dd>{NOT_SOLVING.join(' · ')}</dd>
            </div>
            <div>
              <dt>Still open</dt>
              <dd>
                <ul className="cycle__list" role="list">
                  {OPEN_QUESTIONS.map((q) => (
                    <li key={q}>{q}</li>
                  ))}
                </ul>
              </dd>
            </div>
          </dl>
        </article>
      </div>
    </div>
  );
}

/* ---------- 3. EXPLORE ---------- */

/* A batch to try: the case study's three (data/cycle.ts, STORY_BATCH), so
   the reader who came from the story meets the batch they just read about. */
const BATCH = STORY_BATCH;


export function Explore() {
  const { cycle, cycleDo } = useStore();
  const d = directionOf(cycle.exploring);
  /* The batch is selected whenever a direction opens (since 2026-10-26):
     the move is to press Archive and watch, not to pick rows, so the three
     directions meet the same three customers and differ only in what they
     say. A person can still change the selection; the screen is working. */
  const [seed, setSeed] = useState(0);
  const tried = (id: DirectionId) => cycle.trials[id].length > 0;
  const priority = cycle.priority;
  const upNext = DIRECTIONS.find((x) => x.id !== d.id && !tried(x.id));
  function go(id: DirectionId) {
    cycleDo({ type: 'explore', direction: id });
    setSeed(seed + 1);
  }
  const triedCount = DIRECTIONS.filter((x) => tried(x.id)).length;

  /* Where the open direction's screen is and the one press that moves it
     on, as ArchiveFlow reports them (since 2026-10-28). Until the direction
     is tried, the move offers that press as its own button and the screen's
     control is marked, so the way on is always in the one place a reader
     has learned to look, and they can see where it lands. Before this the
     move pressed Archive and then said to finish the question in the
     screen, and a reader could not find its button. */
  const flow = useRef<ArchiveFlowHandle>(null);
  const frame = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<ArchivePhase>('selected');
  const [next, setNext] = useState<string | null>('Archive');
  const onPhase = useCallback((p: ArchivePhase, label: string | null) => {
    setPhase(p);
    setNext(label);
  }, []);
  const guiding = !tried(d.id);
  const run = `${d.id}-${seed}`;
  function pressNext() {
    flow.current?.next();
    /* What the press opened is in the screen beside the move: bring its own
       next press, or what it said, into view. */
    requestAnimationFrame(() => {
      frame.current?.querySelector<HTMLElement>('[data-next], .archive-flow__result')?.scrollIntoView({ block: 'center', behavior: reduced() ? 'auto' : 'smooth' });
    });
  }
  useLayoutEffect(() => {
    const el = frame.current;
    const m = mark.current;
    const screen = el?.querySelector<HTMLElement>('.archive-flow');
    if (!el || !m || !screen) return;
    let live = true;
    let queued = 0;
    const draw = () => {
      queued = 0;
      if (live) drawMarkOn(el, m, guiding ? screen.querySelector<HTMLElement>('[data-next]') : null);
    };
    const later = () => {
      if (live && !queued) queued = requestAnimationFrame(draw);
    };
    draw();
    const ro = new ResizeObserver(later);
    ro.observe(el);
    /* The screen, not the frame: the mark is in the frame too, and drawing it
       is a mutation. */
    const mo = new MutationObserver(later);
    mo.observe(screen, { childList: true, subtree: true, characterData: true, attributes: true });
    document.fonts.ready.then(later);
    return () => {
      live = false;
      cancelAnimationFrame(queued);
      ro.disconnect();
      mo.disconnect();
    };
  }, [guiding, run]);

  const rows: { label: string; matters?: Priority; values: Record<DirectionId, string> }[] = [
    { label: 'Presses to archive a page', matters: 'pace', values: { undo: '2', confirm: '3', review: '3' } },
    { label: 'Stops for a batch with nobody active', matters: 'pace', values: { undo: 'No', confirm: 'Yes', review: 'Yes' } },
    { label: 'Names an active customer first', matters: 'recovery', values: { undo: 'No', confirm: 'Yes', review: 'Yes' } },
    { label: 'Says what can’t be archived first', values: { undo: 'No', confirm: 'No', review: 'Yes' } },
    { label: 'Restore afterward', matters: 'recovery', values: { undo: 'Undo, until the next action', confirm: 'None on screen', review: 'None on screen' } },
    { label: 'New for the design system', values: { undo: 'An Undo bar', confirm: 'Nothing', review: 'A review step' } },
  ];

  return (
    <div className="cycle__work">
      <Move stage="explore" title="Archive the same three customers three ways">
        <p className="cycle__move-lead">
          Each direction starts with the story’s three customers selected: Northside Trucking, still active, a trial, and a churned one. Use the button below for each step. Monarch Dental Group, a row down, can’t be archived; add it to see what each direction says.
        </p>
        <ol className="cycle__tries" role="list">
          {DIRECTIONS.map((x, i) => {
            const done = tried(x.id);
            return (
              <li key={x.id} data-current={x.id === d.id || undefined} data-done={done || undefined}>
                <p className="cycle__try-name">
                  <Icon name={done ? 'circle-check' : 'circle'} size={14} />
                  <span>
                    {i + 1}. {x.name}
                    <span className="visually-hidden">{done ? ', tried' : x.id === d.id ? ', open now' : ', not tried yet'}</span>
                  </span>
                </p>
                {done ? <p className="cycle__try-showed">{SHOWED[x.id]}</p> : null}
              </li>
            );
          })}
        </ol>
        <p className="cycle__tries-count">
          {triedCount} of {DIRECTIONS.length} tried
          {triedCount < DIRECTIONS.length ? ' · Try all three to open Evaluate' : ''}
        </p>
        {guiding && ASKING[d.id] && (phase === 'asking' || phase === 'reviewing') ? <Consequence>{ASKING[d.id]}</Consequence> : null}
        {guiding && next ? (
          <Button className="cycle__move-next" variant="primary" trailingIcon="arrow-right" onClick={pressNext}>
            Press {next}
          </Button>
        ) : guiding ? (
          <Button className="cycle__move-next" variant="primary" leadingIcon="undo" onClick={() => setSeed(seed + 1)}>
            Select the three again
          </Button>
        ) : upNext ? (
          <Button className="cycle__move-next" variant="primary" trailingIcon="arrow-right" onClick={() => go(upNext.id)}>
            Try direction {DIRECTIONS.indexOf(upNext) + 1}<span className="visually-hidden">, {upNext.name}</span>
          </Button>
        ) : (
          <Consequence>You’ve tried all three directions. Evaluate compares the results.</Consequence>
        )}
        {!guiding ? (
          <Button size="compact" variant="ghost" leadingIcon="undo" onClick={() => setSeed(seed + 1)}>
            Try this direction again
          </Button>
        ) : null}
      </Move>

      <div className="cycle__main">
        <Tabs
          className="cycle__tabs"
          variant="options"
          label="Directions"
          tabs={DIRECTIONS.map((x, i) => ({ value: x.id, label: `${i + 1}. ${x.name}` }))}
          value={cycle.exploring}
          onChange={go}
        >
          <div className="cycle__direction">
            <p className="cycle__direction-does">{d.does}</p>
            <dl className="cycle__tradeoff">
              <div className="cycle__tradeoff-item cycle__tradeoff-item--gains">
                <dt>
                  <Icon name="plus" size={14} />
                  Gains
                </dt>
                <dd>{d.gains}</dd>
              </div>
              <div className="cycle__tradeoff-item cycle__tradeoff-item--costs">
                <dt>
                  <Icon name="minus" size={14} />
                  Costs
                </dt>
                <dd>{d.costs}</dd>
              </div>
            </dl>
            <Product
              label={`Relay · customers · direction ${DIRECTIONS.indexOf(d) + 1}, working`}
              frameRef={frame}
              mark={<div ref={mark} className="cycle__next-mark" hidden aria-hidden="true" />}
            >
              <ArchiveFlow
                ref={flow}
                key={run}
                direction={d.id}
                initialSelection={BATCH}
                onEvent={(event) => cycleDo({ type: 'try', direction: d.id, event })}
                onPhase={onPhase}
              />
            </Product>
          </div>
        </Tabs>

        <Section title="Side by side">
          <Table caption="The three directions compared" density="compact" className="cycle__compare-table">
            <thead>
              <tr>
                <HeaderCell>
                  <span className="visually-hidden">Question</span>
                </HeaderCell>
                {DIRECTIONS.map((x, i) => (
                  <HeaderCell key={x.id}>
                    {i + 1}. {x.name}
                  </HeaderCell>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <Row key={r.label}>
                  <Cell rowHeader>
                    <span className="cycle__compare-q">
                      {r.label}
                      {priority && r.matters === priority ? (
                        <Badge tone="accent" variant="quiet">
                          Your priority
                        </Badge>
                      ) : null}
                    </span>
                  </Cell>
                  {DIRECTIONS.map((x) => (
                    <Cell key={x.id}>
                      {r.values[x.id] === 'Yes' || r.values[x.id] === 'No' ? (
                        <span className="cycle__yn" data-yes={r.values[x.id] === 'Yes' || undefined}>
                          <Icon name={r.values[x.id] === 'Yes' ? 'check' : 'minus'} size={14} />
                          {r.values[x.id]}
                        </span>
                      ) : (
                        r.values[x.id]
                      )}
                    </Cell>
                  ))}
                </Row>
              ))}
            </tbody>
          </Table>
          {/* On a phone, the same comparison one direction at a time
              (since 2026-11-18): four columns ran off a 390px screen. The
              table is display: none there and this is display: none above,
              so a screen reader meets one of the two. */}
          <div className="cycle__compare-stack">
            {DIRECTIONS.map((x, i) => (
              <section key={x.id} className="cycle__compare-way" aria-label={`${i + 1}. ${x.name}`}>
                <h3 className="cycle__compare-name">
                  {i + 1}. {x.name}
                </h3>
                <dl className="cycle__compare-rows">
                  {rows.map((r) => (
                    <div key={r.label}>
                      <dt>{r.label}</dt>
                      <dd>
                        {r.values[x.id] === 'Yes' || r.values[x.id] === 'No' ? (
                          <span className="cycle__yn" data-yes={r.values[x.id] === 'Yes' || undefined}>
                            <Icon name={r.values[x.id] === 'Yes' ? 'check' : 'minus'} size={14} />
                            {r.values[x.id]}
                          </span>
                        ) : (
                          r.values[x.id]
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            ))}
          </div>
        </Section>
      </div>
    </div>
  );
}

/* ---------- 4. EVALUATE ---------- */

export function Evaluate() {
  const { cycle, cycleDo } = useStore();
  const recommended = recommendedFor(cycle.priority);
  const chosen = cycle.direction;
  return (
    <div className="cycle__work">
      <Move stage="evaluate" title="Which direction, and when does it stop?">
        {cycle.priority ? (
          <p className="cycle__move-lead">
            The agent recommends <strong>{directionOf(recommended).name}</strong>, because you chose “{PRIORITY[cycle.priority].name}.” The agent read the brief, not the
            session notes.
          </p>
        ) : null}
        <ul className="cycle__choices" role="list">
          {DIRECTIONS.map((x) => (
            <Choice key={x.id} name={x.name} says={x.costs} chosen={chosen === x.id} recommended={cycle.priority !== null && x.id === recommended} onChoose={() => cycleDo({ type: 'choose', direction: x.id })} />
          ))}
        </ul>
        {stopsFirst(chosen) ? (
          <div className="cycle__stops">
            <h3 className="cycle__h3">When should it {stopVerb(chosen)}?</h3>
            <p className="cycle__move-lead">
              The agent’s plan stops on every batch, because the brief doesn’t say otherwise. The session notes say the quarterly cleanup took twice as long, with nobody active in any of those batches, and that people stopped reading a question they saw every time.
            </p>
            <ul className="cycle__choices" role="list">
              {(Object.keys(STOP_WHEN) as StopWhen[]).map((w) => (
                <Choice key={w} name={STOP_WHEN[w].name} says={STOP_WHEN[w].says(chosen)} chosen={cycle.stops === w} recommended={w === 'every'} onChoose={() => cycleDo({ type: 'stop', when: w })} />
              ))}
            </ul>
          </div>
        ) : null}
        {chosen && (!stopsFirst(chosen) || cycle.stops) ? (
          <>
            <TextArea
              label="Your reason"
              hint="The agent’s draft. Edit the text, and the brief uses your version."
              value={cycle.reason ?? draftReason(chosen, cycle.priority)}
              onChange={(e) => cycleDo({ type: 'reason', text: e.currentTarget.value })}
            />
            <Consequence>
              The agent will build “{buildNameOf(chosen, featuresOf(chosen, cycle.required))}” with {requirementCount(cycle)} requirement{requirementCount(cycle) === 1 ? '' : 's'}.{' '}
              {chosen !== recommended && cycle.priority ? 'You went against the agent’s recommendation, and your reason says why.' : ''}
            </Consequence>
          </>
        ) : null}
      </Move>

      <div className="cycle__main">
        {chosen ? (
          <Section title="What each batch gets">
            <p className="cycle__lead">The build you’re choosing, on a routine cleanup and on the story’s three.</p>
            <Table caption="What the build does with each batch" density="compact">
              <thead>
                <tr>
                  <HeaderCell>Batch</HeaderCell>
                  <HeaderCell>What Relay does</HeaderCell>
                </tr>
              </thead>
              <tbody>
                {BATCHES.map((b) => (
                  <Row key={b.id}>
                    <Cell rowHeader>
                      <span className="cycle__batch">
                        <strong>{b.name}</strong>
                        <span className="cycle__batch-who">
                          {b.who}. {b.active ? 'Northside Trucking is active.' : 'Nobody active.'}
                        </span>
                      </span>
                    </Cell>
                    <Cell>{onBatch(chosen, featuresOf(chosen, cycle.required), b.active)}</Cell>
                  </Row>
                ))}
              </tbody>
            </Table>
          </Section>
        ) : null}
        <Section title="What came back">
          <p className="cycle__lead">Each finding says where it came from. Turn the ones that matter into requirements for the build.</p>
          <ul className="cycle__findings" role="list">
            {FINDINGS.map((f) => {
              const covered = chosen && f.becomes ? !!BUILT_IN[chosen][f.becomes] : false;
              return (
                <li key={f.id} className="cycle__finding" data-source={f.source}>
                  <p className="cycle__finding-head">
                    <Badge tone={f.source === 'session' ? 'warning' : f.source === 'check' ? 'success' : 'neutral'} variant="outline">
                      {FINDING_SOURCE[f.source]}
                    </Badge>
                    {/* The direction by name, not its number from Explore (since 2026-11-18). */}
                    {f.about ? <span className="cycle__finding-about">About {f.about.map((a) => DIRECTIONS.find((x) => x.id === a)?.name).join(' and ')}</span> : null}
                    {f.figure ? <Dots on={f.figure.on} of={f.figure.of} tone={f.figure.tone} /> : null}
                  </p>
                  <p className="cycle__finding-says">{f.says}</p>
                  {f.becomes === 'only-active' && stopsFirst(chosen) ? (
                    <p className="cycle__finding-covered cycle__finding-covered--ask">
                      <Icon name="arrow-right" size={14} />
                      Your move asks when it should {stopVerb(chosen)}.
                    </p>
                  ) : f.becomes === 'only-active' && !chosen ? null : f.becomes ? (
                    covered ? (
                      <p className="cycle__finding-covered">
                        <Icon name="check" size={14} />
                        {directionOf(chosen!).name} does this already.
                      </p>
                    ) : (
                      <Checkbox label={`Require: ${REQUIREMENT[f.becomes]}`} checked={cycle.required[f.becomes]} onChange={(e) => cycleDo({ type: 'require', feature: f.becomes!, on: e.currentTarget.checked })} />
                    )
                  ) : null}
                </li>
              );
            })}
          </ul>
          <p className="cycle__from">Session notes are simulated: they show what a round of testing could turn up, not what one did.</p>
        </Section>
      </div>
    </div>
  );
}

function requirementCount(s: CycleState): number {
  if (!s.direction) return 0;
  const f = featuresOf(s.direction, s.required);
  return (Object.keys(f) as FeatureId[]).filter((k) => f[k]).length;
}

/** Whose decision something is, as a small label: one of the four roles in data/cycle.ts. */
function OwnerTag({ owner, prefix = 'Decides' }: { owner: Owner; prefix?: string }) {
  return (
    <span className="cycle__owner">
      <Icon name={owner === 'agent' ? 'bot' : owner === 'engineer' ? 'code' : owner === 'system' ? 'layers' : 'user'} size={14} />
      <span>
        {prefix}: <strong>{OWNER[owner].name}</strong>
      </span>
    </span>
  );
}

/* What guides the agent (2026-11-20): the components it builds from, one
   rule followed to the check that holds it, what happens at a pattern the
   system doesn't have, and the difference between a violation a check
   settles and a decision it can't. Closed by default, because the build's
   account above it is what most readers came for. */
function Guide({ direction, question }: { direction: DirectionId; question: string }) {
  const unsupported = unsupportedOf(direction);
  return (
    <Disclosure className="cycle__guide" summary="What guides the agent" meta={`${GUIDE.components.length} components, 12 rules`}>
      <dl className="cycle__facts">
        <div>
          <dt>Builds from</dt>
          <dd>
            The design system’s {GUIDE.components.length} components, never its own: {GUIDE.components.slice(0, 6).join(', ')}, and the rest.
          </dd>
        </div>
        <div>
          <dt>Reads, before it starts</dt>
          <dd>
            <blockquote className="cycle__rule">
              Rule {GUIDE.rule.n}. {GUIDE.rule.name}. {GUIDE.rule.says}
            </blockquote>
            <p className="cycle__guide-check">
              <TestStatus state="passed" />
              <span>
                Held by <code>{GUIDE.rule.check}</code>. This build passes it.
              </span>
            </p>
            <p className="cycle__from">Real: {GUIDE.rule.real}</p>
          </dd>
        </div>
        <div>
          <dt>Where the system runs out</dt>
          <dd>{unsupported ? unsupported.says : 'This direction uses only what the system has, so nothing here needed a new pattern or component.'}</dd>
        </div>
        <div>
          <dt>Violation or decision</dt>
          <dd>
            A check settles a violation: an off-token value fails, and it goes back to the agent. A decision passes every check and still has two right answers. “{question}” is a decision.
          </dd>
        </div>
      </dl>
    </Disclosure>
  );
}

/* ---------- 5. DELEGATE ---------- */

export function Delegate() {
  const { cycle, cycleDo } = useStore();
  const brief = briefOf(cycle);
  const build = buildOf(cycle);
  if (!brief || !build || !cycle.direction) return <Needs stage="evaluate" what="Choose a direction first" />;
  const stop = stopOf(cycle.direction);
  const answered = stop.answers.find((a) => a.id === cycle.answer);
  const f = featuresOf(cycle.direction, cycle.required);

  return (
    <div className="cycle__work">
      {cycle.delegated ? (
        <Move stage="delegate" title={stop.question}>
          <p className="cycle__move-kind">
            <Badge tone="warning" icon={stop.kind === 'judgment' ? 'message-question' : 'lock'}>
              {stop.kind === 'judgment' ? 'Needs judgment' : 'Needs approval'}
            </Badge>
            <OwnerTag owner={stop.owner} />
          </p>
          <p className="cycle__move-lead">{stop.why}</p>
          <ul className="cycle__choices" role="list">
            {stop.answers.map((a) => (
              <Choice key={a.id} name={a.name} says={a.means} recommended={a.recommended} chosen={cycle.answer === a.id} onChoose={() => cycleDo({ type: 'answer', answer: a.id })} />
            ))}
          </ul>
          {answered ? <Consequence>The agent applied your answer. Try the result under “As built.”</Consequence> : null}
        </Move>
      ) : (
        <Move stage="delegate" title="Send the brief to the agent?">
          <p className="cycle__move-lead">Your choices wrote this brief. The agent stays inside its boundaries and asks before crossing one.</p>
          <Button variant="primary" leadingIcon="send" onClick={() => cycleDo({ type: 'delegate' })}>
            Send the brief
          </Button>
        </Move>
      )}

      <div className="cycle__main">
        <article className="cycle__brief" aria-labelledby="cycle-sent">
          <p className="cycle__brief-kicker">{cycle.delegated ? 'Sent to the agent' : 'Ready to send'}</p>
          <h2 id="cycle-sent" className="cycle__brief-title">
            {brief.title}
          </h2>
          <dl className="cycle__facts">
            <div>
              <dt>The problem</dt>
              <dd>{brief.problem}</dd>
            </div>
            <div>
              <dt>Build</dt>
              <dd>
                <strong>{buildNameOf(cycle.direction, f)}.</strong> {brief.direction.does}
              </dd>
            </div>
            <div>
              <dt>Why</dt>
              <dd>{cycle.reason ?? draftReason(cycle.direction, cycle.priority)}</dd>
            </div>
            <div>
              <dt>Requirements</dt>
              <dd>
                <ul className="cycle__list" role="list">
                  {brief.requirements.map((r) => (
                    <li key={r.id}>
                      {r.says}
                      {r.builtIn ? <span className="cycle__from"> Part of the direction.</span> : null}
                    </li>
                  ))}
                  {brief.requirements.length === 0 ? <li>None beyond the direction itself.</li> : null}
                </ul>
              </dd>
            </div>
            <div>
              <dt>Boundaries</dt>
              <dd>
                <ul className="cycle__bounds" role="list">
                  {BOUNDARIES.own.map((b) => (
                    <li key={b} data-group="own">
                      <Icon name="check" size={14} />
                      <span>
                        <span className="visually-hidden">Proceeds on its own: </span>
                        {b}
                      </span>
                    </li>
                  ))}
                  {BOUNDARIES.judgment.map((b) => (
                    <li key={b} data-group="judgment">
                      <Icon name="message-question" size={14} />
                      <span>
                        <span className="visually-hidden">Asks for your judgment: </span>
                        {b}
                      </span>
                    </li>
                  ))}
                  {BOUNDARIES.approval.map((b) => (
                    <li key={b} data-group="approval">
                      <Icon name="lock" size={14} />
                      <span>
                        <span className="visually-hidden">Needs approval: </span>
                        {b}
                      </span>
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          </dl>
        </article>

        {cycle.delegated ? (
          <Section title="What the agent did">
            <p className="cycle__lead">
              The agent made {build.changes.length} changes inside the boundaries, then stopped once to ask.
            </p>
            <ul className="cycle__list" role="list">
              {build.changes.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
            <h3 className="cycle__h3">What the checks established</h3>
            <ul className="cycle__checks" role="list">
              {build.verified.map((v) => (
                <li key={v.says}>
                  <TestStatus state={v.state} />
                  <span>
                    {v.says} <span className="cycle__from">{v.how}</span>
                  </span>
                </li>
              ))}
            </ul>
            <Guide direction={cycle.direction} question={stop.question} />
          </Section>
        ) : null}

        {answered ? (
          <Section title="As built">
            <p className="cycle__lead">The build with your answer applied. Try archiving the three customers again{cycle.direction !== 'undo' && f['only-active'] ? ', then clear Northside Trucking’s box and archive a batch with nobody active' : ''}.</p>
            <Product label="Relay · customers · as built, simulated">
              <ArchiveFlow direction={cycle.direction} features={toFlow(f)} activeRule={activeRule(cycle.direction, cycle.answer)} initialSelection={BATCH} />
            </Product>
          </Section>
        ) : null}
      </div>
    </div>
  );
}

/* ---------- 6. LEARN ---------- */

const sentence = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** The later run that reads the saved rule, or doesn't: Learn's, and the
    quick path's, where the rule is Adam's rather than the visitor's. */
export function LaterRun({ kept, mine = false, merge = null }: { kept: boolean; mine?: boolean; merge?: CaseCall | null }) {
  const whose = mine ? 'the' : 'your';
  return (
    <div className="cycle__later" data-kept={kept || undefined}>
      <p className="cycle__later-when">
        <Badge variant="outline">Later, simulated</Badge>
        An agent adds Merge duplicates to the customers screen. Merging removes records.
      </p>
      {!kept ? (
        <p className="cycle__later-then">
          <Badge icon="message-question">Asks again</Badge>
          <span>Without a saved rule, it builds what the new brief says, and {mine ? 'the designer answers' : 'you answer'} the same question again.</span>
        </p>
      ) : merge === 'limit' ? (
        <p className="cycle__later-then">
          <Badge tone="warning" icon="message-question">
            Asks, as the rule says
          </Badge>
          <span>It finds {whose} saved rule, reads that merging is outside it, and asks before it builds. It doesn’t stretch a rule written for archiving over a merge.</span>
        </p>
      ) : merge === 'revise' ? (
        <p className="cycle__later-then">
          <Badge tone="success" icon="check">
            Follows the revision
          </Badge>
          <span>It finds {whose} saved rule and shows which record survives before the press. The change cites the rule, so a reviewer can see where the behavior came from.</span>
        </p>
      ) : (
        <p className="cycle__later-then">
          <Badge tone="success" icon="check">
            Follows the rule
          </Badge>
          <span>
            It finds {whose} saved rule, builds to it, and doesn’t ask {mine ? 'the designer' : 'you'} again. The change cites the rule, so a reviewer can see where the behavior came from.
          </span>
        </p>
      )}
    </div>
  );
}

export function Learn() {
  const { cycle, cycleDo } = useStore();
  const outcome = outcomeOf(cycle);
  const build = buildOf(cycle);
  if (!outcome || !build || !cycle.direction || !cycle.answer) return <Needs stage="delegate" what="Nothing’s been built yet" />;
  const stop = stopOf(cycle.direction);
  const answer = stop.answers.find((a) => a.id === cycle.answer);
  const intent = outcome.handoff.intent;
  /* The checks that ran for real in this repository, against the screens the cycle renders, and the ones that are the simulated agent's report. */
  const real = build.verified.filter((v) => v.how.startsWith('npm'));
  const reported = build.verified.filter((v) => !real.includes(v));
  const cases = casesOf(cycle);
  const ready = challenged(cycle);

  return (
    <div className="cycle__work">
      <Move stage="learn" title="Save this rule for the next agent?">
        <p className="cycle__move-lead">Your decision can guide the next agent, but only if you save it as a rule. The agent doesn’t learn from your answer on its own.</p>
        <blockquote className="cycle__rule">{outcome.rule.text}</blockquote>
        <dl className="cycle__rule-facts">
          <div>
            <dt>Applies to</dt>
            <dd>Bulk actions that remove records, on customer screens</dd>
          </div>
          {outcome.rule.limits.length ? (
            <div>
              <dt>Doesn’t cover</dt>
              <dd>{sentence(listOf(outcome.rule.limits))}. There, the agent asks.</dd>
            </div>
          ) : null}
          <div>
            <dt>Carries</dt>
            <dd>Your reason, and the risk it accepts</dd>
          </div>
        </dl>
        {ready ? null : (
          <p className="cycle__from" role="status">
            Tried on {outcome.rule.tried} of {cases.length} cases. Make a call on each before you save it.
          </p>
        )}
        <Checkbox label="Save the rule for customer screens" checked={cycle.kept} disabled={!ready && !cycle.kept} onChange={(e) => cycleDo({ type: 'keep', on: e.currentTarget.checked })} />
        {cycle.kept ? <Consequence>Saved. Anyone can read it, and clearing the box revokes it. Revoking won’t change what was built.</Consequence> : null}
        {/* The cycle's one way out (since 2026-10-26, when the bar stopped
            offering the product's other places on the cycle): the two runs,
            for whoever wants to see the agent stop again, and the case
            study most readers came from. */}
        <h3 className="cycle__h3">Two more runs where the agent stops to ask</h3>
        <ul className="cycle__links" role="list">
          <li>
            <a href={href({ name: 'delegation' })}>A cancel link the checks can’t judge</a>
          </li>
          <li>
            <a href={href({ name: 'delegation', run: 'shared-table' })}>A fix in a table 40 screens share</a>
          </li>
          <li>
            <a href="https://adamhickey.com/lab/agent-review.html">How it was made, in the case study</a>
          </li>
        </ul>
      </Move>

      <div className="cycle__main">
        <Section title="Try the rule on three cases it wasn’t written from">
          <p className="cycle__lead">The rule came from one batch. For each case, keep the rule as written, revise it, or limit it so the next agent asks.</p>
          <ol className="cycle__cases" role="list">
            {cases.map((c) => {
              const call = cycle.challenge[c.id];
              return (
                <li key={c.id} className="cycle__case" data-case={c.id} data-called={call ?? undefined}>
                  <h3 className="cycle__h3">{c.name}</h3>
                  <p className="cycle__case-written">
                    <span className="cycle__case-label">As written</span>
                    <span>{c.asWritten}</span>
                  </p>
                  <div className="cycle__case-calls" role="group" aria-label={`Your call: ${c.name}`}>
                    {(Object.keys(CASE_CALL) as CaseCall[]).map((k) => (
                      <Button key={k} variant="secondary" data-call={k} aria-pressed={call === k} leadingIcon={call === k ? 'check' : undefined} onClick={() => cycleDo({ type: 'case', id: c.id, call: k })}>
                        {CASE_CALL[k]}
                      </Button>
                    ))}
                  </div>
                  {call ? <Consequence>{c.calls[call]}</Consequence> : null}
                </li>
              );
            })}
          </ol>
          <p className="cycle__from">
            A rule checked only on the case it came from can look better than it is. In{' '}
            <a className="cycle__cite" href="https://arxiv.org/abs/2612.27948">
              one 2026 study
            </a>
            , a rule cleared its own incident in 6 runs of 6 and changed nothing on a related task. That was one agent and one pair of tasks.
          </p>
        </Section>

        <Section title="Next time, the rule does the asking">
          <p className="cycle__lead">Today’s judgment becomes tomorrow’s orchestration, if you save it.</p>
          <LaterRun kept={cycle.kept} merge={cycle.challenge.merge} />
        </Section>

        <Section title="The handoff to engineering">
          <p className="cycle__lead">A working design to build from, not a shipped feature.</p>
          <h3 className="cycle__h3">Design intent</h3>
          <dl className="cycle__facts cycle__facts--record">
            <div>
              <dt>Problem</dt>
              <dd>{intent.problem}</dd>
            </div>
            <div>
              <dt>Outcome</dt>
              <dd>{intent.outcome}</dd>
            </div>
            <div>
              <dt>Pattern</dt>
              <dd>
                <strong>{intent.pattern}.</strong> {intent.why}
              </dd>
            </div>
            <div>
              <dt>Trade-off accepted</dt>
              <dd>{intent.tradeoff}</dd>
            </div>
            <div>
              <dt>The agent asked</dt>
              <dd>
                {stop.question} <strong>{answer?.name}.</strong>
              </dd>
            </div>
          </dl>

          <h3 className="cycle__h3">Verified in the prototype</h3>
          <ul className="cycle__checks" role="list">
            {real.map((v) => (
              <li key={v.says}>
                <TestStatus state={v.state} />
                <span>
                  {v.says} <span className="cycle__from">{v.how}, runs on every push to this repository</span>
                </span>
              </li>
            ))}
            {reported.map((v) => (
              <li key={v.says}>
                <TestStatus state={v.state} />
                <span>
                  {v.says} <span className="cycle__from">{v.state === 'inconclusive' ? 'Open' : 'The simulated agent’s report'}</span>
                </span>
              </li>
            ))}
          </ul>

          <h3 className="cycle__h3">Still needs production work</h3>
          <ul className="cycle__list" role="list">
            {outcome.handoff.production.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>

          <h3 className="cycle__h3">Who owns what</h3>
          <dl className="cycle__facts cycle__owners">
            {(Object.keys(OWNER) as Owner[]).map((o) => (
              <div key={o}>
                <dt>{OWNER[o].name}</dt>
                <dd>{OWNER[o].owns}</dd>
              </div>
            ))}
          </dl>
          <p className="cycle__from">Illustrative, not job boundaries. The checks take avoidable review off people’s desks; they don’t take the accountability.</p>
        </Section>

        <Section title="What isn’t known">
          <ul className="cycle__list cycle__list--open" role="list">
            {outcome.unknowns.map((u) => (
              <li key={u}>{u}</li>
            ))}
          </ul>
        </Section>

        <Section title="What to measure once it ships">
          <Table caption="Measures and the direction each should move" density="compact">
            <thead>
              <tr>
                <HeaderCell>Measure</HeaderCell>
                <HeaderCell>What would count as working</HeaderCell>
              </tr>
            </thead>
            <tbody>
              {outcome.measures.map((m) => (
                <Row key={m.what}>
                  <Cell rowHeader>{m.what}</Cell>
                  <Cell>{m.target}</Cell>
                </Row>
              ))}
            </tbody>
          </Table>
          <p className="cycle__from">Targets, not results. Nothing has shipped.</p>
        </Section>

        <div className="cycle__pair">
          <Section title="Research next">
            <ul className="cycle__list" role="list">
              {outcome.research.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </Section>
          <Section title="Change next time">
            <ul className="cycle__list" role="list">
              {outcome.nextTime.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </Section>
        </div>
      </div>
    </div>
  );
}
