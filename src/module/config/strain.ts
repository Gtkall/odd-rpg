export const STRAIN_VALUES: Record<string, string> = Object.freeze({
  "":   "ODD.Strain.none",
  "F":  "ODD.Strain.fatigue",
  "E":  "ODD.Strain.exhaustion",
  "A":  "ODD.Strain.armor",
  "BL": "ODD.Strain.bleeding",
});

export const STRAIN_DEFAULT_SLOT_COUNT = 7;
export const STRAIN_MAX_FORTITUDE_SLOTS = 3;

export const STRAIN_FATIGUE_PENALTIES: Record<number, string> = Object.freeze({
  2: "d4",
  3: "d6",
  4: "d8",
  5: "d10",
  6: "d12",
});

/** ODDEasy strain slots set by hand: Fatigue or Exhaustion. Worn armor fills Bulk slots. */
export const EASY_STRAIN_VALUES: Record<string, string> = Object.freeze({
  "":  "ODD.Strain.none",
  "F": "ODD.Strain.fatigue",
  "E": "ODD.Strain.exhaustion",
});

/** An ODDEasy Strain Slot filled by worn armor's Bulk. */
export const EASY_BULK_SLOT = "B";

/** ODDEasy strain slots with automation off: players mark Bulk themselves too. */
export const EASY_MANUAL_STRAIN_VALUES: Record<string, string> = Object.freeze({
  ...EASY_STRAIN_VALUES,
  [EASY_BULK_SLOT]: "ODD.Strain.bulk",
});

/** What a Strain Slot holds after suffering 1 Fatigue or 1 Exhaustion. */
export const EASY_FATIGUE_SLOT = "F";
export const EASY_EXHAUSTION_SLOT = "E";
export type EasyStrainKind = typeof EASY_FATIGUE_SLOT | typeof EASY_EXHAUSTION_SLOT;
