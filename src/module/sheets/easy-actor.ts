/**
 * ODDEasy character sheet: one page, following the ODDEasy character sheet
 * (v3). Everything it rolls goes through the engine in OddActorSheetBase.
 */

import { ATTRIBUTE_DICE_TYPES, EASY_ATTRIBUTES, EASY_ATTRIBUTE_LAYOUT } from "../config/attributes.js";
import { EASY_SKILLS } from "../config/skills.js";
import { DICE_TYPES } from "../config/dice.js";
import { EASY_AIM_DIE, EASY_MELEE_ATTACK_ROLL, EASY_RANGED_ATTACK_ROLL, EASY_SHOCK_ROLL } from "../config/rolls.js";
import { EASY_MANUAL_STRAIN_VALUES, EASY_STRAIN_VALUES, STRAIN_FATIGUE_PENALTIES } from "../config/strain.js";
import {
  EASY_DAMAGE_LADDER, EASY_HIT_DIE, INJURY_SEVERITIES, INJURY_WOUNDED_PENALTY, type InjurySeverity,
} from "../config/wounds.js";
import { EasyCharacterDataModel } from "../data/actor/easyCharacter.js";
import { automation } from "../utils/automation.js";
import { isItemType } from "../utils/item-type.js";
import { updateByPath } from "../utils/update.js";
import { OddActorSheetBase } from "./actor-base.js";

export class OddEasyActorSheet extends OddActorSheetBase {
  static override readonly DEFAULT_OPTIONS = {
    classes: ["odd-rpg", "sheet", "actor", "easy-character"],
    position: {
      width: Math.round(Math.min(window.innerWidth * 0.6, 985)),
      height: Math.round(Math.min(window.innerHeight * 0.85, 1000)),
    },
  };

  static override readonly PARTS = {
    header: {
      template: "systems/odd-rpg/templates/actor/character-header.hbs",
    },
    main: {
      template: "systems/odd-rpg/templates/actor/easy/easy-main.hbs",
      scrollable: [".easy-main"],
    },
  };

  override async _prepareContext(options: unknown) {
    const context = await super._prepareContext(options);
    const system = this.easySystem;
    const rollData = this.document.getRollData();
    const enrich = (html: string) => foundry.applications.ux.TextEditor.enrichHTML(html || "", { rollData });
    const items = [...this.document.items].sort((a, b) => a.sort - b.sort);

    const dieTraits = async (type: "easyTalent" | "easyFlaw") => Promise.all(
      items.filter((i) => isItemType(i, type)).map(async (item) => ({
        id: item.id,
        name: item.name,
        die: item.system.die,
        enrichedDescription: await enrich(item.system.description),
      })),
    );

    const injuries = await Promise.all(
      items.filter((i) => isItemType(i, "injury")).map(async (item) => {
        // The stored value comes from the field's config-derived choices.
        const severity = item.system.severity as InjurySeverity;
        return {
          id: item.id,
          name: item.name,
          severity,
          severityLabel: INJURY_SEVERITIES[severity],
          isWounded: severity === "wounded",
          enrichedDescription: await enrich(item.system.description),
        };
      }),
    );

    const armor = items.filter((i) => isItemType(i, "easyArmor")).map((item) => ({
      id: item.id,
      name: item.name,
      bulk: item.system.bulk,
      protection: item.system.protection,
      equipped: item.system.equipped,
    }));

    const weapons = items.filter((i) => isItemType(i, "easyWeapon")).map((item) => ({
      id: item.id,
      name: item.name,
      hitPower: item.system.hitPower,
      traits: item.system.traits,
      modifierKey: this._hitModifierKey(item.id),
      modifier: system.rollModifiers[this._hitModifierKey(item.id)] ?? "",
    }));

    // Worn armor's Bulk fills the leftmost slots; each stored slot shifts right by that many
    const { bulkSlots, storedSlotValues } = system;
    const storedCount = storedSlotValues.length;
    const { addsWielderPower, armorBulkFillsStrain, showsStrainPenalty } = automation();

    return {
      ...context,
      attributeConfig: EASY_ATTRIBUTES,
      attributeDiceTypes: ATTRIBUTE_DICE_TYPES,
      attributeLayout: EASY_ATTRIBUTE_LAYOUT.map(([left, right]) => ({ left, right })),
      diceTypes: DICE_TYPES,
      skills: Object.entries(EASY_SKILLS).map(([key, label]) => ({ key, label, die: system.skills[key] ?? "" })),
      shockRoll: context.dedicatedRolls[EASY_SHOCK_ROLL.key],
      meleeAttackRoll: context.dedicatedRolls[EASY_MELEE_ATTACK_ROLL.key],
      rangedAttackRoll: context.dedicatedRolls[EASY_RANGED_ATTACK_ROLL.key],
      aimDie: EASY_AIM_DIE,
      strainValues: armorBulkFillsStrain ? EASY_STRAIN_VALUES : EASY_MANUAL_STRAIN_VALUES,
      strainSlots: system.strainSlotValues.map((value, index) => ({
        index: index - bulkSlots,
        value,
        isBulk: index < bulkSlots,
        label: String(index + 1),
        fatiguePenalty: STRAIN_FATIGUE_PENALTIES[index] ?? null,
      })),
      // Stored slots pushed past the end by Bulk, kept in the form so a save doesn't drop them
      hiddenStrainSlots: storedSlotValues.slice(storedCount - bulkSlots)
        .map((value, i) => ({ index: storedCount - bulkSlots + i, value })),
      strainPenalty: showsStrainPenalty ? system.strainPenalty : null,
      isStrainFull: showsStrainPenalty && system.isStrainFull,
      traitGroups: [
        {
          title: "ODD.Easy.talents",
          itemType: "easyTalent",
          addPlaceholder: "ODD.Easy.addTalent",
          poolHint: "ODD.Easy.addBonusHint",
          isPenalty: false,
          entries: await dieTraits("easyTalent"),
        },
        {
          title: "ODD.Easy.flaws",
          itemType: "easyFlaw",
          addPlaceholder: "ODD.Easy.addFlaw",
          poolHint: "ODD.Easy.addPenaltyHint",
          isPenalty: true,
          entries: await dieTraits("easyFlaw"),
        },
      ],
      injuries,
      armor,
      weapons,
      /** With automation off, the player adds Might and the two-handed bonus to each Hit by hand. */
      hitModifiers: !addsWielderPower,
      woundPenalty: INJURY_WOUNDED_PENALTY,
      enrichedBiography: await enrich(system.biography),
    };
  }

  override async _onRender(context: unknown, options: unknown): Promise<void> {
    await super._onRender(context, options);

    this.element.querySelectorAll<HTMLElement>("[data-weapon-hit]").forEach((el) => {
      el.addEventListener("click", () => { void this._rollHit(el.dataset.weaponHit!); });
    });

    if (!this.isEditable) return;

    this.element.querySelectorAll<HTMLInputElement>(".item-equipped[data-item-id]").forEach((el) => {
      el.addEventListener("change", () => {
        const item = this.document.items.get(el.dataset.itemId!);
        if (item) void updateByPath(item, { "system.equipped": el.checked });
      });
    });
  }

  /** The rollModifiers key of a weapon's Hit modifier. */
  private _hitModifierKey(itemId: string): string {
    return `easy-hit-${itemId}`;
  }

  /**
   * Rolls a Hit with a weapon: an exploding d20 plus the weapon's Power and
   * any modifier on its row. The chat card shows the Damage against the Damage
   * Ladder; the target still subtracts their armor's Protection and applies
   * the result themselves.
   */
  private async _rollHit(itemId: string): Promise<void> {
    const item = this.document.items.get(itemId);
    if (!item || !isItemType(item, "easyWeapon")) return;
    const { hitPower, hitPowerParts } = item.system;
    const roll = await new Roll(`${EASY_HIT_DIE} + ${hitPower}`).evaluate();
    // The row shows a modifier only with automation off; a leftover one must not add Might twice.
    const modifier = automation().addsWielderPower
      ? ""
      : (this.easySystem.rollModifiers[this._hitModifierKey(itemId)] ?? "").trim();
    const modifierRoll = modifier ? await new Roll(this._resolveBonusFormula(modifier)).evaluate() : undefined;
    const damage = roll.total + (modifierRoll?.total ?? 0);
    const powerParts = modifierRoll
      ? [...hitPowerParts, { label: "ODD.Easy.hitModifier", value: modifierRoll.total }]
      : hitPowerParts;
    const rung = EASY_DAMAGE_LADDER.find((r) => damage >= r.min);

    const content = await foundry.applications.handlebars.renderTemplate(
      "systems/odd-rpg/templates/chat/easy-hit.hbs",
      {
        weapon: item.name,
        dice: (roll.dice[0]?.results ?? []).map(({ result, exploded }) => ({ result, exploded })),
        powerParts,
        hitPower,
        damage,
        ladder: EASY_DAMAGE_LADDER.map((r, i, ladder) => ({
          ...r,
          range: i === 0 ? `${r.min}+` : `${r.min}–${ladder[i - 1].min - 1}`,
          active: r === rung,
        })),
      },
    );
    await ChatMessage.create({ speaker: this._speaker(), content, rolls: modifierRoll ? [roll, modifierRoll] : [roll] });
  }

  private get easySystem(): EasyCharacterDataModel {
    const { system } = this.document;
    if (!(system instanceof EasyCharacterDataModel)) throw new Error("OddEasyActorSheet only renders ODDEasy characters");
    return system;
  }
}
