// Cards the user saved to have made again with new values: a program under a short name, which the agent reads with
// `bb openui recipe <name>`. They belong to no thread, so they stay until the user deletes them.
import type { PluginKvStorage } from "@get-bb/plugin-sdk";
import { slugOf } from "../ui/title";

export const MAX_RECIPES = 100;
export type Recipe = { name: string; title: string; program: string; at: number };
type Kv = Pick<PluginKvStorage, "get" | "set" | "delete" | "list">;

const PREFIX = "recipe:";
const key = (name: string) => PREFIX + name;

/** Why a card can't be made again from its program alone; "" when it can. */
const heldElsewhere = (program: string) =>
  /\bLiveFile\(/.test(program) ? "This card's layout is in a file of its thread, not in the card. Ask the agent to write it as a card first." : /\bUse\(/.test(program) ? "This card uses a drawing kept in its own thread, so it can't be made elsewhere." : "";

export function createRecipes(kv: Kv, now: () => number = Date.now) {
  const list = async (): Promise<Recipe[]> => {
    const all = await Promise.all((await kv.list(PREFIX)).map((k) => kv.get<Recipe>(k)));
    return all.filter((recipe) => recipe !== undefined).sort((a, b) => b.at - a.at);
  };
  return {
    list,
    get: (name: string) => kv.get<Recipe>(key(name)),
    remove: (name: string) => kv.delete(key(name)),
    /** Never writes over another recipe: a second "Weekly review" becomes weekly-review-2. */
    async save({ title, program }: { title: string; program: string }): Promise<{ ok: true; name: string } | { ok: false; error: string }> {
      const problem = heldElsewhere(program);
      if (problem) return { ok: false, error: problem };
      const all = await list();
      const same = all.find((recipe) => recipe.program === program);
      if (same) return { ok: true, name: same.name };
      if (all.length >= MAX_RECIPES) return { ok: false, error: `At most ${MAX_RECIPES} recipes are kept. Delete one on the Cards page first.` };
      const slug = slugOf(title);
      let name = slug;
      for (let i = 2; all.some((recipe) => recipe.name === name); i++) name = `${slug}-${i}`;
      await kv.set(key(name), { name, title, program, at: now() } satisfies Recipe);
      return { ok: true, name };
    },
  };
}

/** What the agent reads: the layout, and that nothing in it is true any more. */
export const recipeText = ({ title, program, at }: Recipe) =>
  `The user saved this card, "${title}", as a recipe on ${new Date(at).toISOString().slice(0, 10)}, to have it made again with what is true now.
Keep its structure, components and look. Replace every number, name, date and sentence: those are from that day. Get the new values first; leave out a part you have none for, and say so. Files it names may not be there any more.

\`\`\`openui-lang
${program.trim()}
\`\`\``;
