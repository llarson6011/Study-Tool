/**
 * GEOG 178 Exam II practice bank (Dr. H. Jol, Spring 2026).
 *
 * Part A: Dr. Jol's own in-lecture "Review Questions" (Mar 24 – May 7), worded exactly as on the slide,
 * keyed from the answer he bolds on the following slide → 'Verified Course Key'.
 * Part B: exam-style "trap" questions and caption-hidden picture questions written from the lecture
 * slides → 'Source-Grounded Rubric (AI-Judged)'. Each cites the PDF page and printed slide separately.
 * Chapter 19 has no textbook scan in the course files, so energy questions cite lecture slides only.
 */
import type { CourseExamQuestion } from '../types/courses';

type Lec = 'mar24' | 'mar26' | 'mar31' | 'apr14' | 'apr16' | 'apr28' | 'apr30' | 'may05' | 'may07';
const DATE: Record<Lec, string> = {
  mar24: 'Mar 24', mar26: 'Mar 26', mar31: 'Mar 31', apr14: 'Apr 14', apr16: 'Apr 16',
  apr28: 'Apr 28', apr30: 'Apr 30', may05: 'May 5', may07: 'May 7',
};
const cite = (lec: Lec, pdfPage: number, slide: number) => ({
  sourceId: `g178-${lec}`,
  pdfPage,
  slideNumber: slide,
  printedLabel: `${DATE[lec]} · Slide ${slide} (PDF p. ${pdfPage})`,
});

interface McSpec {
  id: string;
  topicId: string;
  prompt: string;
  options: string[];
  answer: number;
  why: string[];
  trap: string;
  lec: Lec;
  pdfPage: number;
  slide: number;
  keyed?: boolean;
  picture?: { src: string; slideLabel: string; observed: string };
  points?: number;
}

/** Deterministic shuffle (seeded by the question id) so the right answer is not always in the same spot.
 *  Dr. Jol's own review questions keep his original option order. */
const shuffled = (s: McSpec): McSpec => {
  if (s.keyed) return s;
  let h = 0;
  for (const ch of s.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const order = s.options.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    h = (h * 1103515245 + 12345) >>> 0;
    const j = (h >>> 16) % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return { ...s, options: order.map((i) => s.options[i]), answer: order.indexOf(s.answer) };
};

const mc = (spec: McSpec): CourseExamQuestion => build(shuffled(spec));
const build = (s: McSpec): CourseExamQuestion => ({
  id: s.id,
  workspaceId: 'geog178-exam2',
  topicId: s.topicId,
  format: s.picture ? 'visual-id' : 'mc',
  points: s.points ?? 2,
  prompt: s.prompt,
  options: s.options,
  correctOptionIndex: s.answer,
  modelAnswer: `${String.fromCharCode(97 + s.answer)}. ${s.options[s.answer]}`,
  answerBasis: s.keyed ? 'Verified Course Key' : 'Source-Grounded Rubric (AI-Judged)',
  hint1: s.trap,
  hint2: s.why[0],
  walkthroughSteps: s.why,
  whyItMatters: s.keyed
    ? `Dr. Jol asked this exact question in lecture (${DATE[s.lec]}). In-lecture review questions are the closest thing to his exam style.`
    : 'Written in his exam style: the wrong options are the ideas students most often mix up.',
  citation: cite(s.lec, s.pdfPage, s.slide),
  ...(s.picture
    ? {
        slideEvidence: {
          id: `${s.id}-img`,
          imageUrl: s.picture.src,
          sourceId: `g178-${s.lec}`,
          pdfPage: s.pdfPage,
          printedSlideNumber: s.slide,
          slotPosition: 'crop',
          lectureDate: DATE[s.lec],
          title: s.picture.slideLabel,
          observedCaption: s.picture.observed,
        },
      }
    : {}),
});

const P = '/slides/geog178-exam2/path/';

// ---------------------------------------------------------------------------------------------
// Part A · Dr. Jol's review questions (answer slide = the next printed slide, answer in bold)
// ---------------------------------------------------------------------------------------------
const KEYED: CourseExamQuestion[] = [
  mc({ id: 'g178-rq-mar24-1', topicId: 'g178-u1-food-greenrev', lec: 'mar24', pdfPage: 8, slide: 54, keyed: true,
    prompt: 'Individuals from a poor rural village are experiencing enlarged thyroid glands as a result of insufficient levels of the nutrient iodine in their diets. This would be classified as',
    options: ['undernutrition.', 'overnutrition.', 'malnutrition.', 'hypernutrition.'], answer: 2,
    trap: 'They may eat enough calories. The problem is one missing nutrient.',
    why: ['Undernutrition = too few calories.', 'Malnutrition = missing specific nutrients (iodine, iron, vitamins) even if calories are enough.', 'Missing iodine → goiter → malnutrition.'] }),
  mc({ id: 'g178-rq-mar24-2', topicId: 'g178-u1-food-greenrev', lec: 'mar24', pdfPage: 8, slide: 56, keyed: true,
    prompt: 'Which of these changes occurred in developing countries during the Green Revolution?',
    options: ['Decreased rates of irrigation', 'Lower crop production per land area', 'Application of chemical pesticides and fertilizers', 'Reduction in fossil fuel consumption'], answer: 2,
    trap: 'Every wrong option is the opposite of what happened.',
    why: ['The Green Revolution raised yield per acre with new crop varieties plus irrigation, synthetic fertilizer and pesticides.', 'That meant MORE irrigation and MORE fossil fuel use, not less.'] }),
  mc({ id: 'g178-rq-mar26-3', topicId: 'g178-u1-livestock-aquaculture', lec: 'mar26', pdfPage: 8, slide: 54, keyed: true,
    prompt: 'Which food choice is the most efficient and lowest-footprint source of calories?',
    options: ['Eggs from a feedlot chicken', 'Beef from a pastured cow', 'Milk from a feedlot cow', 'Grain, such as corn or wheat'], answer: 3,
    trap: '"Pastured" sounds greener, but it is still an animal step.',
    why: ['Only about 10% of energy passes up each trophic level.', 'Eating the grain yourself skips the animal step, so it is the most efficient.'] }),
  mc({ id: 'g178-rq-mar26-4', topicId: 'g178-u1-pests-gmo-organic', lec: 'mar26', pdfPage: 8, slide: 56, keyed: true,
    prompt: 'Which of these methods would be considered integrated pest management?',
    options: ['Spraying a field with neonicotinoids to kill insects', 'Spreading spores of a pest-killing bacterium like Bacillus thuringiensis', 'Moving from a monoculture to a polyculture', 'All of these methods would be part of an IPM strategy.'], answer: 3,
    trap: 'IPM does not ban chemicals. It COMBINES methods.',
    why: ['IPM combines biocontrol, chemical pesticides, habitat alteration, crop rotation, transgenic crops and more (Mar 26 Slide 35).', 'So chemicals, Bt and polyculture can all be part of it.'] }),
  mc({ id: 'g178-rq-mar31-5', topicId: 'g178-u1-pests-gmo-organic', lec: 'mar31', pdfPage: 10, slide: 73, keyed: true,
    prompt: 'Scientifically established problems caused by planting of GM crops DO NOT include',
    options: ['development of herbicide resistance in plants.', 'health hazards in humans from consumption.', 'cross-breeding of GM plants with wild plants.', 'None of these are scientifically established problems.'], answer: 1,
    trap: 'Read "DO NOT include" twice. You want the one that is NOT proven.',
    why: ['Lecture: scientific research has not detected any significant health hazards from eating GM crops.', 'Cross-breeding with wild relatives and herbicide-resistant "superweeds" ARE established ecological concerns.'] }),
  mc({ id: 'g178-rq-mar31-6', topicId: 'g178-u1-pests-gmo-organic', lec: 'mar31', pdfPage: 10, slide: 75, keyed: true,
    prompt: 'Which of these modern farming methods would be permissible under organic certification laws?',
    options: ['Application of chemical pesticides to kill insects and weeds', 'Synthetic fertilizers to increase the nutrient level of the soil', 'Biocontrol methods, such as the introduction of a predator species to control a pest', 'None of these can be used under USDA rules for organic certification.'], answer: 2,
    trap: '"None of these" is tempting, but organic farms still control pests, just naturally.',
    why: ['Organic = no synthetic pesticides or fertilizers.', 'Pests are managed with biocontrol, mechanical practices or approved substances (Table 10.2).'] }),
  mc({ id: 'g178-rq-apr14-3', topicId: 'g178-u2-endocrine-biomagnif', lec: 'apr14', pdfPage: 4, slide: 27, keyed: true,
    prompt: 'Phthalates can block certain hormones from binding to cell structures. How would they be classified?',
    options: ['Neurotoxin', 'Allergen', 'Mutagen', 'Carcinogen', 'Endocrine disruptor'], answer: 4,
    trap: 'Key word: hormones.',
    why: ['Anything that mimics or blocks hormones is an endocrine disruptor.'] }),
  mc({ id: 'g178-rq-apr14-4', topicId: 'g178-u2-hazards-toxicology', lec: 'apr14', pdfPage: 5, slide: 29, keyed: true,
    prompt: 'A typical person is exposed to very low amounts of phthalates (less than 0.05 mg/kg body weight), but the exposure occurs on a daily basis. This would be considered ______ exposure.',
    options: ['chronic', 'acute', 'intermediate', 'insignificant'], answer: 0,
    trap: '"Very low amounts" pushes you toward insignificant. The key word is "daily".',
    why: ['Acute = high dose, short time.', 'Chronic = low dose, repeated over a long time.'] }),
  mc({ id: 'g178-rq-apr14-5', topicId: 'g178-u2-endocrine-biomagnif', lec: 'apr14', pdfPage: 5, slide: 31, keyed: true,
    prompt: 'Fat-soluble toxins like DDT, when present in the environment, will build up in the fatty tissues of organisms over time to high concentrations. This is an example of',
    options: ['bioaccumulation.', 'biomagnification.', 'breakdown products.'], answer: 0,
    trap: 'One organism, over time = bioaccumulation. Up the food chain = biomagnification.',
    why: ['The question describes buildup inside organisms\' own tissues over time, not transfer from prey to predator.'] }),
  mc({ id: 'g178-rq-apr14-6', topicId: 'g178-u2-endocrine-biomagnif', lec: 'apr14', pdfPage: 5, slide: 33, keyed: true,
    prompt: 'Due to biomagnification, persistent toxins like DDT are generally found at the greatest concentrations in what level of the food chain?',
    options: ['Producer', 'Primary consumer', 'Secondary consumer', 'Tertiary (top) consumer'], answer: 3,
    trap: 'Producers have the most total biomass, not the highest concentration.',
    why: ['Each predator eats many prey and keeps their toxins, so concentration rises at every step.', 'Top consumers (ospreys, eagles) carry the most.'] }),
  mc({ id: 'g178-rq-apr14-7', topicId: 'g178-u2-hazards-toxicology', lec: 'apr14', pdfPage: 12, slide: 71, keyed: true,
    prompt: 'A non-lethal substance is tested with a population of mice. Researchers determine that a dose of 10 mg/kg body weight will elicit health effects in half the population. What is this number called?',
    options: ['The LD50', 'The ED50', 'The threshold dose'], answer: 1,
    trap: '"Non-lethal" rules out LD (lethal dose).',
    why: ['LD50 = dose that kills half.', 'ED50 = dose that causes an effect in half (used for non-lethal substances).'] }),
  mc({ id: 'g178-rq-apr14-8', topicId: 'g178-u2-hazards-toxicology', lec: 'apr14', pdfPage: 12, slide: 73, keyed: true,
    prompt: 'Based on these LD50 values, which of these is the most acutely toxic?',
    options: ['Aspirin, 200 mg/kg body weight', 'Caffeine, 192 mg/kg body weight', 'Sodium fluoride, 52 mg/kg body weight', 'Nicotine, 13.0 mg/kg body weight'], answer: 3,
    trap: 'The biggest number is NOT the most toxic.',
    why: ['Low LD50 = it takes very little to kill = HIGH toxicity (Apr 14 Slide 64).', 'Nicotine has the lowest LD50.'] }),
  mc({ id: 'g178-rq-apr16-9', topicId: 'g178-u2-risk-policy', lec: 'apr16', pdfPage: 5, slide: 31, keyed: true,
    prompt: 'Which of these is the correct sequence followed by governments in writing laws and regulations dealing with toxic chemicals?',
    options: ['Risk assessment → Risk management → Policy', 'Risk management → Risk assessment → Policy', 'Policy → Risk management → Risk assessment', 'Risk assessment → Policy → Risk management'], answer: 0,
    trap: 'You have to measure a risk before you can manage it.',
    why: ['Assessment = the science (how dangerous, how likely).', 'Management = deciding what to do, weighing costs.', 'Policy = the law that results.'] }),
  mc({ id: 'g178-rq-apr16-10', topicId: 'g178-u2-risk-policy', lec: 'apr16', pdfPage: 5, slide: 33, keyed: true,
    prompt: 'The European Union takes a ______ philosophy when it comes to regulating chemicals, while the United States takes a ______ philosophy.',
    options: ['innocent-until-proven-guilty; precautionary principle', 'precautionary principle; innocent-until-proven-guilty'], answer: 1,
    trap: 'Order matters: EU first, U.S. second.',
    why: ['EU (REACH): prove a chemical is safe before using it = precautionary principle.', 'U.S. (TSCA): allowed until shown harmful = innocent until proven guilty.'] }),
  mc({ id: 'g178-rq-apr28-1', topicId: 'g178-u3-circulation-enso', lec: 'apr28', pdfPage: 5, slide: 36, keyed: true,
    prompt: 'Which type of water is the most dense?',
    options: ['Warm, salty water', 'Cold, salty water', 'Warm, fresh water', 'Cold, fresh water'], answer: 1,
    trap: 'Two things make water heavy: cold AND salt.',
    why: ['Cold water is denser than warm; salty water is denser than fresh.', 'Cold + salty sinks, which drives deep currents like North Atlantic Deep Water.'] }),
  mc({ id: 'g178-rq-apr28-2', topicId: 'g178-u3-circulation-enso', lec: 'apr28', pdfPage: 6, slide: 38, keyed: true,
    prompt: 'What is the name of the phenomenon in the Pacific Ocean that causes warm water to migrate eastward, increasing the likeliness of heavy precipitation in the western United States?',
    options: ['Upwelling', 'Downwelling', 'El Niño', 'La Niña'], answer: 2,
    trap: 'La Niña is the opposite (cold water, stronger westward winds).',
    why: ['El Niño: winds weaken, warm water flows east toward the Americas and suppresses upwelling (Apr 28 Slide 34).'] }),
  mc({ id: 'g178-rq-apr28-3', topicId: 'g178-u3-coastal-pollution', lec: 'apr28', pdfPage: 8, slide: 52, keyed: true,
    prompt: 'What kind of coastal ecosystem is shown by this picture?',
    options: ['Coral reef', 'Mangrove forest', 'Salt marsh', 'Kelp forest'], answer: 2,
    picture: { src: P + 'apr28-p6-s43-salt-marsh-q.jpg', slideLabel: 'Apr 28 · Review Question 3 photo (caption hidden)', observed: 'Grassy tidal flat cut by winding water channels.' },
    trap: 'Mangroves are trees. This is grass.',
    why: ['Salt marsh = grassy, gently sloping shore flooded by tides, with winding tidal creeks (Apr 28 Slide 43).'] }),
  mc({ id: 'g178-rq-apr28-4', topicId: 'g178-u3-coastal-pollution', lec: 'apr28', pdfPage: 8, slide: 54, keyed: true,
    prompt: 'The ______ zone is a layer of the ocean that is the most biologically productive due to the abundant sunlight and growth of phytoplankton.',
    options: ['photic', 'pelagic', 'benthic', 'intertidal'], answer: 0,
    trap: 'Photic = photo = light.',
    why: ['Photic = top, sunlit layer, where phytoplankton photosynthesize.', 'Pelagic = between surface and floor; benthic = the floor.'] }),
  mc({ id: 'g178-rq-apr28-5', topicId: 'g178-u3-coastal-pollution', lec: 'apr28', pdfPage: 12, slide: 82, keyed: true,
    prompt: 'Which part of the open ocean has the greatest amount of net primary productivity?',
    options: ['Photic', 'Pelagic', 'Benthic', 'There is no significant difference between each layer.'], answer: 0,
    trap: 'Same idea as the last question, worded differently. Primary productivity needs sunlight.',
    why: ['Net primary productivity = plants/algae making food by photosynthesis, which needs light → photic zone.'] }),
  mc({ id: 'g178-rq-apr28-6', topicId: 'g178-u3-coastal-pollution', lec: 'apr28', pdfPage: 12, slide: 84, keyed: true,
    prompt: 'Due to biomagnification, which ocean organisms would you predict to have high levels of mercury poisoning and be unsafe for consumption?',
    options: ['Producers, like phytoplankton', 'Primary consumers, like clams', 'Secondary consumers, like small fish', 'Top consumers, like sharks'], answer: 3,
    trap: 'Same rule as DDT: top of the food chain.',
    why: ['Lecture: pregnant women and children should avoid fish high in mercury like swordfish, shark and albacore tuna (Apr 28 Slide 76).'] }),
  mc({ id: 'g178-rq-apr28-7', topicId: 'g178-u3-coastal-pollution', lec: 'apr28', pdfPage: 12, slide: 86, keyed: true,
    prompt: 'Which of these is a result of carbon dioxide being absorbed into the oceans from the atmosphere?',
    options: ['A decrease in ocean water pH', 'An increase in carbonate ion availability', 'Greater coral reef diversity and density', 'A decrease in the rate at which shells dissolve'], answer: 0,
    trap: 'Every wrong answer is backwards.',
    why: ['CO2 + seawater → more acidic → lower pH (ocean acidification).', 'Carbonate becomes LESS available, so shells dissolve FASTER and reefs shrink (Apr 28 Slide 81).'] }),
  mc({ id: 'g178-rq-apr30-8', topicId: 'g178-u3-fisheries-conservation', lec: 'apr30', pdfPage: 6, slide: 41, keyed: true,
    prompt: 'What form of commercial fishing is the most damaging to benthic ecosystems?',
    options: ['Longline fishing', 'Purse seining', 'Trawling', 'Driftnetting'], answer: 2,
    trap: 'Benthic = sea floor. Which gear touches the floor?',
    why: ['Bottom trawling drags weighted nets across the sea floor, destroying benthic habitat (Apr 30 Slide 35, compared to clear-cutting).'] }),
  mc({ id: 'g178-rq-apr30-9', topicId: 'g178-u3-fisheries-conservation', lec: 'apr30', pdfPage: 6, slide: 43, keyed: true,
    prompt: 'What extractive activities by humans are allowed within marine reserves?',
    options: ['Recreational fishing', 'Commercial longline and trawl fishing', 'Oil drilling', 'No extractive activities are allowed.'], answer: 3,
    trap: 'Marine RESERVE ≠ marine protected area (MPA). MPAs still allow fishing.',
    why: ['Marine reserves prohibit fishing (Apr 30 Slide 38).', 'MPAs restrict some activities like oil drilling but allow fishing.'] }),
  mc({ id: 'g178-rq-may05-1', topicId: 'g178-u4-fossil-eroi-rebound', lec: 'may05', pdfPage: 6, slide: 43, keyed: true,
    prompt: 'Which fossil fuel was formed from dense, woody material and has the greatest reserves-to-production (R/P) estimate?',
    options: ['Coal', 'Oil', 'Natural gas'], answer: 0,
    trap: 'Oil and gas came from marine plankton, not wood.',
    why: ['Coal formed from woody plant matter (May 5 Slide 28).', 'R/P: oil ≈ 53 years, gas ≈ 54, coal ≈ 110 (May 5 Slide 39).'] }),
  mc({ id: 'g178-rq-may05-2', topicId: 'g178-u4-fossil-eroi-rebound', lec: 'may05', pdfPage: 6, slide: 45, keyed: true,
    prompt: 'Which fossil fuel is a mixture of hydrocarbons that must be separated before they can be individually used as different fuels?',
    options: ['Coal', 'Oil', 'Natural gas'], answer: 1,
    trap: 'Think "refinery".',
    why: ['Crude oil is a mixture of hundreds of hydrocarbons separated by refining (May 5 Slide 33).'] }),
  mc({ id: 'g178-rq-may05-3', topicId: 'g178-u4-fossil-eroi-rebound', lec: 'may05', pdfPage: 6, slide: 47, keyed: true,
    prompt: 'What “unconventional” fossil fuel is being extracted in Alberta, Canada, and shipped into the United States through the Keystone pipeline?',
    options: ['Methane hydrates', 'Shale oil', 'Oil sands'], answer: 2,
    trap: 'Alberta = oil sands (also called tar sands). Shale oil and methane hydrates are different unconventional fuels.',
    why: ['Oil sands = sand/clay with bitumen, strip-mined or steamed out in Alberta (Apr 30 Slides 59–61).'] }),
  mc({ id: 'g178-rq-may07-4', topicId: 'g178-u4-fossil-eroi-rebound', lec: 'may07', pdfPage: 6, slide: 38, keyed: true,
    prompt: 'What extraction technology pumps chemically treated water under high pressure into layers of rock to crack them, releasing methane?',
    options: ['Directional drilling', 'Oil sands', 'Hydraulic fracturing', 'Mountaintop removal'], answer: 2,
    trap: '"Crack" = fracture.',
    why: ['Hydraulic fracturing (fracking) cracks shale with pressurized water, sand and chemicals.'] }),
  mc({ id: 'g178-rq-may07-5', topicId: 'g178-u4-fossil-eroi-rebound', lec: 'may07', pdfPage: 7, slide: 40, keyed: true,
    prompt: 'Which fossil fuel can escape during transportation, enter the atmosphere, and directly become a greenhouse gas?',
    options: ['Coal', 'Oil', 'Natural gas'], answer: 2,
    trap: 'Only one of these is already a gas.',
    why: ['Natural gas is mostly methane, a greenhouse gas. About 2.7% of gas piped to homes and businesses escapes (May 7 Slide 24).'] }),
  mc({ id: 'g178-rq-may07-6', topicId: 'g178-u4-fossil-eroi-rebound', lec: 'may07', pdfPage: 7, slide: 42, keyed: true,
    prompt: 'As a result of the 1970s energy crisis, where does the United States now import most of its oil from?',
    options: ['Canada', 'Saudi Arabia', 'Mexico', 'OPEC nations'], answer: 0,
    trap: 'The 1970s crisis came FROM OPEC, so the U.S. diversified away from it.',
    why: ['After the 1973 OPEC embargo, the U.S. supported Canadian oil sands and pipelines to reduce risk (May 7 Slide 37).'] }),
  mc({ id: 'g178-rq-may07-7', topicId: 'g178-u4-fossil-eroi-rebound', lec: 'may07', pdfPage: 9, slide: 53, keyed: true,
    prompt: 'Which of these does NOT accurately describe changes in U.S. energy use since 1970?',
    options: ['Per capita energy use has decreased.', 'Energy intensity has decreased.', 'Energy efficiency has decreased.', 'All of these changes have taken place since 1970.'], answer: 2,
    trap: 'Lower energy intensity means HIGHER efficiency. Don\'t let "decreased" in every option blur together.',
    why: ['Energy intensity = energy per dollar of GDP. It went down, which means efficiency went UP (May 7 Slide 46).', 'So "efficiency has decreased" is the false one.'] }),
];

// ---------------------------------------------------------------------------------------------
// Part B · caption-hidden picture questions
// ---------------------------------------------------------------------------------------------
const PICTURES: CourseExamQuestion[] = [
  mc({ id: 'g178-pic-normal', topicId: 'g178-u3-circulation-enso', lec: 'apr28', pdfPage: 5, slide: 33,
    prompt: 'This diagram of the tropical Pacific shows warm water piled up near Indonesia and cold water rising along Peru. Which conditions are shown?',
    options: ['Normal conditions', 'El Niño conditions', 'La Niña conditions', 'Downwelling off South America'], answer: 0,
    picture: { src: P + 'apr28-p5-s33-normal-q.jpg', slideLabel: 'Apr 28 · Slide 33 (caption hidden)', observed: 'Pacific cross-section, warm pool in the west, upwelling of deep cold water in the east.' },
    trap: 'La Niña looks similar but stronger. The lecture figure labels this one as the baseline.',
    why: ['Normally trade winds blow east → west, piling warm water near Indonesia.', 'Cold, nutrient-rich water upwells off Peru. The slide caption reads "(a) Normal conditions".'] }),
  mc({ id: 'g178-pic-elnino', topicId: 'g178-u3-circulation-enso', lec: 'apr28', pdfPage: 5, slide: 34,
    prompt: 'In this diagram the warm water has spread east across the Pacific and the cold water off Peru stays deep. What is happening, and what happens to Peru\'s fishery?',
    options: ['El Niño; upwelling is suppressed and the fishery suffers', 'La Niña; upwelling strengthens and the fishery booms', 'Normal conditions; nothing changes', 'El Niño; upwelling strengthens and the fishery booms'], answer: 0,
    picture: { src: P + 'apr28-p5-s34-elnino-q.jpg', slideLabel: 'Apr 28 · Slide 34 (caption hidden)', observed: 'Warm water spread to the east; deep, cold water stays below the surface off South America.' },
    trap: 'Two parts to get right: the name AND the effect.',
    why: ['El Niño: winds weaken, warm water moves east, upwelling along the Americas is suppressed (Apr 28 Slide 34).', 'No upwelling = fewer nutrients = fewer fish.'] }),
  mc({ id: 'g178-pic-mangrove', topicId: 'g178-u3-coastal-pollution', lec: 'apr28', pdfPage: 7, slide: 44,
    prompt: 'What coastal ecosystem is shown?',
    options: ['Salt marsh', 'Mangrove forest', 'Kelp forest', 'Estuary'], answer: 1,
    picture: { src: P + 'apr28-p7-s44-mangrove-q.jpg', slideLabel: 'Apr 28 · Slide 44 (caption hidden)', observed: 'Trees standing in shallow water on tangled stilt roots.' },
    trap: 'Kelp is underwater algae, not trees.',
    why: ['Mangroves = salt-tolerant trees with stilt roots, on tropical and subtropical coasts (Apr 28 Slide 44).'] }),
  mc({ id: 'g178-pic-bleach', topicId: 'g178-u3-coastal-pollution', lec: 'apr28', pdfPage: 7, slide: 49,
    prompt: 'This coral has turned white. What happened?',
    options: ['It lost its zooxanthellae because it was stressed by warmer water or pollution', 'It was covered in sediment from bottom trawling', 'It is a healthy coral that grows in deep water', 'It was killed by an oil spill'], answer: 0,
    picture: { src: P + 'apr28-p7-s49-bleaching-q.jpg', slideLabel: 'Apr 28 · Slide 49 (caption hidden)', observed: 'Pale, white coral colonies on a reef.' },
    trap: 'Bleaching = losing the algae that give coral its color and food.',
    why: ['Coral bleaching: zooxanthellae lose color and die, depriving the coral of nutrition (Apr 28 Slide 49).', 'Caused by stress from higher water temperature and pollution.'] }),
  mc({ id: 'g178-pic-trawl', topicId: 'g178-u3-fisheries-conservation', lec: 'apr30', pdfPage: 4, slide: 27,
    prompt: 'What fishing method is shown?',
    options: ['Purse seining', 'Driftnetting', 'Longline fishing', 'Bottom trawling'], answer: 3,
    picture: { src: P + 'apr30-p4-s27-trawl-q.jpg', slideLabel: 'Apr 30 · Slide 27 (caption hidden)', observed: 'A cone-shaped net dragged along the sea floor behind a boat.' },
    trap: 'The net is on the bottom. Driftnets hang in open water.',
    why: ['Bottom trawling drags a weighted cone-shaped net along the benthic zone (Apr 30 Slide 27).'] }),
];

// ---------------------------------------------------------------------------------------------
// Part C · exam-style trap questions from the lecture slides
// ---------------------------------------------------------------------------------------------
const TRAPS: CourseExamQuestion[] = [
  mc({ id: 'g178-tr-biocontrol', topicId: 'g178-u1-pests-gmo-organic', lec: 'mar26', pdfPage: 6, slide: 34,
    prompt: 'The cactus moth was introduced to Australia to control invasive prickly pear. What does its later history show?',
    options: ['Biocontrol agents can themselves become pests', 'Biocontrol always fails', 'Biocontrol is banned under organic rules', 'Pests cannot evolve resistance to biocontrol'], answer: 0,
    trap: 'It WORKED in Australia. The problem came later.',
    why: ['The moth succeeded in Australia, was also used in Caribbean countries, spread into the U.S., and now eats native cacti (Mar 26 Slide 34).'] }),
  mc({ id: 'g178-tr-treadmill', topicId: 'g178-u1-pests-gmo-organic', lec: 'mar26', pdfPage: 5, slide: 30,
    prompt: 'A pesticide works well for a few years, then stops working, so the farmer switches to a new one. This cycle is called',
    options: ['the pesticide treadmill', 'biomagnification', 'integrated pest management', 'the Green Revolution'], answer: 0,
    trap: 'This is about evolution of resistance, not toxins moving up food chains.',
    why: ['A few pests carry genes to survive, reproduce, and the population becomes resistant.', 'The pesticide must be replaced: the "pesticide treadmill" (Mar 26 Slide 30).'] }),
  mc({ id: 'g178-tr-foodmiles', topicId: 'g178-u1-pests-gmo-organic', lec: 'mar31', pdfPage: 9, slide: 68,
    prompt: 'According to life-cycle analysis in lecture, where do most of a food\'s greenhouse gas emissions occur?',
    options: ['At the farm or feedlot, mostly from producing animal products', 'In transport (food miles)', 'In grocery store refrigeration', 'In packaging'], answer: 0,
    trap: 'Buying local feels like the big fix, but transport is small.',
    why: ['Food miles contribute only about 4–5% of food greenhouse gas emissions.', 'About 83% occur at the farm or feedlot, mainly producing animal products (Mar 31 Slide 68).'] }),
  mc({ id: 'g178-tr-organic3', topicId: 'g178-u1-pests-gmo-organic', lec: 'mar31', pdfPage: 6, slide: 38,
    prompt: 'Under USDA organic rules (Table 10.2), how long must land be free of prohibited substances before crops grown on it can be called organic?',
    options: ['3 years', '1 year', '6 months', '10 years'], answer: 0,
    trap: 'A specific number he put on the slide.',
    why: ['"The land must be free of prohibited substances for 3 years" (Mar 31 Slide 38). Also: no GE crops, no irradiation, no sewage sludge.'] }),
  mc({ id: 'g178-tr-lowld50', topicId: 'g178-u2-hazards-toxicology', lec: 'apr14', pdfPage: 11, slide: 64,
    prompt: 'Chemical X has an LD50 of 5 mg/kg. Chemical Y has an LD50 of 500 mg/kg. Which statement is correct?',
    options: ['X is more acutely toxic, because less of it kills half the test animals', 'Y is more toxic, because its number is larger', 'They are equally toxic; LD50 only measures dose', 'Neither can be compared without an ED50'], answer: 0,
    trap: 'Bigger number = SAFER for LD50.',
    why: ['Low LD50 indicates high toxicity; high LD50 indicates low toxicity (Apr 14 Slide 64).'] }),
  mc({ id: 'g178-tr-threshold', topicId: 'g178-u2-hazards-toxicology', lec: 'apr14', pdfPage: 11, slide: 65,
    prompt: 'On a dose-response curve, nothing happens at low doses, then effects begin above a certain dose. That dose is the',
    options: ['threshold dose', 'LD50', 'ED50', 'synergistic dose'], answer: 0,
    trap: 'LD50/ED50 are the 50% points, further up the curve.',
    why: ['Below the threshold, the body can metabolize or excrete the toxicant; above it, the body is overwhelmed (Apr 14 Slide 65).'] }),
  mc({ id: 'g178-tr-endocurve', topicId: 'g178-u2-endocrine-biomagnif', lec: 'apr14', pdfPage: 11, slide: 66,
    prompt: 'Why are endocrine disruptors hard to study with a normal dose-response curve?',
    options: ['Their effects can be strongest at low doses, giving U- or J-shaped curves', 'They only work at very high doses', 'They never affect humans', 'Their LD50 is always zero'], answer: 0,
    trap: 'The usual assumption is "more dose = more effect". Hormones break that.',
    why: ['The body is geared to respond to minute hormone doses, so responses may DECREASE as dose increases (Apr 14 Slide 66).'] }),
  mc({ id: 'g178-tr-alligator', topicId: 'g178-u2-endocrine-biomagnif', lec: 'apr14', pdfPage: 6, slide: 36,
    prompt: 'Louis Guillette found that alligators in lakes with agricultural runoff had',
    options: ['hormonal imbalances: low testosterone in males and high estrogen in females', 'cancer from carcinogens', 'thin eggshells from DDT', 'mercury poisoning'], answer: 0,
    trap: 'Thin eggshells = birds of prey and DDT. Alligators = hormones.',
    why: ['Guillette compared alligators from polluted and cleaner lakes and found hormonal imbalances (Apr 14 Slide 36).', 'Tyrone Hayes found feminized male frogs with atrazine (Slide 37).'] }),
  mc({ id: 'g178-tr-seeps', topicId: 'g178-u3-coastal-pollution', lec: 'apr28', pdfPage: 10, slide: 74,
    prompt: 'About half of the total petroleum in the ocean comes from',
    options: ['natural seeps in the ocean bottom', 'large tanker spills like the Exxon Valdez', 'offshore platform explosions like Deepwater Horizon', 'plastic breaking down'], answer: 0,
    trap: 'The famous spills get the headlines, but they are infrequent.',
    why: ['"About half of the total petroleum in the ocean comes from natural seeps" — the seepage is diffuse, so impacts are less (Apr 28 Slide 74).'] }),
  mc({ id: 'g178-tr-plastic10', topicId: 'g178-u3-coastal-pollution', lec: 'apr28', pdfPage: 10, slide: 73,
    prompt: 'About 90% of the plastic entering the oceans comes from',
    options: ['10 river systems in East Asia, South Asia and Africa', 'ships dumping trash at sea', 'U.S. coastal cities', 'the Great Pacific Garbage Patch'], answer: 0,
    trap: 'The garbage patch is where plastic ends up, not where it comes from.',
    why: ['"90% of plastics entering the oceans come from 10 river systems in East Asia, South Asia, and Africa" (Apr 28 Slide 73).'] }),
  mc({ id: 'g178-tr-mpa', topicId: 'g178-u3-fisheries-conservation', lec: 'apr30', pdfPage: 5, slide: 37,
    prompt: 'Which statement about marine protected areas (MPAs) is true?',
    options: ['They restrict some activities like oil drilling but usually still allow fishing', 'They ban all fishing', 'They cover about half of the ocean', 'They are the same thing as marine reserves'], answer: 0,
    trap: 'MPA ≠ reserve. Only reserves ban fishing.',
    why: ['MPAs restrict some human activities (like oil drilling) but allow fishing; about 3% of ocean waters have this designation (Apr 30 Slide 37).'] }),
  mc({ id: 'g178-tr-cod', topicId: 'g178-u3-fisheries-conservation', lec: 'apr30', pdfPage: 4, slide: 29,
    prompt: 'What happened to the Atlantic cod fishery off Canada?',
    options: ['By 1992 mature cod were at about 10% of natural abundance, leading to a fishing ban', 'It recovered fully once aquaculture began', 'It collapsed because of El Niño', 'It was never overfished'], answer: 0,
    trap: 'Overharvesting and bottom trawling, not climate.',
    why: ['Cod catches dropped in the 1970s from overharvesting and bottom trawling (Slide 28).', 'By 1992 mature cod were at 10% of natural abundance → a two-year ban (Slide 29); all major Canadian cod fisheries banned in 1994 (Slide 30).'] }),
  mc({ id: 'g178-tr-fishdown', topicId: 'g178-u3-fisheries-conservation', lec: 'apr30', pdfPage: 5, slide: 33,
    prompt: 'The "slimehead" was renamed "orange roughy" so it would sell. This is an example of',
    options: ['fishing down the food chain', 'bycatch', 'a marine reserve', 'aquaculture'], answer: 0,
    trap: 'Bycatch is accidental. This is deliberate targeting of new species.',
    why: ['As big fish run out, fleets target formerly undesirable species, often smaller and lower in the food chain (Apr 30 Slides 32–33).'] }),
  mc({ id: 'g178-tr-eroi', topicId: 'g178-u4-fossil-eroi-rebound', lec: 'may05', pdfPage: 3, slide: 25,
    prompt: 'An oil field returns 110 units of energy for every 10 units invested to extract it. What are the EROI and the net energy?',
    options: ['EROI = 11; net energy = 100', 'EROI = 100; net energy = 11', 'EROI = 0.09; net energy = 120', 'EROI = 11; net energy = 120'], answer: 0,
    trap: 'EROI divides, net energy subtracts.',
    why: ['EROI = energy returned ÷ energy invested = 110 ÷ 10 = 11.', 'Net energy = returned − invested = 110 − 10 = 100 (May 5 Slides 24–25).'] }),
  mc({ id: 'g178-tr-eroitrend', topicId: 'g178-u4-fossil-eroi-rebound', lec: 'may05', pdfPage: 3, slide: 25,
    prompt: 'EROI for conventional U.S. oil and gas fell from about 24:1 in the 1950s to about 11:1. Why?',
    options: ['The easy, accessible deposits were used first, so extraction now takes more energy', 'Oil became more energy-rich', 'Cars became more efficient', 'OPEC raised prices'], answer: 0,
    trap: 'EROI is about the energy cost of extraction, not price.',
    why: ['Ratios fall when resources become depleted and harder to extract (May 5 Slide 25).'] }),
  mc({ id: 'g178-tr-rp', topicId: 'g178-u4-fossil-eroi-rebound', lec: 'may05', pdfPage: 6, slide: 39,
    prompt: 'Oil reserves are about 1.7 trillion barrels and production is about 32 billion barrels per year. About how many years remain at this rate?',
    options: ['About 53 years', 'About 110 years', 'About 5 years', 'About 530 years'], answer: 0,
    trap: 'Trillion ÷ billion: 1,700 ÷ 32.',
    why: ['R/P = reserves ÷ annual production = 1,700 billion ÷ 32 billion ≈ 53 years (May 5 Slide 39).', 'Coal is about 110 years; natural gas about 54.'] }),
  mc({ id: 'g178-tr-peak', topicId: 'g178-u4-fossil-eroi-rebound', lec: 'may05', pdfPage: 5, slide: 41,
    prompt: 'In 1956, geologist M. King Hubbert predicted U.S. oil production would peak in',
    options: ['1970', '2000', '1956', '2020'], answer: 0,
    trap: 'The prediction (1956) and the peak (1970) are different dates.',
    why: ['Hubbert predicted in 1956 that U.S. oil would peak in 1970, which came true (May 5 Slide 41).'] }),
  mc({ id: 'g178-tr-effcons', topicId: 'g178-u4-fossil-eroi-rebound', lec: 'may07', pdfPage: 7, slide: 44,
    prompt: 'Which pair is correct?',
    options: ['Replacing incandescent bulbs with LEDs = efficiency; turning lights off when you leave = conservation', 'Turning lights off = efficiency; LEDs = conservation', 'Both are conservation', 'Both are efficiency'], answer: 0,
    trap: 'Efficiency = technology. Conservation = behavior.',
    why: ['Energy efficiency: same output with less energy, from improved technology.', 'Energy conservation: reducing wasteful use, from behavioral choices (May 7 Slide 44).'] }),
  mc({ id: 'g178-tr-rebound', topicId: 'g178-u4-fossil-eroi-rebound', lec: 'may07', pdfPage: 9, slide: 51,
    prompt: 'After buying a car with double the gas mileage, a driver starts taking more road trips, so total fuel use barely drops. This is the',
    options: ['rebound effect', 'peak oil effect', 'energy intensity effect', 'precautionary principle'], answer: 0,
    trap: 'The technology worked. Behavior cancelled it.',
    why: ['Gains in efficiency may be offset when people use more; in some cases this completely erases the gains (May 7 Slide 51).'] }),
];

/** Practice-exam questions appended to the original GEOG 178 Exam II set. */
export const GEOG178_PRACTICE_BANK: CourseExamQuestion[] = [...KEYED, ...PICTURES, ...TRAPS];
