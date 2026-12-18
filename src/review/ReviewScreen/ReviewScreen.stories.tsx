import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { ReviewScreen } from './ReviewScreen';
import { initialReview } from '../../data/review';

const meta = {
  title: 'Review/ReviewScreen',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The front door: one change from a coding agent, sorted by who has to look at it. Three changes went through on the checks, one is the designer’s decision, and two belong to someone else. Built from the cycle’s parts (Choice, the Product frame, ArchiveFlow, the rule’s three cases) and the system’s components. Its state is its own; it reads no cycle state and writes none.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Waiting: Story = {
  render: () => <ReviewScreen />,
  parameters: { docs: { description: { story: 'As it opens: nothing decided. The agent’s build stops a routine cleanup for a review with nobody active in it.' } } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('heading', { level: 1 })).toHaveTextContent('The agent changed bulk archive. What can go ahead?');
    await expect(canvas.getByText('0 of 3')).toBeVisible();
    await expect(canvas.getByRole('heading', { name: /Went through on the checks/ })).toBeVisible();
    await expect(canvas.queryByRole('button', { name: /Approve/ })).toBeNull();
    await userEvent.click(canvas.getByRole('button', { name: 'Archive' }));
    await expect(canvas.getByRole('button', { name: 'Archive 3 customers' })).toBeVisible();
    await expect(canvas.getByText('Archive behavior: no decision yet.')).toBeVisible();
  },
};

export const ConditionSet: Story = {
  render: () => <ReviewScreen />,
  parameters: { docs: { description: { story: 'Set a condition: the working screen becomes the conditional build, a routine cleanup archives in one press, and a rule is drafted.' } } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Choose Set a condition' }));
    await expect(canvas.getByText(/^Condition set\./)).toBeVisible();
    await expect(canvas.getByText('1 of 3')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Archive' }));
    await expect(canvas.getByRole('toolbar', { name: 'Last action' })).toHaveTextContent('3 of 8 customers archived.');
    await expect(canvas.getByText('A bulk action that removes records stops only when the batch holds a record at risk, and names those records.')).toBeVisible();
    await expect(canvas.getByText('A rule is drafted and not saved. The next agent won’t see it.')).toBeVisible();
  },
};

export const SentBack: Story = {
  render: () => <ReviewScreen initial={{ ...initialReview(), verdict: 'change' }} />,
  parameters: { docs: { description: { story: 'Request a change: the build without the review. Archive acts at once and offers Undo.' } } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('button', { name: 'Chosen Request a change' })).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(canvas.getByRole('button', { name: 'Archive' }));
    await expect(canvas.getByRole('button', { name: 'Undo' })).toBeVisible();
  },
};

export const Asked: Story = {
  render: () => <ReviewScreen initial={{ ...initialReview(), verdict: 'ask' }} />,
  parameters: { docs: { description: { story: 'Ask for more information: the agent answers from usage data, nothing is decided, and there is no rule to save.' } } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/1 in 14 archived customers was active/)).toBeVisible();
    await expect(canvas.queryByRole('checkbox', { name: /Save the rule/ })).toBeNull();
    await expect(canvas.getByText(/A question isn’t a decision/)).toBeVisible();
  },
};

export const HandedOn: Story = {
  render: () => <ReviewScreen />,
  parameters: { docs: { description: { story: 'The two changes that aren’t the designer’s: each can only be sent to its owner, and the summary says who it waits on.' } } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Send to Priya Raman' }));
    await expect(canvas.getByRole('button', { name: 'Sent for review' })).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(canvas.getByRole('button', { name: 'Ask Dana Whitfield' }));
    await expect(canvas.getByText('2 of 3')).toBeVisible();
    await expect(canvas.getByText(/Shared Table change sent to Priya Raman, design systems lead\./)).toBeVisible();
    await expect(canvas.getByText(/What counts as active: asked of Dana Whitfield/)).toBeVisible();
  },
};

export const RuleTried: Story = {
  render: () => <ReviewScreen initial={{ ...initialReview(), verdict: 'condition' }} />,
  parameters: { docs: { description: { story: 'The rule tried on its three cases: one revised, one limited, one left open. The rule gains a sentence and a limit, and saving it is never blocked.' } } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText('Try the rule on three cases it wasn’t written from'));
    const owing = within(canvasElement.querySelector('[data-case="owing"]') as HTMLElement);
    await userEvent.click(owing.getByRole('button', { name: 'Revise it' }));
    const merge = within(canvasElement.querySelector('[data-case="merge"]') as HTMLElement);
    await userEvent.click(merge.getByRole('button', { name: 'Limit its scope' }));
    const closing = within(canvasElement.querySelector('[data-case="closing"]') as HTMLElement);
    await userEvent.click(closing.getByRole('button', { name: 'Ask for more' }));
    await expect(canvas.getByText(/A record that owes money is named before the press\.$/)).toBeVisible();
    await expect(canvas.getByText('Merging records. There, the agent asks.')).toBeVisible();
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Save the rule for customer screens (simulated)' }));
    await expect(canvas.getByText('Rule saved for the next agent, tried on 3 of 3 cases.')).toBeVisible();
    await expect(canvas.getByText(/^Left open: An active customer in the batch asked to close its account\.$/)).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Start over' }));
    await expect(canvas.getByText('0 of 3')).toBeVisible();
  },
};
