export type SkinType = "Dry" | "Normal" | "Oily" | "Combination" | "Sensitive" | "Eczema-prone";

export const ALL_SKIN_TYPES: SkinType[] = [
  "Sensitive",
  "Eczema-prone",
  "Dry",
  "Normal",
  "Combination",
  "Oily",
];

export type Ingredient = {
  inci: string;
  plain: string;
  role: string;
};

export type ProductForm = "pump" | "dropper" | "tube" | "jar" | "bottle";

export type Product = {
  slug: string;
  name: string;
  category: string;
  step: number;
  tagline: string;
  description: string;
  price: number;
  sizeMl: number;
  form: ProductForm;
  /** Hue used for the placeholder imagery only */
  tint: string;
  inStock: boolean;
  restockNote?: string;
  suitableFor: SkinType[];
  notIdealFor?: { type: SkinType; reason: string }[];
  howToUse: string[];
  frequency: string;
  ingredients: Ingredient[];
  freeOf: string[];
};

const COMMON_FREE_OF = [
  "Fragrance & parfum",
  "Essential oils",
  "Drying alcohol",
  "Dyes",
];

export const products: Product[] = [
  {
    slug: "low-foam-cleanser",
    name: "Low-Foam Cleanser",
    category: "Cleanser",
    step: 1,
    tagline: "Removes the day without stripping the barrier.",
    description:
      "A gel cleanser built on a mild glucoside surfactant. It lifts sunscreen and oil at a near-skin pH of 5.5, so skin doesn't feel tight afterward.",
    price: 22,
    sizeMl: 150,
    form: "pump",
    tint: "#cfe3e8",
    inStock: true,
    suitableFor: ["Sensitive", "Eczema-prone", "Dry", "Normal", "Combination", "Oily"],
    howToUse: [
      "Wet face with lukewarm water.",
      "Massage one pump into skin for 30 seconds.",
      "Rinse well and pat dry.",
    ],
    frequency: "Morning and/or evening",
    ingredients: [
      { inci: "Aqua", plain: "Water", role: "Base" },
      { inci: "Glycerin", plain: "Glycerin", role: "Holds moisture in skin" },
      { inci: "Coco-Glucoside", plain: "Coconut sugar cleanser", role: "Mild surfactant" },
      { inci: "Sodium Lauroyl Lactylate", plain: "Lactic acid cleanser", role: "Co-surfactant, softens" },
      { inci: "Panthenol", plain: "Pro-vitamin B5", role: "Soothes" },
      { inci: "Xanthan Gum", plain: "Plant gum", role: "Gel texture" },
      { inci: "Sodium Phytate", plain: "Rice-derived chelator", role: "Keeps formula stable" },
      { inci: "Sodium Benzoate", plain: "Preservative", role: "Prevents microbial growth" },
    ],
    freeOf: [...COMMON_FREE_OF, "Sulfates (SLS/SLES)"],
  },
  {
    slug: "plain-toner",
    name: "Plain Toner",
    category: "Toner",
    step: 2,
    tagline: "Water, humectants, nothing to prove.",
    description:
      "A watery hydrating toner for skin that reacts to almost everything. No acids, no extracts. It adds moisture after cleansing and helps serums spread.",
    price: 18,
    sizeMl: 120,
    form: "bottle",
    tint: "#dde6ef",
    inStock: true,
    suitableFor: ["Sensitive", "Eczema-prone", "Dry", "Normal", "Combination", "Oily"],
    howToUse: [
      "Shake a few drops into clean palms.",
      "Press into damp skin. No cotton pad needed.",
      "Follow with serum or moisturizer.",
    ],
    frequency: "Morning and evening",
    ingredients: [
      { inci: "Aqua", plain: "Water", role: "Base" },
      { inci: "Glycerin", plain: "Glycerin", role: "Holds moisture in skin" },
      { inci: "Betaine", plain: "Beet-derived humectant", role: "Hydrates, calms" },
      { inci: "Panthenol", plain: "Pro-vitamin B5", role: "Soothes" },
      { inci: "Sodium PCA", plain: "Natural moisturizing factor", role: "Hydrates" },
      { inci: "Sodium Benzoate", plain: "Preservative", role: "Prevents microbial growth" },
    ],
    freeOf: [...COMMON_FREE_OF, "Exfoliating acids"],
  },
  {
    slug: "niacinamide-4-serum",
    name: "Niacinamide 4% Serum",
    category: "Serum",
    step: 3,
    tagline: "A gentle dose for redness and uneven tone.",
    description:
      "Most niacinamide serums use 10% or more, which can sting reactive skin. We use 4%, enough to help with redness and texture without flushing.",
    price: 34,
    sizeMl: 30,
    form: "dropper",
    tint: "#e4e0ef",
    inStock: true,
    suitableFor: ["Sensitive", "Dry", "Normal", "Combination", "Oily"],
    notIdealFor: [
      {
        type: "Eczema-prone",
        reason: "Skip on active flare-ups. Use on calm skin and patch test first.",
      },
    ],
    howToUse: [
      "Apply 3–4 drops to clean, dry skin.",
      "Wait one minute before moisturizer.",
      "Start every other day for the first two weeks.",
    ],
    frequency: "Once daily, morning or evening",
    ingredients: [
      { inci: "Aqua", plain: "Water", role: "Base" },
      { inci: "Niacinamide", plain: "Vitamin B3, 4%", role: "Evens tone, calms redness" },
      { inci: "Propanediol", plain: "Corn-derived humectant", role: "Hydrates, helps absorption" },
      { inci: "Glycerin", plain: "Glycerin", role: "Holds moisture in skin" },
      { inci: "Sodium Hyaluronate", plain: "Hyaluronic acid", role: "Hydrates" },
      { inci: "Xanthan Gum", plain: "Plant gum", role: "Texture" },
      { inci: "Sodium Benzoate", plain: "Preservative", role: "Prevents microbial growth" },
    ],
    freeOf: COMMON_FREE_OF,
  },
  {
    slug: "ceramide-repair-serum",
    name: "Ceramide Repair Serum",
    category: "Serum",
    step: 3,
    tagline: "Rebuilds the lipids your barrier is missing.",
    description:
      "Ceramides, cholesterol and fatty acids in the ratio skin uses on its own. A milky serum for tight, flaky, or over-exfoliated skin.",
    price: 46,
    sizeMl: 30,
    form: "dropper",
    tint: "#efe3d9",
    inStock: true,
    suitableFor: ["Sensitive", "Eczema-prone", "Dry", "Normal", "Combination"],
    notIdealFor: [
      { type: "Oily", reason: "Can feel rich in humid weather. Try it at night only." },
    ],
    howToUse: [
      "Shake well. Apply 4–5 drops after toner.",
      "Press, don't rub, into skin.",
      "Follow with moisturizer or balm.",
    ],
    frequency: "Morning and evening",
    ingredients: [
      { inci: "Aqua", plain: "Water", role: "Base" },
      { inci: "Squalane", plain: "Olive-derived oil", role: "Softens, no residue" },
      { inci: "Glycerin", plain: "Glycerin", role: "Holds moisture in skin" },
      { inci: "Ceramide NP", plain: "Ceramide 3", role: "Barrier lipid" },
      { inci: "Cholesterol", plain: "Cholesterol", role: "Barrier lipid" },
      { inci: "Phytosphingosine", plain: "Ceramide precursor", role: "Supports barrier" },
      { inci: "Cetearyl Olivate", plain: "Olive emulsifier", role: "Blends oil and water" },
      { inci: "Sodium Benzoate", plain: "Preservative", role: "Prevents microbial growth" },
    ],
    freeOf: COMMON_FREE_OF,
  },
  {
    slug: "barrier-moisturizer",
    name: "Barrier Moisturizer",
    category: "Moisturizer",
    step: 4,
    tagline: "Light enough for mornings, steady enough for winter.",
    description:
      "A soft cream with oat and shea that absorbs in a minute and doesn't pill under sunscreen. The one product we'd keep if we could only keep one.",
    price: 38,
    sizeMl: 50,
    form: "tube",
    tint: "#d9e8df",
    inStock: true,
    suitableFor: ["Sensitive", "Eczema-prone", "Dry", "Normal", "Combination"],
    notIdealFor: [{ type: "Oily", reason: "Use a pea-sized amount, or only at night." }],
    howToUse: [
      "Warm a pea-sized amount between fingertips.",
      "Apply to face and neck as the last step before sunscreen.",
      "Reapply to dry patches as needed.",
    ],
    frequency: "Morning and evening",
    ingredients: [
      { inci: "Aqua", plain: "Water", role: "Base" },
      { inci: "Butyrospermum Parkii Butter", plain: "Shea butter", role: "Seals in moisture" },
      { inci: "Glycerin", plain: "Glycerin", role: "Holds moisture in skin" },
      { inci: "Avena Sativa Kernel Flour", plain: "Colloidal oatmeal", role: "Relieves itch" },
      { inci: "Caprylic/Capric Triglyceride", plain: "Coconut-derived oil", role: "Softens" },
      { inci: "Cetearyl Olivate", plain: "Olive emulsifier", role: "Blends oil and water" },
      { inci: "Sorbitan Olivate", plain: "Olive emulsifier", role: "Blends oil and water" },
      { inci: "Tocopherol", plain: "Vitamin E", role: "Antioxidant, protects oils" },
      { inci: "Sodium Benzoate", plain: "Preservative", role: "Prevents microbial growth" },
    ],
    freeOf: [...COMMON_FREE_OF, "Lanolin"],
  },
  {
    slug: "rescue-balm",
    name: "Rescue Balm",
    category: "Balm",
    step: 5,
    tagline: "Four ingredients for the patches that won't settle.",
    description:
      "An anhydrous balm for eczema patches, cracked lips, and around the nose when you have a cold. No water, so no preservative needed.",
    price: 26,
    sizeMl: 40,
    form: "jar",
    tint: "#ece6cf",
    inStock: false,
    restockNote: "Next batch is curing now. Expected back the week of Dec 15.",
    suitableFor: ["Sensitive", "Eczema-prone", "Dry", "Normal"],
    notIdealFor: [
      { type: "Oily", reason: "Too occlusive for all-over use. Spot-apply only." },
      { type: "Combination", reason: "Use only on dry areas." },
    ],
    howToUse: [
      "Warm a small amount between fingers until it melts.",
      "Press onto dry patches, lips, or cuticles.",
      "At night, use as the final layer over moisturizer.",
    ],
    frequency: "As needed",
    ingredients: [
      { inci: "Helianthus Annuus Seed Oil", plain: "Sunflower oil", role: "Replenishes lipids" },
      { inci: "Butyrospermum Parkii Butter", plain: "Shea butter", role: "Seals in moisture" },
      { inci: "Cera Alba", plain: "Beeswax", role: "Protective layer" },
      { inci: "Tocopherol", plain: "Vitamin E", role: "Antioxidant, protects oils" },
    ],
    freeOf: [...COMMON_FREE_OF, "Preservatives", "Water"],
  },
];

export function getProduct(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function formatPrice(n: number): string {
  return `$${n.toFixed(0)}`;
}

export const FREE_SHIPPING_THRESHOLD = 50;
