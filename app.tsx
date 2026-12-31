// bb-plugin-openui frontend. Renders ```openui-lang fences in agent replies
// with OpenUI's React renderer and built-in library. React and the SDK are
// shimmed to BB's copies by `bb plugin build`.
import "@openuidev/react-ui/layered/styles/index.css";
import "./app.css";
import "./ui/components/styles.css";
import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode, type RefObject } from "react";
import {
  definePluginApp,
  experimental_FilePreview as FilePreview,
  experimental_copyToClipboard,
  experimental_saveFile,
  useBbNavigate,
  useComposers,
  useRealtime,
  useRealtimeConnectionState,
  useRpc,
  useSettings,
  useSdk,
  type ExperimentalCodeFenceRendererProps,
  type ExperimentalLiveFileTarget,
  type ExperimentalThreadContextSegmentProps,
  type PluginFileOpenerProps,
  type PluginPendingInteractionProps,
} from "@get-bb/plugin-sdk/app";
import { toast } from "sonner";
import { BuiltinActionType, type ActionEvent, type ElementNode } from "@openuidev/react-lang";
import { ChevronDown, CircleCheck, PencilLine, Pin, TriangleAlert, Undo2, Wrench } from "lucide-react";
import { answerLines, asksPassword, collectForms, hasPasswordInput, missingAnswers, qa, questionOf, toModelMessage } from "./ui/answers";
import { copiedNote } from "./ui/actions";
import { fileTarget } from "./ui/components/files/paths";
import { threadEnv, useThreadEnv } from "./ui/components/files/ref";
import { Button, ErrorState, PasswordNote } from "./ui/components/kit";
import { takeClicked } from "./ui/components/stock";
import { PageSize } from "./ui/components/table";
import { DiagramView } from "./ui/Diagram";
import { FenceContext, SCOPE_ROOT } from "./ui/data";
import { registerAsCard } from "./ui/ascard";
import { ASK_FORM } from "./ui/ask";
import type { rpcContract } from "./server";
import { useProgramState, useSharedState } from "./ui/keep";
import { LookFence, useLook } from "./ui/LookFence";
import { buildLibrary } from "./ui/library";
import { outboxFor, ownOutbox, shown, type Answer, type Outbox } from "./ui/outbox";
import { readCards } from "./ui/reading";
import type { Draw } from "./ui/Playground";
import { followPlayground, playgroundOn } from "./ui/playgroundSetting";
import { commentText } from "./ui/parts";
import { setHouse } from "./ui/house";
import { setStill, useReducedMotion } from "./ui/motion";
import { Tips } from "./ui/Tips";
import { setPins, usePins } from "./ui/pins";
import { ProgramView } from "./ui/ProgramView";
import { headerOf, readData, type FileData } from "./ui/rows";
import { THREAD_STORAGE_PREFIX, cardFor } from "./ui/filecard";
import { useBbTheme } from "./ui/theme";
import { titleOf } from "./ui/title";
import { faultOf, type Fault } from "./ui/fix";

// Not "openui" too: other plugins draw that one, and when two claim a language bb lets neither draw it.
const LANGUAGES = ["openui-lang"] as const;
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
function Receipts({ answers, waiting, onUndo }: { answers: readonly Answer[]; waiting: string; onUndo: (question: string) => void }) {
  // An answer given now comes in; the ones that were here before are simply there.
  const [before] = useState(() => new Set(answers.map((a) => a.question)));
  return (
    <div className="bbui-receipts" role="status" aria-label="Your answers" data-bbui-toolbar="">
      {answers.map((a) => (
        <div key={a.question} data-sent={a.sent || undefined} data-new={(!a.sent && !before.has(a.question)) || undefined}>
          {a.sent ? <CircleCheck size={14} strokeWidth={1.75} aria-hidden={true} /> : <PencilLine size={14} strokeWidth={1.75} aria-hidden={true} />}
          <span className="bbui-receipts-state">{a.sent ? "Sent" : waiting}</span>
          <span className="bbui-receipts-text" title={shown(a)}>{shown(a).replace(/\s*\n\s*/g, " · ")}</span>
          {a.sent ? null : (
            <Button data-size="small" aria-label={`Undo: take "${shown(a).split("\n")[0]}" out of your message`} onClick={() => onUndo(a.question)}>
              <Undo2 size={13} strokeWidth={1.75} aria-hidden={true} />
              Undo
            </Button>
          )}
        </div>
      ))}
    </div>
  );
}

/** Under a finished block that isn't whole: what is missing, and a button that puts the request in the user's message. */
function FixNote({ fault, asked, onAsk }: { fault: Fault; asked: boolean; onAsk: () => void }) {
  return (
    <div className="bbui-fix" role="note" data-bbui-toolbar="">
      <TriangleAlert size={14} strokeWidth={1.75} aria-hidden={true} />
      <span>{fault.said}</span>
      {asked ? null : (
        <Button data-size="small" onClick={onAsk}>
          <Wrench size={13} strokeWidth={1.75} aria-hidden={true} />
          Ask to fix
        </Button>
      )}
    </div>
  );
}

/**
 * Once for the app: follows every thread message box on screen (a block that did this itself would redraw on each
 * keystroke), and answers an agent that reads the cards.
 */
function Overlay() {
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
  const { animation, styleAccent, styleColors, styleFont, playground } = useSettings().values ?? {};
  useEffect(() => {
    if (typeof playground === "boolean" && followPlayground(playground)) {
      toast(playground ? "The Playground shows once bb's window loads again" : "The Playground goes once bb's window loads again", { id: "openui-playground", duration: 20_000, action: { label: "Load it now", onClick: () => location.reload() } });
    }
  }, [playground]);
  useEffect(() => setStill(animation === false), [animation]);
  const still = useReducedMotion();
  useEffect(() => void document.documentElement.toggleAttribute("data-bbui-still", still), [still]);
  useEffect(() => setHouse({ styleAccent, styleColors, styleFont }), [styleAccent, styleColors, styleFont]);
  const rpc = useRpc<typeof rpcContract>();
  useRealtime("read_cards", (request) => {
    const { id, threadId } = (request ?? {}) as { id?: unknown; threadId?: unknown };
    if (typeof id !== "string" || typeof threadId !== "string") return;
    const cards = readCards(threadId, (block) => outboxFor(threadId).of(block));
    if (!cards) return;
    void rpc.call("cards_read", { id, cards }).catch(() => {});
    toast("The agent read what you filled in on its cards", { id: "openui-read" });
  });
  return <Tips />;
}

type ProgramProps = {
  code: string;
  streaming: boolean;
  threadId: string;
  messageId: string;
  /** The block's name: its answers and what was typed in it are found by it again. */
  block: string;
  /** Where its answers wait. */
  outbox: Outbox;
  motionKey: string;
  /** A block of a reply can be pinned; a question the agent waits on goes away by itself. */
  pinnable?: boolean;
  /** What its Query reads, for a program made to show one file. */
  data?: FileData;
  /** A card of the Playground: its buttons and forms work, send nothing and are not kept. */
  sample?: boolean;
  /** Shown instead of a program that has no root. */
  broken: ReactNode;
  /** Set by a form the agent waits on, whose Send reads the forms in it too: what the ones not submitted hold, and their required fields still empty. */
  forms?: RefObject<(() => { text: string; missing: string[]; secret: boolean }) | null>;
};

/** A program with everything around it: its look, its answers and what the user did in it. */
function Program({ code, streaming, threadId, messageId, block, outbox, motionKey, pinnable, sample, data, broken, forms }: ProgramProps) {
  const sdk = useSdk();
  const navigate = useBbNavigate();
  const dark = useDarkMode();
  const theme = useBbTheme(dark);
  const { look, setLook } = useLook(dark);
  const [failed, setFailed] = useState(false);
  const [password, setPassword] = useState(false);
  const [cut, setCut] = useState(false);
  const [fault, setFault] = useState<Fault | null>(null);
  const root = useRef<ElementNode | null>(null);
  // The program's $variables, which a form's event leaves out: its bound fields are answered from here.
  const declared = useRef<Record<string, unknown>>({});
  const vars = useRef<Record<string, unknown>>({});
  const acting = useRef(false);
  const latest = useRef(code);
  latest.current = code;
  const source = useCallback(() => latest.current, []);

  const stateKey = `state:${threadId}:${block}`;
  const answers = useSyncExternalStore(outbox.subscribe, () => outbox.of(block));
  const [copy] = useState(() => ({}));
  const body = useRef<HTMLDivElement>(null);
  const turn = useSharedState(stateKey, copy, () => body.current?.contains(document.activeElement) ?? false);
  const kept = useProgramState(sample ? undefined : stateKey, root, streaming, copy, turn);

  useLayoutEffect(() => {
    if (turn > 0) vars.current = kept.initialState ?? {};
  }, [turn, kept.initialState]);

  const rpc = useRpc<typeof rpcContract>();
  const pins = usePins(threadId);
  const pinned = pins?.some((pin) => pin.block === block) ?? false;
  const pin = pinnable && pins ? {
    on: pinned,
    toggle: async () => {
      try {
        const result = pinned
          ? await rpc.call("pin_remove", { threadId, block })
          : await rpc.call("pin_add", { threadId, block, program: code, messageId });
        return result.ok ? (pinned ? "Unpinned" : "Pinned") : result.error;
      } catch {
        return "That did not reach bb. Try again.";
      }
    },
  } : undefined;

  const saveRecipe = async () => {
    try {
      const result = await rpc.call("recipe_save", { threadId, program: code });
      if (!result.ok) {
        toast.error(result.error);
        return "Not saved";
      }
      toast.success(`Saved as the recipe ${result.name}`, { description: playgroundOn() ? "Find it in the Playground, to have it made again with new values." : `To have it made again, tell an agent: run "bb openui recipe ${result.name}" and make that card with new values.` });
      return "Saved";
    } catch {
      return "That did not reach bb. Try again.";
    }
  };

  if (forms) {
    // shortcut: a form inside a Use counts only once submitted with its own button; read nested programs too if agents ask that way.
    forms.current = () => {
      const all = collectForms(root.current);
      for (const { form } of outbox.of(block)) if (form) all.delete(form.name);
      const state = { ...declared.current, ...vars.current };
      return { text: answerLines(all, state).join("\n"), missing: missingAnswers(all, state), secret: asksPassword(root.current) };
    };
  }

  const answer = useCallback(
    (given: Omit<Answer, "sent">) => {
      if (sample) return void toast("Only an example: nothing was sent");
      if (outbox.put(given)) return;
      // No message box for this thread on screen: send it at once.
      void sdk.threads.send({ threadId, mode: "queue-if-active", input: [{ type: "text", text: given.text, mentions: [] }] });
    },
    [outbox, sdk, threadId, sample],
  );
  const onComment = (about: string, note: string) =>
    answer({ block, question: `comment:${about}:${note}`, text: commentText(titleOf(root.current), about, note), secret: asksPassword(root.current) });
  const onAction = useCallback(
    (event: ActionEvent, from?: { path: string; root: ElementNode | null }) => {
      if (event.type === BuiltinActionType.ContinueConversation) {
        const clicked = takeClicked();
        const program = from ? from.root : root.current;
        const own = typeof event.params?.question === "string"; // a card names itself, path included (kit.tsx useAsk)
        const question = (own || !from ? "" : from.path) + questionOf(event, clicked?.group);
        const answered = forms && !from ? [...collectForms(program).keys()] : outbox.of(block).flatMap((a) => (a.form ? [a.form.name] : []));
        const words = toModelMessage(from ? event : { ...event, formState: { ...declared.current, ...vars.current, ...event.formState } }, program, answered).trim();
        if (!words) return;
        const text = event.formName === undefined && !own ? qa(clicked?.about ?? "", words) : words;
        const secret = asksPassword(program);
        acting.current = true;
        setTimeout(() => (acting.current = false));
        const form = event.formName !== undefined && !from ? { name: event.formName, label: event.humanFriendlyMessage, context: event.params?.context } : undefined;
        answer({ block, question, text, form, secret });
      } else if (event.type === BuiltinActionType.OpenUrl && typeof event.params?.url === "string") {
        navigate.openUrl(event.params.url);
      } else if (event.type === "Copy") {
        const text = String(event.params?.text ?? "");
        if (!text) return void toast.error("There is nothing to copy");
        if (cut) return void toast.error("The reply was cut off, so this may be only half of it");
        void experimental_copyToClipboard({ text }).then((ok) => (ok ? toast.success("Copied", { description: copiedNote(text) }) : toast.error("Could not copy that")));
      } else if (event.type === "OpenFile") {
        const path = String(event.params?.path ?? "").trim();
        const line = Math.floor(Number(event.params?.line));
        void threadEnv(sdk, threadId).then((env) => {
          const target = fileTarget(path, threadId, env);
          const opened = target !== null && navigate.experimental_openFilePreview({ target, location: line > 0 ? { kind: "line", line, column: null } : null });
          if (!opened) toast.error(path ? `Could not open ${path}` : "This button names no file");
        });
      } else if (event.type === "NewThread") {
        if (sample) return void toast("Only an example: no thread was started");
        const prompt = String(event.params?.prompt ?? "").trim();
        if (!prompt) return void toast.error("This button has no prompt for a new thread");
        const open = (projectId?: string) => {
          navigate.toCompose({ ...(projectId ? { projectId } : {}), initialPrompt: prompt, focusPrompt: true });
          // bb fills an empty box only, and doesn't say when it held something.
          toast("Check the prompt, then send it to start the thread", { description: "If you already had a draft there, bb kept that instead." });
        };
        void sdk.threads.get({ threadId }).then((thread) => open(thread.projectId ?? undefined), () => open());
      }
    },
    [answer, navigate, outbox, block, forms, sdk, threadId, cut, sample],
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
    () => ({ threadId, messageId, setLook, source, library, onAction, answers, stateKey, copy, cut: cut && !streaming }),
    [threadId, messageId, setLook, source, onAction, answers, stateKey, copy, cut && !streaming],
  );

  // Only a reply can be asked for again: a pin or a file has its own way to say what is wrong.
  const fix = pinnable && !streaming && fault ? (
    <FixNote fault={fault} asked={answers.some((a) => a.question === "fix")} onAsk={() => answer({ block, question: "fix", text: fault.ask, secret: false })} />
  ) : null;
  const receipts = <Receipts answers={answers} waiting={forms ? "Your answer" : "In your message"} onUndo={(question) => outbox.undo(block, question)} />;
  if (failed && !streaming) return fix ? <>{broken}{fix}{receipts}</> : broken;
  return (
    <FenceContext.Provider value={fence}>
      <LookFence look={look} dark={dark} theme={theme} motionKey={motionKey} streaming={streaming} onSave={save} titled={() => titleOf(root.current)} pin={pin} onComment={pinnable ? onComment : undefined} onRecipe={pinnable ? saveRecipe : undefined}>
        <div ref={body} style={SCOPE_ROOT}>
        <ProgramView
          key={turn}
          response={code}
          library={library}
          data={data}
          isStreaming={streaming}
          onAction={onAction}
          initialState={kept.initialState}
          onStateUpdate={onStateUpdate}
          onParseResult={(result) => {
            root.current = result?.root ?? null;
            declared.current = { ...result?.stateDeclarations, ...kept.initialState };
            setPassword(hasPasswordInput(root.current));
            setCut(result !== null && (result.meta.incomplete || result.meta.unresolved.length > 0));
            setFailed(result === null || result.root === null);
            const next = faultOf(result, titleOf(root.current));
            setFault((last) => (last?.ask === next?.ask ? last : next));
          }}
        />
        </div>
        {password ? <PasswordNote /> : null}
        {fix}
        {receipts}
      </LookFence>
    </FenceContext.Provider>
  );
}

function OpenUiFence({ code, language, status, message, index, Original }: ExperimentalCodeFenceRendererProps) {
  return (
    <Program
      code={code}
      streaming={status === "streaming"}
      threadId={message.threadId}
      messageId={message.id}
      // The language is in it because index counts each language's blocks on its own.
      block={`${message.id}#${language}#${index}`}
      outbox={outboxFor(message.threadId)}
      motionKey={`${message.id}#${index}`}
      pinnable
      // A program with no renderable root (bad output, or an interrupted reply) shows as code.
      broken={<Original />}
    />
  );
}

/** What ask_openui opens above the message box: the agent waits until the user sends or skips it. */
function AskForm({ interaction, submit, cancel }: PluginPendingInteractionProps) {
  const spec = (interaction.payload as { spec?: unknown } | null)?.spec;
  const [box] = useState(() => ownOutbox(`asked:${interaction.id}`));
  const forms: NonNullable<ProgramProps["forms"]> = useRef(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const end = (finish: () => Promise<void>) => {
    setBusy(true);
    setProblem("");
    finish().catch(() => {
      setBusy(false);
      setProblem("That did not reach bb. Your answers are still here: try again.");
    });
  };
  const send = () => {
    const rest = forms.current?.() ?? { text: "", missing: [], secret: true };
    if (rest.missing.length > 0) return setProblem(`Still to answer: ${rest.missing.join(", ")}`);
    const text = [box.text(), rest.text].filter((part) => part.trim()).join("\n\n");
    if (!text) return setProblem("Answer something first, or skip the question.");
    end(async () => void (await submit({ text })));
  };
  return (
    <section className="bbui-ask" aria-label={interaction.title}>
      <Program
        code={typeof spec === "string" ? spec : ""}
        streaming={false}
        threadId={interaction.threadId}
        messageId={interaction.id}
        block={interaction.id}
        outbox={box.outbox}
        motionKey={interaction.id}
        broken={<ErrorState title="This question could not be shown" detail="Skip it, and the agent will know it got no answer." />}
        forms={forms}
      />
      <div className="bbui-ask-end">
        <span role="alert">{problem}</span>
        <Button disabled={busy} onClick={() => end(cancel)}>Skip</Button>
        <Button variant="primary" disabled={busy} state={busy ? "loading" : undefined} onClick={send}>Send</Button>
      </div>
    </section>
  );
}

/** A form per question: a second one in the same place starts with none of the first one's answers. */
const Ask = (props: PluginPendingInteractionProps) => <AskForm key={props.interaction.id} {...props} />;

/** Reads a thread's pins for its row and its blocks, again on every change and after a lost connection. */
function useHasPins({ threadId }: { threadId: string }): boolean {
  const rpc = useRpc<typeof rpcContract>();
  const online = useRealtimeConnectionState() === "connected";
  const read = useCallback(() => void rpc.call("pins_list", { threadId }).then((pins) => setPins(threadId, pins), () => {}), [rpc, threadId]);
  useEffect(() => {
    if (online) read();
  }, [online, read]);
  useRealtime("pins", (change) => {
    if ((change as { threadId?: unknown } | null)?.threadId === threadId) read();
  });
  return (usePins(threadId)?.length ?? 0) > 0;
}

function PinSummary({ threadId, isExpanded, onToggle }: ExperimentalThreadContextSegmentProps) {
  const pins = usePins(threadId) ?? [];
  const title = pins.length === 1 ? pins[0]!.title : `${pins.length} pinned cards`;
  return (
    <button type="button" className="bbui-pins-toggle" aria-expanded={isExpanded} onClick={onToggle}>
      <Pin size={13} strokeWidth={1.75} aria-hidden={true} />
      <span>{title}</span>
      <ChevronDown size={13} strokeWidth={1.75} aria-hidden={true} />
    </button>
  );
}

/** The pinned cards, drawn only while the row is open: each is the reply's block again, with the same answers. */
function PinDetails({ threadId, isExpanded }: ExperimentalThreadContextSegmentProps) {
  const pins = usePins(threadId) ?? [];
  const rpc = useRpc<typeof rpcContract>();
  if (!isExpanded) return null;
  return (
    <div className="bbui-pins">
      {pins.map((pin) => (
        <Program
          key={pin.block}
          code={pin.program}
          streaming={false}
          threadId={threadId}
          messageId={pin.messageId}
          block={pin.block}
          outbox={outboxFor(threadId)}
          motionKey={`pin:${pin.block}`}
          pinnable
          broken={
            <div>
              <ErrorState title={`${pin.title} can't be shown`} />
              <Button onClick={() => void rpc.call("pin_remove", { threadId, block: pin.block })}>Unpin</Button>
            </div>
          }
        />
      ))}
    </div>
  );
}

const NO_BOX = ownOutbox("files");

/** A CSV as a table to sort and search. bb loads the text and keeps its own Raw view; a file that can't be read as rows gets bb's preview. */
function CsvTab({ path, source, Original }: PluginFileOpenerProps) {
  const [broken, setBroken] = useState(false);
  const { kind, environmentId, threadId, experimental_hostId: hostId } = source;
  const env = useThreadEnv(kind === "host" && !hostId ? threadId : null);
  const host = hostId ?? env?.hostId;
  const target: ExperimentalLiveFileTarget | null =
    kind === "workspace" ? (environmentId ? { kind, environmentId, path } : null) : kind === "thread-storage" ? (threadId ? { kind, threadId, path } : null) : host ? { kind, hostId: host, path } : null;
  if (broken || !target) return <Original />;
  return <FilePreview target={target} renderPreview={(file) => <CsvView path={path} text={file.content} onBroken={() => setBroken(true)} />} />;
}

function CsvView({ path, text, onBroken }: { path: string; text: string; onBroken: () => void }) {
  // bb passes the new text when the file changes; the number makes it a new Query, so the table reads it.
  const version = useRef(0);
  const table = useMemo(() => {
    try {
      const columns = headerOf(path, text).map(({ name, label }) => `Col(${JSON.stringify(label)}, file.rows.${name})`);
      return { data: readData(path, text), code: `root = Stack([rows])\nrows = Table([${columns.join(", ")}])\nfile = Query("file", {path: "this", version: ${++version.current}})` };
    } catch {
      return null;
    }
  }, [path, text]);
  useEffect(() => {
    if (!table) onBroken();
  }, [table]);
  if (!table) return null;
  return (
    <div className="bbui-file">
      <PageSize.Provider value={50}>
        <Program code={table.code} data={table.data} streaming={false} threadId="" messageId="" block={`file:${path}`} outbox={NO_BOX.outbox} motionKey={`file:${path}`} broken={null} />
      </PageSize.Provider>
    </div>
  );
}

/** Its code is read when the page is opened. */
const Playground = lazy(() => import("./ui/Playground").then((page) => ({ default: page.Playground })));

/** A card of the Playground, as a reply would show it. */
const drawSample: Draw = (program, id, streaming) => (
  <Program
    code={program}
    streaming={streaming}
    threadId=""
    messageId=""
    block={`play:${id}`}
    outbox={NO_BOX.outbox}
    motionKey={`play:${id}`}
    sample
    broken={<ErrorState title="Nothing to draw yet" detail="A program needs a line that starts with root = Stack([...])." />}
  />
);

/** Test results, coverage and OpenUI files as the card a reply shows for them. Any other XML or .info file gets bb's preview. */
function CardTab({ path, source, Original }: PluginFileOpenerProps) {
  const rpc = useRpc<typeof rpcContract>();
  const { kind, threadId, environmentId } = source;
  const env = useThreadEnv(kind === "workspace" ? threadId : null);
  // read_file reads from the thread's own workspace: another environment's file of the same name must not be shown for this one.
  const mine = threadId !== null && (kind !== "workspace" || (env !== null && env.environmentId === environmentId));
  const file = kind === "thread-storage" ? THREAD_STORAGE_PREFIX + path : path;
  const [card, setCard] = useState<string | null>(null);
  useEffect(() => {
    if (!mine || !threadId) return;
    let live = true;
    rpc.call("read_file", { threadId, path: file }).then((read) => live && setCard(read.ok === true ? cardFor(file, read.content) : null), () => {});
    return () => {
      live = false;
    };
  }, [rpc, mine, threadId, file]);
  if (!card || !threadId) return <Original />;
  return (
    <div className="bbui-file">
      <Program code={card} streaming={false} threadId={threadId} messageId="" block={`file:${file}`} outbox={outboxFor(threadId)} motionKey={`file:${file}`} broken={<Original />} />
    </div>
  );
}

/** A tab that moves to another file starts afresh. */
const perFile = (Tab: (props: PluginFileOpenerProps) => ReactNode) => (props: PluginFileOpenerProps) => {
  const { kind, threadId, environmentId, experimental_hostId: hostId } = props.source;
  return <Tab key={JSON.stringify([kind, threadId, environmentId, hostId, props.path])} {...props} />;
};
const CsvFile = perFile(CsvTab);
const CardFile = perFile(CardTab);

export default definePluginApp((app) => {
  app.slots.experimental_codeFenceRenderer({ id: "openui", languages: LANGUAGES, component: OpenUiFence });
  app.slots.experimental_appOverlay({ id: "draft-watcher", component: Overlay });
  if (playgroundOn()) {
    app.slots.navPanel({ id: "cards", title: "Playground", icon: "AppWindow", path: "cards", component: ({ subPath }) => <Suspense><Playground subPath={subPath} draw={drawSample} /></Suspense> });
  }
  app.slots.experimental_threadContextSegment({ id: "pins", title: "Pinned cards", group: "3_pins", useVisible: useHasPins, summary: PinSummary, details: PinDetails });
  app.slots.fileOpener({ id: "table", title: "Table to sort and search", extensions: ["csv"], component: CsvFile });
  app.slots.fileOpener({ id: "card", title: "Card", extensions: ["openui", "xml", "info"], component: CardFile });
  app.slots.pendingInteraction({ id: ASK_FORM, component: Ask });
  registerAsCard(app);
});
