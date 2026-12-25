// bb-plugin-openui frontend. Renders ```openui-lang fences in agent replies
// with OpenUI's React renderer and built-in library. React and the SDK are
// shimmed to BB's copies by `bb plugin build`.
import "@openuidev/react-ui/layered/styles/index.css";
import "./app.css";
import "./ui/components/styles.css";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  definePluginApp,
  experimental_saveFile,
  useBbNavigate,
  useComposers,
  useSdk,
  type ExperimentalCodeFenceRendererProps,
} from "@get-bb/plugin-sdk/app";
import { BuiltinActionType, Renderer, type ActionEvent, type ElementNode } from "@openuidev/react-lang";
import { CircleCheck, PencilLine } from "lucide-react";
import { asksPassword, qa, questionOf, toModelMessage } from "./ui/answers";
import { takeClicked } from "./ui/components/stock";
import { DiagramView } from "./ui/Diagram";
import { FenceContext } from "./ui/data";
import { useProgramState } from "./ui/keep";
import { LookFence, useLook } from "./ui/LookFence";
import { buildLibrary } from "./ui/library";
import { outboxFor, shown, type Answer } from "./ui/outbox";
import { useBbTheme } from "./ui/theme";

const LANGUAGES = ["openui-lang", "openui"] as const;
// Module scope: OpenUI parsers memoize by library identity.
const library = buildLibrary(DiagramView);
// Saves the image when the clipboard refuses it; saveFile resolves "failed" rather than rejecting.
const save = (blob: Blob) =>
  experimental_saveFile({ fileName: "openui-reply.png", blob }).then((outcome) => {
    if (outcome !== "started") throw new Error("The image could not be saved");
  });

/** BB marks its dark theme with a `dark` class on the root element. */
function useDarkMode(): boolean {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));
  useEffect(() => {
    const root = document.documentElement;
    const observer = new MutationObserver(() => setDark(root.classList.contains("dark")));
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);
  return dark;
}

/**
 * The block's answers under it: what waits in the message box, with Undo, and what was sent. One line for every kind of
 * card, OpenUI's own buttons and forms included.
 */
function Receipts({ answers, onUndo }: { answers: readonly Answer[]; onUndo: (question: string) => void }) {
  return (
    <div className="bbui-receipts" role="status" aria-label="Your answers" data-bbui-toolbar="">
      {answers.map((a) => (
        <div key={a.question} data-sent={a.sent || undefined}>
          {a.sent ? <CircleCheck size={14} strokeWidth={1.75} aria-hidden={true} /> : <PencilLine size={14} strokeWidth={1.75} aria-hidden={true} />}
          <span className="bbui-receipts-state">{a.sent ? "Sent" : "In your message"}</span>
          <span className="bbui-receipts-text" title={shown(a)}>{shown(a).replace(/\s*\n\s*/g, " · ")}</span>
          {a.sent ? null : (
            <button type="button" aria-label={`Undo: take "${shown(a).split("\n")[0]}" out of your message`} onClick={() => onUndo(a.question)}>
              Undo
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

/** Follows every thread message box on screen, once for the app: a block that did this itself would redraw on each keystroke. */
function DraftWatcher() {
  const boxes = useComposers().flatMap((composer) => (composer.scope.kind === "thread" ? [{ composer, outbox: outboxFor(composer.scope.threadId) }] : []));
  const now = useRef(boxes);
  now.current = boxes;
  useLayoutEffect(() => {
    const off = now.current.map(({ composer, outbox }) => outbox.attach(composer));
    return () => off.forEach((detach) => detach());
  }, [boxes.map(({ composer }) => composer.key).join("\n")]);
  useEffect(() => {
    for (const { composer, outbox } of boxes) outbox.observe(composer);
  });
  return null;
}

function OpenUiFence({ code, language, status, message, index, Original }: ExperimentalCodeFenceRendererProps) {
  const sdk = useSdk();
  const navigate = useBbNavigate();
  const dark = useDarkMode();
  const theme = useBbTheme(dark);
  const { look, setLook } = useLook(dark);
  const [failed, setFailed] = useState(false);
  const root = useRef<ElementNode | null>(null);
  // The program's $variables, which a form's event leaves out: its bound fields are answered from here.
  const declared = useRef<Record<string, unknown>>({});
  const vars = useRef<Record<string, unknown>>({});
  const acting = useRef(false);
  const latest = useRef(code);
  latest.current = code;
  const source = useCallback(() => latest.current, []);

  // The language is in it because index counts each language's blocks on its own.
  const block = `${message.id}#${language}#${index}`;
  const stateKey = `state:${message.threadId}:${block}`;
  const outbox = outboxFor(message.threadId);
  const answers = useSyncExternalStore(outbox.subscribe, () => outbox.of(block));
  const kept = useProgramState(stateKey, root, status === "streaming");

  const onAction = useCallback(
    (event: ActionEvent, from?: { path: string; root: ElementNode | null }) => {
      if (event.type === BuiltinActionType.ContinueConversation) {
        const clicked = takeClicked();
        const program = from ? from.root : root.current;
        const own = typeof event.params?.question === "string"; // a card names itself, path included (kit.tsx useAsk)
        const question = (own || !from ? "" : from.path) + questionOf(event, clicked?.group);
        const forms = outbox.of(block).flatMap((a) => (a.form ? [a.form.name] : []));
        const words = toModelMessage(from ? event : { ...event, formState: { ...declared.current, ...vars.current, ...event.formState } }, program, forms).trim();
        if (!words) return;
        const text = event.formName === undefined && !own ? qa(clicked?.about ?? "", words) : words;
        const secret = asksPassword(program);
        acting.current = true;
        setTimeout(() => (acting.current = false));
        const form = event.formName !== undefined && !from ? { name: event.formName, label: event.humanFriendlyMessage, context: event.params?.context } : undefined;
        if (outbox.put({ block, question, text, form, secret })) return;
        // No message box for this thread on screen: send it at once.
        void sdk.threads.send({ threadId: message.threadId, mode: "queue-if-active", input: [{ type: "text", text, mentions: [] }] });
      } else if (event.type === BuiltinActionType.OpenUrl && typeof event.params?.url === "string") {
        navigate.openUrl(event.params.url);
      }
    },
    [sdk, navigate, message.threadId, outbox, block],
  );
  const onStateUpdate = useCallback(
    (state: Record<string, unknown>) => {
      kept.onStateUpdate(state);
      vars.current = state;
      // A form changed after its submit is still in the message box: keep the two the same. Not for what the submit
      // itself changes: @Reset($city) empties the form, not the answer.
      if (acting.current || !outbox.open()) return;
      for (const { question, text: old, sent, form, secret } of outbox.of(block)) {
        if (sent || !form) continue;
        const text = toModelMessage({ humanFriendlyMessage: form.label, formName: form.name, formState: state, params: { context: form.context } }, root.current).trim();
        if (text !== old) outbox.put({ block, question, text, form, secret });
      }
    },
    [kept.onStateUpdate, outbox, block],
  );
  const fence = useMemo(
    () => ({ threadId: message.threadId, messageId: message.id, setLook, source, library, onAction, answers, stateKey }),
    [message.threadId, message.id, setLook, source, onAction, answers, stateKey],
  );

  // A program with no renderable root (bad output, or an interrupted reply) shows as code.
  if (failed && status !== "streaming") return <Original />;
  return (
    <FenceContext.Provider value={fence}>
      <LookFence look={look} dark={dark} theme={theme} motionKey={`${message.id}#${index}`} streaming={status === "streaming"} onSave={save}>
        <Renderer
          response={code}
          library={library}
          isStreaming={status === "streaming"}
          onAction={onAction}
          initialState={kept.initialState}
          onStateUpdate={onStateUpdate}
          onParseResult={(result) => {
            root.current = result?.root ?? null;
            declared.current = { ...result?.stateDeclarations, ...kept.initialState };
            setFailed(result === null || result.root === null);
          }}
        />
        <Receipts answers={answers} onUndo={(question) => outbox.undo(block, question)} />
      </LookFence>
    </FenceContext.Provider>
  );
}

export default definePluginApp((app) => {
  app.slots.experimental_codeFenceRenderer({ id: "openui", languages: LANGUAGES, component: OpenUiFence });
  app.slots.experimental_appOverlay({ id: "draft-watcher", component: DraftWatcher });
});
