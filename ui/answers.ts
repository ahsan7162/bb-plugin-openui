// Turns a submitted form into the chat message a person would write: one
// "question answer" line per field, in the form's order, with option labels
// instead of values and each field's default when it was never touched.
import type { ActionEvent, ElementNode } from "@openuidev/react-lang";
import { orderOf } from "./components/inputs/logic";

type Field = {
  name: string;
  question: string;
  kind: "multi" | "single" | "plain" | "order";
  /** value (or item name for multi) -> label */
  options: Map<string, string>;
  fallback: unknown;
  /** The $variable the field writes instead of the form ("$city"); its value is in the program's state. */
  bound?: string;
  required?: boolean;
};

const isElement = (value: unknown): value is ElementNode =>
  typeof value === "object" && value !== null && (value as { type?: unknown }).type === "element";

function children(node: unknown): unknown[] {
  if (Array.isArray(node)) return node;
  if (!isElement(node)) return [];
  return Object.values(node.props).flatMap((prop) => (Array.isArray(prop) ? prop : [prop]));
}

const text = (value: unknown) => (typeof value === "string" ? value : undefined);

/** The $variable a prop is bound to in the parsed program. */
const variable = (prop: unknown) => ((prop as { k?: unknown } | undefined)?.k === "StateRef" ? text((prop as { n?: unknown }).n) : undefined);

function fieldOf(question: string, input: ElementNode): Field | null {
  const bound = variable(input.props.value);
  const field = readField(question, bound ? { ...input, props: { ...input.props, value: undefined } } : input);
  const required = (input.props.rules as { required?: unknown } | null | undefined)?.required === true;
  return field && { ...field, ...(bound ? { bound } : {}), ...(required ? { required } : {}) };
}

function readField(question: string, input: ElementNode): Field | null {
  const props = input.props;
  const name = text(props.name);
  if (!name) return null;
  // Swatches lists its options as `colors`: CSS strings or {value, name}.
  if (Array.isArray(props.colors)) {
    const options = new Map(
      props.colors.map((c) => (typeof c === "string" ? [c, c] : [String((c as { value: unknown }).value), text((c as { name?: unknown }).name) ?? String((c as { value: unknown }).value)])) as [string, string][],
    );
    return { name, question, kind: "single", options, fallback: props.value };
  }
  if (input.typeName === "Rank") {
    const items = (Array.isArray(props.items) ? props.items : []).filter((item): item is string => typeof item === "string");
    return { name, question, kind: "order", options: new Map(items.map((item) => [item, item])), fallback: props.value };
  }
  const items = (Array.isArray(props.items) ? props.items : []).filter(isElement);
  // Checkbox-like groups: each item is its own named boolean.
  if (items.length > 0 && items.every((item) => typeof item.props.name === "string" && item.props.value === undefined)) {
    const options = new Map(items.map((item) => [item.props.name as string, text(item.props.label) ?? (item.props.name as string)]));
    const fallback = Object.fromEntries(items.map((item) => [item.props.name as string, item.props.defaultChecked === true]));
    return { name, question, kind: "multi", options, fallback };
  }
  if (items.length > 0) {
    const options = new Map(
      items.map((item) => [String(item.props.value), text(item.props.label) ?? text(item.props.title) ?? String(item.props.value)]),
    );
    return { name, question, kind: "single", options, fallback: props.defaultValue ?? props.value };
  }
  return { name, question, kind: "plain", options: new Map(), fallback: props.defaultValue ?? props.value };
}

/** Every form in the program: form name -> its fields in order. */
export function collectForms(root: ElementNode | null): Map<string, Field[]> {
  const forms = new Map<string, Field[]>();
  const walk = (node: unknown, form: string | null) => {
    if (isElement(node) && node.typeName === "Form" && typeof node.props.name === "string") {
      form = node.props.name;
      if (!forms.has(form)) forms.set(form, []);
    }
    if (form !== null && isElement(node) && node.typeName === "FormControl" && isElement(node.props.input)) {
      const field = fieldOf(text(node.props.label) ?? "", node.props.input);
      if (field) forms.get(form)!.push(field);
      return;
    }
    for (const child of children(node)) walk(child, form);
  };
  walk(root, null);
  return forms;
}

/** "Question? Answer", or "Question: Answer" when it doesn't end as one. */
export function qa(question: string, answer: string): string {
  const asked = question.trim();
  if (!asked) return answer;
  return /[?:]$/.test(asked) ? `${asked} ${answer}` : `${asked}: ${answer}`;
}

/** What the user sends on a click: the button's message, one line per form field, then its context. `answered`: forms already on their way in an answer of their own. */
export function toModelMessage(event: Pick<ActionEvent, "formName" | "formState" | "humanFriendlyMessage" | "params">, root: ElementNode | null, answered: readonly string[] = []): string {
  // A card of this plugin's asks with its whole answer in words; only stock buttons speak for the forms around them.
  const own = typeof event.params?.question === "string";
  const forms = collectForms(root);
  if (event.formName === undefined) for (const name of answered) forms.delete(name);
  const lines = !own && (event.formName !== undefined || event.formState) ? answerLines(forms, event.formState, event.formName) : [];
  const context = contextLine(event.params?.context);
  return [event.humanFriendlyMessage, ...lines, ...(context ? ["", context] : [])].join("\n");
}

/** Which question a click answers, so a second answer replaces the first: a card's own, its form, or its group of buttons. */
export function questionOf(event: Pick<ActionEvent, "formName" | "humanFriendlyMessage" | "params">, group?: string): string {
  if (typeof event.params?.question === "string") return event.params.question;
  if (event.formName !== undefined) return `form:${event.formName}`;
  return group ?? `button:${event.humanFriendlyMessage}`;
}

/** Whether a program has a password field: what is typed there goes to the agent like any answer. */
export const hasPasswordInput = (node: unknown): boolean =>
  (isElement(node) && node.typeName === "Input" && node.props.type === "password") || children(node).some(hasPasswordInput);

/** Whether a program mentions a password. Any mention counts: better to keep too little. */
export const asksPassword = (root: ElementNode | null) => (JSON.stringify(root) ?? "").includes('"password"');

/**
 * The part of a block's state worth keeping. Nothing from a block with a password field: what is typed there must not
 * reach the disk. Not whether a Modal or Callout shows: it would pop up when the thread opens.
 */
export function keepable(state: Record<string, unknown>, root: ElementNode | null): Record<string, unknown> | null {
  if (asksPassword(root)) return null;
  const kept = { ...state };
  const walk = (node: unknown) => {
    if (isElement(node)) {
      const shown = node.typeName === "Modal" ? node.props.open : node.typeName === "Callout" ? node.props.visible : undefined;
      const name = variable(shown);
      if (name) delete kept[name];
    }
    children(node).forEach(walk);
  };
  walk(root);
  return kept;
}

/** A picked day, e.g. "Fri, Dec 25, 2026": the day the user saw, whatever their time zone. */
const day = (date: Date) => date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });

function answerOf(field: Field, raw: unknown): string {
  const value = raw ?? field.fallback;
  if (field.kind === "multi") {
    const checked = typeof value === "object" && value !== null ? value : {};
    const picked = [...field.options].filter(([name]) => (checked as Record<string, unknown>)[name] === true).map(([, label]) => label);
    return picked.length > 0 ? picked.join(", ") : "None";
  }
  if (field.kind === "order") return orderOf([...field.options.keys()], value).map((item, i) => `${i + 1}. ${item}`).join(", ") || "No answer";
  if (value === undefined || value === null || value === "") return "No answer";
  if (value instanceof Date) return day(value);
  if (typeof value === "object" && "from" in value) return [value.from, (value as { to?: unknown }).to].flatMap((d) => (d instanceof Date ? [day(d)] : [])).join(" to ") || "No answer";
  if (Array.isArray(value)) return value.map((v) => field.options.get(String(v)) ?? String(v)).join(", ");
  return field.options.get(String(value)) ?? String(value);
}

/** A state entry's value: form inputs wrap theirs with the component's type. */
const plain = (entry: unknown) => (typeof entry === "object" && entry !== null && "value" in entry ? entry.value : entry);

const nameOf = (field: Field) => field.question.trim() || field.name;

/** What the user answered to a field, wherever its value is kept. */
function given(form: string, field: Field, state: Record<string, unknown> | undefined): string {
  const fields = (state?.[form] ?? {}) as Record<string, { value?: unknown } | undefined>;
  return answerOf(field, field.bound ? plain(state?.[field.bound]) : fields[field.name]?.value);
}

/**
 * The required fields still empty, by their question.
 * shortcut: the other rules (email, min, pattern) are only checked by a form's own button; check them here too if a
 * waiting form sends values that break them.
 */
export const missingAnswers = (forms: Map<string, Field[]>, state: Record<string, unknown> | undefined): string[] =>
  [...forms].flatMap(([form, fields]) => fields.filter((f) => f.required && ["No answer", "None"].includes(given(form, f, state))).map(nameOf));

/** "Question? Answer" lines for one form (or every form when formName is absent). */
export function answerLines(
  forms: Map<string, Field[]>,
  formState: Record<string, unknown> | undefined,
  formName?: string,
): string[] {
  const names = formName !== undefined ? [formName] : [...forms.keys()];
  return names.flatMap((form) => {
    return (forms.get(form) ?? []).map((field) => qa(nameOf(field), given(form, field, formState)));
  });
}

/** Most characters of an action's context sent with the message. */
export const MAX_CONTEXT_CHARS = 1000;
/**
 * The context of @ToAssistant(message, context) (or a chart's ask) as one line under the message: bb's messages have
 * no hidden part the agent reads, so it travels visibly, short and capped. Empty when there is none.
 */
export function contextLine(context: unknown): string {
  if (context === undefined || context === null || context === "") return "";
  let text: string;
  try {
    text = typeof context === "string" ? context : JSON.stringify(context);
  } catch {
    return "";
  }
  if (!text) return "";
  return `Context: ${text.length > MAX_CONTEXT_CHARS ? `${text.slice(0, MAX_CONTEXT_CHARS - 1)}…` : text}`;
}
