/**
 * UI-only imagery layer for the Forge redesign.
 * Maps topic ids to openly licensed photographs in /public/photos (see CREDITS.json).
 * This file holds no course content: captions describe only what the photo shows.
 * Topics with no fitting photo get `null` and use a diagram-led opening instead.
 */

export interface ForgePhoto {
  src: string;
  alt: string;
  caption: string;
  credit: string;
  sourcePage: string;
  /** CSS object-position for the hero crop */
  focus?: string;
}

const P = (
  file: string,
  alt: string,
  caption: string,
  credit: string,
  sourcePage: string,
  focus?: string,
): ForgePhoto => ({ src: `/photos/${file}`, alt, caption, credit, sourcePage, focus });

export const PHOTOS = {
  gorner: P(
    'gorner-glacier.jpg',
    'Gorner Glacier flowing between peaks near Zermatt, with medial moraines striping the ice',
    'Gorner Glacier, Swiss Alps',
    'European Space Agency · CC BY-SA 3.0 IGO',
    'https://commons.wikimedia.org/wiki/File:Gorner_Glacier_melt_adds_to_sea_level_rise_ESA23955784.jpeg',
    '50% 60%',
  ),
  kennicottTerminus: P(
    'kennicott-terminus.jpg',
    'Debris-covered terminus of Kennicott Glacier with meltwater below',
    'Kennicott Glacier terminus, Wrangell–St. Elias, Alaska',
    'National Park Service, Alaska Region · Public domain',
    'https://commons.wikimedia.org/wiki/File:Kennicott_Glacier_Terminus_(21602947232).jpg',
    '50% 55%',
  ),
  alaska1964: P(
    'alaska-1964-rail-damage.jpg',
    'Alaska Railroad tracks twisted and torn apart after the 1964 earthquake',
    'Alaska Railroad tracks after the 1964 earthquake',
    'U.S. government photo · Public domain',
    'https://commons.wikimedia.org/wiki/File:Alaska_Railroad_tracks_damaged_in_the_1964_earthquake.jpg',
    '50% 62%',
  ),
  makarora: P(
    'makarora-braided-river.jpg',
    'The braided Makarora River spreading across gravel bars as it enters Lake Wanaka',
    'Makarora River entering Lake Wanaka, New Zealand',
    'HiGorgeous · CC BY 3.0',
    'https://commons.wikimedia.org/wiki/File:River_Makarora_flows_into_Lake_Wanaka.jpg',
    '50% 50%',
  ),
  goosenecks: P(
    'goosenecks-panorama.jpg',
    'Deeply incised meanders of the San Juan River at Goosenecks State Park, Utah',
    'San Juan River meanders, Goosenecks State Park, Utah',
    'Christian David · CC BY-SA 4.0',
    'https://commons.wikimedia.org/wiki/File:Panorama_des_m%C3%A9andres_de_la_San_Juan,_Goosenecks_State_Park,_Utah.jpg',
    '50% 55%',
  ),
  pivots: P(
    'center-pivot-farmland.jpg',
    'Circular center-pivot irrigated fields seen from the air',
    'Center-pivot irrigated farmland from the air',
    'formulanone · CC BY-SA 2.0',
    'https://commons.wikimedia.org/wiki/File:Concentric_Circle_Farmland_(50902375916).jpg',
    '50% 50%',
  ),
  osprey: P(
    'osprey-with-fish.jpg',
    'An osprey in flight carrying a fish in its talons',
    'Osprey carrying a fish',
    'Chuck Homler / Focus On Wildlife · CC BY-SA 4.0',
    'https://commons.wikimedia.org/wiki/File:Osprey_Fish_Eye.png',
    '50% 40%',
  ),
  bigSur: P(
    'big-sur-coastline.jpg',
    'Steep Big Sur coastline with fog over the Pacific',
    'Big Sur coastline, California',
    'Diliff · CC BY-SA 3.0',
    'https://commons.wikimedia.org/wiki/File:Central_Californian_Coastline,_Big_Sur_-_May_2013.jpg',
    '50% 55%',
  ),
  coral: P(
    'coral-bleaching.jpg',
    'A reef with some corals bleached white beside still-coloured colonies',
    'Bleached and unbleached corals on a reef',
    'Ryan Goehrung · CC BY-SA 4.0',
    'https://commons.wikimedia.org/wiki/File:Colorful_Coral_Bleaching.jpg',
    '50% 50%',
  ),
  gulfOfMaine: P(
    'gulf-of-maine-modis.jpg',
    'Satellite view of the Gulf of Maine and New England coast with cloud streets offshore',
    'Gulf of Maine from orbit, December 2020 (MODIS)',
    'MODIS Land Rapid Response Team, NASA GSFC · Public domain',
    'https://commons.wikimedia.org/wiki/File:Cloud_Streets_over_Gulf_of_Maine_(MODIS_2020-12-18).jpg',
    '50% 50%',
  ),
  pumpjacks: P(
    'pumpjacks-dusk.jpg',
    'Oil pumpjacks silhouetted against a dusk sky',
    'Oil pumpjacks at dusk',
    'Arne Hückelheim · CC BY-SA 3.0',
    'https://commons.wikimedia.org/wiki/File:Pumpjacks.JPG',
    '50% 60%',
  ),
} as const;

/** Topic id → opening photograph (null = diagram-led opening). */
export const TOPIC_PHOTO: Record<string, ForgePhoto | null> = {
  'g104-tectonics-foundations': null,
  'g104-plate-boundaries-faults': null,
  'g104-earthquakes-tsunamis': PHOTOS.alaska1964,
  'g104-fluvial-systems': PHOTOS.makarora,
  'g104-glacial-dynamics-erosion': PHOTOS.gorner,
  'g104-glacial-deposition-coastal': PHOTOS.kennicottTerminus,
  'g178-u1-food-greenrev': PHOTOS.pivots,
  'g178-u1-livestock-aquaculture': null,
  'g178-u1-pests-gmo-organic': null,
  'g178-u2-hazards-toxicology': null,
  'g178-u2-endocrine-biomagnif': PHOTOS.osprey,
  'g178-u2-risk-policy': null,
  'g178-u3-circulation-enso': PHOTOS.bigSur,
  'g178-u3-coastal-pollution': PHOTOS.coral,
  'g178-u3-fisheries-conservation': PHOTOS.gulfOfMaine,
  'g178-u4-fossil-eroi-rebound': PHOTOS.pumpjacks,
  'g178-u5-current-events-visuals': null,
};

/** Course cover photographs for the home and course overview. */
export const COURSE_COVER: Record<'geog104-lec3' | 'geog178-exam2', ForgePhoto> = {
  'geog104-lec3': PHOTOS.goosenecks,
  'geog178-exam2': PHOTOS.bigSur,
};

/**
 * Lesson layout per visual: "map" topics get a full-bleed canvas band,
 * "figure" topics a wide figure band beside the essay.
 */
export const VISUAL_LAYOUT: Record<string, 'canvas' | 'figure'> = {
  'g178-oceans-enso': 'canvas',
  'g104-plate-boundaries': 'canvas',
  'g104-glaciers': 'canvas',
};
