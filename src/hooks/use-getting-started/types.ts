import type { GETTING_STARTED_PANEL_STATES, GETTING_STARTED_STEP_IDS } from './constants';

export type GettingStartedStepIdType = (typeof GETTING_STARTED_STEP_IDS)[number];

/** `open` — the checklist card is shown; `collapsed` — only the header button; `dismissed` — neither. */
export type GettingStartedPanelType = (typeof GETTING_STARTED_PANEL_STATES)[number];

export interface GettingStartedStepInterface {
  id: GettingStartedStepIdType;
  title: string;
  description: string;
  /** Where "Show me" leads. */
  path: string;
}

export interface GettingStartedStateInterface {
  /** Progress belongs to one workspace; a new workspace starts over. */
  workspaceId: string;
  completed: GettingStartedStepIdType[];
  panel: GettingStartedPanelType;
}

export type GettingStartedListenerType = () => void;
