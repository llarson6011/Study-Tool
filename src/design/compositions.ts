/**
 * Forge lesson compositions. One learning engine, three presentations of the same topic data:
 *  - atlas: immersive, photographic, geographical (photo opening, visual band, essay)
 *  - folio: editorial, conceptual, scientific (essay column with a section spine and source margin)
 *  - lens:  interactive, spatial, systems (full-screen canvas with an explaining side panel)
 * The default comes from the content; the learner can switch, and the choice is remembered per topic.
 */
export type Composition = 'atlas' | 'folio' | 'lens';

export const COMPOSITION_LABEL: Record<Composition, { name: string; blurb: string }> = {
  atlas: { name: 'Atlas', blurb: 'Photo-led, geographical' },
  folio: { name: 'Folio', blurb: 'Essay, conceptual' },
  lens: { name: 'Lens', blurb: 'Interactive, spatial' },
};

export const TOPIC_COMPOSITION: Record<string, Composition> = {
  'g104-tectonics-foundations': 'folio',
  'g104-plate-boundaries-faults': 'lens',
  'g104-earthquakes-tsunamis': 'atlas',
  'g104-fluvial-systems': 'atlas',
  'g104-glacial-dynamics-erosion': 'atlas',
  'g104-glacial-deposition-coastal': 'atlas',
  'g178-u1-food-greenrev': 'atlas',
  'g178-u1-livestock-aquaculture': 'folio',
  'g178-u1-pests-gmo-organic': 'folio',
  'g178-u2-hazards-toxicology': 'folio',
  'g178-u2-endocrine-biomagnif': 'folio',
  'g178-u2-risk-policy': 'folio',
  'g178-u3-circulation-enso': 'lens',
  'g178-u3-coastal-pollution': 'atlas',
  'g178-u3-fisheries-conservation': 'atlas',
  'g178-u4-fossil-eroi-rebound': 'folio',
  'g178-u5-current-events-visuals': 'folio',
};

/* ---------- UI-only memory (separate key; never touches course progress keys) ---------- */
export const FORGE_UI_KEY = 'study-forge-forge-ui-v1';

export interface ForgeUiState {
  lastTopic: Partial<Record<'geog104-lec3' | 'geog178-exam2', string>>;
  topics: Record<string, { visited?: boolean; sec?: string; at?: number; layout?: Composition }>;
}

export const readForgeUi = (): ForgeUiState => {
  try {
    const raw = localStorage.getItem(FORGE_UI_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      return { lastTopic: p.lastTopic ?? {}, topics: p.topics ?? {} };
    }
  } catch {
    // ignore
  }
  return { lastTopic: {}, topics: {} };
};

export const writeForgeUi = (fn: (s: ForgeUiState) => void) => {
  const s = readForgeUi();
  fn(s);
  try {
    localStorage.setItem(FORGE_UI_KEY, JSON.stringify(s));
  } catch {
    // ignore
  }
};
