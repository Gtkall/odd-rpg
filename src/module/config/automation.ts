/**
 * How much the system does for the table (a world setting). Each mode lists
 * the rules it automates; with one switched off, the sheet and chat cards
 * show what the players enter and roll, and the table applies the rule.
 */

export interface AutomationDef {
  label: string;
  /** Push Yourself fills a Strain Slot with the Fatigue or Exhaustion it costs. */
  pushFillsStrain: boolean;
  /** Bonus dice over the dice pool cap are dropped, not just flagged. */
  capsDicePool: boolean;
  /** Hand of Fate rolls its extra dice as part of the Test, not from a button on the card. */
  rollsHandOfFate: boolean;
  /** A Wound beyond the maximum is created Crippling. */
  cripplesExcessWounds: boolean;
  /** Rolling Initiative adds the character's token to the combat at that value. */
  joinsCombatOnInitiative: boolean;
  /** Worn ODDEasy armor's Bulk fills the leftmost Strain Slots; otherwise players mark them. */
  armorBulkFillsStrain: boolean;
  /** The sheet shows the current Strain Penalty and warns when no Strain Slot is empty. */
  showsStrainPenalty: boolean;
  /** An ODDEasy muscle-powered weapon's Hit adds its wielder's Might (and the two-handed bonus). */
  addsWielderPower: boolean;
  /** Talent and Flaw XP come from their type, rank and severity; otherwise players enter them. */
  derivesXp: boolean;
}

export type AutomationKey = "full" | "none";

export const AUTOMATION_MODES: Readonly<Record<AutomationKey, AutomationDef>> = Object.freeze({
  full: {
    label: "ODD.Settings.Automation.full",
    pushFillsStrain: true,
    capsDicePool: true,
    rollsHandOfFate: true,
    cripplesExcessWounds: true,
    joinsCombatOnInitiative: true,
    armorBulkFillsStrain: true,
    showsStrainPenalty: true,
    addsWielderPower: true,
    derivesXp: true,
  },
  none: {
    label: "ODD.Settings.Automation.none",
    pushFillsStrain: false,
    capsDicePool: false,
    rollsHandOfFate: false,
    cripplesExcessWounds: false,
    joinsCombatOnInitiative: false,
    armorBulkFillsStrain: false,
    showsStrainPenalty: false,
    addsWielderPower: false,
    derivesXp: false,
  },
});

export const DEFAULT_AUTOMATION: AutomationKey = "full";
