import React from 'react';

/**
 * "See it for real": the actual lecture slide (photo, map or textbook figure) that goes with the
 * cartoon diagram above it, plus a plain-language note on what you are looking at and what to notice.
 * Every image is a crop of Dr. Jol's own handout; the cite gives the lecture date and printed slide.
 */
export interface RealPhoto {
  src: string;
  /** Plain-language: what this picture shows. */
  what: string;
  /** What to look for, tied back to the diagram. */
  notice?: string;
  cite: string;
}

const G104 = '/slides/geog104-lec3/';
const G178 = '/slides/geog178-exam2/';

export const REAL = {
  // GEOG 104 · plate boundaries
  divergent: [
    { src: G104 + 'path/nov17-p6-s46-rift-photo.jpg', what: 'A real rift on land: the ground has split open into long cliffs and a deep crack.', notice: 'This is what "plates pulling apart" looks like at the surface. The crack is the gap the diagram shows opening up.', cite: 'Nov 17 · Slide 46 (Fig. 11.13d)' },
    { src: G104 + 'path/nov17-p6-s45-divergent.jpg', what: 'The animation still from lecture: two plates moving away from a ridge, with magma rising into the gap.', notice: 'Red arrows point AWAY from each other. That is the one-word test for divergent.', cite: 'Nov 17 · Slide 45' },
  ],
  subduction: [
    { src: G104 + 'path/nov17-p7-s50-subduction.jpg', what: 'Textbook cross-section: dense ocean plate dives under a continent at a trench; melting above it feeds volcanoes.', notice: 'Follow the ocean plate from the ridge on the left down into the mantle on the right. Volcanoes sit on the continent, not on the trench.', cite: 'Nov 17 · Slide 50 (Fig. 11.24)' },
    { src: G104 + 'path/nov17-p6-s48-convergent.jpg', what: 'The lecture animation for convergent boundaries: plates moving toward each other.', notice: 'Arrows point TOWARD each other. One plate bends down under the other.', cite: 'Nov 17 · Slide 48' },
  ],
  collision: [
    { src: G104 + 'path/nov17-p6-s48-convergent.jpg', what: 'Plates moving toward each other (convergent). When both sides are continent, neither sinks, so the crust crumples up into mountains.', notice: 'Same arrows as subduction. The difference is what is on each side: continent + continent = mountains, few volcanoes.', cite: 'Nov 17 · Slide 48' },
  ],
  transform: [
    { src: G104 + 'path/nov17-p15-s102-san-andreas.jpg', what: 'The San Andreas Fault on the Carrizo Plain, California: a long straight line across the land where two plates slide past each other.', notice: 'No volcano, no trench, no mountains being built. Just a straight scar where the ground grinds sideways.', cite: 'Nov 17 · Slide 102' },
    { src: G104 + 'path/nov17-p7-s52-transform.jpg', what: 'The lecture animation for transform boundaries.', notice: 'Arrows point in OPPOSITE directions along the same line (sideways), not toward or away.', cite: 'Nov 17 · Slide 52' },
  ],
  fluvial: [
    { src: G104 + 'nov24-p3-s21-goosenecks.jpg', what: 'Satellite view of the San Juan River in Utah (Goosenecks State Park). The river has carved deep, tightly curving meanders into the desert rock.', notice: 'Meanders usually wander across a flat floodplain. Here the loops are cut down into rock, which means the river kept its curvy path while cutting downward.', cite: 'Nov 24 · Slide 21 (NASA Earth Observatory)' },
  ],
  // GEOG 104 · earthquakes
  quakes: [
    { src: G104 + 'nov19-p4-s34-seismic.jpg', what: 'How a quake is recorded: waves travel out from the quake to a seismograph, which draws the zig-zag line.', notice: 'P waves arrive first, then S waves, then the big surface waves. Bigger zig-zags = bigger amplitude = higher magnitude.', cite: 'Nov 19 · Slide 34 (Fig. 12.19)' },
    { src: G104 + 'nov19-p6-s48-liquefaction.jpg', what: 'Liquefaction: shaking makes water-soaked sand lose grain-to-grain contact, so the ground flows like a liquid.', notice: 'Left: grains touch, ground holds. Right: water surrounds every grain, so buildings sink or tip.', cite: 'Nov 19 · Slide 48' },
  ],
  // GEOG 104 · glaciers (erosion)
  cirque: [
    { src: G104 + 'path/dec08-p8-s58-cirque2.jpg', what: 'A real cirque: a bowl scooped out of the mountain at the head of a glacier.', notice: 'Look for the steep curved back wall around a flat floor.', cite: 'Dec 8 · Slide 58' },
    { src: G104 + 'path/dec08-p8-s57-tarn.jpg', what: 'A tarn: the small lake that fills a cirque bowl after the ice melts.', cite: 'Dec 8 · Slide 57' },
  ],
  arete: [
    { src: G104 + 'path/dec08-p7-s49-arete.jpg', what: 'An arête: a knife-edge ridge left between two glaciers that carved from both sides.', cite: 'Dec 8 · Slide 49' },
    { src: G104 + 'path/dec08-p7-s50-horn.jpg', what: 'A horn: a sharp pyramid peak carved by three or more cirques around one summit.', cite: 'Dec 8 · Slide 50' },
  ],
  trough: [
    { src: G104 + 'path/dec08-p6-s42-little-cottonwood.jpg', what: 'A real U-shaped valley (Little Cottonwood Canyon, Utah): wide flat floor, steep sides.', notice: 'Rivers cut V shapes. A U shape means a glacier filled and scoured the valley.', cite: 'Dec 8 · Slide 42' },
    { src: G104 + 'path/dec08-p8-s53-hanging-valley.jpg', what: 'A hanging valley: a small side valley left high above the main valley floor, often with a waterfall.', cite: 'Dec 8 · Slide 53' },
  ],
  abrasion: [
    { src: G104 + 'path/dec08-p6-s44-striae.jpg', what: 'Striae: parallel scratches on bedrock, sanded in by rocks frozen into the bottom of the ice.', notice: 'The scratches run in the direction the ice moved.', cite: 'Dec 8 · Slide 44' },
    { src: G104 + 'path/dec08-p3-s27-roche-diagram.jpg', what: 'Roche moutonnée: a bedrock bump smoothed on one side and plucked steep on the other.', notice: 'Ice moves FROM the gentle, polished side TO the steep, jagged (plucked) side. In this figure that is right to left.', cite: 'Dec 8 · Slide 27 (Fig. 17.14)' },
  ],
  // GEOG 104 · glaciers (deposition)
  till: [
    { src: G104 + 'path/dec10-p8-s52-till.jpg', what: 'Till: everything the ice dropped where it melted, from clay to boulders, all mixed together.', notice: 'No layers and no sorting by size. That is how you tell till from outwash.', cite: 'Dec 10 · Slide 52' },
  ],
  outwash: [
    { src: G104 + 'path/dec10-p9-s61-braided-outwash.jpg', what: 'An outwash plain: meltwater streams braid across the land in front of a glacier, spreading sorted sand and gravel.', notice: 'Water sorts sediment by size, so outwash is layered. Ice does not, so till is not.', cite: 'Dec 10 · Slide 61' },
  ],
  terminal: [
    { src: G104 + 'dec10-p7-s49-moraine-sequence.jpg', what: 'How a terminal moraine forms: the ice front stays in one place while it keeps delivering debris, building a ridge at its farthest point.', notice: 'Read the panels top to bottom. The pile grows at the front edge. Outwash spreads beyond it.', cite: 'Dec 10 · Slide 49' },
    { src: G104 + 'path/dec08-p14-s95-wi-deposits.jpg', what: 'Map of Wisconsin\'s glacial deposits. The dark red bands are end moraines.', notice: 'The blank southwest corner is the Driftless Area: no glacial drift at all.', cite: 'Dec 8 · Slide 95' },
  ],
  lateral: [
    { src: G104 + 'path/dec08-p15-s97-medial.jpg', what: 'A medial moraine: the dark stripe down the middle of a glacier where two glaciers joined.', cite: 'Dec 8 · Slide 97' },
    { src: G104 + 'path/dec08-p15-s98-lateral.jpg', what: 'Lateral moraines: ridges of debris along the sides of a valley glacier.', cite: 'Dec 8 · Slide 98' },
  ],
  // GEOG 178 · food
  plant: [
    { src: G178 + 'path/mar24-p9-s61-feed-conversion.jpg', what: 'Lecture chart: kg of grain fed in for every 1 kg of food out. Beef 20 kg, pork 7.3, eggs 4.5, chicken 2.8, milk 1.1.', notice: 'Eat the grain yourself and it is 1 kg in, 1 kg out. Every animal step loses most of the energy.', cite: 'Mar 24 · Slide 61' },
    { src: G178 + 'path/mar24-p9-s60-ten-percent.jpg', what: 'The 10% rule: each time one organism eats another, only about 10% of the energy moves up.', cite: 'Mar 24 · Slide 60' },
  ],
  poultry: [
    { src: G178 + 'real/mar26-p3-s16-chicken-farm.jpg', what: 'A real chicken factory farm in Arkansas: thousands of birds in one building. This is a feedlot, also called a CAFO.', notice: 'Everything they eat is grain grown somewhere else, which is why meat needs more land than eating the grain yourself.', cite: 'Mar 26 · Slide 16' },
    { src: G178 + 'path/mar24-p9-s61-feed-conversion.jpg', what: 'Grain in per 1 kg of food out: beef 20 kg, pork 7.3, eggs 4.5, chicken 2.8, milk 1.1.', cite: 'Mar 24 · Slide 61' },
  ],
  beef: [
    { src: G178 + 'real/mar26-p3-s18-cattle-feedlot.jpg', what: 'A real cattle feedlot in Colorado. Feedlots concentrate waste, which pollutes water with nitrogen, phosphorus and pathogens.', notice: 'Cattle sit highest on the grain-per-kg chart, so beef has the biggest footprint.', cite: 'Mar 26 · Slide 18' },
    { src: G178 + 'path/mar24-p9-s61-feed-conversion.jpg', what: 'Grain in per 1 kg of food out: beef 20 kg, pork 7.3, eggs 4.5, chicken 2.8, milk 1.1.', cite: 'Mar 24 · Slide 61' },
  ],
  // GEOG 178 · toxicology
  biomag: [
    { src: G178 + 'path/apr14-p4-s25-biomag.jpg', what: 'DDT moving up a food chain to an osprey. The numbers grow at every step: water → plankton → small fish → big fish → bird.', notice: 'The top predator ends up with the highest concentration. DDT thinned birds\' eggshells from the 1950s to the 1970s.', cite: 'Apr 14 · Slide 25' },
  ],
  endocrine: [
    { src: G178 + 'real/apr14-p6-s36-guillette-alligator.jpg', what: 'Biologist Louis Guillette with an alligator. Alligators in lakes with farm runoff had hormone problems.', notice: 'Males had low testosterone and females had high estrogen: an endocrine disruptor at work in the real world.', cite: 'Apr 14 · Slide 36' },
    { src: G178 + 'real/apr14-p6-s37-hayes-frogs.jpg', what: 'Researcher Tyrone Hayes (center) and his team. Male frogs raised in water with the herbicide atrazine became feminized or hermaphroditic.', cite: 'Apr 14 · Slide 37' },
  ],
  // GEOG 178 · oceans
  normal: [
    { src: G178 + 'path/apr28-p5-s33-normal.jpg', what: 'Normal conditions in the Pacific: winds blow east to west and pile warm water up near Indonesia.', notice: 'Cold water wells up along South America. That upwelling feeds big fisheries.', cite: 'Apr 28 · Slide 33' },
    { src: G178 + 'path/apr28-p4-s29-upwelling.jpg', what: 'Upwelling: wind pushes surface water away from the coast and cold, nutrient-rich water rises to replace it.', cite: 'Apr 28 · Slide 29' },
  ],
  elnino: [
    { src: G178 + 'path/apr28-p5-s34-elnino.jpg', what: 'El Niño: the winds weaken, and the warm water slides back east toward South America.', notice: 'Warm water now sits off Peru, so upwelling stops and fisheries suffer. La Niña is the opposite: stronger winds, colder east.', cite: 'Apr 28 · Slide 34' },
  ],
  coral: [
    { src: G178 + 'real/apr28-p7-s48-coral-reef.jpg', what: 'A healthy coral reef: colorful, crowded with fish. The color comes from algae (zooxanthellae) living inside the coral.', cite: 'Apr 28 · Slide 48' },
    { src: G178 + 'path/apr28-p7-s49-bleaching.jpg', what: 'Bleached coral: stressed by warm water, the coral loses its algae and turns white.', notice: 'Compare with the healthy reef. Without the algae the coral is starving.', cite: 'Apr 28 · Slide 49' },
  ],
  trawl: [
    { src: G178 + 'path/apr30-p5-s35-trawl-before-after.jpg', what: 'The same patch of seafloor at Georges Bank before (left) and after (right) bottom trawling.', notice: 'Left is full of life; right is scraped bare. Lecture compares it to clear-cutting a forest.', cite: 'Apr 30 · Slide 35' },
    { src: G178 + 'path/apr30-p4-s27-longline-trawl.jpg', what: 'Longline fishing (left) and bottom trawling (right).', cite: 'Apr 30 · Slide 27' },
  ],
  longline: [
    { src: G178 + 'path/apr30-p4-s27-longline-trawl.jpg', what: 'Longline fishing (left): one very long line with thousands of baited hooks. Bottom trawling is on the right for comparison.', cite: 'Apr 30 · Slide 27' },
  ],
  nets: [
    { src: G178 + 'path/apr30-p4-s26-purse-drift.jpg', what: 'Purse seining (left) wraps a net around a whole school of fish. Driftnetting (right) hangs a long wall of net in open water.', cite: 'Apr 30 · Slide 26' },
  ],
  // GEOG 178 · energy
  eroi: [
    { src: G178 + 'path/may05-p3-s25-eroi.jpg', what: 'EROI for U.S. oil and gas: it fell from about 24:1 in the 1950s to about 11:1, because the easy oil was used up first.', cite: 'May 5 · Slide 25' },
    { src: G178 + 'real/may05-p4-s30-oil-sands-mining.jpg', what: 'How oil sands are mined (left: strip mining; right: steam pumped underground). All that digging and heating is energy invested, which drags EROI down.', cite: 'May 5 · Slide 30' },
  ],
  rebound: [
    { src: G178 + 'real/may07-p8-s50-cafe-mpg.jpg', what: 'U.S. car fuel efficiency (CAFE) since 1975. Cars got more miles per gallon.', notice: 'Rebound effect: when driving gets cheaper, people drive more, which eats some or all of the savings.', cite: 'May 7 · Slide 50' },
  ],
} satisfies Record<string, RealPhoto[]>;

export const RealPhotos: React.FC<{ photos: RealPhoto[]; title?: string }> = ({ photos, title = 'See it for real' }) => {
  if (!photos.length) return null;
  return (
    <section className="real-photos" aria-label={title}>
      <p className="real-photos-head">{title} <span>· Dr. Jol's lecture slides</span></p>
      <div className={`real-photos-grid n${Math.min(photos.length, 2)}`}>
        {photos.map((p) => (
          <figure key={p.src} className="real-photo">
            <img src={p.src} alt={p.what} loading="lazy" />
            <figcaption>
              <span className="real-what">{p.what}</span>
              {p.notice && <span className="real-notice"><b>Notice:</b> {p.notice}</span>}
              <span className="real-cite">{p.cite}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
};
