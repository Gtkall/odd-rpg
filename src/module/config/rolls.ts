export type RollSource =
  | { type: "attribute"; key: string }
  /** A skill in ODD's categorized skill list. */
  | { type: "skill"; category: string; key: string }
  /** A skill in a flat skill list (ODDEasy). */
  | { type: "skill"; key: string };

export type RollResolution = "sum" | "keepHighest";

export interface CommonRollDef {
  key: string;
  label: string;
  sources: RollSource[];
  /** True for rolls that appear in a dedicated sheet section — excluded from the Common Rolls panel. */
  dedicated?: boolean;
  /**
   * How the dice pool is resolved.
   * - "sum": add all dice (default)
   * - "keepHighest": keep the single highest die (Foundry pool `{...}kh1` syntax)
   */
  rollResolution?: RollResolution;
}

export const COMMON_ROLLS: readonly CommonRollDef[] = Object.freeze([
  {
    key: "initiative",
    label: "ODD.Rolls.initiative",
    dedicated: true,
    rollResolution: "keepHighest",
    sources: [
      { type: "attribute", key: "agi" },
      { type: "attribute", key: "cun" },
      { type: "skill", category: "combat", key: "reflexes" },
    ],
  },
  {
    key: "stamina",
    label: "ODD.Sections.staminaRoll",
    dedicated: true,
    sources: [
      { type: "attribute", key: "vit" },
      { type: "attribute", key: "wil" },
      { type: "skill", category: "physical", key: "endurance" },
    ],
  },
  {
    key: "awareness",
    label: "ODD.Rolls.awareness",
    sources: [
      { type: "attribute", key: "cun" },
      { type: "skill", category: "mental", key: "perception" },
    ],
  },
  {
    key: "dodge",
    label: "ODD.Rolls.dodge",
    dedicated: true,
    sources: [
      { type: "attribute", key: "agi" },
      { type: "skill", category: "combat", key: "reflexes" },
    ],
  },
  {
    key: "parry",
    label: "ODD.Rolls.parry",
    sources: [
      { type: "attribute", key: "agi" },
      { type: "skill", category: "combat", key: "melee" },
    ],
  },
  {
    key: "fear",
    label: "ODD.Rolls.fear",
    sources: [
      { type: "attribute", key: "wil" },
      { type: "skill", category: "mental", key: "resolve" },
    ],
  },
  {
    key: "selfControl",
    label: "ODD.Rolls.selfControl",
    sources: [
      { type: "attribute", key: "int" },
      { type: "attribute", key: "wil" },
      { type: "skill", category: "mental", key: "resolve" },
    ],
  },
]);

/** Convenience accessors for rolls that also appear in dedicated sheet sections. */
export const STAMINA_ROLL = COMMON_ROLLS.find((r) => r.key === "stamina")!;
export const INITIATIVE_ROLL = COMMON_ROLLS.find((r) => r.key === "initiative")!;
export const DODGE_ROLL = COMMON_ROLLS.find((r) => r.key === "dodge")!;

/** ODDEasy's predefined rolls (the v3 character sheet). */
export const EASY_COMMON_ROLLS: readonly CommonRollDef[] = Object.freeze([
  {
    key: "awareness",
    label: "ODD.Rolls.awareness",
    sources: [
      { type: "attribute", key: "finesse" },
      { type: "attribute", key: "wits" },
      { type: "skill", key: "mental" },
    ],
  },
  {
    key: "dodge",
    label: "ODD.Rolls.dodge",
    sources: [
      { type: "attribute", key: "finesse" },
      { type: "skill", key: "combat" },
      { type: "skill", key: "physical" },
    ],
  },
  {
    key: "shock",
    label: "ODD.Rolls.shock",
    dedicated: true,
    sources: [
      { type: "attribute", key: "might" },
      { type: "attribute", key: "spirit" },
      { type: "skill", key: "physical" },
    ],
  },
  {
    key: "meleeAttack",
    label: "ODD.Rolls.meleeAttack",
    dedicated: true,
    sources: [
      { type: "attribute", key: "might" },
      { type: "attribute", key: "finesse" },
      { type: "skill", key: "combat" },
    ],
  },
  {
    key: "rangedAttack",
    label: "ODD.Rolls.rangedAttack",
    dedicated: true,
    sources: [
      { type: "attribute", key: "finesse" },
      { type: "skill", key: "combat" },
    ],
  },
]);

/** ODDEasy's Shock roll, shown in the strain panel. */
export const EASY_SHOCK_ROLL = EASY_COMMON_ROLLS.find((r) => r.key === "shock")!;
/** ODDEasy's attack rolls (Fight and Shoot), shown in the weapons panel. */
export const EASY_MELEE_ATTACK_ROLL = EASY_COMMON_ROLLS.find((r) => r.key === "meleeAttack")!;
export const EASY_RANGED_ATTACK_ROLL = EASY_COMMON_ROLLS.find((r) => r.key === "rangedAttack")!;
/** The Bonus die a Ranged Attack gains when the shooter Aims instead of moving. */
export const EASY_AIM_DIE = "d8";
