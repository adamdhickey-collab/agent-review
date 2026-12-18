import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import type { ReactNode } from 'react';
import { StoreProvider } from '../../app/store';
import { initialCycle, reduceCycle, type CycleAction, type CycleState } from '../../data/cycle';
import { CycleScreen } from './CycleScreen';

/* Each story opens a stage on a point in the cycle, reached by playing
   actions through the same reducer the app uses, so a story can't show a
   state the app can't reach. The play functions hold the causal chain: a
   choice in one stage changes what a later stage shows. */

function play(...actions: CycleAction[]): CycleState {
  return actions.reduce(reduceCycle, initialCycle());
}

function inStore(state: CycleState) {
  return (Story: () => ReactNode) => (
    <StoreProvider cycle={state}>
      <Story />
    </StoreProvider>
  );
}

/* Since 2026-10-26 a stage opens once every stage before it is decided, so
   a story of a later stage plays the earlier moves first: Explore is
   decided once each direction has been tried. */
const framed = play({ type: 'read', call: 'correct' }, { type: 'prioritize', priority: 'recovery' });
const TRIED: CycleAction[] = [
  { type: 'try', direction: 'undo', event: 'archived' },
  { type: 'try', direction: 'confirm', event: 'archived' },
  { type: 'try', direction: 'review', event: 'archived' },
];
const explored = TRIED.reduce(reduceCycle, framed);
/* The case study's path since 2026-11-02: the agent's review, kept, with
   the condition that it stops only for a batch with an active customer. */
const chosen = reduceCycle(reduceCycle(explored, { type: 'choose', direction: 'review' }), { type: 'stop', when: 'active' });
const sent = reduceCycle(chosen, { type: 'delegate' });
const built = reduceCycle(sent, { type: 'answer', answer: 'inline' });

const meta = {
  title: 'Review/CycleScreen',
  component: CycleScreen,
  parameters: {
    layout: 'fullscreen',
    a11y: { test: 'error' },
    docs: {
      description: {
        component:
          'The design cycle: one feature, archiving customers in Relay, from the evidence to what to measure, in six stages. Each says what the designer does and what the agent does, and asks for one choice a later stage reads: whether archiving really deletes data, whether speed or safety comes first, which of three working directions to build and what it must do, the agent’s one question, and whether to save a rule for the next agent. Simulated: data/cycle.ts plays it back through one reducer.',
      },
    },
  },
} satisfies Meta<typeof CycleScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Discover: Story = {
  args: { stage: 'discover' },
  decorators: [inStore(initialCycle())],
  parameters: { docs: { description: { story: 'The first stage and the front door (but for 2026-11-22, when a start screen stood in front of it; the experiment’s findings moved to About the experiment that day and stayed). One line under the tour offers the three fixes and the decision to a reader short on time. The scenario in one line under the question, the evidence and the agent’s summary, each line marked observation, interpretation or assumption. Continue, in the move, waits for the move, and the rail links only the stages that are open; the foot offers only Back. Correcting the assumption changes the brief’s problem.' } } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('heading', { level: 1 })).toHaveTextContent('Something is wrong with archiving');
    await expect(canvasElement.querySelector('.cycle__setup')).toHaveTextContent('Orchestration is setting an agent up');
    await expect(canvas.queryByRole('region', { name: 'What the experiment showed' })).toBeNull();
    await expect(canvas.getByRole('link', { name: 'Compare the three fixes' })).toHaveAttribute('href', '#/compare');
    await expect(canvas.getByRole('link', { name: 'see the decision Adam made' })).toHaveAttribute('href', '#/decision');
    await expect(canvas.queryByRole('button', { name: /Continue to/ })).toBeNull();
    await expect(canvas.queryByRole('link', { name: /Next/ })).toBeNull();
    await expect(canvasElement.querySelector('.cycle__pager')).toBeNull();
    await expect(canvas.queryByRole('link', { name: /Define/ })).toBeNull();
    await userEvent.click(canvas.getByRole('button', { name: 'Choose Correct the summary' }));
    await expect(canvas.getByRole('button', { name: 'Continue to Define' })).toBeVisible();
    await expect(canvas.queryByRole('link', { name: /Next/ })).toBeNull();
    await expect(canvas.getByRole('link', { name: 'Define' })).toBeVisible();
    await expect(canvasElement.querySelector('.cycle__consequence')).toHaveTextContent('Nobody can see or restore an archived customer.');
    const fixed = canvasElement.querySelector('.cycle__reading[data-corrected]')!;
    await expect(fixed).toHaveTextContent('Corrected');
    await expect(fixed.querySelector('del')).toHaveTextContent('Archiving deletes customer data');
    await expect(fixed.querySelector('.cycle__reading-fix')).toHaveTextContent('Relay keeps archived customers for 90 days.');
    await expect(fixed.querySelector('.cycle__reading-from')).toHaveTextContent('Engineering note, engineering');
    await expect(canvasElement.querySelectorAll('.cycle__dots i[data-on]')).toHaveLength(7);
    await expect(canvasElement.querySelectorAll('.cycle__ev-quote')).toHaveLength(3);
    await userEvent.click(canvas.getByRole('button', { name: 'Choose Keep the summary' }));
    await expect(canvasElement.querySelector('.cycle__consequence')).toHaveTextContent('Archiving deletes customer data for good');
    await expect(canvasElement.querySelector('.cycle__reading[data-corrected]')).toBeNull();
    await expect(canvasElement.querySelector('.cycle__reading[data-disputed]')).toHaveTextContent('Assumption');
  },
};

export const Define: Story = {
  args: { stage: 'define' },
  decorators: [inStore(play({ type: 'read', call: 'correct' }))],
  parameters: { docs: { description: { story: 'The brief. The priority sets two success criteria and the direction the agent will recommend.' } } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole('region', { name: 'What the experiment showed' })).toBeNull();
    await userEvent.click(canvas.getByRole('button', { name: 'Choose Speed comes first' }));
    await expect(canvasElement.querySelector('.cycle__brief')).toHaveTextContent('Archiving a page of churned customers takes two presses.');
    await expect(canvasElement.querySelector('.cycle__consequence')).toHaveTextContent('Archive now, undo after');
    await userEvent.click(canvas.getByRole('button', { name: 'Choose Safety comes first' }));
    await expect(canvasElement.querySelector('.cycle__brief')).toHaveTextContent('No active customer is archived without being named first.');
    await expect(canvasElement.querySelector('.cycle__consequence')).toHaveTextContent('Review batch, then archive');
    const added = canvasElement.querySelectorAll('.cycle__added');
    await expect(added).toHaveLength(2);
    await expect(added[0]).toHaveTextContent('Your priority');
  },
};

export const Explore: Story = {
  args: { stage: 'explore' },
  decorators: [inStore(framed)],
  parameters: {
    a11y: { test: 'error' },
    docs: {
      description: {
        story:
          'Three working directions, a tab each, and the comparison. Each opens with the same batch selected, and the move carries one press at a time: its button presses the screen’s next control, which is marked in the screen, so the question a direction asks is answered from the same place Archive was pressed. Once a direction is tried the move says what it showed and offers the next one.',
      },
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const mark = canvasElement.querySelector<HTMLElement>('.cycle__next-mark')!;
    await expect(mark).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Press Archive' }));
    await expect(canvasElement.querySelector('.cycle__tries li[data-done]')).toHaveTextContent('with no warning');
    await expect(mark).not.toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: /^Try direction 2/ }));
    await expect(canvasElement.querySelector('.cycle__direction-does')).toHaveTextContent('Archive asks first');
    await expect(canvas.getByText('3 of 12 customers selected')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Press Archive' }));
    await expect(canvasElement.querySelector('.cycle__consequence')).toHaveTextContent('Relay asks before archiving');
    await expect(mark).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Press Archive 3 customers' }));
    await expect(canvasElement.querySelectorAll('.cycle__tries li[data-done]')).toHaveLength(2);
    await expect(canvas.getByRole('button', { name: /^Try direction 3/ })).toBeVisible();
  },
};

export const ExploreAllTried: Story = {
  args: { stage: 'explore' },
  decorators: [inStore(explored)],
  parameters: { docs: { description: { story: 'All three directions tried: each says what it showed, and Continue opens Evaluate.' } } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvasElement.querySelectorAll('.cycle__tries li[data-done]')).toHaveLength(3);
    await expect(canvasElement.querySelector('.cycle__consequence')).toHaveTextContent('You’ve tried all three directions.');
    await expect(canvas.getByRole('button', { name: 'Continue to Evaluate' })).toBeVisible();
  },
};

export const Evaluate: Story = {
  args: { stage: 'evaluate' },
  decorators: [inStore(explored)],
  parameters: { docs: { description: { story: 'The findings, each with its source, and the choice of direction. A direction that stops asks a second question, when it should stop: the agent recommends every batch, because it read the brief. Answering “Only when someone’s active” renames the build, and the batch table shows a routine cleanup archiving in one press.' } } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvasElement.querySelector('.cycle__move-lead')).toHaveTextContent('The agent recommends Review batch, then archive');
    await userEvent.click(canvas.getByRole('button', { name: 'Choose Review batch, then archive' }));
    await expect(canvas.getAllByText('Review batch, then archive does this already.')).toHaveLength(2);
    await expect(canvas.getByRole('heading', { name: 'When should it review?' })).toBeVisible();
    await expect(canvasElement.querySelectorAll('.cycle__finding .cycle__dots')).toHaveLength(2);
    await expect(canvas.getByText('Your move asks when it should review.')).toBeVisible();
    await expect(canvas.queryByRole('button', { name: 'Continue to Delegate' })).toBeNull();
    await expect(canvas.getByRole('row', { name: /A routine cleanup/ })).toHaveTextContent('Opens the review, with nothing in it to check.');
    await userEvent.click(canvas.getByRole('button', { name: 'Choose Only when someone’s active' }));
    await expect(canvas.getByRole('row', { name: /A routine cleanup/ })).toHaveTextContent('Archives in one press. Undo until the next action.');
    await expect(canvas.getByRole('row', { name: /The story’s three/ })).toHaveTextContent('Opens the review, with a box to keep Northside Trucking.');
    await expect(canvasElement.querySelector('.cycle__consequence')).toHaveTextContent('The agent will build “Review only when someone’s active” with 3 requirements.');
    await expect(canvasElement.querySelector('.cycle__consequence')).not.toHaveTextContent('against');
    await expect(canvas.getByRole('button', { name: 'Continue to Delegate' })).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Choose Archive now, undo after' }));
    await expect(canvas.queryByRole('heading', { name: /When should it/ })).toBeNull();
    await expect(canvas.getByText('Archive now, undo after does this already.')).toBeVisible();
    await expect(canvasElement.querySelector('.cycle__consequence')).toHaveTextContent('You went against the agent’s recommendation');
  },
};

export const DelegateReady: Story = {
  args: { stage: 'delegate' },
  decorators: [inStore(chosen)],
  parameters: { docs: { description: { story: 'The brief written from the choices, ready to send: the build, the reason, the requirement added in Evaluate, and the boundaries.' } } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvasElement.querySelector('.cycle__brief')).toHaveTextContent('Review only when someone’s active.');
    await expect(canvasElement.querySelector('.cycle__brief')).toHaveTextContent('Stop only for a batch with an active customer. A batch with none archives in one press, with Undo.');
    await userEvent.click(canvas.getByRole('button', { name: 'Send the brief' }));
    await expect(canvas.getByRole('heading', { level: 2, name: /Build the review panel from existing parts/ })).toBeVisible();
    /* The stop says whose decision it is, and the guide says what the agent built from and where the system ran out. */
    await expect(canvasElement.querySelector('.cycle__move-kind')).toHaveTextContent('Decides: Design systems lead');
    await userEvent.click(canvas.getByText('What guides the agent'));
    await expect(canvasElement.querySelector('.cycle__guide')).toHaveTextContent('npm run lint:tokens');
    await expect(canvasElement.querySelector('.cycle__guide')).toHaveTextContent('Rule 10 says a new component needs a written reason');
    await expect(canvasElement.querySelector('.cycle__guide')).toHaveTextContent('A check settles a violation');
  },
};

export const DelegateAsBuilt: Story = {
  args: { stage: 'delegate' },
  decorators: [inStore(built)],
  parameters: { docs: { description: { story: 'The build with the agent’s stop answered. The story’s three hold Northside Trucking, active, so Archive opens the review with it flagged.' } } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Archive' }));
    await expect(canvas.getByRole('heading', { name: 'Review 3 customers before archiving' })).toBeVisible();
  },
};

export const DelegateStopsDifferently: Story = {
  args: { stage: 'delegate' },
  decorators: [inStore(reduceCycle(reduceCycle(reduceCycle(explored, { type: 'choose', direction: 'confirm' }), { type: 'stop', when: 'every' }), { type: 'delegate' }))],
  parameters: { a11y: { test: 'error' }, docs: { description: { story: 'A different direction, a different stop: Confirm asks a question of meaning, who counts as active, and the answer changes who the built screen names.' } } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Needs judgment')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Choose Active in the last week' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Archive' }));
    await expect(canvasElement.querySelector('.archive-flow__question')).toHaveTextContent('Alder & Finch');
  },
};

export const AStageNotOpenYet: Story = {
  args: { stage: 'delegate' },
  decorators: [inStore(framed)],
  parameters: { docs: { description: { story: 'An address further on than the reader has come: the stage’s question, and a way to the first stage still open, here Explore. The rail links Explore and the two before it, and nothing after.' } } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Start with Explore')).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Go to Explore' })).toBeVisible();
    await expect(canvas.queryByRole('link', { name: /Evaluate/ })).toBeNull();
    await expect(canvas.queryByRole('link', { name: /Next/ })).toBeNull();
  },
};

export const Learn: Story = {
  args: { stage: 'learn' },
  decorators: [inStore(built)],
  parameters: { docs: { description: { story: 'The handoff to engineering (the design intent, what was verified in the prototype and what only the simulated agent reports, the production work still to do, and who owns what), what is unknown, what to measure, and the rule to save: tried first on three cases it wasn’t written from (keep, revise, or limit each), then saved, with a later run that follows it, or asks where the rule says it stops. With no Archived view required, the unknowns say restoring is still a support ticket; with the review stopping only for an active customer, what to measure is how often it appears and whether people read it.' } } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvasElement.querySelector('.cycle__facts--record')).toHaveTextContent('Review only when someone’s active.');
    await expect(canvasElement.querySelector('.cycle__list--open')).toHaveTextContent('Restoring is still a support ticket.');
    await expect(canvasElement.querySelector('.cycle__list--open')).toHaveTextContent('Whether people read the review when it does appear');
    await expect(canvas.getByRole('rowheader', { name: 'How often the review appears' })).toBeVisible();
    await expect(canvas.getByRole('rowheader', { name: 'Reviews pressed straight through' })).toBeVisible();
    await expect(canvasElement.querySelector('.cycle__rule')).toHaveTextContent('stops only when the batch holds a record at risk, and names those records');
    /* The handoff: the real checks apart from the simulated agent's report, and the production work nobody has done. */
    await expect(canvas.getAllByText(/runs on every push to this repository/)).toHaveLength(2);
    await expect(canvas.getAllByText('The simulated agent’s report').length).toBeGreaterThan(0);
    await expect(canvas.getByText('Engineering review and acceptance before it ships.')).toBeVisible();
    await expect(canvas.getByText('Design systems lead')).toBeVisible();
    /* The rule is tried on three cases before it can be saved: a revision is a sentence it gains, a limit is where the next agent asks. */
    const save = canvas.getByRole('checkbox', { name: /Save the rule/ });
    await expect(save).toBeDisabled();
    await expect(canvas.getByText(/Tried on 0 of 3 cases/)).toBeVisible();
    const call = (name: RegExp, pick: string) => userEvent.click(within(canvas.getByRole('group', { name })).getByRole('button', { name: pick }));
    await call(/owes an invoice/, 'Revise');
    await expect(canvasElement.querySelector('.cycle__rule')).toHaveTextContent('A record that owes money is named before the press.');
    await call(/asked to close/, 'Keep');
    await expect(save).toBeDisabled();
    await call(/merging duplicate/, 'Limit');
    await expect(canvasElement.querySelector('.cycle__rule-facts')).toHaveTextContent('Merging records. There, the agent asks.');
    await expect(canvasElement.querySelector('.cycle__list--open')).toHaveTextContent('Whether the rule holds on a case nobody listed.');
    /* The rule is followed later only once it is saved, and a later merge asks, because the rule says merging is outside it. */
    await expect(canvasElement.querySelector('.cycle__later')).toHaveTextContent('Asks again');
    await expect(save).toBeEnabled();
    await userEvent.click(save);
    await expect(canvasElement.querySelector('.cycle__later')).toHaveTextContent('Asks, as the rule says');
    await call(/merging duplicate/, 'Keep');
    await expect(canvasElement.querySelector('.cycle__later')).toHaveTextContent('Follows the rule');
    await expect(canvas.getByRole('link', { name: /Learn.*decided/ })).toBeVisible();
  },
};

export const LearnOnAWrongPremise: Story = {
  args: { stage: 'learn' },
  decorators: [inStore(play({ type: 'read', call: 'keep' }, { type: 'prioritize', priority: 'pace' }, ...TRIED, { type: 'choose', direction: 'undo' }, { type: 'delegate' }, { type: 'answer', answer: 'local' }))],
  parameters: { docs: { description: { story: 'Keeping the summary’s claim in Discover follows the work to the end: Learn says the brief rested on data loss the engineering note contradicts.' } } },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('.cycle__list--open')).toHaveTextContent('The brief assumed data loss');
  },
};

export const Dark: Story = {
  args: { stage: 'evaluate' },
  globals: { theme: 'dark' },
  decorators: [inStore(chosen)],
  parameters: { docs: { description: { story: 'A stage in the dark theme. Relay inside it stays light.' } } },
};
