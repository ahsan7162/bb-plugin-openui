// Looks: Look gives one reply a look of its own (a preset, accent, series colours, fonts, mode, density, a frame and
// a card look). It draws nothing: it hands the look to the block's frame (ui/LookFence.tsx), which applies it to this
// block only. The resolving rules are in ui/look.ts; the frames in app.css; the card looks in looks.css.
import { useContext, useEffect } from "react";
import { defineComponent, type ComponentRenderer } from "@openuidev/react-lang";
import { z } from "zod/v4";
import { FenceContext, ScopeContext } from "../data";
import { CARD_LOOKS, DENSITIES, FRAMES, MODES, PRESET_NAMES } from "../look";
import type { ExtraGroup } from "./types";

/**
 * OpenUI's Card renderer taught the card looks: a look variant draws a sunk card (it has the padding and radius) in a wrapper that looks.css
 * styles (display: contents, so the card keeps its place in a row). ui/library.ts swaps it in for Card.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function withCardLooks(Original: ComponentRenderer<any>): ComponentRenderer<any> {
  return function CardWithLook(input) {
    const look = (input.props as { variant?: string }).variant;
    if (!CARD_LOOKS.includes(look as never)) return <Original {...input} />;
    return (
      <div className="bbui-looks-card" data-look={look}>
        <Original {...input} props={{ ...input.props, variant: "sunk" }} />
      </div>
    );
  };
}

const Look = defineComponent({
  name: "Look",
  props: z.object({
    preset: z.enum(PRESET_NAMES).nullable().optional(),
    options: z
      .object({
        accent: z.string().optional(),
        palette: z.array(z.string()).optional(),
        font: z.string().optional(),
        display: z.string().optional(),
        mode: z.enum(MODES).optional(),
        density: z.enum(DENSITIES).optional(),
        frame: z.enum(FRAMES).optional(),
        card: z.enum(CARD_LOOKS).optional(),
      })
      .optional(),
  }),
  description: "This reply's own look: a preset and/or options (fonts in the notes). Draws nothing; put it first in root, one per reply.",
  component: ({ props }) => {
    const fence = useContext(FenceContext);
    const setLook = useContext(ScopeContext).depth > 0 ? undefined : fence?.setLook; // a Use's program never restyles the block around it
    const key = JSON.stringify(props);
    useEffect(() => {
      setLook?.(JSON.parse(key));
    }, [setLook, key]);
    useEffect(() => () => setLook?.(null), [setLook]);
    return null;
  },
});

export const looksGroup: ExtraGroup = {
  name: "Looks",
  notes: [
    "Use a Look when the subject has a mood (a launch, a game night, a finance review) or the reply is a showcase; most replies need none. It styles only this reply.",
    "Presets: control-room (dark, cyan; ops and live status), pastel (soft and round; friendly or personal), editorial (paper and serif; reports and writing), terminal (green on black, mono; dev and CLI), aurora (dark violet glow; launches and showcases), sunset (warm orange; consumer and marketing), mono (black, white and one orange; minimal and serious).",
    "Options override the preset: accent (a CSS colour), palette (up to 8 series colours in order), font (body) and display (titles and big figures): inter, sans, serif, mono, rounded, archivo, bricolage, fraunces, grotesk or jetbrains-mono; mode auto|light|dark; density compact|comfortable|spacious.",
    "frame styles the reply's own card: card (default), bare (no card, for a single line), hero (a glowing banner), glass, gradient, tint, edge or glow. card gives every raised (sunk) Card inside one of the card looks; a single Card takes one as its variant, e.g. Card([...], \"glass\").",
    "Pick one card look per reply: glass over a hero or gradient frame, tint to set one section apart, edge for the card that holds the answer, glow for a single highlight, gradient for a showcase card. Plain card or sunk for everything else.",
  ],
  components: [Look],
  examples: {
    Look: `root = Stack([look, title, kpis, chart])
look = Look("aurora", {frame: "hero"})
title = TextContent("Launch week in numbers (sample data)", "large-heavy")
kpis = Stack([a, b, c], "row")
a = Card([TextContent("Signups", "small"), TextContent("12,480", "large-heavy")], "glass")
b = Card([TextContent("Activation", "small"), TextContent("41%", "large-heavy")], "glass")
c = Card([TextContent("Paid", "small"), TextContent("1,906", "large-heavy")], "glass")
chart = AreaChart(["Mon", "Tue", "Wed", "Thu", "Fri"], [Series("Signups", [1800, 2400, 3100, 2700, 2480]), Series("Activated", [700, 980, 1300, 1150, 1010])])`,
  },
};
