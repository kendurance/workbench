export interface ChallengeMeta {
  /** Shown in the rail and as the panel heading. */
  title: string;
  /** One line: what the component does, from the user's side of the screen. */
  summary: string;
  /** Techniques this exercises. Used for the filter chips. */
  tags: string[];
  /** Optional prompt this was built against. */
  source?: string;
}
