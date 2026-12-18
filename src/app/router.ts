import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';

import type { RunId } from '../data/delegation';
import { DIRECTIONS, isStage, type DirectionId, type StageId } from '../data/cycle';
import { isScene, type SceneId } from '../review/SceneScreen/scenes';

/* A hash router in fifty lines. Five routes, one hook. The hash is the
   state, so a URL names a screen and a finding, and the back button
   works. The front door at "/" is the start screen, which says what the
   delegated work is and what a person will do in it before they meet it
   (since 2026-10-23; until then the delegated work was the front door).
   Since 2026-10-26 the front door is the design cycle's first stage: the
   start screen repeated what the case study had just said, so "/" opens
   Discover, and the scenario's one line of setup is on that stage.
   The billing run is at "/runs/billing", and a second delegated run, the
   shared table, at "/runs/shared-table", so each can be linked to directly.
   The review queue the experiment was built around is at "/queue". The
   design cycle (since 2026-10-25) is six addresses, "/cycle/discover" to
   "/cycle/learn", one a stage, so a stage can be linked to and the back
   button steps between them; "/cycle" is its first. "/scenes/evaluate" and
   its siblings (since 2026-10-26) are the stages drawn as one 16:9 picture
   each, for the case study to capture. A route
   with parameters beyond an id and a finding is when a dependency earns its
   place.

   For a day, 2026-11-18, the front door was a short path at "/decide", one
   question in three beats. Adam took it out: the full prototype is the
   front door again, with the guided tour featured on Discover. "/decide"
   still opens Discover, because the case study linked to it.

   Since 2026-11-22 the front door is a start screen again, at Adam's ask:
   a hiring manager should meet the mistake, the three fixes and the
   decision before the method. "/" is the scenario in a screen; "/compare"
   is the three working fixes, one open at a time ("/compare/confirm" names
   which); "/decision" is the behavior Adam chose, on a batch with an active
   customer or without one ("/decision/routine"); and "/about" is the
   experiment, which until today led Discover. None of the four reads or
   writes the design cycle's state: what they show is in the address, so a
   refresh or a direct link finds it, and a visitor's progress through the
   six stages is as they left it. The cycle is still at "/cycle".

   On 2026-11-23 Adam took the start screen out: opening on a summary read
   as confusing, and he wants the full experience in front. "/" is Discover
   again. The three fixes, the decision and About keep their addresses (the
   case study links to "/compare"), and Discover offers them in one line
   for a reader short on time.

   Since 2026-12-18 the front door is the change review ("/", and "/review"
   by name): one change from a coding agent, sorted by who has to look at
   it (review/ReviewScreen). Design Workbench became the project about
   comparing working versions, so this one opens on reviewing what an agent
   built. The design cycle is whole and unchanged at "/cycle", with its
   tour, and the review links to it. "/decide" still opens Discover. */

export type QuickBatch = 'active' | 'routine';

export type Route =
  | { name: 'review' }
  | { name: 'compare'; fix?: DirectionId }
  | { name: 'decision'; batch?: QuickBatch }
  | { name: 'about' }
  | { name: 'delegation'; run?: RunId }
  | { name: 'queue' }
  | { name: 'cycle'; stage: StageId }
  | { name: 'scene'; id: SceneId }
  | { name: 'change'; id: string; findingId?: string }
  | { name: 'not-found'; path: string };

export function parse(hash: string): Route {
  const path = hash.replace(/^#/, '') || '/';
  if (path === '/' || path === '/review' || path === '/review/') return { name: 'review' };
  if (path === '/decide' || path === '/decide/') return { name: 'cycle', stage: 'discover' };
  if (path === '/compare' || path === '/compare/') return { name: 'compare' };
  const fx = path.match(/^\/compare\/([a-z]+)\/?$/);
  if (fx && DIRECTIONS.some((d) => d.id === fx[1])) return { name: 'compare', fix: fx[1] as DirectionId };
  if (path === '/decision' || path === '/decision/' || path === '/decision/active') return { name: 'decision' };
  if (path === '/decision/routine') return { name: 'decision', batch: 'routine' };
  if (path === '/about' || path === '/about/') return { name: 'about' };
  if (path === '/runs/billing' || path === '/runs/billing/') return { name: 'delegation' };
  if (path === '/runs/shared-table' || path === '/runs/shared-table/') return { name: 'delegation', run: 'shared-table' };
  if (path === '/queue' || path === '/queue/') return { name: 'queue' };
  if (path === '/cycle' || path === '/cycle/') return { name: 'cycle', stage: 'discover' };
  const c = path.match(/^\/cycle\/([a-z]+)\/?$/);
  if (c && isStage(c[1])) return { name: 'cycle', stage: c[1] };
  const sc = path.match(/^\/scenes\/([a-z]+)\/?$/);
  if (sc && isScene(sc[1])) return { name: 'scene', id: sc[1] };
  const m = path.match(/^\/changes\/([\w-]+)(?:\/findings\/([\w-]+))?\/?$/);
  if (m) return { name: 'change', id: m[1], findingId: m[2] };
  return { name: 'not-found', path };
}

export function href(route: Route): string {
  switch (route.name) {
    case 'review':
      return '#/';
    case 'compare':
      return route.fix && route.fix !== 'undo' ? `#/compare/${route.fix}` : '#/compare';
    case 'decision':
      return route.batch === 'routine' ? '#/decision/routine' : '#/decision';
    case 'about':
      return '#/about';
    case 'delegation':
      return `#/runs/${route.run ?? 'billing'}`;
    case 'queue':
      return '#/queue';
    case 'cycle':
      return `#/cycle/${route.stage}`;
    case 'scene':
      return `#/scenes/${route.id}`;
    case 'change':
      return route.findingId ? `#/changes/${route.id}/findings/${route.findingId}` : `#/changes/${route.id}`;
    case 'not-found':
      return `#${route.path}`;
  }
}

export function navigate(route: Route, replace = false) {
  const h = href(route);
  if (replace) history.replaceState(history.state, '', h); /* the same entry, so it keeps its key (below) */
  else location.hash = h;
  if (replace) window.dispatchEvent(new HashChangeEvent('hashchange'));
}

/* Where the page is when a screen arrives. The browser puts a page back
   where it was when the reader goes back or forward to it or reloads it,
   and it does that against whatever is on the page at the time. On a
   traversal that is still the screen being left, before React has put the
   other one there, so the position was clamped to the wrong screen's
   height; and the new screen's heading then took focus, which scrolls
   when the heading is out of view and does nothing when it is in view, so
   where the page ended up depended on how far down the last screen it had
   been. On a phone, whose bar is two rows, the heading is in view after a
   small scroll, and a new screen arrived with the bar just above the
   screen and the run tabs cut (2026-10-11).

   So the router keeps the positions itself. Restoration is manual
   (index.html sets it before the first paint, so the browser never scrolls
   a page that is still empty); every history entry carries a key in
   history.state, stamped on arrival when a link made the entry; and where
   each entry was left is kept by its key in sessionStorage, which a reload
   and a restored tab keep and a new tab does not. The route arrives with
   how it was reached, and useRouteEffects says what that owes the reader:
   a new screen starts at the top, an entry gone back to is where it was
   left. */

export type Arrival = {
  /* The first paint (a load, a reload, a tab put back), an entry just made
     (a link, or the same entry with its hash replaced), or one the reader
     went back or forward to. */
  kind: 'load' | 'new' | 'traverse';
  key: string;
  /* Where this entry was left, when it has been left before. */
  scroll: number | null;
};

const POSITIONS = 'agent-review:scroll';
const KEPT = 100;

function positions(): Record<string, number> {
  try {
    const all: unknown = JSON.parse(sessionStorage.getItem(POSITIONS) ?? '{}');
    return all && typeof all === 'object' ? (all as Record<string, number>) : {};
  } catch {
    return {};
  }
}

function remember(key: string, y: number) {
  try {
    const all = positions();
    delete all[key]; /* re-added last, so the oldest keys are the first to go */
    all[key] = y;
    const keys = Object.keys(all);
    for (const old of keys.slice(0, Math.max(0, keys.length - KEPT))) delete all[old];
    sessionStorage.setItem(POSITIONS, JSON.stringify(all));
  } catch {
    /* no storage to keep it in (a private window, a full store): positions last until the next load */
  }
}

function left(key: string): number | null {
  const y = positions()[key];
  return typeof y === 'number' ? y : null;
}

function keyOf(): string | null {
  const s: unknown = history.state;
  return s && typeof s === 'object' && typeof (s as { key?: unknown }).key === 'string' ? (s as { key: string }).key : null;
}

function fresh(): string {
  return typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : Math.random().toString(36).slice(2);
}

function stamp(key: string) {
  const s: unknown = history.state;
  history.replaceState({ ...(s && typeof s === 'object' ? s : {}), key }, '');
}

/* Which screen a route is. Selecting a finding changes the route and not
   the screen, and so does not move focus (useRouteEffects) or run a
   transition (below). */
export function screenOf(route: Route): string {
  if (route.name === 'delegation' && route.run && route.run !== 'billing') return `delegation:${route.run}`;
  if (route.name === 'cycle') return `cycle:${route.stage}`;
  if (route.name === 'scene') return `scene:${route.id}`;
  return route.name === 'change' ? `change:${route.id}` : route.name;
}

/* The name a change's title carries in a view transition, in the queue and
   at the head of its own screen. The same name in both places is the whole
   mechanism: the browser pairs them and moves one into the other. */
export function titleTransitionName(id: string): string {
  return `change-title-${id.replace(/[^\w-]/g, '-')}`;
}

type TransitionDocument = Document & { startViewTransition?: (update: () => void) => unknown };

export function useRoute(): { route: Route; arrival: Arrival } {
  const [current, setCurrent] = useState<{ route: Route; arrival: Arrival }>(() => {
    /* An entry with a key has been here before (a reload, a tab put back)
       and may have a position to go back to; one without is new, and the
       effect stamps it. The key is made here rather than there so that the
       state and the entry agree on it. */
    const known = keyOf();
    const arrival: Arrival = known ? { kind: 'load', key: known, scroll: left(known) } : { kind: 'load', key: fresh(), scroll: null };
    return { route: parse(location.hash), arrival };
  });
  const mounted = current.arrival.key;
  useEffect(() => {
    history.scrollRestoration = 'manual';
    let at = mounted; /* the entry the reader is on */
    if (keyOf() !== at) stamp(at);
    let screen = screenOf(parse(location.hash));
    let frame = 0;
    const save = () => remember(at, window.scrollY);
    /* Saved as the page scrolls, a frame at a time, and not at pagehide: by
       then the page being left has lost its web fonts and been re-wrapped,
       and the browser's scroll anchoring has moved it with them (measured
       100px up on a reload of the delegated work). */
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        save();
      });
    };
    const on = () => {
      save(); /* where the entry being left was: the page has not changed yet, and the browser no longer scrolls it */
      const next = parse(location.hash);
      const known = keyOf();
      let arrival: Arrival;
      if (known === at) arrival = { kind: 'new', key: at, scroll: null };
      else if (known) arrival = { kind: 'traverse', key: known, scroll: left(known) };
      else {
        const key = fresh();
        stamp(key);
        arrival = { kind: 'new', key, scroll: null };
      }
      at = arrival.key;
      const moved = screenOf(next) !== screen;
      screen = screenOf(next);
      const doc = document as TransitionDocument;
      /* An enhancement, asked for only when the screen changes, the browser
         can, and the reader has not asked for stillness. flushSync, so the
         new screen is in the page, at the top, when the browser takes its
         second picture. Everywhere else the route just changes, as it
         always did. */
      if (moved && doc.startViewTransition && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        doc.startViewTransition(() => flushSync(() => setCurrent({ route: next, arrival })));
      } else {
        setCurrent({ route: next, arrival });
      }
    };
    window.addEventListener('hashchange', on);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('hashchange', on);
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, [mounted]);
  return current;
}
