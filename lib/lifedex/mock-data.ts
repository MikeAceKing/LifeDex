import type {
  DemoAnalyzeKey,
  LifeDexEntry,
  LifeDexRawEntry,
} from "@/lib/lifedex/types";

const rawEntries: LifeDexRawEntry[] = [
  {
    id: "monstera-deliciosa",
    entryNumber: "LDX-001",
    name: "Monstera Deliciosa",
    category: "plant",
    title: "Split-leaf interior climber with iconic fenestration",
    shortDescription:
      "A tropical aroid known for glossy split leaves, fast climbing growth, and strong interior design appeal.",
    imageUrl: "/entries/monstera.svg",
    confidence: 0.94,
    discoveredAt: "2026-04-04T09:24:00.000Z",
    tags: ["Indoor", "Tropical", "Beginner-friendly", "Statement foliage"],
    rarity: "uncommon",
    status: "cataloged",
    quickFacts: [
      { label: "Scientific name", value: "Monstera deliciosa" },
      { label: "Common names", value: "Swiss cheese plant, split-leaf monstera" },
      { label: "Growth style", value: "Climbing evergreen perennial" },
      { label: "Visual signature", value: "Large fenestrated leaves" },
    ],
    classification: [
      { label: "Family", value: "Araceae" },
      { label: "Genus", value: "Monstera" },
      { label: "Type", value: "Ornamental tropical foliage plant" },
    ],
    origin: [
      { label: "Native range", value: "Southern Mexico to Panama" },
      { label: "Climate", value: "Humid tropical forest understory" },
      { label: "Cultivation note", value: "Popular indoor specimen worldwide" },
    ],
    characteristics: [
      { label: "Leaf shape", value: "Heart-shaped when young, perforated when mature" },
      { label: "Growth pace", value: "Moderate to vigorous with support" },
      { label: "Display habit", value: "Best trained on a moss pole or stake" },
    ],
    careGuide: [
      { label: "Sunlight", value: "Bright indirect light" },
      { label: "Watering", value: "Water when top 2 to 3 cm of soil dries" },
      { label: "Soil", value: "Chunky aroid mix with strong drainage" },
      { label: "Feeding", value: "Balanced fertilizer during active growth" },
      { label: "Humidity", value: "Medium to high humidity preferred" },
    ],
    safetyNotes: [
      "Contains calcium oxalate crystals and can irritate pets or children if chewed.",
      "Overwatering is a more common problem than underwatering.",
    ],
    notes: [
      "Fenestrations often increase as light, maturity, and support improve.",
      "Aerial roots can be guided into the pot or attached to a support.",
    ],
    relatedItems: [
      { id: "mechanical-keyboard", relation: "Often photographed beside desk plants" },
      { id: "avocado-toast", relation: "Pairs with lifestyle and kitchen content shoots" },
    ],
    stats: [
      { label: "Care ease", value: 82 },
      { label: "Light demand", value: 63 },
      { label: "Growth speed", value: 78 },
      { label: "Collector appeal", value: 86 },
    ],
    timeline: [
      {
        label: "Indexed",
        value: "09:24",
        description: "Discovery converted into a cataloged foliage profile.",
      },
      {
        label: "Origin note",
        value: "Tropical",
        description: "Matched to humid understory habitat patterns.",
      },
      {
        label: "Care ready",
        value: "5 guides",
        description: "Care guidance prepared for future enrichment workflows.",
      },
    ],
  },
  {
    id: "porsche-911",
    entryNumber: "LDX-014",
    name: "Porsche 911",
    category: "car",
    title: "Rear-engined performance coupe with enduring silhouette",
    shortDescription:
      "A long-running sports car line celebrated for its compact proportions, precision handling, and instantly recognizable profile.",
    imageUrl: "/entries/porsche.svg",
    confidence: 0.91,
    discoveredAt: "2026-04-04T11:08:00.000Z",
    tags: ["Performance", "Coupe", "German engineering", "Collector favorite"],
    rarity: "signature",
    status: "new-entry",
    quickFacts: [
      { label: "Manufacturer", value: "Porsche" },
      { label: "Lineage", value: "911 series" },
      { label: "Body style", value: "Two-door sports coupe" },
      { label: "Known for", value: "Rear-engine layout and timeless design" },
    ],
    classification: [
      { label: "Segment", value: "Performance road car" },
      { label: "Layout", value: "Rear-engine, rear or all-wheel drive" },
      { label: "Design language", value: "Low roofline with round headlamp signature" },
    ],
    origin: [
      { label: "Origin country", value: "Germany" },
      { label: "Heritage", value: "Continuous production sports-car icon" },
      { label: "Production notes", value: "Multiple generations with careful evolution" },
    ],
    characteristics: [
      { label: "Driving feel", value: "Precise, planted, confidence-building at speed" },
      { label: "Recognition cue", value: "Wide rear haunches and compact cabin" },
      { label: "Collector note", value: "Strong enthusiast demand across generations" },
    ],
    technicalSpecs: [
      { label: "Powertrain", value: "Flat-six petrol architecture across many trims" },
      { label: "Horsepower band", value: "Varies widely by trim and generation" },
      { label: "Transmission", value: "Manual or dual-clutch options common" },
      { label: "Fabrication era", value: "Modern entry modeled from contemporary styling" },
    ],
    safetyNotes: [
      "Exact trim cannot be guaranteed without a clearer view of wheels, lights, and badging.",
      "The 911 silhouette is distinct, but many generations share overlapping cues.",
    ],
    notes: [
      "This entry focuses on the recognizable family identity rather than a specific trim level.",
    ],
    relatedItems: [
      { id: "mechanical-keyboard", relation: "Shared enthusiast interest in tactile design" },
      { id: "monstera-deliciosa", relation: "Often staged in premium interior content" },
    ],
    stats: [
      { label: "Visual recognition", value: 93 },
      { label: "Heritage depth", value: 97 },
      { label: "Technical intrigue", value: 88 },
      { label: "Collector appeal", value: 95 },
    ],
    timeline: [
      {
        label: "Scan complete",
        value: "11:08",
        description: "Performance silhouette matched against premium vehicle archetypes.",
      },
      {
        label: "Lineage lock",
        value: "911",
        description: "Family identity confirmed from body shape and light geometry.",
      },
      {
        label: "Spec mode",
        value: "Ready",
        description: "Technical panel prepared for later trim-level enrichment.",
      },
    ],
  },
  {
    id: "african-elephant",
    entryNumber: "LDX-019",
    name: "African Elephant",
    category: "animal",
    title: "Large social land mammal recognized by trunk, tusks, and immense memory",
    shortDescription:
      "The largest living land animal, known for its trunk, complex family groups, strong memory, and important ecological role across African landscapes.",
    imageUrl: "/entries/elephant.svg",
    confidence: 0.92,
    discoveredAt: "2026-04-04T13:18:00.000Z",
    tags: ["Wildlife", "Herbivore", "Mammal", "High recognition"],
    rarity: "signature",
    status: "cataloged",
    quickFacts: [
      { label: "Animal type", value: "Large terrestrial mammal" },
      { label: "Known for", value: "Trunk, tusks, ears, and strong family bonds" },
      { label: "Diet", value: "Herbivorous browser and grazer" },
      { label: "Social pattern", value: "Matriarch-led family groups" },
    ],
    classification: [
      { label: "Family", value: "Elephantidae" },
      { label: "Genus", value: "Loxodonta" },
      { label: "Category", value: "African elephant archetype" },
    ],
    origin: [
      { label: "Region", value: "Sub-Saharan Africa" },
      { label: "Landscape", value: "Savannas, forests, and mixed grasslands" },
      { label: "Ecological role", value: "Landscape-shaping keystone herbivore" },
    ],
    characteristics: [
      { label: "Body cue", value: "Massive body with column-like legs" },
      { label: "Head cue", value: "Long trunk and prominent tusks" },
      { label: "Behavior cue", value: "Protective group movement and alert posture" },
    ],
    habitat: [
      { label: "Preferred habitat", value: "Savanna, woodland, and forest edges" },
      { label: "Water need", value: "Regular access to water is important" },
      { label: "Movement", value: "Long-distance travel across large ranges" },
    ],
    safetyNotes: [
      "Wild elephants should always be observed from a safe distance.",
      "Exact species or subspecies may need clearer side profile or location context.",
    ],
    notes: [
      "This prototype entry represents a broad African elephant identification rather than a precise species classification.",
    ],
    relatedItems: [
      { id: "monstera-deliciosa", relation: "Both connect strongly to habitat education" },
      { id: "avocado-toast", relation: "Shared use in educational nature and conservation content" },
    ],
    stats: [
      { label: "Recognition clarity", value: 95 },
      { label: "Habitat interest", value: 88 },
      { label: "Education value", value: 96 },
      { label: "Collector appeal", value: 91 },
    ],
    timeline: [
      {
        label: "Matched",
        value: "13:18",
        description: "Silhouette and trunk profile aligned with a wildlife archetype.",
      },
      {
        label: "Category",
        value: "Animal",
        description: "Routed into habitat and behavior-focused entry generation.",
      },
      {
        label: "Ready",
        value: "Indexed",
        description: "Core ecological notes prepared for future enrichment.",
      },
    ],
  },
  {
    id: "avocado-toast",
    entryNumber: "LDX-026",
    name: "Avocado Toast",
    category: "food",
    title: "Open-faced breakfast plate built on ripe avocado texture",
    shortDescription:
      "A modern brunch staple that combines toasted bread with avocado, seasoning, and often citrus, herbs, or toppings for richness and contrast.",
    imageUrl: "/entries/avocado-toast.svg",
    confidence: 0.87,
    discoveredAt: "2026-04-04T08:10:00.000Z",
    tags: ["Brunch", "Savory", "Cafe staple", "Fresh ingredients"],
    rarity: "common",
    status: "cataloged",
    quickFacts: [
      { label: "Dish type", value: "Open-faced toast" },
      { label: "Primary ingredient", value: "Mashed or sliced avocado" },
      { label: "Serving moment", value: "Breakfast or brunch" },
      { label: "Texture profile", value: "Creamy, crisp, and lightly acidic" },
    ],
    classification: [
      { label: "Cuisine style", value: "Modern cafe and casual brunch" },
      { label: "Base", value: "Toasted sourdough or country bread" },
      { label: "Flexible toppings", value: "Egg, chili flakes, seeds, herbs, lemon" },
    ],
    origin: [
      { label: "Popularization", value: "Global cafe culture in the 2010s" },
      { label: "Ingredient roots", value: "Avocado long used in Central and South America" },
      { label: "Service context", value: "Common in urban breakfast menus" },
    ],
    characteristics: [
      { label: "Flavor profile", value: "Rich, grassy, tangy, and salty" },
      { label: "Visual cue", value: "Green spread on toasted bread with toppings" },
      { label: "Typical plating", value: "Minimalist plate with garnish" },
    ],
    nutrition: [
      { label: "Highlights", value: "Healthy fats, fiber, and moderate carbohydrates" },
      { label: "Protein", value: "Depends on extras such as egg or seeds" },
      { label: "Preparation style", value: "Fresh assembly with little cooking beyond toast" },
    ],
    safetyNotes: [
      "Exact topping details may shift nutritional value significantly.",
      "Toast toppings can hide allergens such as sesame, dairy, or egg.",
    ],
    notes: [
      "This entry describes the dish archetype rather than a single recipe variant.",
    ],
    relatedItems: [
      { id: "monstera-deliciosa", relation: "Common companion in lifestyle table photography" },
      { id: "mechanical-keyboard", relation: "Appears in desk setup and productivity scenes" },
    ],
    stats: [
      { label: "Freshness impression", value: 84 },
      { label: "Visual recognizability", value: 79 },
      { label: "Nutrition interest", value: 71 },
      { label: "Cafe popularity", value: 90 },
    ],
    timeline: [
      {
        label: "Scan complete",
        value: "08:10",
        description: "Plating and ingredient colors mapped to a brunch dish pattern.",
      },
      {
        label: "Flavor note",
        value: "Savory",
        description: "Texture and topping assumptions routed into the food profile.",
      },
      {
        label: "Overview ready",
        value: "Generated",
        description: "Educational food summary prepared for the index entry.",
      },
    ],
  },
  {
    id: "mechanical-keyboard",
    entryNumber: "LDX-042",
    name: "Mechanical Keyboard",
    category: "object",
    title: "Input device built for tactile feel, customization, and desk presence",
    shortDescription:
      "A hardware keyboard using individual switches under each key, prized for tactile response, acoustics, and modular enthusiast culture.",
    imageUrl: "/entries/keyboard.svg",
    confidence: 0.89,
    discoveredAt: "2026-04-03T18:42:00.000Z",
    tags: ["Desk setup", "Hardware", "Tactile", "Customizable"],
    rarity: "rare",
    status: "field-note",
    quickFacts: [
      { label: "Object type", value: "Computer input device" },
      { label: "Signature trait", value: "Per-key mechanical switch design" },
      { label: "Appeal", value: "Typing feel, sound, and customization" },
      { label: "Scene", value: "Workspace, gaming, and enthusiast desks" },
    ],
    classification: [
      { label: "Subtype", value: "Mechanical keyboard" },
      { label: "Layout", value: "Compact desk-focused format" },
      { label: "Use case", value: "Typing, programming, gaming, and creative work" },
    ],
    origin: [
      { label: "Modern culture", value: "Strong online and maker community adoption" },
      { label: "Manufacturing note", value: "Often assembled from switches, plate, case, and keycaps" },
      { label: "Design trend", value: "Premium materials and acoustics became major differentiators" },
    ],
    characteristics: [
      { label: "Key feel", value: "Tactile or linear depending on switch type" },
      { label: "Build materials", value: "Plastic, aluminum, foam layers, custom caps" },
      { label: "Identity", value: "Functional tool with strong collector crossover" },
    ],
    technicalSpecs: [
      { label: "Switch system", value: "Individual mechanical switches per key" },
      { label: "Connection", value: "Usually wired USB-C, sometimes wireless" },
      { label: "Customization", value: "Hot-swap, programmable layers, keycap swaps" },
      { label: "Acoustic trait", value: "Sound profile varies by switch, case, and damping" },
    ],
    safetyNotes: [
      "Specific brand or switch type cannot be guaranteed from a single angle.",
      "Lighting and keycap profile can alter perceived identification confidence.",
    ],
    notes: [
      "This entry emphasizes the object class rather than a precise commercial model.",
    ],
    relatedItems: [
      { id: "porsche-911", relation: "Shared collector appeal and design obsession" },
      { id: "monstera-deliciosa", relation: "Frequent pairing in curated desk environments" },
    ],
    stats: [
      { label: "Desk presence", value: 88 },
      { label: "Recognition clarity", value: 81 },
      { label: "Customization depth", value: 94 },
      { label: "Collector appeal", value: 85 },
    ],
    timeline: [
      {
        label: "Captured",
        value: "18:42",
        description: "Object profile matched from key cluster, frame, and desk context.",
      },
      {
        label: "Spec note",
        value: "Partial",
        description: "Detailed switch and layout data reserved for later close-up enrichment.",
      },
      {
        label: "Archive status",
        value: "Field Note",
        description: "Saved as a strong object-class discovery with room for future precision.",
      },
    ],
  },
];

const demoTypeMap: Record<DemoAnalyzeKey, string> = {
  plant: "monstera-deliciosa",
  car: "porsche-911",
  animal: "african-elephant",
  food: "avocado-toast",
  object: "mechanical-keyboard",
};

export function getRawEntries() {
  return rawEntries;
}

export function getRawEntryById(id: string) {
  return rawEntries.find((entry) => entry.id === id);
}

export function getDemoEntryId(demoType: DemoAnalyzeKey) {
  return demoTypeMap[demoType];
}

export function getMockEntryIds() {
  return rawEntries.map((entry) => entry.id);
}

export function sortEntriesByDiscovery(entries: LifeDexEntry[]) {
  return [...entries].sort(
    (left, right) =>
      new Date(right.discoveredAt).getTime() - new Date(left.discoveredAt).getTime(),
  );
}
