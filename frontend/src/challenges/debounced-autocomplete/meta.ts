import type { ChallengeMeta } from '../../types';

const meta: ChallengeMeta = {
  title: 'Debounced Autocomplete',
  summary:
    'Type to search. Requests wait for a pause in typing, and a slow reply that lands after a newer one is thrown away.',
  tags: ['debounce', 'async', 'a11y', 'keyboard'],
};

export default meta;
