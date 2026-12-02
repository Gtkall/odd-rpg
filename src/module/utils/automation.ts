import { AUTOMATION_MODES, type AutomationDef } from "../config/automation.js";

/**
 * The world's automation mode. The setting requires a reload, so the mode
 * stays the same for the whole session.
 */
export function automation(): AutomationDef {
  return AUTOMATION_MODES[game.settings.get("odd-rpg", "automation")];
}
