# Agent Review, the project document

A running record: decisions, architecture, the component inventory, the
tokens, open questions, discoveries and what was deferred on purpose. The
README is for someone using the repository. This file is for someone asking
why it is shaped the way it is.

Started 2026-10-01. The case study at adamhickey.com/lab/agent-review.html is
written from this file, not the other way round.

## The question

If coding agents can write production UI, how does a product team make sure
those agents inherit the design decisions the team has already made, and how
does a person review what comes back before it ships?

Agent Review is the product that answers the second half. The component
system, the tokens, the Storybook and the agent-readable rules in this
repository answer the first half, and the experiment in `docs/experiment/`
is the two halves meeting.

Since 2026-10-03 there is a second question, and it is the one the product
now opens on (see "The second iteration" below): how does someone hand an
agent more of the work, and still know what it did, where its authority
ends, and which decisions are still theirs?

## Where it lives, and why not inside the site

adamhickey.com is thirty pages of hand-written HTML with no framework and no
build step, deployed by tarring the repository root, and held by ten checks
that walk every `.html` and `.css` file in the tree and measure the rendered
page: every color against a contrast floor, every type size against fourteen
steps, every card edge, every reachable state. That arrangement is the
site's whole argument and the subject of its own case study.

A React application and a Storybook cannot be dropped into that tree:

- Pages deploys the root as-is, so built output would have to be committed,
  and the checks would then walk Storybook's own UI (its sizes are not on
  the site's scale, its colors are not the site's palette) and fail by
  design, or be taught to look away from a directory, which is the exact
  shape of failure the site's CLAUDE.md spends pages warning about.
- The claim "no framework and no build step" is registered in the site's
  `counts.mjs` and asserted on four pages. It stays true only if the
  framework stays out of the tree.
- The site already has the precedent: Lucy Learns and Door County Found are
  products in their own repositories with their own deploys, and the site
  links to them and embeds one at a phone's width.

So this is its own public repository, `adamdhickey-collab/agent-review`,
deployed by its own workflow to GitHub Pages:

| Artifact | Where |
| --- | --- |
| The working product | https://adamdhickey-collab.github.io/agent-review/ |
| The public Storybook | https://adamdhickey-collab.github.io/agent-review/storybook/ |
| The source, the rules, the experiment | https://github.com/adamdhickey-collab/agent-review |
| The case study | https://adamhickey.com/lab/agent-review.html |
| The new portfolio area | https://adamhickey.com/lab/ |

The site gets two static pages in its own idiom (the lab index and the case
study), a band on the homepage, and the bookkeeping a new page costs there
(sitemap, Open Graph card, `llms.txt`, README family table, the registered
counts). Nothing in the site's build or check arrangement changes.

## Stack, and what was left out

| Chosen | Why |
| --- | --- |
| React 19, TypeScript, Vite 8 | What the project is about; Vite because nothing in the site suggested otherwise and it is what Storybook's React framework builds on |
| Storybook 10 with addon-docs, addon-a11y, addon-vitest, addon-mcp | The system's states inspectable, accessibility measured per story, stories run as tests, and the Storybook readable by an agent over MCP |
| Vitest in a real Chromium through Playwright | The story tests and a11y checks run in a browser, not jsdom |
| Playwright test | Visual baselines for the review scenario, and the viewport check |
| Plain CSS with custom properties, one file per component | Tokens in a `.css` file are inspectable by anything, including the token lint; no CSS-in-JS, no utility framework |
| A hash router in forty lines | Three routes do not need a dependency |

Left out, on purpose: any component kit (the component model is the point),
Tailwind (the tokens would hide behind utility names), react-router,
state libraries, Chromatic (a visual-testing SaaS; the project is about the
mechanism, and this must not read as a Chromatic clone), Pencil (not
available in this environment; see Exploration), Cursor (the repository
should open well in it, and Claude Code stays the agent).

## Build sequence

1. The system: tokens, the primitives, the customer table the scenario is
   about, Storybook with meaningful states, a11y and story tests, a token
   lint, visual baselines. Commit as the clean state.
2. The rules an agent reads: `CLAUDE.md` and `skills/ui-quality/SKILL.md`.
3. The experiment: a fresh Claude Code session, with only the repository
   as context, asked to add bulk actions to the customer table. Its branch
   is kept verbatim. What it reused, where it drifted, what the validation
   caught, recorded in `docs/experiment/`.
4. The controlled regression: a second branch with the four drifts the
   workflow exists to catch (a local button treatment, an off-token value,
   a narrow-viewport overflow, a contrast regression), seeded by hand where
   the real run did not produce them, and labelled as such.
5. Agent Review itself: the queue, the change, the findings that reproduce
   themselves in the preview, component inspection, and the decision with
   a correction sent back.
6. What changed in the system afterwards: the component, the story, the
   rule, the test.
7. Deploy. Then the site: the lab index, the case study, the homepage band.

## Decisions

- **One system, not two.** The product under review (a customer table in a
  SaaS product) and Agent Review are built from the same component system
  and tokens, as an internal tool and a product at one company would be.
  That is what lets a finding say "Button / secondary / compact already
  covers this" and link to the real story.
- **The before and after are rendered, not pictured.** The preview renders
  the baseline customer table and the agent's version from code, so the
  narrow-viewport overflow is a real overflow at a real width and a
  reviewer can tab through both.
- **A finding reproduces itself.** Selecting a finding puts the preview in
  the state that shows it: the viewport width, the before/after side, the
  element outlined. This is the information-architecture decision the
  exploration below arrives at.
- **Return to agent is a composed message, not a free text box.** The
  reviewer picks findings; each contributes a precise, rule-referenced
  instruction; the reviewer edits the result. Human judgment directing the
  agent, in a form the agent can act on.
- **The validation is real where it can be.** Token lint, a11y, the
  viewport check and the visual baselines run in this repository and their
  output is what the scenario data reports. Where a number in the product
  is invented, this file says so.
- **A decision is made looking at what it changes (Preview Studio,
  2026-10-11).** The delegated work's decisions are a workspace: the
  interface the decision changes, rendered large on the left with the
  element marked, and the decision in an inspector on the right, one at a
  time. Selecting a direction previews it, labelled proposed and not
  applied; Apply goes through the reducer as every answer always has. The
  preview draws the element with the change's own declarations (its
  `before` values, or a direction's `after`), so the red it shows is the
  red the code draws, and the review's teal is only ever the annotation
  around it. The palette, the appearance control (Light, Dark, System) and
  the layout's rules are in [docs/preview-studio](docs/preview-studio/).
- **On a laptop the workspace is a desk (2026-10-24).** The workspace read
  as a page: an account, a line of steps that only ringed a box, the
  interface, and a decision panel that ran past the window, so the question
  and Apply were never on screen together. From 76rem it is a desk the
  height of the window in three columns that scroll on their own: a queue of
  what needs the person and what is done, the interface, and the decision
  under a band in the one solid ground the light scheme has. The steps are
  the panel's pages (Compare: what the agent found and why it asks; Choose:
  the directions; Preview: the interface proposed and the plan; Apply: the
  reason and Apply), with Back and Next always in view. It came from a
  mockup of two directions built on Mobbin references (a docked decision
  panel with its actions pinned, as in Deel, Aboard and Airwallex; steps
  that change the content, as in incident.io and HubSpot). Under 76rem the
  workspace is as it was. Five tokens came with it: `--color-band`,
  `--color-band-raised`, `--color-text-on-band`,
  `--color-text-on-band-muted` and `--color-text-on-warning-solid`.
- **Who you are is a demo role, and the case study is a project link.**
  Since 2026-11-08 the bar says "Demo role" over the name where it had
  said "Signed in as Adam Hickey", and "Case study" leads the project
  links, in the same tab, so the way back to the narrative is in the bar
  rather than only where the cycle ends. An outside review of the case
  study that day read the sign-in as entering someone's account, and found
  the return late. The same review read "People see the question every
  time and stop reading it" as a finding the experiment never made; the
  confirm direction's cost now says it is likely, which is what it is.

## The second iteration: delegation (2026-10-03)

The first version is built around what agents could not do in that
experiment: tell an intentional choice from a mistake, so a person reviews
every change. That is a limit of the moment, not a fact about the work. As
agents get better more of those calls should be automatic, and a queue that
asks for a review of each one turns that progress into busywork. So the
design question changed: how can someone delegate more, and still
understand the results, the boundaries, and the decisions that still need
them? Human attention is the cost being spent, and fewer required reviews
is the goal, provided nothing important is hidden to get there.

The front door (`#/`) is now **delegated work**: one run, Claude Code moving
Relay's billing screens onto the design system (the token layer until
2026-10-21, when the run's decision changed; THE QUIET CANCEL, below). The
review queue the experiment was built around is unchanged at `#/queue`.
Since 2026-10-23 a start screen stands at `#/` in front of it, and the run
is at `#/runs/billing` (A START SCREEN, below).

**The run is simulated, and labelled so on the screen.** Unlike rv-2041 and
rv-2042, nothing in it was run: the billing screens, the times, the commits
and the checks' figures are written to agree with each other
(`src/data/billing.ts`) and played back through one pure reducer
(`src/data/delegation.ts`), so the same presses always end in the same
place. Nothing learns. The tokens are real, and so is the Button the
decision turns on, with its four variants and none that draws an action as
small gray text. (Until 2026-10-21 the facts it turned on were two pairs of
tokens with one value each, `--color-danger` and `--color-diff-remove-ink`
both `#b42318`, so either name passed every check; the entries below that
describe the two reds are the record of that decision.)

Decisions:

- **Results first.** The screen opens on an account, not a queue: what was
  done, how it was checked, what is unresolved, what needs the person, and
  whether the work stayed inside its boundaries. Every figure is counted
  from the records, and the stories assert that the records account for
  all 36 literals the lint reported.
- **Read at a glance (2026-10-04).** The account was four sentences and
  read like a paragraph; it is a bar now, the 36 literals by where they
  are (merged, asking, waiting), the three checks as badges with their
  counts, and a line each for what is unresolved and for scope. Each
  decision leads with its answers, as cards, and for a value whose meaning
  is in question each card shows the element as it would render if
  `--color-danger` were made louder later: one stays, one follows. What was
  found, the code and the evidence fold under the card. The completed work
  names its check columns once, marks only work not done on its own, and
  folds the routine swaps into one row. The line icons take a stroke for
  the size they are shown at, because one stroke scaled to 1px at 14px.
- **One red, two meanings, shown before it is named (2026-10-06).** The
  card used to say why the agent stopped in a sentence ("both answers are
  the same pixels, so every check passes either way"), and a reader who
  does not think in tokens read past it. A question about what a value
  means now shows the value beside its twin: "Payment failed", which the
  agent made `--color-danger` on its own because its meaning was never in
  doubt, and the plan change, in the same red, under the two names it
  could take. Under them, the three checks as they came back with each
  name in place, all passed (the record says it tried both), and one line:
  nothing failed, and no check can say what the red means. Each answer
  card then shows both elements as they would render if danger were made
  louder later: with the diff pair only the failure gets louder, with
  danger and success both do. The rule's preview also says what a rule is
  for: next time, a case that matches does not ask.
- **The meaning before the name (2026-10-06, later).** The card showed all
  of that and a reader still had to work out what the two answers stood
  for: a tile called the plan change "this change", the answers sat under
  a token's name ("If `--color-danger` is made louder later:"), and nothing
  said which answer kept the two meanings apart. Now each tile says what
  its red is before its token ("A failure", "A replaced value"); the line
  under the checks says they can't tell whether the two reds mean the same
  thing, and that this matters the next time the danger style changes; the
  answers sit under "Now imagine the failure style gets stronger." and one
  sentence on what each does; each answer names its choice ("Separate the
  meanings", "Keep the meanings coupled") over its outcome; and under its
  two specimens it says what each takes, "Payment failed → danger",
  "Starter → replaced value", with the token beside it as the detail. The
  tokens stay on the card for anyone who reads them; the story no longer
  needs them.
- **Two reds that look the same (2026-10-07).** The question had become
  "Is the old plan red because something failed, or because it was
  replaced?", which still made a reader diagnose a red before knowing what
  was being decided. Now every struck-through value asks the decision
  itself: "These two reds look the same. Should they mean the same thing?"
  The tiles are headed by meaning ("Replaced value", "Failure"), each says
  what its red means in a sentence, and each names its one token under
  that, quietly; the plan's tile no longer offers two. The checks sit
  under "Both approaches pass the automated checks.", followed by the line
  a person should take away, "So this isn't a testing problem. It's a
  meaning decision." The answers sit under "Should these meanings stay
  separate?" and "Imagine the danger style becomes stronger later.", are
  headed "Keep the meanings separate" and "Keep the meanings linked", and
  show each element beside what happens to it ("Failure changes",
  "Replacement stays the same"), with "Only the failure gets louder" and
  "Both get louder" last, as the summary. The lesson is not which variable
  to use: the agent found a semantic decision no check could safely make.
- **A trade-off, not a riddle (2026-10-09).** Every version above still had
  an obvious answer: two token names that drew the same pixels, one of them
  recommended, and nothing on the other side. A stop only a careless person
  could get wrong shows an agent asking permission, not a decision that
  needs a person. Now the agent proposes two defensible directions and both
  cost something. **Separate the meanings**: failures keep the red, and a
  replaced or removed value turns neutral with an icon and a "Replaced" (or
  "Removed") label. **Keep the red for now**: both stay red, the value gains
  the same label, and the design system carries a written exception until a
  neutral style has been tested. The agent recommends the first and says
  what it can't determine: whether the people who use the screen rely on the
  red to notice a change when it matters. That is scenario context it cannot
  check, so it is a question and never a finding; it also says what it
  inferred rather than checked (the red came over from the old billing
  app). Each direction is a card of one shape, what it does, how it would
  look, three benefits and three risks, and "Recommended" is a quiet label,
  not a louder card. Choosing marks a card and opens what the agent will do
  if it is applied, the person's reason (the agent's draft until they change
  it) and the rule box, with the other card still there to switch to;
  switching keeps what was typed for each and clears the rule box. **Request
  evidence** decides nothing: the agent lists where the red is used, what
  each direction would change, what depends on it, what it could not verify
  (there is no usage data or research in the repository, and it says so),
  and a way to find out, marked proposed and not run.
- **A decision leaves a record (2026-10-09).** Applying a direction is real
  work either way (a token mapping or an exception written down, a label,
  the checks re-run, a follow-up opened) and leaves a record where the card
  was: what the agent did, the person's reason and whether it is their words
  or the agent's draft, the trade-off they accepted, the risk that remains,
  the follow-up, and whether it became guidance. Nothing reads the record on
  its own: a later change follows a decision only through a rule the person
  made from it, the rule's "why" is the person's reason, and each change it
  settles names the decision in its history. The follow-up stays in the
  account's Unresolved until someone does it.
- **Three reasons to stop, not three tabs.** A problem the agent can solve
  with the evidence and permission it has (it named a token that does not
  exist; the lint and the visual check failed; it corrected the name) is
  fixed and recorded, and asks nobody. Missing or conflicting intent (which
  of two same-valued tokens a red means) is a narrow question with the
  evidence for each reading and a recommendation. A step past the
  delegation (a new token, which every screen and every later agent will
  reach for) asks for that one step. The first is a record in the completed
  work; the other two are the "Needs you" cards, told apart by a badge.
- **Confidence is not permission.** No card shows a confidence figure. What
  lets the agent act is a boundary, written in words, numbered, and cited
  wherever it stopped or acted.
- **Boundaries are sentences.** Seven, in three groups (does on its own,
  asks you first, outside this delegation), beside the work, each group a
  line with its mark and its count that opens to the sentences. Not a
  slider, not presets, not a policy editor.
- **An answer becomes a rule only when the person says so.** The box is
  unchecked by default. Checked, it shows the rule in words, what it does
  not cover, and what it would settle at once. A one-time answer stays one
  time: the four changes held behind the first question each ask again if
  it was answered once, and say why. A rule can be edited (what it covers)
  or revoked, each a second step; revoking stops it and leaves what it made,
  and says so. A scope decision offers no rule: allowing one step past a
  boundary is not moving the boundary.
- **A check's word is a fact about the code.** Every completed change says
  what each check established, and separately what no check could: a swap
  to the wrong one of two same-valued tokens passes everything. A check
  that ran and could not answer is `inconclusive`, a new state of
  TestStatus, and is never shown as passed.
- **Recovery is real in the model.** Every merged change can be reverted (a
  revert commit puts the literal back; the agent will not redo it) and
  restored, and its history keeps both. A line left as written offers
  nothing to revert, because nothing changed.
- **The quiet state is the result.** With nothing to decide, the "Needs
  you" section is not there and the account says "Nothing needs your
  attention." Nothing is invented to fill the space.

### A second run: the shared table (2026-10-07)

The billing run's decision is missing intent, and a reader could take the
product for a tool about token names. A second simulated run,
`#/runs/shared-table` (`src/data/table.ts`), is the other kind of stop: a
permission boundary. Claude Code is asked to fix a cramped customer table;
it makes two fixes on that screen on its own and stops at the third,
because the fix that fits is one line in the shared Table
(`--table-pad-y`, in `src/components/Table/Table.css`, which is real), and
forty screens draw it. Rule 9 of the UI rules is about exactly that file.
Relay's forty screens are written into the scenario, not built: only the
customer list exists here, and the strip says the run is simulated.

- **Two runs, one strip.** The strip that says this is a simulation names
  the run on screen and links to the other ("Two reds", now "Quiet cancel",
  and "Shared table").
  They are links, not a SegmentedControl, because each run is a place with
  an address; each keeps its own state, and Reset puts back the one shown.
- **The case for a permission decision.** The card says what the agent was
  asked and what it proposes, shows the change as a diff, who else it
  reaches (forty screens by area, every one named under a fold, and the
  Table's owner), what has been checked beside what has not (12 of the 40
  have a visual baseline; 28 have none; 5 hold the table in a panel of
  fixed height, known from their CSS rather than from looking), and the
  line "So this isn't a technical problem. It's a permission decision."
- **Three answers that end differently.** Fix this screen only: a local
  override, within the agent's authority, so it is an answer; only the
  customer list moves, and the account says the other 39 keep their rows
  and the owner has a note. Approve, this once: past the boundary for this
  change only; it merges with the visual check marked changed, not passed,
  and the 28 screens nobody has looked at listed as unresolved. Show me the
  40 screens: decides nothing, needs no second step, and the question comes
  back with what the agent found (35 only get taller rows, 5 cut off their
  last row), without that answer. Approving after that lists the 5 instead.
- **A rule has a scope, a reason and an owner.** Keeping the fix on the
  screen can become a rule scoped to the customer screens, written in its
  own words, so it can be revoked but not widened. Approving the shared
  change offers no rule, and says why: a standing permission to change a
  shared component is its owner's to give, and this doesn't ask her. Every
  rule, in either run, now shows where it applies and why beside what it
  doesn't cover and who made it.
- **The kinds are named as the case study names them.** The decision
  card's badge reads "Missing intent" or "Permission boundary" (it read
  "What a value means" and "Outside the delegation"). Routine work never
  reaches a card.
- **Three modes, one word each, and the decision as the centre
  (2026-10-09).** The three kinds of work are the three modes the product
  is built around, and the screen says them the same way everywhere now:
  the agent *proceeds on its own*; it stops for the person's *judgment*, a
  question of meaning or intent no check settles; or it stops for their
  *approval*, an action past what the delegation allows. The boundaries
  panel's three groups are "Proceeds on its own", "Asks for your judgment"
  and "Needs your approval"; a decision card's badge is its status, "Needs
  judgment" or "Needs approval", in the amber the account's bar gives what
  waits on the person (it was a gray label, "Missing intent"); and the
  account opens on one line that counts the run's changes by mode, with a
  fourth count, "settled by you", once there is one. Judgment and approval
  share the amber and are told apart by their marks and their words, a
  question and a lock, never by hue alone. On the two-reds card the three
  checks that passed with either token fold to one line, "All 3 automated
  checks passed, with either token.", with the results and what each
  established one press away: three green badges in a row were the
  loudest thing on a card whose point is that passing is not the answer.
  Where a card's answers differ in kind, each says what it means for the
  system beyond this change (within the agent's authority and able to
  become a rule; allowed once, with the boundary left where it is;
  deciding nothing yet). And after a decision, what stood in the card's
  place is a result rather than a gray line: a mark for what happened, the
  sentence, and "See your rule" when the answer made or used one. Nothing
  learns, still; a rule exists because a person made one.

What would tell whether this works, none of it tested yet:

- Can a person explain what they have delegated?
- Do they understand why the agent paused?
- Can they spot an automatic action that was wrong?
- Can they correct or revoke a standing rule?
- Does it cut interruptions without hiding a failure?

The sessions that would answer these are planned, not run, in
`docs/validation/README.md`: four or five people who supervise coding-agent
work, five tasks, and what result would change the design, decided before
any session. A second study in the same file puts the archive rule in
front of the people who would do the cleanup: account managers, three tasks,
one batch with an active customer in it.

THE FIRST MINUTE, 2026-10-12 (a hiring-manager review of the portfolio and
this prototype). Three changes to the workspace, and one fix:

- A "Start here" line over the workspace names the task in the order the
  screen asks for it (compare the two meanings, choose a direction, preview
  it, apply it) and follows the person through it; after the first decision
  it says "Next". It replaced the paragraph under "Which trade-off is
  acceptable?" that said the same thing.
- Each direction shows its main risk before anything is chosen, and folds
  the three benefits and three risks under it, one press away, so both
  directions and their buttons reach a laptop's window together once the
  workspace is at its top.
- The checks line sits under the directions instead of over them: it says
  the code is sound either way, which matters once the choice is in view.
- The account said "and none moved a pixel" after every decision, because
  the words were the run's: keep the red with a rule and it went on saying
  so while its own visual-baselines badge said 4 changed. The sentence is
  counted now from the same visual results the badge counts
  (`pixelsOf`, `pixelSentence` in data/delegation.ts), and the story
  OutcomeSummary/WhatTheScreenShows holds the two to each other on every
  path through the first decision.

THE QUIET CANCEL, 2026-10-21. Run 1's decision changed. The two reds were
a real question and a small one: the person's reason (support scans the
feed for red) was a fact anyone near support could have supplied, and
getting it wrong cost a mislabeled plan change. Two rounds of cold reads
(three personas, both orders, the portfolio's case study as the frame)
preferred this, 6 to 0 in the second round, once it was reworked so the
agent's recommendation was the faithful one and the person's call had an
end date:

- **The job** is now "onto the design system": the values onto tokens and
  the controls onto the system's components, nothing visibly different.
  Boundary 1 says both; 5 and 6 are what an element is for, and no token
  or component drawing it as it is; 7 is the token layer or how a shared
  component draws. 36 literals still: 26 merged on its own, 4 asking, 6
  waiting.
- **The decision.** "Cancel subscription" on Billing settings is a link
  built by hand, `#6a6a76` at `0.75rem` with 4px above and below, each
  exactly a token's value, where every other action is the Button. Rule 1
  of the skill says an action is a Button; a Button would make cancelling
  as easy to find as "Change plan". The agent recommends a quiet variant
  (rule 9: a new variant with a story, the others untouched) and says why
  ghost won't do; it can't determine whether cancel is quiet on purpose or
  who decides how easy it is to find. The other direction leaves the link as
  built under an exception ending Oct 15 and opens its own change, owned by
  product design, to make it a Button; growth counts cancellations before
  and after, and it ships either way. The checks pass with both, and
  neither moves a pixel. Alex chooses the second, and her reason in the
  stories and the case study adds the one thing the agent couldn't know: the
  gray link is a retention test from last year that nobody turned off.
- **The rule** covers "an action that ends or reduces a subscription"
  ("Downgrade plan" and "Remove seats" on the plan card); "Remove card",
  which removes something the customer set up, is close and outside it, and
  asks.
- **What the engine stopped knowing.** The rule's sentence is built from
  the cases it covers and the answer's own `where` and `does`
  (`RuleDraft`), what it excludes is the answer's, and a rule can be edited
  to cover the cases its run has (`patternsIn`), so nothing in
  data/delegation.ts names any run's subject any more. A direction that
  changes markup rather than declarations says so (`Option.draws`: a quiet
  Button, or the system's Button with a note that the preview shows its
  own change), and a twin can be on the same screen: the action beside it
  that the system's Button draws, marked dashed.
- **The preview** draws the screen's actions as the real Button, the link
  as built, the quiet variant as a Button stripped to the link's look
  (preview-only, `sketch__quiet`, never the Button's own), and holds the
  two to the same box: DecisionPreview/QuietVariant measures them.

284 stories still, every one passing; the nine visual baselines that show
the billing run or the run switch were re-recorded.

### A start screen (2026-10-23)

Rearranging the delegated work's first minute (#37) put the question first
and made Start here's steps take a person to what they name. It could not
say, before the person was in the workspace, what the workspace was for,
and the first screen still overwhelmed: a run bar, a job, an account, the
steps, a marked product and a decision, all at once, with nothing saying
which of it was the visitor's to do.

So `#/` is a start screen now (`src/review/StartScreen/`), and the billing
run moved to `#/runs/billing`, an address the router already read. The
screen asks for one press. It says the situation in the next screen's own
words ("A coding agent did most of the work. The rest needs you."), who the
person is in it and what the agent did, counted from the run as it starts,
and the four steps, read from the same function Start here reads
(`DelegationScreen/steps.ts`), each with a few words on what it means. Beside
them, where the workspace has two columns, a small drawing of the workspace
pins each step where it happens; it is hidden from a screen reader, which
hears its caption, and it is not drawn under 56rem, where the workspace is
one column. The product's name in the bar goes back to it. A run's own
address, `#/runs/billing` or `#/runs/shared-table`, goes straight to the
run: whoever has that link has chosen it.

Its first version ran about 190 words, most of the minute it promises spent
before the press. The same day it was cut to about half: the lead to three
short sentences (who you are, what you asked, what the agent made and left),
each step to the few words a person needs before pressing, and two closing
lines dropped, one that the map already shows (the steps run across the next
screen's top) and one that the Simulated badge already says (the run is a
sample). The title, the steps, the button and the map did not change.

## The third iteration: a design cycle (2026-10-25)

The two runs answer where an agent should stop. A review of the portfolio
found what they leave out: they make the designer look like someone who
comes by to approve what an agent built. If an agent can build the
interface, what does a senior designer spend eight hours doing? The
prototype didn't say.

So the front door is a design cycle (`#/cycle/<stage>`,
`src/review/CycleScreen/`, `src/data/cycle.ts`): one feature, archiving
customers in Relay without losing control of them, from the evidence to
what to measure, in six stages, each its own address. It is the archive
the experiment's runs both deferred (see Deferred on purpose: "An Archived
view and undo for the bulk archive"), so the scenario picks up where the
real experiment stopped.

- **The designer's work is the subject.** Each stage opens on its
  question and on two lines, what Alex does and what the agent does, and
  the designer's is in the reading ink and the accent. Agent Review proper
  (boundaries, a stop, a rule) appears in Delegate and Learn, as one part
  of the cycle and not the whole of it. It stays a focused tool: the cycle
  shows it inside a wider practice and does not pretend to be a research
  tool, a tracker or an analytics product.
- **One choice a stage, and each one is read later.** Discover: the
  agent's summary marks every line observation, interpretation or
  assumption, and one assumption (archiving deletes data) is contradicted
  by an engineering note; correcting or keeping it sets the brief's
  problem, and keeping it follows the work to Learn, which says part of
  the build solves a problem nobody has. Define: what wins when pace and
  safety pull apart; it sets two success criteria and the direction the
  agent recommends. Explore: three working directions (archive now and
  undo; confirm first, naming active customers; review the batch), tried
  on the case study's three (since 2026-11-08: Northside Trucking, active,
  with a trial and a churned customer; until then the first five rows,
  three of them active and one that can't be archived); what a person
  does in each is kept. Evaluate: findings from
  four sources (the evidence, simulated session notes, trying it, the
  checks), each able to become a requirement, and a direction with a
  reason, the agent's draft until the person writes their own. Delegate:
  the brief is written from all of it; the agent builds, says what each
  check established, and stops once, a different stop for each direction
  (approval for a new pattern, or judgment on what "active" means); the
  answer changes what is built, and the build is the working screen.
  Learn: what was decided, verified and still unknown, measures with
  targets and no results, research next, and a rule kept only if the
  person keeps it.
- **A choice upstream clears what was built on it.** A new direction or a
  new requirement un-sends the brief, so the screen never shows a build
  the current choices wouldn't produce (`reduceCycle`).
- **Order is enforced (since 2026-10-26; until then shown, not
  enforced).** A stage opens once every stage before it is decided. The
  rail links the open stages and marks a decided one; Next waits for the
  stage's move and says what it opens; an address further on shows the
  stage's question and sends the reader to the first open stage. The
  cycle is kept in sessionStorage, so a reload or a link back into the
  middle finds the choices; Start over clears it, as a second step.
- **The directions are working software.** `ArchiveFlow` is a new product
  screen rather than props on CustomerTable, whose history is frozen
  against the experiment's runs. It uses the Table, Toolbar, Button,
  Badge, Checkbox and SegmentedControl, and its stories run through axe.
  The review step is inline under the toolbar rather than a dialog,
  because the system has no panel and the scenario's own stop asks
  whether it should.
- **Simulated stays simulated.** The tickets, the usage signals, the
  session notes and the agent's build are written to agree with each
  other. The head of every stage says Simulated once; Evaluate says the
  session notes show what testing could turn up, not what it did; Learn
  says its targets are not results. Nothing here was researched, tested
  with anyone or shipped.

Tests: CycleScreen's stories hold the causal chain (a priority changes the
recommendation and the criteria, a direction changes the stop, an answer
changes who the built screen names, keeping the summary's claim reaches
Learn); `tests/cycle.spec.ts` does the cycle from the keyboard, reloads in
the middle, steps back and forward, and starts over; the phone check
covers three stages at four widths, and the visual baselines two.

### A guided cycle (2026-10-26)

A walk through the published cycle as a reader arriving from the case
study found three things that made it read as unscripted.

- **The start screen said it twice.** The case study's buttons both
  landed on it, and it asked the case study's own question and listed the
  six stages the case study had just walked through. So `#/` is the
  cycle's first stage now, and the start screen is gone; Discover carries
  the scenario in one line under its question (who you are, what the
  agent does, one call in each of six stages, about three minutes). The
  product's name goes to Discover.
- **Next ran ahead of the reader.** Pressed without a choice, it walked
  through four stages, each saying what it would show once one was made,
  and then Delegate sent the reader back to Evaluate. The way on waits
  now: Continue, in the move, appears once the stage's call is made, and
  so does the rail (above, Order is enforced). The foot's own Next, and
  the "Define opens after your move" note that held its place, came off
  on 2026-10-28: two buttons for one step, and a reader asked why.
- **Explore was a sandbox in a script.** "Select a few customers and
  archive them" across three tabs, with a checklist of four events per
  direction and a tally, left the reader to invent the task. Each
  direction opens with the batch selected now, so the move is one press,
  and the move lists the three directions in order: what each showed,
  once tried, in a sentence (`SHOWED` in `data/cycle.ts`, read off
  `ArchiveFlow`), and a button to the next one. The table stays working:
  a reader can change the selection or run a direction again.

Two smaller ones went with them. The move comes first in the markup, so
a keyboard and a screen reader meet the question before the material, as
an eye already did; on a wide screen CSS still puts it in the second
column. And on the cycle the bar drops the places (Delegated work,
Reviews) and the repository: most readers came from a case study for
three minutes, and a guided path keeps one way in and one way out. Learn
links the two runs and the case study.

Tests: `tests/start.spec.ts` went with the screen; `tests/cycle.spec.ts`
holds the front door, the gate (no Next before the move, one rail link on
a fresh Discover, a later address sending the reader back), and walks the
whole cycle from the keyboard, Explore's three directions included.
`tests/seed.ts` seeds the choices that open a later stage, for the phone
check and the visual baseline that start there.

### Explore, one press at a time (2026-10-28)

A reader stuck in Explore said where: after the move pressed Archive in
the second direction, it said "It's asking something. Finish it in the
screen", and the question's own button, a compact red one in the bar, or
under the review's list below the fold, was nowhere they thought to look.
The move's job on this stage is to be the one obvious place to press, and
it had handed that job to the screen halfway through.

Now `ArchiveFlow` says where it is (`onPhase`: the batch selected, the
question open, the review open, done) with the label of the one press
that moves it on, marks that control with `data-next`, and presses it on
`next()` through its ref. Explore reads all three. Until a direction is
tried, the move's primary is that press ("Press Archive", then "Press
Archive 3 customers"), with one line on what Relay did in between
(`ASKING` in `data/cycle.ts`); the screen's control is marked with the
preview's own mark (`mark.ts`, "Press this"), drawn in the frame above
the screen and in the ink, not the accent, for the preview's reason; and
each press brings what it opened into view. The screen stays working: a
box cleared in the review moves the label to "Press Archive 3
customers", and a selection cleared offers the batch again. Once tried,
the move offers the next direction by number, and after all three,
Continue.

### From a working design to the team around it (2026-11-20)

Read against Ralf Chille's account of Babbel's product designers working
in their SwiftUI repository with Claude Code ("We moved design into the
repo. The hard part wasn't the tooling.", November 2026). Most of what it
describes was already here: components and tokens an agent builds from,
rules that each name a check, a stop when the work reaches a shared
component, and a decision saved as a rule. What it added was the team
around the work, so four things changed and nothing was added to the six
stages:

- **What guides the agent.** Delegate's account of the build closes on a
  disclosure: the fifteen components the agent builds from, rule 2 followed
  to `npm run lint:tokens` and to the seventeen literals that check found on
  the seeded branch, where the system runs out for this direction (rule 12
  or rule 10), and the difference between a violation a check settles and
  a decision it can't.
- **Whose decision.** The agent's stop names its owner, the product
  designer for a question of meaning, the design systems lead for anything
  shared. The queue's Agent column (every row said Claude Code) is now
  Next decision: who moves the change and what they do. The roles are
  illustrative, and the queue says the simulated changes are not live
  branches.
- **A specification, not a shipped feature.** Learn opens with the
  handoff to engineering: the design intent, what was verified in the
  prototype, split between the checks that really run on every push here
  and what only the simulated agent reports, the production work nobody has
  done (endpoints, permissions, a server-side record, integration and
  performance testing, research, engineering acceptance), and who owns what.
- **Today's judgment, tomorrow's orchestration.** The saved rule shows its
  scope and what it carries, and a later, simulated run on the same screen
  either follows it without asking or asks again, depending only on whether
  the box is ticked. The model learns nothing from the answer by itself.

### The review in front (2026-12-18, not yet reviewed by Adam)

The front door (`#/`) is the change review, `ReviewScreen`. The design
cycle keeps every stage, its gate, and its tour at `#/cycle/discover`,
one link in.

- **Why.** Design Workbench now carries "how a designer decides what to
  build": working versions side by side, a decision, a brief. The cycle's
  Explore and Evaluate overlap with it. This product's own subject is
  what happens after the agent builds: what went through on the checks,
  what needs a person, and which person.
- **Sorted by who has to look.** Six changes in four groups: went through
  on the checks, needs the designer's decision, needs design system
  review, needs a business answer. The designer can act on one group and
  can only send the other two on.
- **Four answers, not a quiz.** Accept, send back, set a condition, or
  ask for more information. Each changes the working screen
  (`ArchiveFlow`) or holds the change, and none is marked right or wrong.
- **The rule has an owner and a way out.** Why, where it applies, where
  it doesn't, who owns it, how it was validated, and that it can be
  revoked. Trying it on three unseen cases is optional here; in Learn
  (#128) it is required before the rule is kept. The cases are #128's.
- **Real and simulated are marked apart.** Changes that happened in the
  recorded Claude Code experiment carry a badge. Priya Raman, Dana
  Whitfield, the sending, and the saving are simulated.
- **A tension to settle.** Adam twice turned down a start screen in front
  of the cycle (2026-11-18, 2026-11-23). This is a working review, not a
  summary, but it does move the cycle one link in. If he wants the cycle
  back in front, `router.ts` is the one place to change.

## Exploration: three information architectures

Pencil is not available here (no MCP server, no application), so the
exploration is three wireframes drawn in code under `docs/exploration/`,
with the tradeoffs written beside them.

- **A. Visual-diff-first.** The before/after fills the screen; findings are
  pins on it. Optimizes for the designer's first question (what does it
  look like now?). Weak on anything that is not visual: a token deviation
  or a missing story has nowhere to pin.
- **B. Validation-first.** A ranked list of findings is the spine; the
  preview opens on demand. Optimizes for triage and for the engineer's
  question (is this blocking?). Weak when the reviewer cannot see the
  consequence without leaving the list.
- **C. Component-first.** The affected components are the spine; each
  opens to its states, stories and findings. Optimizes for the design-system
  owner. Weak for a feature review, where the question is the feature and
  the components are incidental.

Chosen: B's spine with A's evidence always in view. The findings list is the
left column and the preview the right; selecting a finding reproduces it.
Component inspection is a detail inside a finding rather than a top-level
mode, because in this scenario the component question arises from a
finding, not before it.

## Architecture

```
src/
  tokens/            tokens.css, the single token layer; tokens.ts, its names, typed
  components/        the reusable system, one directory per component, with stories
  product/           the customer table under review: the baseline and the agent's version
  review/            Agent Review's own screens and composed components
  data/              the scenario: the change, the findings, the validation report;
                     the two delegated runs (billing.ts, table.ts) and the reducer they move by (delegation.ts)
  app/               the shell and the hash router
skills/ui-quality/   the rules an agent reads before touching UI
docs/exploration/    the three directions
docs/experiment/     the controlled experiment, as it happened
scripts/             the token lint and the findings collector
tests/               Playwright: visual baselines, the viewport check and where a screen arrives
```

## Component inventory

The system, `src/components/` (14):

| Component | For | Stories |
| --- | --- | --- |
| Icon | The inline icon set, decorative unless named: a line set with a stroke for each size it is shown at, and six status marks drawn solid on a 16 grid | 2, and IconButton's AllIcons |
| Button | The one button: primary, secondary, danger, ghost; default and compact; loading; disabled | 10 |
| IconButton | An icon-only button whose label is its name and its tooltip, on hover and on focus | 7 |
| Badge | A small label with a tone, never the only place a state is said; a large size for a badge read as content | 6 |
| StatusIndicator | A dot and a word; live pulses | 4 |
| TestStatus | A check's result: passed, changed, failed, running, skipped, inconclusive, each its own shape | 9 |
| Checkbox | A native checkbox with a drawn box; indeterminate is real | 7 |
| TextArea | A few lines of a person's own words: a visible label, the field, a hint read with it | 4 |
| SegmentedControl | One choice among a few, all visible; a radiogroup with arrow keys | 4 |
| Tabs | The WAI tabs pattern, with counts | 4 |
| Disclosure | A native details/summary, styled | 4 |
| Table | Table, HeaderCell (sortable), Cell (numeric, control, row header), Row (selected); two densities; a focusable scroll region | 9 |
| Toolbar | A row of controls over a region that wraps rather than overflows; an accent tone for a selection | 4 |
| States | EmptyState, LoadingState, ErrorState: the three region states | 6 |

The product under review, `src/product/` (2 screens): CustomerTable (the
live one is Run 1's, with bulk actions; the baseline and all three
branch versions are frozen under `history/`), InvoiceList.

Agent Review, `src/review/` (21): Shell, DelegationScreen, OutcomeSummary,
DecisionRequest, DecisionRecord, WorkRecord, Boundaries, QueueScreen, ReviewRow,
ReviewCard (the queue's row on a phone), ChangeScreen, ValidationSummary,
FindingList, FindingEvidence (eight evidence kinds), ComponentPreview (the
frame, with loading and error), DiffViewer, AgentRationale, DecisionBar,
ReturnPanel, StoryList, FileList. 111 stories.

Every story runs through axe, with WCAG 2.2's target size on. 258 as of
2026-10-09: 92 for the system and its tokens, 14 for the product, 152 for
the review; it was 246 before the trade-off and its decision record added
twelve (TextArea's four, DecisionRecord's four, and four more for the
decision card and the screen), 241 on 2026-10-07 (88, 14, 139), 233 before
the shared-table run added eight, 207 on
2026-10-04 (82, 14, 111), 203 (79, 14, 110) before the glanceable pass added four, and 173 (78,
14, 81) before the delegated work added thirty. (The
case study on adamhickey.com said 161 when it was written; the number moves
whenever a story is added, so it is read from `npm run test:stories` or from
the Storybook's `index.json`, not carried by hand.)

## Tokens

The layer is `src/tokens/tokens.css`. Spacing is a numeric scale on a 4px
grid (`--space-1` through `--space-8`), color is semantic (canvas, surface,
chrome, sunken, border, text, muted, accent, success, warning, danger, the
diff pair, and a solid, a tint and an edge per meaning), and focus is one
ring token. It serves two surfaces: Relay, the product under review, at a
13px body in Inter, radii 3 and 6, and a palette frozen under `-product`
names, always light; and the review, since Preview Studio (2026-10-11), at
a 14px body in Geist, radii 6, 8 and 12, and its own palette in a light and
a dark scheme. [docs/preview-studio](docs/preview-studio/) is the guide to
the review's half. The full list with values is in the file; the names in
`tokens.ts` are what the token lint checks declarations against.

## Open questions

- A second scenario, and whether the queue's four invented changes
  should become real runs too.
- Whether the token lint should parse CSS properly. It reads
  declarations with a regex and strips lengths inside `calc()`, so a
  literal inside a `calc()` passes. It caught the seventeen that
  mattered; a parser is the next step when one slips through.

## Discoveries

- **The system did most of the work, not the rules.** Two real runs, one
  with the twelve rules in context and one without, both came back
  clean on every check: no raw element where a component existed, every
  value a token, every new state with a story, no axe violation. The
  components, the tokens and the stories as files were enough to keep
  an agent inside the system. What the rules changed was judgment at
  the edges (the empty state, how to treat a shared change, the shape of
  the description) and where a reviewer finds things.
- **A seeded failure finds the test that cannot fail.** The 768 overflow
  check passed on a bar 58px too wide, because it measured a container
  whose parent clips. Without a branch built to fail, that test would
  have stayed green for as long as nothing overflowed.
- **The checks found their own defects first.** The Table's scroll
  region had no keyboard access; the diff marker sat under 4.5:1; the
  evidence excerpt scrolled without focus. All three were found by the
  story tests in this repository before any experiment ran, which is
  the same mechanism the experiment is about.
- **The headless session connected the Storybook MCP and then could not
  authenticate.** The experiment record says exactly how the runs were
  done instead, and what the MCP would have added.
- **Baselines are per platform.** Chromium on macOS and on Linux render
  text differently enough to fail a 0.2% threshold; CI records its own
  set.

## Deferred on purpose

- A second scenario. One complete, convincing scenario first.
- A custom domain for the product (lab.adamhickey.com). The github.io
  address works and the site embeds it; a domain is a DNS decision for later.
- Real repository integration (reading a PR from GitHub). The product reads
  a static scenario; the shape of the data is what a real integration would
  produce, and the README says what it would take.
- A dark scheme for the product. The review has had one since 2026-10-05,
  and is dark by default since 2026-10-27, in the site's charcoal (a warm
  black ground, sage for its one color since 2026-11-07, where slate had been the agent's; Night
  sage's green-black held the slot 2026-10-27 to 2026-10-29), with Light
  and System on request; Relay has
  a light canvas by decision and stays light inside the review's preview,
  as it would in a real one.
- An Archived view and undo for the bulk archive. Both runs listed it;
  the inline question is the guard until there is a view to restore from.
  Since 2026-10-25 the design cycle explores exactly this, as three
  working directions (ArchiveFlow); CustomerTable itself is unchanged.
- A proper CSS parser for the token lint (see Open questions).
