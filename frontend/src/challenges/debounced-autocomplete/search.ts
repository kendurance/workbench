/**
 * Stand-in data source with artificial latency and jitter, so the debounce and
 * the stale-response guard have something to actually work against.
 *
 * Swap the body for a fetch against the workbench API once it is deployed:
 *
 *   const response = await fetch(`${API}/parks?q=${encodeURIComponent(term)}`, { signal });
 *   if (!response.ok) throw new Error(`Search failed: ${response.status}`);
 *   return (await response.json()).items;
 */
const PARKS = [
  'Acadia',
  'Arches',
  'Badlands',
  'Big Bend',
  'Biscayne',
  'Bryce Canyon',
  'Canyonlands',
  'Capitol Reef',
  'Carlsbad Caverns',
  'Channel Islands',
  'Congaree',
  'Crater Lake',
  'Cuyahoga Valley',
  'Death Valley',
  'Denali',
  'Everglades',
  'Glacier',
  'Grand Canyon',
  'Grand Teton',
  'Great Basin',
  'Great Sand Dunes',
  'Great Smoky Mountains',
  'Guadalupe Mountains',
  'Haleakalā',
  'Hot Springs',
  'Indiana Dunes',
  'Joshua Tree',
  'Katmai',
  'Kenai Fjords',
  'Kings Canyon',
  'Lassen Volcanic',
  'Mammoth Cave',
  'Mesa Verde',
  'Mount Rainier',
  'New River Gorge',
  'North Cascades',
  'Olympic',
  'Petrified Forest',
  'Pinnacles',
  'Redwood',
  'Rocky Mountain',
  'Saguaro',
  'Sequoia',
  'Shenandoah',
  'Theodore Roosevelt',
  'Voyageurs',
  'White Sands',
  'Wind Cave',
  'Yellowstone',
  'Yosemite',
  'Zion',
];

export function search(term: string, signal: AbortSignal): Promise<string[]> {
  const needle = term.toLowerCase();

  return new Promise((resolve, reject) => {
    // 120-520ms, so responses genuinely arrive out of order sometimes.
    const latency = 120 + Math.random() * 400;

    const timer = window.setTimeout(() => {
      signal.removeEventListener('abort', onAbort);
      resolve(PARKS.filter((park) => park.toLowerCase().includes(needle)).slice(0, 8));
    }, latency);

    function onAbort() {
      window.clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    }

    if (signal.aborted) {
      onAbort();
      return;
    }
    signal.addEventListener('abort', onAbort, { once: true });
  });
}
