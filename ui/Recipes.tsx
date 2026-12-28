// The Cards page's Recipes: cards the user saved to have made again, each one press from a request for it.
import { useCallback, useEffect, useState } from "react";
import { experimental_copyToClipboard, useBbNavigate, useRpc } from "@get-bb/plugin-sdk/app";
import { toast } from "sonner";
import type { rpcContract } from "../server";
import { Button, EmptyState, ErrorState, Skeleton } from "./components/kit";

type Recipe = { name: string; title: string; at: number };

/** The user's message. It names the command, since nothing in the agent's instructions does. */
export const askForRecipe = ({ name, title }: Pick<Recipe, "name" | "title">) => `Make my "${title}" card again with new values. Its layout: \`bb openui recipe ${name}\``;

export function Recipes() {
  const rpc = useRpc<typeof rpcContract>();
  const navigate = useBbNavigate();
  const [list, setList] = useState<Recipe[] | "failed" | null>(null);
  const [leaving, setLeaving] = useState<string | null>(null);
  const read = useCallback(() => void rpc.call("recipes_list", {}).then(setList, () => setList("failed")), [rpc]);
  useEffect(read, [read]);
  const remove = (name: string) => void rpc.call("recipe_remove", { name }).then(() => (setLeaving(null), read()), () => toast.error("That did not reach bb. Try again."));
  const copy = (recipe: Recipe) => void experimental_copyToClipboard({ text: askForRecipe(recipe) }).then((ok) => (ok ? toast.success("Copied. Paste it in any thread.") : toast.error("Could not copy that")));

  if (list === null) return <Skeleton />;
  if (list === "failed") return <ErrorState title="The list did not load" detail="Open this page again." />;
  if (list.length === 0) return <EmptyState title="No recipes yet" hint="Choose Save as recipe in a card's More menu, to have it made again with new values." />;
  return (
    <>
      <section>
        <ul>
          {list.map((recipe) => (
            <li key={recipe.name} className="bbui-cards-recipe">
              <span>
                {recipe.title}
                <small>{recipe.name} · saved {new Date(recipe.at).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}</small>
              </span>
              {leaving === recipe.name ? (
                <>
                  <Button onClick={() => remove(recipe.name)}>Delete for good</Button>
                  <Button onClick={() => setLeaving(null)}>Keep</Button>
                </>
              ) : (
                <>
                  <Button onClick={() => navigate.toCompose({ initialPrompt: askForRecipe(recipe), focusPrompt: true })}>New thread</Button>
                  <Button onClick={() => copy(recipe)}>Copy request</Button>
                  <Button aria-label={`Delete ${recipe.title}`} onClick={() => setLeaving(recipe.name)}>Delete</Button>
                </>
              )}
            </li>
          ))}
        </ul>
      </section>
      <p className="bbui-label">New thread fills its message box; you check it and send. Copy request is for a thread you have open. Recipes stay when the thread they came from is deleted.</p>
    </>
  );
}
