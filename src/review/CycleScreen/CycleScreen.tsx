import { useState, type ReactNode } from 'react';
import { Badge, Button, Icon } from '../../components';
import { href } from '../../app/router';
import { useStore } from '../../app/store';
import { decided, firstOpen, STAGES, stageIndex, stageOf, type StageId } from '../../data/cycle';
import { useTour } from '../Tour/Tour';
import { TourFeature } from '../Tour/TourFeature';
import { Define, Delegate, Discover, Evaluate, Explore, Learn, Needs } from './stages';
import './CycleScreen.css';

/* THE DESIGN CYCLE (2026-10-25). One feature, archiving customers in Relay,
   followed through six stages, each its own address under "/cycle". The
   question the screen exists to answer is the one the delegated runs left
   open: if an agent can build the interface, what does the designer spend
   the day doing? So every stage says, before its content, what Adam does in
   it and what the agent does, and asks for one choice that a later stage
   reads (data/cycle.ts has the chain).

   The layout is the desk's idea at the size of a stage: the work itself
   large (the evidence, the brief, a working interface, the findings, the
   build, the outcome) and the person's move beside it, in a raised panel.
   The rail across the top is the stages, each marked done once its choice
   is made. Since 2026-10-26 the order is enforced, because it was not
   being followed: Next walked a reader through four stages without a
   choice, each saying what it would show once one was made, and then
   Delegate sent them back to Evaluate. Now a stage opens once every stage
   before it is decided. The rail links only those; the way on is Continue,
   in the move, which appears once the stage's call is made (since
   2026-10-28 the foot offers only Back: its own Next was a second button
   for the same step, and a reader asked why there were two); and an
   address further on than the reader has come shows the stage's question
   and sends them to the first open one.

   The cycle is the front door (since 2026-10-26), so Discover carries the
   scenario's setup in one line, under its question, where the start screen
   used to spend a page on it. Since 2026-11-02 that line also says what
   the agent does and that the cycle is a simplified simulation, so the
   six stages read as a demonstration of where a person decides, not as a
   method being claimed.

   Simulated, said once, in the head, beside the scenario's name, rather
   than on every card.

   WHAT THE EXPERIMENT SHOWED led Discover from 2026-11-21 to 2026-11-22.
   It is on About the experiment now (QuickScreen, "/about"). The start
   screen that took the front door that day came out on 2026-11-23, and
   Discover is the front door again, with one line of shortcuts under the
   tour to the three fixes and the decision. */

export function CycleScreen({ stage }: { stage: StageId }) {
  const { cycle, cycleDo } = useStore();
  const at = stageIndex(stage);
  const s = stageOf(stage);
  const prev = STAGES[at - 1];
  const open = firstOpen(cycle);
  const locked = at > open;
  const [resetting, setResetting] = useState(false);
  const tour = useTour();

  const body: Record<StageId, ReactNode> = {
    discover: <Discover />,
    define: <Define />,
    explore: <Explore />,
    evaluate: <Evaluate />,
    delegate: <Delegate />,
    learn: <Learn />,
  };

  return (
    <div className="cycle" data-stage={stage}>
      <header className="cycle__head">
        <div className="cycle__scenario">
          <Badge variant="quiet" icon="play">
            Simulated
          </Badge>
          <span>
            A product design cycle · <strong>Archiving customers without losing control</strong>
          </span>
          {resetting ? (
            <span className="cycle__reset" role="group" aria-label="Start over">
              <span>Clear every choice?</span>
              <Button size="compact" variant="ghost" onClick={() => setResetting(false)}>
                Keep them
              </Button>
              <Button
                size="compact"
                variant="danger"
                autoFocus
                onClick={() => {
                  cycleDo({ type: 'reset' });
                  setResetting(false);
                  location.hash = href({ name: 'cycle', stage: 'discover' });
                }}
              >
                Start over
              </Button>
            </span>
          ) : (
            <span className="cycle__reset-open">
              {tour.available && !tour.active && stage !== 'discover' ? (
                <Button size="compact" variant="ghost" leadingIcon="play" onClick={tour.start}>
                  Watch the tour
                </Button>
              ) : null}
              <Button size="compact" variant="ghost" leadingIcon="undo" onClick={() => setResetting(true)}>
                Start over
              </Button>
            </span>
          )}
        </div>
        <nav className="cycle__rail" aria-label="Stages">
          <ol role="list">
            {STAGES.map((st, i) => {
              const made = decided(cycle, st.id);
              const inner = (
                <>
                  <span className="cycle__rail-num" aria-hidden="true">
                    {made ? <Icon name="check" size={12} /> : i + 1}
                  </span>
                  <span className="cycle__rail-name">{st.name}</span>
                  {made ? <span className="visually-hidden">, decided</span> : null}
                </>
              );
              return (
                <li key={st.id}>
                  {i > open ? (
                    <span className="cycle__rail-locked" aria-disabled="true">
                      {inner}
                      <span className="visually-hidden">, opens after {STAGES[open].name}</span>
                    </span>
                  ) : (
                    <a href={href({ name: 'cycle', stage: st.id })} aria-current={st.id === stage ? 'step' : undefined} data-done={made || undefined}>
                      {inner}
                    </a>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>
      </header>

      <div className="cycle__intro">
        <p className="cycle__step">
          Stage {at + 1} of {STAGES.length} · {s.name}
        </p>
        <h1 className="cycle__title" tabIndex={-1}>
          {s.question}
        </h1>
        {stage === 'discover' ? (
          <p className="cycle__setup">
            Orchestration is setting an agent up: its evidence, its brief, and its rules. Judgment is the call it can’t make. Here you do both, as Adam, a product
            designer taking one Relay feature from support ticket to finished build. It’s a simplified simulation, about three minutes.
          </p>
        ) : null}
        {/* The other way through (since 2026-11-18): the tour plays these six
            stages by pressing their own controls, for a reader who came to
            watch. Not offered where there is no tour to play, a story of
            this screen alone, or while one is playing. */}
        {stage === 'discover' && tour.available && !tour.active ? (
          <TourFeature onStart={tour.start} />
        ) : null}
        {/* The short way (since 2026-11-23, when the start screen came out
            of the front door): the three working fixes and Adam's decision,
            each one screen, for a reader who won't play six stages. */}
        {stage === 'discover' ? (
          <p className="cycle__shortcuts">
            Short on time? <a href={href({ name: 'compare' })}>Compare the three fixes</a>, <a href={href({ name: 'decision' })}>see the decision Adam made</a>, or <a href={href({ name: 'review' })}>review the agent&rsquo;s change</a>.
          </p>
        ) : null}
        <dl className="cycle__roles">
          <div className="cycle__role">
            <dt>
              <Icon name="user" size={14} />
              Adam, the designer
            </dt>
            <dd>{s.designer}</dd>
          </div>
          <div className="cycle__role">
            <dt>
              <Icon name="bot" size={14} />
              The agent
            </dt>
            <dd>{s.agent}</dd>
          </div>
        </dl>
      </div>

      {locked ? <Needs stage={STAGES[open].id} what={`Start with ${STAGES[open].name}`} description="Each stage opens after you decide the stage before it." /> : body[stage]}

      {prev && at - 1 <= open ? (
        <nav className="cycle__pager" aria-label="Stage">
          <a className="cycle__pager-link" href={href({ name: 'cycle', stage: prev.id })}>
            <Icon name="arrow-left" size={14} />
            <span>
              <span className="cycle__pager-dir">Back</span> {prev.name}
            </span>
          </a>
        </nav>
      ) : null}
    </div>
  );
}
