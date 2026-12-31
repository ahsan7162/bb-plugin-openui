// @openuidev/react-ui 0.20.8 (MIT, https://github.com/thesysdev/openui), changed by scripts/vendor.ts: do not edit.
"use client";
import * as AccordionPrimitive from "@radix-ui/react-accordion";
import clsx from "clsx";
import { AlertCircle, ArrowLeft, ArrowUp, Boxes, CalendarDays, Check, CheckCheck, CheckCircle2, ChevronDown, ChevronDownIcon, ChevronLeft, ChevronRight, ChevronUp, ChevronUpIcon, Clock, Copy, EllipsisIcon, Globe, Info, Lightbulb, Link, List, Loader2, MessageCircle, MessageSquare, Moon, PanelLeft, PencilIcon, Rocket, RotateCcw, Search, Share2, Square, SquareCode, SquarePen, Sun, Trash2Icon, Type, X } from "lucide-react";
import React, { Children, Component, Fragment, cloneElement, createContext, createElement, forwardRef, isValidElement, memo, useCallback, useContext, useEffect, useId, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { ChatProvider, MessageProvider, artifactViewId, defineArtifactRenderer, fetchLLM, lookupArtifactRenderer, lookupArtifactRendererByType, pairToolActivity, pairToolActivity as pairToolActivity$1, parseArtifactViewId, partialJSONParse, restStorage, useActiveDetailedView, useActiveDetailedView as useActiveDetailedView$1, useArtifactAutoOpen, useArtifactCategories, useArtifactList, useArtifactRenderer, useArtifactRendererRegistry, useArtifactStorage, useDetailedView, useDetailedView as useDetailedView$1, useDetailedViewPortalTarget, useDetailedViewStore, useThread, useThreadContextStore, useThreadList, useToolActivities, useToolActivities as useToolActivities$1 } from "@openuidev/react-headless";
import { Slot, Slottable } from "@radix-ui/react-slot";
import { ACTION_STEPS, BuiltinActionType, FormNameContext, FormValidationContext, Renderer, action, buildMessage, createLibrary, defineComponent, parseMessage, parseStructuredRules, reactive, useCreateFormValidation, useFormName, useFormValidation, useGetFieldValue, useIsQueryLoading, useIsStreaming, useSetFieldValue, useStateField, useTriggerAction, validate } from "@openuidev/react-lang";
import { create } from "zustand";
import { useShallow } from "zustand/react/shallow";
import { CHART_PALETTE_KEYS, THEME_MODE_ATTRIBUTE, THEME_MODE_STORAGE_KEY, ThemeContext, ThemeProvider, black, createTheme, defaultDarkTheme, defaultLightTheme, swatch, swatchToken, swatchTokens, useSystemThemeMode, useTheme, useThemeModePreference, white, withAlpha } from "@openuidev/react-components/theme";
import * as Tooltip from "@radix-ui/react-tooltip";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import ReactMarkdown from "react-markdown";
import oneLight from "react-syntax-highlighter/dist/esm/styles/prism/one-light";
import vscDarkPlus from "react-syntax-highlighter/dist/esm/styles/prism/vsc-dark-plus";
import { Prism } from "../ui/prism";
import { createPortal } from "react-dom";
import * as Dialog from "@radix-ui/react-dialog";
import { DayPicker, getDefaultClassNames } from "react-day-picker";
import * as SelectPrimitive from "@radix-ui/react-select";
import debounce from "lodash-es/debounce.js";
import { pointer } from "d3-selection";
import { scaleBand, scaleLinear, scalePoint, scaleQuantize } from "d3-scale";
import { arc, area, curveLinear, curveMonotoneX, curveStep, line, pie, stack, stackOffsetNone, stackOrderNone } from "d3-shape";
import { autoUpdate, flip, offset, shift, useFloating } from "@floating-ui/react-dom";
import * as RadixSeparator from "@radix-ui/react-separator";
import * as Checkbox from "@radix-ui/react-checkbox";

import { z } from "zod/v4";
import remarkBreaks from "remark-breaks";
import remarkGfm from "remark-gfm";
import { visit } from "unist-util-visit";
import { format } from "date-fns";
import { createColumnHelper, flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table";
import * as AspectRatio from "@radix-ui/react-aspect-ratio";
import * as LabelPrimitive from "@radix-ui/react-label";
import * as Radio from "@radix-ui/react-radio-group";
import * as SliderPrimitive from "@radix-ui/react-slider";
import * as Switch from "@radix-ui/react-switch";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import remarkMath from "remark-math";
export * from "@openuidev/react-headless";
//#region src/components/Accordion/Accordion.tsx
const variantMap$7 = {
	clear: "openui-accordion-clear",
	card: "openui-accordion-card",
	sunk: "openui-accordion-sunk"
};
const Accordion = forwardRef(({ className, style, variant = "clear", ...props }, ref) => /* @__PURE__ */ jsx(AccordionPrimitive.Root, {
	ref,
	className: clsx("openui-accordion", variantMap$7[variant], className),
	style,
	...props
}));
const AccordionItem = forwardRef(({ className, style, value, ...props }, ref) => /* @__PURE__ */ jsx(AccordionPrimitive.Item, {
	ref,
	className: clsx("openui-accordion-item", className),
	style,
	value,
	...props
}));
const AccordionTrigger = forwardRef(({ className, style, text, icon, ...props }, ref) => /* @__PURE__ */ jsx(AccordionPrimitive.Header, {
	className: clsx("openui-accordion-header"),
	children: /* @__PURE__ */ jsxs(AccordionPrimitive.Trigger, {
		ref,
		className: clsx("openui-accordion-trigger", className),
		style,
		...props,
		children: [/* @__PURE__ */ jsxs("div", {
			className: "openui-accordion-trigger-content",
			children: [icon && /* @__PURE__ */ jsx("span", {
				className: "openui-accordion-trigger-content-icon",
				children: icon
			}), text]
		}), /* @__PURE__ */ jsx(ChevronDownIcon, { className: "openui-accordion-trigger-icon" })]
	})
}));
const AccordionContent = forwardRef(({ className, style, children, ...props }, ref) => /* @__PURE__ */ jsx(AccordionPrimitive.Content, {
	ref,
	className: clsx("openui-accordion-content", className),
	style,
	...props,
	children: /* @__PURE__ */ jsx("div", {
		className: "openui-accordion-content-wrapper",
		children
	})
}));
//#endregion
//#region src/components/AgentInterface/_shared/artifactPaths.ts
/**
* Reserved nav paths for the artifact browser.
*
* `artifacts/{category}`        → searchable artifact list for a category
* `artifacts/{category}/{id}`   → full-page artifact view
*
* `{category}` is the URI-encoded category name, or the literal `all` when no
* `artifactCategories` are configured. The `artifacts/` prefix is reserved:
* AgentInterface matches it before consulting user-defined `<Route>`s, and
* controlled-mode `onNavigate` consumers must round-trip these paths.
*/
const ARTIFACTS_PATH_PREFIX = "artifacts/";
const artifactListPath = (categoryName) => `${ARTIFACTS_PATH_PREFIX}${categoryName !== void 0 ? encodeURIComponent(categoryName) : "all"}`;
const artifactViewPath = (categoryName, artifactId) => `${artifactListPath(categoryName)}/${encodeURIComponent(artifactId)}`;
function parseArtifactPath(path) {
	if (!path.startsWith("artifacts/")) return null;
	const rest = path.slice(10);
	if (!rest) return null;
	const [categorySegment, idSegment, ...extra] = rest.split("/");
	if (!categorySegment || extra.length > 0) return null;
	const categoryName = categorySegment === "all" ? void 0 : decodeURIComponent(categorySegment);
	if (idSegment === void 0) return {
		kind: "list",
		categoryName
	};
	if (!idSegment) return null;
	return {
		kind: "view",
		categoryName,
		artifactId: decodeURIComponent(idSegment)
	};
}
//#endregion
//#region src/components/AgentInterface/_shared/navContext.tsx
const NavContext = createContext(null);
/**
* Standard controlled/uncontrolled split:
* - `onNavigate` provided → controlled. Parent owns state; `path` prop is the source of truth.
* - `onNavigate` absent → uncontrolled. Internal state starts at `defaultPath`.
*/
const NavProvider = ({ path, defaultPath, onNavigate, children }) => {
	const isControlled = onNavigate !== void 0;
	const [internalPath, setInternalPath] = useState(defaultPath);
	const currentPath = isControlled ? path : internalPath;
	const navigate = useCallback((next) => {
		if (isControlled) onNavigate?.(next);
		else setInternalPath(next);
	}, [isControlled, onNavigate]);
	const value = useMemo(() => ({
		path: currentPath,
		navigate
	}), [currentPath, navigate]);
	return /* @__PURE__ */ jsx(NavContext.Provider, {
		value,
		children
	});
};
/**
* Read the current navigation state from inside <AgentInterface>.
*
* Returns `{ path, navigate }`. Call `navigate(undefined)` to return to the
* thread view (clears any active route).
*/
const useNav = () => {
	const ctx = useContext(NavContext);
	if (!ctx) throw new Error("useNav() must be used inside <AgentInterface>");
	return ctx;
};
/** Returns the nav context if mounted, otherwise null. Internal use. */
const useOptionalNav = () => useContext(NavContext);
//#endregion
//#region src/components/IconButton/IconButton.tsx
const normalIconButtonVariants = {
	primary: "openui-icon-button-primary",
	secondary: "openui-icon-button-secondary",
	tertiary: "openui-icon-button-tertiary"
};
const destructiveIconButtonVariants = {
	primary: "openui-icon-button-destructive-primary",
	secondary: "openui-icon-button-destructive-secondary",
	tertiary: "openui-icon-button-destructive-tertiary"
};
const iconButtonSizes = {
	"3-extra-small": "openui-icon-button-3-extra-small",
	"2-extra-small": "openui-icon-button-2-extra-small",
	"extra-small": "openui-icon-button-extra-small",
	small: "openui-icon-button-small",
	medium: "openui-icon-button-medium",
	large: "openui-icon-button-large"
};
const iconButtonShapes = {
	square: "openui-icon-button-square",
	circle: "openui-icon-button-circle"
};
const IconButton = forwardRef((props, ref) => {
	const { className, icon, variant = "primary", size = "medium", shape = "square", appearance = "normal", asChild = false, children, ...rest } = props;
	return /* @__PURE__ */ jsxs(asChild ? Slot : "button", {
		ref,
		className: clsx("openui-icon-button", (appearance === "normal" ? normalIconButtonVariants : destructiveIconButtonVariants)[variant], iconButtonSizes[size], iconButtonShapes[shape], className),
		...rest,
		children: [/* @__PURE__ */ jsx(Slottable, { children }), icon && /* @__PURE__ */ jsx("span", {
			className: "openui-icon-button-icon",
			children: icon
		})]
	});
});
IconButton.displayName = "IconButton";
//#endregion
//#region src/utils/messages.ts
/** Id of the "live" assistant message in a thread, or null. Shared by the
*  thread and the assistant component to decide which message is streaming. */
function getLastAssistantMessageId(messages) {
	for (let i = messages.length - 1; i >= 0; i--) {
		const role = messages[i]?.role;
		if (role === "assistant") return messages[i].id;
		if (role === "user") return null;
	}
	return null;
}
/** Activities whose tool has a matched artifact/search renderer — the ones that
*  render a rich preview outside the raw timeline. */
function getMatchedRendererActivities(registry, activities) {
	return activities.filter((a) => !!(registry && lookupArtifactRenderer(registry, a.toolName)));
}
/** parseMessage, plus older stored XML: `<content version="2">root = A()</content><context>[1]</context>` */
function readMessage(raw, streaming = false) {
	const parsed = parseMessage(raw, { streaming });
	if (raw.includes("]]>openui:")) return parsed;
	let content = parsed.content;
	let context = null;
	const contextMatch = content.match(/<context>([\s\S]*)<\/context>\s*$/);
	if (contextMatch) {
		context = contextMatch[1];
		content = content.slice(0, contextMatch.index).trimEnd();
		try {
			context = JSON.parse(contextMatch[1]);
		} catch {}
	}
	content = content.match(/^<content[^>]*>([\s\S]*)<\/content>\s*$/)?.[1] ?? content;
	return {
		...parsed,
		content,
		context
	};
}
/** True when content has OpenUI Lang: a ```openui-lang fence or an unfenced `root =` line. */
function hasLangSyntax(content) {
	return !!content && (content.includes("```openui-lang") || /(^|\n)\s*root\s*=/.test(content));
}
//#endregion
//#region src/components/_shared/store/store.tsx
const createShellStore = ({ logoUrl, agentName, showAssistantLogo }) => create((set) => ({
	isSidebarOpen: true,
	isWorkspaceOpen: true,
	agentName,
	logoUrl,
	showAssistantLogo,
	setIsSidebarOpen: (isOpen) => set({ isSidebarOpen: isOpen }),
	setIsWorkspaceOpen: (isOpen) => set({ isWorkspaceOpen: isOpen }),
	setAgentName: (name) => set({ agentName: name }),
	setLogoUrl: (url) => set({ logoUrl: url }),
	setShowAssistantLogo: (show) => set({ showAssistantLogo: show })
}));
const ShellStoreContext = createContext(null);
const useShellStore = (selector) => {
	const store = useContext(ShellStoreContext);
	if (!store) throw new Error("useShellStore must be used within a ShellStoreProvider");
	return store(useShallow(selector));
};
const ShellStoreProvider = ({ children, agentName, logoUrl, showAssistantLogo = false }) => {
	const shellStoreRef = useRef(null);
	if (!shellStoreRef.current) shellStoreRef.current = createShellStore({
		agentName,
		logoUrl,
		showAssistantLogo
	});
	const shellStore = shellStoreRef.current;
	useEffect(() => {
		const { setAgentName, setLogoUrl, setShowAssistantLogo } = shellStore.getState();
		setAgentName(agentName);
		setLogoUrl(logoUrl);
		setShowAssistantLogo(showAssistantLogo);
	}, [
		agentName,
		logoUrl,
		shellStore,
		showAssistantLogo
	]);
	return /* @__PURE__ */ jsx(ShellStoreContext.Provider, {
		value: shellStore,
		children
	});
};
//#endregion
//#region src/components/OpenUIChat/AssistantMessageContainer.tsx
/**
* Wraps a GenUI assistant message with the assistant logo + content layout.
*
* Extracted from the (now-deleted) Shell so the kept `GenUIAssistantMessage`
* keeps rendering under `AgentInterface`. `logoUrl`/`showAssistantLogo` come
* from the library-wide shell store, which `AgentInterface`'s `Container`
* provides via `ShellStoreProvider`.
*/
const AssistantMessageContainer$1 = ({ children, className }) => {
	const { logoUrl, showAssistantLogo } = useShellStore((store) => ({
		logoUrl: store.logoUrl,
		showAssistantLogo: store.showAssistantLogo
	}));
	return /* @__PURE__ */ jsxs("div", {
		className: clsx("openui-shell-thread-message-assistant", className, { "openui-shell-thread-message-assistant--without-logo": !showAssistantLogo }),
		children: [showAssistantLogo && /* @__PURE__ */ jsx("img", {
			src: logoUrl,
			alt: "Assistant",
			className: "openui-shell-thread-message-assistant__logo"
		}), /* @__PURE__ */ jsx("div", {
			className: "openui-shell-thread-message-assistant__content",
			children
		})]
	});
};
//#endregion
//#region src/components/OpenUIChat/utils/actionMessage.ts
/** The stored user turn for a continue_conversation event; context is `["User clicked: msg", formState, context?]`. */
function buildActionUserMessage(event) {
	const messageCtx = [`User clicked: ${event.humanFriendlyMessage}`];
	const actionContext = event.params?.["context"];
	if (event.formState || actionContext !== void 0) messageCtx.push(event.formState ?? {});
	if (actionContext !== void 0) messageCtx.push(actionContext);
	const built = buildMessage({
		content: event.humanFriendlyMessage,
		context: messageCtx
	});
	return event.humanFriendlyMessage ? built : built.slice(built.indexOf("\n") + 1);
}
/** continue_conversation sends a user turn, open_url opens a tab, any other action (e.g. a custom one) goes to `onAction`. */
function runChatAction(event, send, onAction) {
	if (event.type === BuiltinActionType.ContinueConversation) send(buildActionUserMessage(event));
	else if (event.type === BuiltinActionType.OpenUrl) {
		const url = event.params?.["url"];
		if (typeof window !== "undefined" && url) window.open(url, "_blank");
	} else onAction?.(event);
}
//#endregion
//#region src/components/OpenUIChat/GenUIAssistantMessage.tsx
/** Renders the OpenUI-Lang response for one assistant message. */
const GenUIAssistantMessage = ({ message, library, onAction }) => {
	const messages = useThread((s) => s.messages);
	const isRunning = useThread((s) => s.isRunning);
	const processMessage = useThread((s) => s.processMessage);
	const updateMessage = useThread((s) => s.updateMessage);
	const lastAssistantId = useMemo(() => getLastAssistantMessageId(messages), [messages]);
	const isStreaming = isRunning && lastAssistantId === message.id;
	const { content, context, attributes } = useMemo(() => message.content ? readMessage(message.content, isStreaming) : {
		content: null,
		context: null,
		attributes: {}
	}, [message.content, isStreaming]);
	const initialState = useMemo(() => {
		if (Array.isArray(context) && typeof context[0] === "object") return context[0];
		if (context && typeof context === "object" && !Array.isArray(context)) return context;
	}, [context]);
	const handleStateUpdate = useCallback((state) => {
		const hasState = Object.keys(state).length > 0;
		const fullMessage = buildMessage({
			content: content ?? "",
			attributes,
			context: hasState ? [state] : void 0
		});
		updateMessage({
			...message,
			content: fullMessage
		});
	}, [
		updateMessage,
		message,
		content,
		attributes
	]);
	const handleAction = useCallback((event) => runChatAction(event, (content) => processMessage({
		role: "user",
		content
	}), onAction), [processMessage, onAction]);
	return /* @__PURE__ */ jsx(AssistantMessageContainer$1, { children: content && /* @__PURE__ */ jsx(Renderer, {
		response: content,
		library,
		isStreaming,
		onAction: handleAction,
		onStateUpdate: handleStateUpdate,
		initialState
	}) });
};
//#endregion
//#region src/components/OpenUIChat/GenUIUserMessage.tsx
/**
* Extracts the first plain object from a message context.
* The triggerAction context format is: ["action description string", { formState }]
*/
function parseContextForDisplay(context) {
	if (Array.isArray(context)) return context.find((item) => item !== null && typeof item === "object" && !Array.isArray(item)) ?? {};
	if (typeof context === "object" && context !== null) return context;
	return {};
}
function getEntries(state) {
	const isNested = Object.values(state).some((v) => v !== null && typeof v === "object" && !("value" in v) && Object.values(v).some((f) => f !== null && typeof f === "object" && "value" in f));
	const entries = [];
	if (isNested) for (const [, fields] of Object.entries(state)) {
		if (typeof fields !== "object" || fields === null) continue;
		for (const [fieldName, field] of Object.entries(fields)) if (field && typeof field === "object" && "value" in field) {
			const val = field.value;
			if (val !== void 0 && val !== null && val !== "") entries.push({
				label: fieldName,
				value: String(val)
			});
		}
	}
	else for (const [fieldName, field] of Object.entries(state)) if (field && typeof field === "object" && "value" in field) {
		const val = field.value;
		if (val !== void 0 && val !== null && val !== "") entries.push({
			label: fieldName,
			value: String(val)
		});
	}
	return entries;
}
function FormDataAccordion({ state }) {
	const [isExpanded, setIsExpanded] = useState(false);
	const entries = getEntries(state);
	if (entries.length === 0) return null;
	return /* @__PURE__ */ jsxs("div", {
		className: "openui-genui-user-message__form-state",
		children: [/* @__PURE__ */ jsxs("button", {
			className: "openui-genui-user-message__form-state-header",
			onClick: () => setIsExpanded((v) => !v),
			type: "button",
			children: [/* @__PURE__ */ jsxs("span", {
				className: "openui-genui-user-message__form-state-label",
				children: [
					"Form data (",
					entries.length,
					" ",
					entries.length === 1 ? "field" : "fields",
					")"
				]
			}), /* @__PURE__ */ jsx(ChevronDown, {
				size: 14,
				className: `openui-genui-user-message__form-state-chevron${isExpanded ? " openui-genui-user-message__form-state-chevron--expanded" : ""}`
			})]
		}), isExpanded && /* @__PURE__ */ jsx("div", {
			className: "openui-genui-user-message__form-state-content",
			children: entries.map(({ label, value }) => /* @__PURE__ */ jsxs("div", {
				className: "openui-genui-user-message__form-field",
				children: [/* @__PURE__ */ jsxs("span", {
					className: "openui-genui-user-message__form-field-label",
					children: [label, ":"]
				}), /* @__PURE__ */ jsx("span", {
					className: "openui-genui-user-message__form-field-value",
					children: value
				})]
			}, label))
		})]
	});
}
/**
* Renders a user message, handling both plain text messages and
* inline-formatted messages from form submissions.
*/
const GenUIUserMessage = ({ message }) => {
	const { content: humanText, context } = readMessage(typeof message.content === "string" ? message.content : "");
	const formState = parseContextForDisplay(context);
	return /* @__PURE__ */ jsx("div", {
		className: "openui-shell-thread-message-user",
		children: /* @__PURE__ */ jsxs("div", {
			className: "openui-genui-user-message",
			children: [Object.keys(formState).length > 0 && /* @__PURE__ */ jsx(FormDataAccordion, { state: formState }), /* @__PURE__ */ jsx("div", {
				className: "openui-shell-thread-message-user__content",
				children: humanText && /* @__PURE__ */ jsx("div", { children: humanText })
			})]
		})
	});
};
//#endregion
//#region src/components/AgentInterface/_shared/AgentInterfaceTooltip.tsx
const AgentInterfaceTooltip = ({ children, content, side = "bottom", align = "center", sideOffset = 8 }) => /* @__PURE__ */ jsxs(Tooltip.Root, { children: [/* @__PURE__ */ jsx(Tooltip.Trigger, {
	asChild: true,
	children
}), /* @__PURE__ */ jsx(Tooltip.Portal, { children: /* @__PURE__ */ jsx(Tooltip.Content, {
	className: "openui-agent-tooltip",
	side,
	align,
	sideOffset,
	children: content
}) })] });
//#endregion
//#region src/components/AgentInterface/_shared/GalleryHorizontalEndIcon.tsx
const GalleryHorizontalEndIcon = ({ size = "1em", ...props }) => /* @__PURE__ */ jsxs("svg", {
	width: size,
	height: size,
	viewBox: "0 0 24 24",
	fill: "none",
	stroke: "currentColor",
	strokeWidth: "2",
	strokeLinecap: "round",
	strokeLinejoin: "round",
	"aria-hidden": "true",
	focusable: "false",
	...props,
	children: [
		/* @__PURE__ */ jsx("path", { d: "M2.5 19.323A2 2 0 0 1 2 18V6a2 2 0 0 1 .5-1.323" }),
		/* @__PURE__ */ jsx("path", { d: "M6.5 19.823A2 2 0 0 1 6 18.49V5.5a2 2 0 0 1 .268-1" }),
		/* @__PURE__ */ jsx("rect", {
			x: "10",
			y: "4",
			width: "12",
			height: "16",
			rx: "2"
		})
	]
});
//#endregion
//#region src/components/AgentInterface/_shared/labelsContext.tsx
const DEFAULT_LABELS = {
	defaultCategory: "Artifacts",
	workspaceToggle: "Thread workspace",
	tabs: {
		all: "All",
		artifacts: "Artifacts",
		apps: "Apps"
	}
};
const LabelsContext = createContext(DEFAULT_LABELS);
const LabelsProvider = ({ labels, children }) => {
	const value = useMemo(() => ({
		defaultCategory: labels?.defaultCategory ?? DEFAULT_LABELS.defaultCategory,
		workspaceToggle: labels?.workspaceToggle ?? DEFAULT_LABELS.workspaceToggle,
		tabs: {
			all: labels?.tabs?.all ?? DEFAULT_LABELS.tabs.all,
			artifacts: labels?.tabs?.artifacts ?? DEFAULT_LABELS.tabs.artifacts,
			apps: labels?.tabs?.apps ?? DEFAULT_LABELS.tabs.apps
		}
	}), [
		labels?.defaultCategory,
		labels?.workspaceToggle,
		labels?.tabs?.all,
		labels?.tabs?.artifacts,
		labels?.tabs?.apps
	]);
	return /* @__PURE__ */ jsx(LabelsContext.Provider, {
		value,
		children
	});
};
/**
* Resolved (default-merged) consumer labels for the artifact browser + workspace.
* Works without a provider (returns the English defaults).
*/
const useAgentInterfaceLabels = () => useContext(LabelsContext);
//#endregion
//#region src/components/AgentInterface/_shared/startersContext.tsx
const StartersContext = createContext({});
const StartersProvider = ({ starters, starterVariant, children }) => /* @__PURE__ */ jsx(StartersContext.Provider, {
	value: {
		starters,
		starterVariant
	},
	children
});
const useStartersFromContext = () => useContext(StartersContext);
//#endregion
//#region src/components/Charts/hooks/core/useIsomorphicLayoutEffect.ts
const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;
//#endregion
//#region src/components/AgentInterface/_shared/store/store.tsx
const createAgentInterfaceStore = ({ logoUrl, agentName }) => create((set) => ({
	isSidebarOpen: false,
	isHydrated: false,
	isWorkspaceOpen: false,
	agentName,
	logoUrl,
	setIsSidebarOpen: (isOpen) => set({ isSidebarOpen: isOpen }),
	setIsWorkspaceOpen: (isOpen) => set({ isWorkspaceOpen: isOpen }),
	setAgentName: (name) => set({ agentName: name }),
	setLogoUrl: (url) => set({ logoUrl: url })
}));
const AgentInterfaceStoreContext = createContext(null);
const useAgentInterfaceStore = (selector) => {
	const store = useContext(AgentInterfaceStoreContext);
	if (!store) throw new Error("useAgentInterfaceStore must be used within AgentInterfaceStoreProvider");
	return store(useShallow(selector));
};
const AgentInterfaceStoreProvider = ({ children, agentName, logoUrl }) => {
	const shellStore = useMemo(() => createAgentInterfaceStore({
		agentName,
		logoUrl
	}), []);
	useIsomorphicLayoutEffect(() => {
		shellStore.setState({ isHydrated: true });
	}, [shellStore]);
	useEffect(() => {
		const { setAgentName, setLogoUrl } = shellStore.getState();
		setAgentName(agentName);
		setLogoUrl(logoUrl);
	}, [agentName, logoUrl]);
	return /* @__PURE__ */ jsx(AgentInterfaceStoreContext.Provider, {
		value: shellStore,
		children
	});
};
//#endregion
//#region src/components/Button/Button.tsx
const normalVariantMap = {
	primary: "openui-button-base-primary",
	secondary: "openui-button-base-secondary",
	tertiary: "openui-button-base-tertiary"
};
const destructiveVariantMap = {
	primary: "openui-button-base-destructive-primary",
	secondary: "openui-button-base-destructive-secondary",
	tertiary: "openui-button-base-destructive-tertiary"
};
const sizeMap$2 = {
	"extra-small": "openui-button-base-extra-small",
	small: "openui-button-base-small",
	medium: "openui-button-base-medium",
	large: "openui-button-base-large"
};
const Button = forwardRef(({ children, variant = "primary", size = "medium", iconLeft, iconRight, className, buttonType = "normal", ...props }, ref) => {
	return /* @__PURE__ */ jsxs("button", {
		ref,
		className: clsx("openui-button-base", (buttonType === "destructive" ? destructiveVariantMap : normalVariantMap)[variant], sizeMap$2[size], className),
		...props,
		children: [
			iconLeft,
			children,
			iconRight
		]
	});
});
Button.displayName = "Button";
//#endregion
//#region src/components/AgentInterface/components/mascotPaths.ts
const MASCOT_VIEWBOX = "0 0 201 161";
const MASCOT_BODY_PATHS = [
	{
		fill: "white",
		d: "M96.4693 0.0613982C100.562 -0.219889 106.03 0.898654 109.884 2.21486C117.608 4.85218 124.079 10.4283 126.85 18.3106C127.19 19.2787 127.872 18.5635 128.573 18.4644C136.202 15.6827 148.792 15.4108 150.447 25.8528C150.513 26.2731 150.412 28.7583 150.697 28.8864C155.135 30.8727 159.282 33.1515 162.545 36.9059C166.623 41.6167 168.774 47.558 168.855 53.8056C169.304 54.1242 171.225 55.0501 171.614 55.2496C175.688 57.3331 176.488 61.8369 179.29 65.0357C180.628 66.565 182.827 67.826 184.55 69.0379C189.451 72.4869 193.642 76.9365 196.353 82.3631C199.779 89.3389 201.567 97.4106 199.038 104.999C197.192 110.537 193.967 115.109 188.757 117.766C188.158 120.59 187.065 123.281 185.53 125.715C182.361 130.836 177.823 134.519 171.974 135.893C166.904 142.521 160.628 144.118 153.733 140.503L152.546 140.751C149.317 151.404 138.983 156.496 128.47 154.582C122.339 160.568 110.531 162.36 103.702 156.111C102.74 155.231 102.108 153.842 101.436 152.736H99.0202C98.3476 153.842 97.7156 155.231 96.7537 156.111C89.9252 162.36 78.1165 160.568 71.9857 154.582C61.4727 156.496 51.1384 151.404 47.9095 140.751L46.7231 140.503C46.0678 140.85 45.489 141.143 44.8004 141.42C40.8754 143.024 36.4788 142.961 32.6 141.245C28.1603 139.273 25.3065 135.718 23.5846 131.214C14.741 129.106 10.1854 120.216 9.84284 111.579C6.87102 109.965 4.21197 107.496 2.776 104.37C-6.3609 84.4855 10.846 63.5524 26.3452 53.1434C27.5095 52.4257 28.8011 51.778 30.0434 51.2027C31.409 50.5703 30.9789 49.9574 31.0286 48.6109C31.3227 40.6495 38.2656 33.8866 44.7334 30.2176C46.3827 29.2819 48.0742 28.7881 49.6889 27.9407L49.7988 27.8817C50.3649 23.935 50.8901 22.0402 54.0668 19.2296C60.7483 13.3185 68.7135 11.5534 77.3721 11.9984C77.5784 11.0305 77.7828 10.073 78.1929 9.17118C81.2998 2.33927 89.8871 0.464817 96.4693 0.0613982Z"
	},
	{
		fill: "black",
		d: "M35.22 56.1054C36.0722 56.0298 37.0061 56.289 37.6916 56.8144C38.4148 57.3647 38.8908 58.1852 39.0134 59.093C39.4319 62.3292 34.7522 64.289 32.5668 65.9633C28.1359 69.3919 24.1968 73.4275 20.8623 77.9543C16.5888 83.8445 9.42184 97.0259 17.1465 102.728C17.9347 100.931 19.0394 98.3543 20.8943 97.4531C22.4875 96.6773 24.6151 97.6001 24.578 99.5551C24.5573 100.643 23.9348 101.592 23.6416 102.649C22.5829 106.465 22.4085 110.587 23.8168 114.337C24.3074 115.638 25.5758 117.362 26.87 117.864C28.402 118.459 28.7642 116.878 30.0786 116.375C30.6077 116.174 31.288 115.96 31.8305 116.238C33.9925 117.305 33.5192 119.553 33.8751 121.51C34.4045 124.42 36.1071 127.642 39.0184 128.681C40.3714 129.163 41.3128 128.702 42.5049 128.122C41.0569 123.876 40.8024 120.76 41.9716 115.958C42.605 113.04 46.705 103.862 50.4181 108.876C51.1835 109.909 49.6543 112.771 49.2625 113.91C47.815 118.605 48.128 123.86 50.7971 128.108C51.5821 129.279 52.5988 129.863 52.7832 131.382C53.0308 133.42 51.974 134.861 49.9105 135.044C48.222 135.194 47.1043 134.381 45.8443 133.363C44.5654 134.983 42.7863 136.167 40.7649 136.563C38.2539 137.042 35.6582 136.49 33.548 135.031C30.3707 132.858 28.7823 129.481 28.0622 125.779C24.2127 125.966 21.289 124.411 18.9903 121.291C15.8886 117.084 15.2782 112.168 15.9659 107.119C9.74687 107.185 6.85479 100.621 6.21362 95.2646C5.2211 86.9741 9.84089 77.8936 14.8574 71.6183C19.0338 66.3939 28.5941 56.8471 35.22 56.1054Z"
	},
	{
		fill: "black",
		d: "M165.437 60.0763C169.256 59.6682 170.852 63.294 172.365 66.1435C174.847 70.8213 178.95 72.6358 182.914 75.7209C188.802 80.3019 193.342 87.8382 194.18 95.378C194.737 100.275 193.325 105.193 190.263 109.023C188.455 111.278 186.389 113.004 183.474 113.323C182.675 121.677 176.975 130.01 168.468 130.65C166.221 136.864 160.081 140.014 155.692 133.712C153.894 135.433 150.011 137.782 148.066 134.723C146.485 132.235 149.707 130.338 150.849 128.626C151.809 127.135 152.311 124.95 152.263 123.14C152.029 121.181 151.454 119.166 150.661 117.16C150.006 115.062 148.001 111.541 150.606 110.344C153.3 109.105 155.094 112.277 155.984 114.422C158.939 119.291 160.11 124.623 158.787 129.298C159.9 129.76 160.651 129.943 161.602 129.514C163.713 128.475 164.426 125.973 164.776 123.143C164.844 122.584 165.441 121.846 165.937 121.694C166.843 121.425 167.632 121.857 168.488 122.394C168.659 122.344 168.83 122.285 168.999 122.217C173.759 120.52 176.526 113.48 176.555 108.662C176.568 106.716 175.686 104.911 176.5 103.271C176.817 102.664 177.424 102.104 178.103 101.947C181.319 101.207 182.257 104.475 182.851 106.737C188.584 100.767 184.155 89.6212 179.098 84.7382C176.523 82.2523 173.684 80.1378 171.251 77.5406C168.585 74.6932 166.977 70.984 165.076 67.6217C164.103 65.8603 162.018 64.0912 163.13 61.9175C163.664 60.8745 164.41 60.4597 165.437 60.0763Z"
	},
	{
		fill: "black",
		d: "M98.4249 91.3168C100.49 91.1288 103.577 91.5127 105.568 92.0618C112.098 93.8619 109.45 100.186 105.374 102.941C104.5 103.531 103.878 103.883 102.895 104.349C104.577 108.267 109.117 111.39 113.38 110.988C115.121 110.823 117.12 110.116 118.276 108.719C118.816 108.066 119.213 107.273 119.776 106.631C120.309 106.012 121.068 105.639 121.878 105.599C122.655 105.559 123.497 105.878 124.03 106.446C126.175 108.734 124.431 111.94 122.605 113.731C119.756 116.524 116.307 117.456 112.455 117.445C112.12 124.563 108.264 131.524 100.94 132.958C100.575 133.022 100.088 133.067 99.7149 133.083C96.5674 133.234 93.4909 132.103 91.1724 129.941C87.7146 126.74 86.1925 121.949 85.9834 117.314C83.4248 117.194 81.5963 116.937 79.1567 115.71C76.3601 114.303 72.6921 110.508 74.3701 107.056C74.6972 106.383 75.3873 105.731 76.1544 105.518C79.6501 104.586 79.5824 108.454 82.0749 109.786C87.5562 112.717 93.101 109.459 96.0075 104.316C94.9605 103.751 94.0702 103.229 93.1282 102.47C90.8158 100.605 88.1737 96.4834 90.6425 93.7377C92.3901 91.7941 95.9527 91.4763 98.4249 91.3168Z"
	},
	{
		fill: "white",
		d: "M101.066 112.085C103.109 114.174 104.478 115.069 107.074 116.308C106.654 119.12 106.446 121.175 105.131 123.72C103.966 125.736 102.371 127.263 99.9798 127.566C98.2895 127.796 96.5792 127.312 95.2516 126.226C92.3485 123.876 91.743 119.708 91.3723 116.224C94.1137 115.07 95.2618 114.177 97.433 112.21C97.6866 113.896 97.2857 118.429 98.2287 119.468C101.256 122.804 101.051 113.068 101.066 112.085Z"
	},
	{
		fill: "black",
		d: "M95.2916 6.21179C102.108 5.38821 111.021 8.30294 116.052 12.9727C119.479 16.1543 121.765 20.4547 121.89 25.2344C121.985 28.9537 121.135 36.6044 116.353 37.0784C115.889 37.1148 115.278 36.9164 114.951 36.551C113.752 35.2109 114.403 33.4858 114.482 31.8653C114.093 19.9816 103.509 13.6921 92.638 14.5432C90.0691 14.7444 86.5017 16.4929 84.2984 14.7722C82.8937 13.6752 83.31 11.423 84.4439 10.2383C87.115 7.44746 91.6352 6.54492 95.2916 6.21179Z"
	},
	{
		fill: "black",
		d: "M55.081 130.708C57.9218 130.548 57.7961 133.273 59.0147 135.3C61.3794 139.232 66.2028 141.456 70.684 140.853C72.6319 140.592 74.3201 138.897 76.3197 139.573C77.7745 140.109 78.5039 142.08 79.5042 143.201C80.7214 144.566 81.8535 145.42 83.5117 146.151C84.9789 146.782 86.5325 147.184 88.1191 147.342C88.7882 147.401 90.1961 147.42 90.7659 147.632C94.5882 149.049 93.3245 151.869 90.5034 153.282C88.3115 154.102 85.6481 154.312 83.3512 153.914C79.111 153.176 76.3151 151.303 73.8406 147.824C70.226 149.294 66.7301 149.618 62.9641 148.463C59.2927 147.326 56.2156 144.762 54.4066 141.331C53.3959 139.38 52.9387 137.346 52.9554 135.152C52.9707 133.15 53.1515 131.651 55.081 130.708Z"
	},
	{
		fill: "black",
		d: "M141.631 33.8967C143.027 33.7227 144.974 33.918 146.347 34.2033C151.864 35.3903 156.692 38.7445 159.774 43.5309C167.994 56.3762 155.824 65.5136 152.103 59.0344C151.258 56.6258 152.348 54.954 154.183 53.509C154.007 49.6426 152.029 46.8088 148.985 44.5485C146.115 42.4172 142.52 41.5099 138.995 41.7879C137.098 41.9374 134.659 43.2975 132.97 41.9238C132.357 41.4234 131.967 40.696 131.884 39.903C131.48 35.7075 138.674 34.1624 141.631 33.8967Z"
	},
	{
		fill: "black",
		d: "M72.0157 18.0605C74.6789 17.7752 78.0049 18.1958 80.5872 18.836C85.3372 20.0136 89.873 22.836 92.4376 27.1397C93.1716 28.4576 93.7795 29.6683 93.4198 31.2183C93.0869 32.653 91.2418 33.9386 89.8453 33.4613C88.436 32.9796 86.8454 31.3889 85.5554 30.4837C83.5273 29.0606 81.7428 28.2112 79.3831 27.4636C73.7544 25.882 68.2085 26.3072 62.8998 28.7113C61.688 29.0848 60.3962 30.3492 59.1715 30.5246C55.239 31.0884 54.9684 26.9335 57.0107 24.7317C60.9193 20.5175 66.4981 18.5697 72.0157 18.0605Z"
	},
	{
		fill: "black",
		d: "M145.375 130.708C142.534 130.548 142.66 133.273 141.441 135.3C139.076 139.232 134.253 141.456 129.772 140.853C127.824 140.592 126.136 138.897 124.136 139.573C122.681 140.109 121.952 142.08 120.952 143.201C119.734 144.566 118.602 145.42 116.944 146.151C115.477 146.782 113.923 147.184 112.337 147.342C111.668 147.401 110.26 147.42 109.69 147.632C105.868 149.049 107.131 151.869 109.952 153.282C112.144 154.102 114.808 154.312 117.105 153.914C121.345 153.176 124.141 151.303 126.615 147.824C130.23 149.294 133.726 149.618 137.492 148.463C141.163 147.326 144.24 144.762 146.049 141.331C147.06 139.38 147.517 137.346 147.5 135.152C147.485 133.15 147.304 131.651 145.375 130.708Z"
	},
	{
		fill: "black",
		d: "M57.9869 32.4154C61.0803 32.1932 64.9846 32.8784 67.5663 34.7846C69.1159 35.9288 69.7723 38.1746 68.4165 39.7853C66.9821 41.4891 64.9287 40.6457 63.0985 40.5766C56.3421 40.3214 49.4865 44.0218 45.2155 49.1875C43.5551 51.3235 41.1305 54.2193 38.1886 51.8361C35.029 49.2764 38.2265 43.7736 40.2441 41.4224C44.7932 36.1211 51.0825 32.9899 57.9869 32.4154Z"
	},
	{
		fill: "black",
		d: "M137.003 22.8467C137.75 22.7899 138.333 22.8823 139.136 22.8816C142.233 22.8788 146.176 25.5757 143.798 28.936C142.753 30.4106 140.517 29.8315 138.901 29.9251C133.62 30.231 129.344 32.9901 125.929 36.8713C125.265 37.8226 124.489 38.9617 123.286 39.1549C121.87 39.3825 120.352 38.0627 120.316 36.631C120.246 33.8766 122.164 30.8245 123.871 28.8586C127.251 24.9667 131.986 23.1497 137.003 22.8467Z"
	},
	{
		fill: "black",
		d: "M149.884 88.2145C156.566 87.5173 164.292 104.85 158.384 109.424C156.153 110.295 154.381 109.041 154.265 106.788C154.036 102.385 152.923 98.5091 150.556 94.7768C149.945 93.5954 148.647 92.4492 148.143 91.2314C147.57 89.8449 148.794 88.6725 149.884 88.2145Z"
	},
	{
		fill: "black",
		d: "M49.2778 86.8344C50.519 86.7194 51.7894 87.0691 52.2428 88.3998C52.7233 89.8102 51.3898 91.0532 50.5584 92.0341C48.087 94.9484 46.1105 98.3879 45.0707 102.098C44.3558 104.57 44.6661 106.785 41.7475 107.509C36.316 107.254 39.0389 99.06 40.4495 96.2802C42.258 92.7165 45.4048 88.1993 49.2778 86.8344Z"
	}
];
const MASCOT_EYES = [{
	cx: 75.2,
	cy: 80.3,
	eye: "M73.7214 71.8676C83.7387 71.0222 85.5635 86.8699 75.4493 88.6643C71.2227 89.1109 67.9506 86.2354 67.1669 82.1089C66.7187 79.6993 67.2337 77.2087 68.5988 75.1843C69.8864 73.3007 71.5174 72.2857 73.7214 71.8676Z",
	glint: "M74.1109 74.2802C75.2342 74.0686 76.3163 74.8128 76.5366 75.9485C76.7568 77.0843 76.0332 78.1873 74.9143 78.422C74.1804 78.577 73.4214 78.3195 72.9266 77.7489C72.4319 77.1786 72.2776 76.3831 72.5226 75.6656C72.7675 74.9479 73.374 74.419 74.1109 74.2802Z"
}, {
	cx: 125.6,
	cy: 80.3,
	eye: "M125.08 71.8691C126.727 71.7515 128.362 72.2122 129.712 73.1736C135.478 77.2789 134.071 87.4996 126.283 88.7973C121.912 88.9989 118.722 86.0186 118.125 81.6916C117.798 79.2684 118.429 76.8132 119.88 74.8593C121.234 73.0455 122.895 72.19 125.08 71.8691Z",
	glint: "M124.672 74.4084C125.787 74.1129 126.928 74.7914 127.216 75.9223C127.505 77.0531 126.831 78.206 125.714 78.4954C124.601 78.7824 123.468 78.1046 123.181 76.9781C122.895 75.8519 123.56 74.7027 124.672 74.4084Z"
}];
//#endregion
//#region src/components/AgentInterface/components/Mascot.tsx
/** The mascot's paths: body outline, then the eyes and their glints on top. */
const MascotArt = () => /* @__PURE__ */ jsxs(Fragment$1, { children: [MASCOT_BODY_PATHS.map((p, i) => /* @__PURE__ */ jsx("path", {
	d: p.d,
	fill: p.fill
}, i)), MASCOT_EYES.map((eye, i) => /* @__PURE__ */ jsxs("g", { children: [/* @__PURE__ */ jsx("path", {
	d: eye.eye,
	fill: "black"
}), /* @__PURE__ */ jsx("path", {
	d: eye.glint,
	fill: "white"
})] }, i))] });
/**
* The OpenUI mascot at full strength, standing still. Decorative only. For the
* pulsing grey loader, use {@link MascotLoader}.
*/
const Mascot = ({ size = 28, className }) => /* @__PURE__ */ jsx("svg", {
	viewBox: MASCOT_VIEWBOX,
	width: size,
	height: size * 161 / 201,
	fill: "none",
	"aria-hidden": "true",
	className: clsx("openui-agent-mascot", className),
	children: /* @__PURE__ */ jsx(MascotArt, {})
});
//#endregion
//#region src/components/AgentInterface/components/MascotLoader.tsx
/** Keep in sync with the pulse duration in mascotLoader.scss. */
const PULSE_MS = 1600;
/**
* The OpenUI mascot as a loader: a light grey (low-opacity) mascot whose
* opacity pulses on a loop; the eyes stay still. Decorative only, so callers
* own the status semantics. Holds still under `prefers-reduced-motion`.
*
* Every instance pulses on the same clock, so when one loader hands off to
* another (the reply loader to the "Working" row) the pulse carries on
* instead of restarting.
*/
const MascotLoader = ({ size = 28, className }) => {
	const bodyRef = useRef(null);
	useIsomorphicLayoutEffect(() => {
		bodyRef.current?.style.setProperty("animation-delay", `${-(performance.now() % PULSE_MS)}ms`);
	}, []);
	return /* @__PURE__ */ jsx("svg", {
		viewBox: MASCOT_VIEWBOX,
		width: size,
		height: size * 161 / 201,
		fill: "none",
		"aria-hidden": "true",
		className: clsx("openui-agent-mascot-loader", className),
		children: /* @__PURE__ */ jsx("g", {
			ref: bodyRef,
			className: "openui-agent-mascot-loader__body",
			children: /* @__PURE__ */ jsx(MascotArt, {})
		})
	});
};
//#endregion
//#region src/components/AgentInterface/ArtifactBrowserPage.tsx
const SEARCH_DEBOUNCE_MS = 300;
/** Last-resort label: `"chart_v2"` → `"Chart V2"` (never the raw machine id). */
const prettifyType = (type) => type.replace(/[_-]+/g, " ").trim().replace(/\b\w/g, (c) => c.toUpperCase()) || type;
const formatArtifactUpdatedAt = (updatedAt) => {
	if (updatedAt === void 0) return void 0;
	const date = new Date(updatedAt);
	if (Number.isNaN(date.getTime())) return void 0;
	return new Intl.DateTimeFormat(void 0, { dateStyle: "medium" }).format(date);
};
/**
* Resolves the visual for an artifact type: the icon declared on its renderer
* (`defineArtifactRenderer({ icon })`) — any ReactNode the consumer chose — or a
* generic default. The framework is agnostic about what that node is.
*/
const useArtifactIcon = (type) => {
	const registry = useArtifactRendererRegistry();
	return (registry ? lookupArtifactRendererByType(registry, type)?.icon : void 0) ?? /* @__PURE__ */ jsx(Boxes, { size: "1em" });
};
/**
* Resolves the display label for an artifact type: the label declared on its
* renderer (`defineArtifactRenderer({ label })`), else a prettified `type`.
* Mirrors {@link useArtifactIcon} — never shows the raw machine id.
*/
const useArtifactTypeLabel = (type) => {
	const registry = useArtifactRendererRegistry();
	return (registry ? lookupArtifactRendererByType(registry, type)?.label : void 0) ?? prettifyType(type);
};
const ArtifactBrowserCard = ({ artifact, updatedAt, onClick }) => {
	const icon = useArtifactIcon(artifact.type);
	const metadata = [useArtifactTypeLabel(artifact.type), updatedAt].filter(Boolean).join(" · ");
	return /* @__PURE__ */ jsxs("button", {
		type: "button",
		className: "openui-agent-artifact-browser__item",
		onClick,
		children: [/* @__PURE__ */ jsx("span", {
			className: "openui-agent-artifact-browser__item-icon",
			children: icon
		}), /* @__PURE__ */ jsxs("div", {
			className: "openui-agent-artifact-browser__item-meta",
			children: [/* @__PURE__ */ jsx("span", {
				className: "openui-agent-artifact-browser__item-title",
				children: artifact.title
			}), metadata && /* @__PURE__ */ jsx("span", {
				className: "openui-agent-artifact-browser__item-updated-at",
				children: metadata
			})]
		})]
	});
};
/**
* Full-page searchable artifact list for one category (reserved path
* `artifacts/{category}`). Title search + category type filter are applied
* server-side via `ArtifactStorage.list`; pagination via cursor.
*
* Internal — rendered by AgentInterface when the current path matches the
* reserved `artifacts/` prefix.
*
* @internal
*/
const ArtifactBrowserPage = ({ categoryName }) => {
	const storage = useArtifactStorage();
	const categories = useArtifactCategories();
	const { navigate } = useNav();
	const switchToNewThread = useThreadList((s) => s.switchToNewThread);
	const { defaultCategory } = useAgentInterfaceLabels();
	const category = categoryName ? categories.find((c) => c.name === categoryName) : void 0;
	const notFound = categoryName !== void 0 && category === void 0;
	const typeFilter = category?.filter.type;
	const categoryIllustration = useArtifactIcon(typeFilter?.[0] ?? "");
	const categoryItemLabel = categoryName ? categoryName.replace(/s$/i, "").toLowerCase() : "artifact";
	const [search, setSearch] = useState("");
	const [debouncedSearch, setDebouncedSearch] = useState("");
	const [artifacts, setArtifacts] = useState([]);
	const [nextCursor, setNextCursor] = useState(void 0);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState(null);
	const requestIdRef = useRef(0);
	useEffect(() => {
		const t = setTimeout(() => setDebouncedSearch(search), SEARCH_DEBOUNCE_MS);
		return () => clearTimeout(t);
	}, [search]);
	const typeKey = typeFilter?.join(" ");
	const emptyTitle = debouncedSearch ? `No results found for "${debouncedSearch}"` : `Ready to create your first ${categoryItemLabel}?`;
	const emptySubtitle = debouncedSearch ? void 0 : "Start with a prompt and create your first draft.";
	useEffect(() => {
		if (!storage || notFound) return;
		const requestId = ++requestIdRef.current;
		setIsLoading(true);
		setError(null);
		storage.list({
			name: debouncedSearch || void 0,
			type: typeKey === void 0 ? void 0 : typeKey.split(" ")
		}).then(({ artifacts: page, nextCursor: cursor }) => {
			if (requestId !== requestIdRef.current) return;
			setArtifacts(page);
			setNextCursor(cursor);
			setIsLoading(false);
		}).catch((e) => {
			if (requestId !== requestIdRef.current) return;
			setError(e instanceof Error ? e : new Error(String(e)));
			setIsLoading(false);
		});
	}, [
		storage,
		debouncedSearch,
		typeKey,
		notFound
	]);
	const loadMore = () => {
		if (!storage || nextCursor === void 0 || isLoading) return;
		const requestId = ++requestIdRef.current;
		setIsLoading(true);
		storage.list({
			name: debouncedSearch || void 0,
			type: typeKey === void 0 ? void 0 : typeKey.split(" "),
			cursor: nextCursor
		}).then(({ artifacts: page, nextCursor: cursor }) => {
			if (requestId !== requestIdRef.current) return;
			setArtifacts((prev) => [...prev, ...page]);
			setNextCursor(cursor);
			setIsLoading(false);
		}).catch((e) => {
			if (requestId !== requestIdRef.current) return;
			setError(e instanceof Error ? e : new Error(String(e)));
			setIsLoading(false);
		});
	};
	const handleNewChat = () => {
		switchToNewThread();
		navigate(void 0);
	};
	if (!storage) return null;
	if (notFound) return /* @__PURE__ */ jsx("div", {
		className: "openui-agent-artifact-browser",
		children: /* @__PURE__ */ jsxs("div", {
			className: "openui-agent-artifact-browser__content",
			children: [/* @__PURE__ */ jsx("div", {
				className: "openui-agent-artifact-browser__header",
				children: /* @__PURE__ */ jsx("h2", {
					className: "openui-agent-artifact-browser__title",
					children: defaultCategory
				})
			}), /* @__PURE__ */ jsx("div", {
				className: "openui-agent-artifact-browser__list",
				children: /* @__PURE__ */ jsxs("div", {
					className: "openui-agent-artifact-browser__empty",
					children: [
						/* @__PURE__ */ jsx("span", {
							className: "openui-agent-artifact-browser__empty-illustration",
							children: /* @__PURE__ */ jsx(Boxes, { size: "1em" })
						}),
						/* @__PURE__ */ jsxs("span", {
							className: "openui-agent-artifact-browser__empty-text",
							children: [
								"No category named “",
								categoryName,
								"”"
							]
						}),
						/* @__PURE__ */ jsx(Button, {
							variant: "secondary",
							size: "small",
							onClick: () => navigate(artifactListPath()),
							children: "View all artifacts"
						})
					]
				})
			})]
		})
	});
	return /* @__PURE__ */ jsx("div", {
		className: "openui-agent-artifact-browser",
		children: /* @__PURE__ */ jsxs("div", {
			className: "openui-agent-artifact-browser__content",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "openui-agent-artifact-browser__header",
				children: [/* @__PURE__ */ jsx("h2", {
					className: "openui-agent-artifact-browser__title",
					children: categoryName ?? defaultCategory
				}), /* @__PURE__ */ jsxs("div", {
					className: "openui-agent-artifact-browser__search",
					children: [
						/* @__PURE__ */ jsx(Search, {
							size: 14,
							className: "openui-agent-artifact-browser__search-icon"
						}),
						/* @__PURE__ */ jsx("input", {
							type: "text",
							value: search,
							onChange: (e) => setSearch(e.target.value),
							placeholder: "Search by title",
							className: "openui-agent-artifact-browser__search-input",
							"aria-label": "Search artifacts by title"
						}),
						search && /* @__PURE__ */ jsx(IconButton, {
							size: "2-extra-small",
							variant: "tertiary",
							icon: /* @__PURE__ */ jsx(X, { size: "1em" }),
							"aria-label": "Clear search",
							onClick: () => setSearch("")
						})
					]
				})]
			}), /* @__PURE__ */ jsxs("div", {
				className: "openui-agent-artifact-browser__list",
				children: [
					error && /* @__PURE__ */ jsxs("div", {
						className: "openui-agent-artifact-browser__error",
						children: ["Failed to load artifacts: ", error.message]
					}),
					!error && artifacts.length === 0 && !isLoading && /* @__PURE__ */ jsxs("div", {
						className: "openui-agent-artifact-browser__empty",
						children: [
							/* @__PURE__ */ jsx("span", {
								className: "openui-agent-artifact-browser__empty-illustration",
								children: categoryIllustration
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "openui-agent-artifact-browser__empty-copy",
								children: [/* @__PURE__ */ jsx("span", {
									className: "openui-agent-artifact-browser__empty-text",
									children: emptyTitle
								}), emptySubtitle && /* @__PURE__ */ jsx("span", {
									className: "openui-agent-artifact-browser__empty-subtitle",
									children: emptySubtitle
								})]
							}),
							!debouncedSearch && /* @__PURE__ */ jsx(Button, {
								variant: "primary",
								size: "small",
								onClick: handleNewChat,
								children: "New Chat"
							})
						]
					}),
					artifacts.map((artifact) => {
						return /* @__PURE__ */ jsx(ArtifactBrowserCard, {
							artifact,
							updatedAt: formatArtifactUpdatedAt(artifact.updatedAt),
							onClick: () => navigate(artifactViewPath(categoryName, artifact.id))
						}, artifact.id);
					}),
					isLoading && /* @__PURE__ */ jsx("div", {
						className: "openui-agent-artifact-browser__loading",
						children: /* @__PURE__ */ jsx(MascotLoader, { size: 40 })
					}),
					!isLoading && nextCursor !== void 0 && /* @__PURE__ */ jsx("div", {
						className: "openui-agent-artifact-browser__load-more",
						children: /* @__PURE__ */ jsx(Button, {
							variant: "secondary",
							size: "small",
							onClick: loadMore,
							children: "Load more"
						})
					})
				]
			})]
		})
	});
};
//#endregion
//#region src/context/LayoutContext.tsx
const LayoutContext = createContext({ layout: "fullscreen" });
const LayoutContextProvider = ({ children, layout }) => {
	const value = useMemo(() => ({ layout }), [layout]);
	return /* @__PURE__ */ jsx(LayoutContext.Provider, {
		value,
		children
	});
};
const useLayoutContext = () => {
	return useContext(LayoutContext);
};
//#endregion
//#region src/utils/preferences.ts
function readPreference(key) {
	try {
		const raw = window.localStorage.getItem(key);
		return raw === null ? void 0 : JSON.parse(raw);
	} catch {
		return;
	}
}
/** Saves `value`; `undefined` clears the key. */
function writePreference(key, value) {
	try {
		if (value === void 0) window.localStorage.removeItem(key);
		else window.localStorage.setItem(key, JSON.stringify(value));
	} catch {}
}
//#endregion
//#region src/components/AgentInterface/SidebarResizeEdge.tsx
const DEFAULT_WIDTH = 272;
const MIN_WIDTH = 220;
const MAX_WIDTH = 420;
const COLLAPSE_AT = 150;
const SNAP_DISTANCE = 14;
const SAVE_DELAY_MS = 300;
const WIDTH_KEY = "openui-agent-sidebar-width";
const WIDTH_VAR = "--openui-agent-sidebar-width";
const isValidWidth = (width) => typeof width === "number" && width >= MIN_WIDTH && width <= MAX_WIDTH;
const fitWidth = (raw) => {
	const width = Math.min(Math.max(raw, MIN_WIDTH), MAX_WIDTH);
	return Math.abs(width - DEFAULT_WIDTH) <= SNAP_DISTANCE ? DEFAULT_WIDTH : width;
};
/**
* The sidebar's right edge, draggable. It has no look of its own beyond the
* resize cursor. The width lives in a CSS variable on the sidebar container,
* written straight to the element so a drag doesn't re-render the tree, and is
* saved as a preference once the pointer settles.
*/
const SidebarResizeEdge = () => {
	const { isSidebarOpen, setIsSidebarOpen } = useAgentInterfaceStore((state) => ({
		isSidebarOpen: state.isSidebarOpen,
		setIsSidebarOpen: state.setIsSidebarOpen
	}));
	const edgeRef = useRef(null);
	const widthRef = useRef(DEFAULT_WIDTH);
	const openRef = useRef(isSidebarOpen);
	openRef.current = isSidebarOpen;
	const dragRef = useRef(null);
	const saveTimeoutRef = useRef(null);
	const container = () => edgeRef.current?.parentElement ?? null;
	const applyWidth = (width) => {
		widthRef.current = width;
		container()?.style.setProperty(WIDTH_VAR, `${width}px`);
	};
	const scheduleSave = () => {
		if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
		saveTimeoutRef.current = setTimeout(() => writePreference(WIDTH_KEY, widthRef.current), SAVE_DELAY_MS);
	};
	useLayoutEffect(() => {
		const saved = readPreference(WIDTH_KEY);
		const el = container();
		if (el && isValidWidth(saved)) {
			el.classList.add("openui-agent-sidebar-container--resizing");
			widthRef.current = saved;
			el.style.setProperty(WIDTH_VAR, `${saved}px`);
			el.offsetWidth;
			el.classList.remove("openui-agent-sidebar-container--resizing");
		}
		return () => {
			if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
			container()?.style.removeProperty(WIDTH_VAR);
		};
	}, []);
	const handlePointerDown = (event) => {
		if (event.button !== 0) return;
		const el = container();
		if (!el) return;
		event.preventDefault();
		event.currentTarget.setPointerCapture(event.pointerId);
		dragRef.current = {
			startX: event.clientX,
			startWidth: openRef.current ? widthRef.current : el.getBoundingClientRect().width,
			restoreWidth: widthRef.current
		};
		el.classList.add("openui-agent-sidebar-container--resizing");
		document.body.style.cursor = "col-resize";
		document.body.style.userSelect = "none";
	};
	const handlePointerMove = (event) => {
		const drag = dragRef.current;
		if (!drag) return;
		const raw = drag.startWidth + event.clientX - drag.startX;
		if (raw < COLLAPSE_AT) {
			applyWidth(drag.restoreWidth);
			if (openRef.current) setIsSidebarOpen(false);
			return;
		}
		if (!openRef.current) setIsSidebarOpen(true);
		applyWidth(fitWidth(raw));
	};
	const endDrag = (event) => {
		if (!dragRef.current) return;
		dragRef.current = null;
		if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
		container()?.classList.remove("openui-agent-sidebar-container--resizing");
		document.body.style.cursor = "";
		document.body.style.userSelect = "";
		scheduleSave();
	};
	return /* @__PURE__ */ jsx("div", {
		ref: edgeRef,
		"aria-hidden": "true",
		className: "openui-agent-sidebar-resize-edge",
		onPointerDown: handlePointerDown,
		onPointerMove: handlePointerMove,
		onPointerUp: endDrag,
		onPointerCancel: endDrag
	});
};
//#endregion
//#region src/components/AgentInterface/Sidebar.tsx
/**
* The saved desktop open/closed choice. Mobile never writes it, so opening the
* drawer on a phone isn't remembered on desktop.
*/
const SIDEBAR_OPEN_KEY = "openui-agent-sidebar-open";
const readSavedDesktopOpen = () => readPreference(SIDEBAR_OPEN_KEY) === true;
const SIDEBAR_FADE_DURATION_MS = 90;
const SIDEBAR_RESIZE_DURATION_MS = 160;
const SidebarVisualStateContext = createContext(null);
const useOptionalSidebarVisualState = () => useContext(SidebarVisualStateContext);
const SidebarContainer = ({ children, className }) => {
	const { isSidebarOpen, setIsSidebarOpen, isHydrated } = useAgentInterfaceStore((state) => ({
		isSidebarOpen: state.isSidebarOpen,
		setIsSidebarOpen: state.setIsSidebarOpen,
		isHydrated: state.isHydrated
	}));
	const { isDetailedViewActive } = useActiveDetailedView$1();
	const { layout } = useLayoutContext() || {};
	const isMobile = layout === "mobile";
	const [isCollapsedLayout, setIsCollapsedLayout] = useState(!isSidebarOpen);
	const [visualState, setVisualState] = useState(isSidebarOpen ? "expanded" : "collapsed");
	const animationTimeoutsRef = useRef([]);
	const previousIsMobileRef = useRef(null);
	const appliedRestoreRef = useRef(false);
	const clearAnimationTimeouts = () => {
		animationTimeoutsRef.current.forEach((timeoutId) => clearTimeout(timeoutId));
		animationTimeoutsRef.current = [];
	};
	useEffect(() => {
		return () => {
			clearAnimationTimeouts();
		};
	}, []);
	useIsomorphicLayoutEffect(() => {
		if (!isHydrated || appliedRestoreRef.current) return;
		appliedRestoreRef.current = true;
		const savedOpen = readSavedDesktopOpen();
		if (isMobile || isSidebarOpen === savedOpen) return;
		setIsSidebarOpen(savedOpen);
		setIsCollapsedLayout(!savedOpen);
		setVisualState(savedOpen ? "expanded" : "collapsed");
	}, [isHydrated, isMobile]);
	useEffect(() => {
		clearAnimationTimeouts();
		const isFirstRun = previousIsMobileRef.current === null;
		const justSwitchedLayout = previousIsMobileRef.current !== isMobile;
		previousIsMobileRef.current = isMobile;
		if (justSwitchedLayout) {
			const targetOpen = isMobile ? false : isFirstRun ? isSidebarOpen : readSavedDesktopOpen();
			if (isSidebarOpen !== targetOpen) {
				setIsSidebarOpen(targetOpen);
				return;
			}
		}
		if (!isMobile && isHydrated) writePreference(SIDEBAR_OPEN_KEY, isSidebarOpen);
		if (isMobile) {
			setIsCollapsedLayout(!isSidebarOpen);
			setVisualState(isSidebarOpen ? "expanded" : "collapsed");
			return;
		}
		if (isSidebarOpen) {
			if (visualState === "expanded" && !isCollapsedLayout) return;
			setIsCollapsedLayout(true);
			setVisualState("expanding");
			animationTimeoutsRef.current.push(setTimeout(() => {
				setIsCollapsedLayout(false);
				animationTimeoutsRef.current.push(setTimeout(() => {
					setVisualState("expanded");
				}, SIDEBAR_RESIZE_DURATION_MS));
			}, SIDEBAR_FADE_DURATION_MS));
			return;
		}
		if (visualState === "collapsed" && isCollapsedLayout) return;
		setIsCollapsedLayout(false);
		setVisualState("collapsing");
		animationTimeoutsRef.current.push(setTimeout(() => {
			setIsCollapsedLayout(true);
			animationTimeoutsRef.current.push(setTimeout(() => {
				setVisualState("collapsed");
			}, SIDEBAR_RESIZE_DURATION_MS));
		}, SIDEBAR_FADE_DURATION_MS));
	}, [
		isMobile,
		isSidebarOpen,
		isHydrated
	]);
	const contextValue = useMemo(() => ({
		isCollapsedLayout,
		visualState
	}), [isCollapsedLayout, visualState]);
	return /* @__PURE__ */ jsxs(SidebarVisualStateContext.Provider, {
		value: contextValue,
		children: [isMobile && /* @__PURE__ */ jsx("div", {
			className: clsx("openui-agent-sidebar-container__overlay", { "openui-agent-sidebar-container__overlay--collapsed": !isSidebarOpen }),
			onClick: () => {
				setIsSidebarOpen(false);
			}
		}), /* @__PURE__ */ jsxs("div", {
			className: clsx("openui-agent-sidebar-container", {
				"openui-agent-sidebar-container--collapsed": isCollapsedLayout,
				"openui-agent-sidebar-container--hidden": isDetailedViewActive && !isMobile
			}, className),
			"data-sidebar-visual-state": visualState,
			children: [children, !isMobile && /* @__PURE__ */ jsx(SidebarResizeEdge, {})]
		})]
	});
};
const SidebarHeader = ({ className, logo, agentName: agentNameProp, collapseButton, children }) => {
	const { agentName: ctxAgentName, logoUrl, setIsSidebarOpen, isSidebarOpen } = useAgentInterfaceStore((state) => ({
		agentName: state.agentName,
		logoUrl: state.logoUrl,
		setIsSidebarOpen: state.setIsSidebarOpen,
		isSidebarOpen: state.isSidebarOpen
	}));
	const isCollapsedLayout = useOptionalSidebarVisualState()?.isCollapsedLayout ?? !isSidebarOpen;
	if (children != null) {
		if (typeof process !== "undefined" && process.env?.["NODE_ENV"] !== "production" && (logo !== void 0 || agentNameProp !== void 0 || collapseButton !== void 0)) console.warn("[AgentInterface] <AgentInterface.SidebarHeader> received both children and override props; children win.");
		return /* @__PURE__ */ jsx("div", {
			className: clsx("openui-agent-sidebar-header", { "openui-agent-sidebar-header--collapsed": isCollapsedLayout }, className),
			children
		});
	}
	const defaultLogo = logoUrl ? /* @__PURE__ */ jsx("img", {
		src: logoUrl,
		alt: ctxAgentName,
		className: "openui-agent-sidebar-header__logo"
	}) : null;
	const defaultAgentName = /* @__PURE__ */ jsx("div", {
		className: "openui-agent-sidebar-header__agent-name",
		children: ctxAgentName
	});
	const defaultCollapseButton = /* @__PURE__ */ jsx(AgentInterfaceTooltip, {
		content: isCollapsedLayout ? "Open sidebar" : "Close sidebar",
		side: "right",
		children: /* @__PURE__ */ jsx(IconButton, {
			icon: /* @__PURE__ */ jsx(PanelLeft, {
				size: "1em",
				strokeWidth: 2
			}),
			onClick: (e) => {
				e.stopPropagation();
				setIsSidebarOpen(!isSidebarOpen);
			},
			size: "small",
			variant: "tertiary",
			"aria-label": isSidebarOpen ? "Collapse sidebar" : "Expand sidebar",
			className: "openui-agent-sidebar-header__toggle-button"
		})
	});
	return /* @__PURE__ */ jsx("div", {
		className: clsx("openui-agent-sidebar-header", { "openui-agent-sidebar-header--collapsed": isCollapsedLayout }, className),
		children: /* @__PURE__ */ jsxs("div", {
			className: "openui-agent-sidebar-header__top-row",
			children: [
				logo ?? defaultLogo,
				agentNameProp ?? defaultAgentName,
				collapseButton === false ? null : collapseButton ?? defaultCollapseButton
			]
		})
	});
};
const SidebarContent = ({ children, className }) => {
	const isSidebarOpen = useAgentInterfaceStore((state) => state.isSidebarOpen);
	return /* @__PURE__ */ jsx("div", {
		className: clsx("openui-agent-sidebar-content", className, { "openui-agent-sidebar-content--collapsed": useOptionalSidebarVisualState()?.isCollapsedLayout ?? !isSidebarOpen }),
		children
	});
};
/**
* Pinned to the bottom of the sidebar, below the thread list. Holds controls
* like `ThemeModeToggle`.
*/
const SidebarFooter = ({ children, className }) => {
	return /* @__PURE__ */ jsx("div", {
		className: clsx("openui-agent-sidebar-footer", className),
		children
	});
};
const SidebarSeparator = () => {
	return /* @__PURE__ */ jsx("div", { className: "openui-agent-sidebar-separator" });
};
//#endregion
//#region src/components/AgentInterface/SidebarTooltip.tsx
const SidebarTooltip = ({ children, content, disabled = false }) => {
	if (disabled) return children;
	return /* @__PURE__ */ jsxs(Tooltip.Root, { children: [/* @__PURE__ */ jsx(Tooltip.Trigger, {
		asChild: true,
		children
	}), /* @__PURE__ */ jsx(Tooltip.Portal, { children: /* @__PURE__ */ jsx(Tooltip.Content, {
		className: "openui-agent-sidebar-tooltip",
		side: "right",
		align: "center",
		sideOffset: 8,
		children: content
	}) })] });
};
//#endregion
//#region src/components/AgentInterface/SidebarItem.tsx
/**
* Styled clickable item for use inside <AgentInterface.Sidebar>. Visually
* matches the ThreadList row so custom nav items blend with the default
* thread list.
*/
const SidebarItem = ({ icon, trailing, selected, path, className, children, onClick, ...rest }) => {
	const nav = useOptionalNav();
	const layoutCtx = useLayoutContext();
	const setIsSidebarOpen = useAgentInterfaceStore((s) => s.setIsSidebarOpen);
	const isCollapsedLayout = useOptionalSidebarVisualState()?.isCollapsedLayout ?? false;
	const isActive = selected !== void 0 ? selected : path !== void 0 && nav?.path === path;
	const handleClick = (e) => {
		onClick?.(e);
		if (e.defaultPrevented) return;
		if (path !== void 0 && nav) {
			nav.navigate(path);
			if (layoutCtx?.layout === "mobile") setIsSidebarOpen(false);
		}
	};
	const button = /* @__PURE__ */ jsxs("button", {
		type: "button",
		className: clsx("openui-agent-sidebar-item", { "openui-agent-sidebar-item--selected": isActive }, className),
		onClick: handleClick,
		...rest,
		children: [
			icon !== void 0 && /* @__PURE__ */ jsx("span", {
				className: "openui-agent-sidebar-item__icon",
				children: icon
			}),
			/* @__PURE__ */ jsx("span", {
				className: "openui-agent-sidebar-item__label",
				children
			}),
			trailing !== void 0 && /* @__PURE__ */ jsx("span", {
				className: "openui-agent-sidebar-item__trailing",
				children: trailing
			})
		]
	});
	return /* @__PURE__ */ jsx(SidebarTooltip, {
		content: children,
		disabled: !isCollapsedLayout,
		children: button
	});
};
//#endregion
//#region src/components/AgentInterface/ArtifactNav.tsx
/**
* Sidebar navigation for the global artifact browser.
*
* Renders one {@link SidebarItem} per configured `artifactCategories` entry
* (or a single "Artifacts" item when no categories are configured). Clicking
* navigates to the reserved `artifacts/{category}` path, which AgentInterface
* renders as the searchable artifact browser in the thread region.
*
* Each item's icon is the category's own `icon` (`artifactCategories: [{ icon }]`),
* else the `icon` prop, else a generic default — the library hardcodes no
* per-category icons.
*
* Renders nothing when `storage.artifact` is not configured.
*
* Included automatically in the default sidebar; compose it manually inside
* a custom `<AgentInterface.Sidebar>`.
*
* @category Components
*/
const ArtifactNav = ({ className, icon }) => {
	const storage = useArtifactStorage();
	const categories = useArtifactCategories();
	const nav = useOptionalNav();
	const { defaultCategory } = useAgentInterfaceLabels();
	if (!storage) return null;
	const items = categories.length > 0 ? categories.map((c) => ({
		label: c.name,
		path: artifactListPath(c.name),
		categoryIcon: c.icon
	})) : [{
		label: defaultCategory,
		path: artifactListPath(),
		categoryIcon: void 0
	}];
	const getItemIcon = (categoryIcon) => categoryIcon ?? icon ?? /* @__PURE__ */ jsx(Boxes, { size: "1em" });
	return /* @__PURE__ */ jsx("div", {
		className,
		children: items.map((item) => /* @__PURE__ */ jsx(SidebarItem, {
			path: item.path,
			icon: getItemIcon(item.categoryIcon),
			selected: nav?.path === item.path || nav?.path?.startsWith(`${item.path}/`) === true,
			children: item.label
		}, item.path))
	});
};
//#endregion
//#region src/components/AgentInterface/ArtifactViewPage.tsx
/**
* Full-page artifact view (reserved path `artifacts/{category}/{id}`),
* rendered independent of any thread.
*
* Fetches the artifact via `ArtifactStorage.get`, resolves the renderer by
* `artifact.type`, runs the renderer's `parser` with
* `{ args: undefined, response: artifact.content }` (stored content must have
* the same shape as the tool-call response), and renders `actual` filling the
* page. No DetailedView involvement.
*
* `controls.close` navigates back to the category list; `open`/`toggle` are
* no-ops (the page IS the open state). `isStreaming` is always `false`.
*
* Internal — rendered by AgentInterface for the reserved `artifacts/` prefix.
*
* @internal
*/
const ArtifactViewPage = ({ artifactId, categoryName }) => {
	const storage = useArtifactStorage();
	const registry = useArtifactRendererRegistry();
	const { navigate } = useNav();
	const selectThread = useThreadList((s) => s.selectThread);
	const [artifact, setArtifact] = useState(null);
	const [error, setError] = useState(null);
	const requestIdRef = useRef(0);
	useEffect(() => {
		if (!storage) return;
		const requestId = ++requestIdRef.current;
		setArtifact(null);
		setError(null);
		storage.get(artifactId).then((a) => {
			if (requestId !== requestIdRef.current) return;
			setArtifact(a);
		}).catch((e) => {
			if (requestId !== requestIdRef.current) return;
			setError(e instanceof Error ? e : new Error(String(e)));
		});
	}, [storage, artifactId]);
	const backToList = () => navigate(artifactListPath(categoryName));
	const goToThread = () => {
		if (!artifact) return;
		selectThread(artifact.threadId);
		navigate(void 0);
	};
	const renderer = useMemo(() => {
		if (!artifact || !registry) return null;
		return lookupArtifactRendererByType(registry, artifact.type);
	}, [artifact, registry]);
	const parsed = useMemo(() => {
		if (!artifact || !renderer) return null;
		return renderer.parser({
			args: void 0,
			response: artifact.content,
			id: artifact.id
		}, { isStreaming: false });
	}, [artifact, renderer]);
	const controls = {
		isActive: true,
		isStreaming: false,
		open: () => {},
		close: backToList,
		toggle: backToList
	};
	let body;
	if (!storage) body = null;
	else if (error) body = /* @__PURE__ */ jsxs("div", {
		className: "openui-agent-artifact-view__error",
		children: ["Failed to load artifact: ", error.message]
	});
	else if (!artifact) body = /* @__PURE__ */ jsx("div", {
		className: "openui-agent-artifact-view__loading",
		children: /* @__PURE__ */ jsx(MascotLoader, { size: 40 })
	});
	else if (!renderer) body = /* @__PURE__ */ jsxs("div", {
		className: "openui-agent-artifact-view__error",
		children: [
			"No renderer registered for artifact type \"",
			artifact.type,
			"\"."
		]
	});
	else if (!parsed) body = /* @__PURE__ */ jsx("div", {
		className: "openui-agent-artifact-view__error",
		children: "The renderer could not parse this artifact's content."
	});
	else body = renderer.actual(parsed.props, controls);
	return /* @__PURE__ */ jsxs("div", {
		className: "openui-agent-artifact-view",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "openui-agent-artifact-view__header",
			children: [
				/* @__PURE__ */ jsx(IconButton, {
					variant: "tertiary",
					size: "small",
					icon: /* @__PURE__ */ jsx(ArrowLeft, { size: "1em" }),
					"aria-label": "Back",
					onClick: backToList
				}),
				/* @__PURE__ */ jsx("span", {
					className: "openui-agent-artifact-view__title",
					children: artifact?.title ?? ""
				}),
				artifact && /* @__PURE__ */ jsx(Button, {
					variant: "tertiary",
					size: "small",
					iconLeft: /* @__PURE__ */ jsx(MessageSquare, { size: 14 }),
					onClick: goToThread,
					children: "Go to thread"
				})
			]
		}), /* @__PURE__ */ jsx("div", {
			className: "openui-agent-artifact-view__content",
			children: body
		})]
	});
};
//#endregion
//#region src/components/AgentInterface/_shared/utils/index.ts
const isChatEmpty$1 = ({ isLoadingMessages, messages }) => {
	return !isLoadingMessages && messages.length === 0;
};
//#endregion
//#region src/hooks/useAutoFocus.ts
/** Whether an element is currently rendered on screen enough to receive focus. */
const canFocus = (el) => typeof el.checkVisibility === "function" ? el.checkVisibility() : el.getClientRects().length > 0;
/**
* Focuses a ref'd element on mount, whenever `focusKey` changes, and whenever
* `enabled` flips back to `true` — but only while the element is actually on
* screen.
*/
const useAutoFocus = (ref, { enabled = true, focusKey } = {}) => {
	useEffect(() => {
		if (!enabled) return;
		const el = ref.current;
		if (!el || !canFocus(el)) return;
		el.focus();
	}, [
		ref,
		enabled,
		focusKey
	]);
};
//#endregion
//#region src/hooks/useComposerState.ts
const useComposerState = () => {
	const [textContent, setTextContent] = useState("");
	return {
		textContent,
		setTextContent
	};
};
//#endregion
//#region src/components/AgentInterface/_shared/utils/composerKeyboard.ts
/**
* Safari and older Chromium report `keyCode` 229 for a keydown consumed by an
* open IME composition, and do not always have `isComposing` set on that same
* event. Checking both covers each browser's timing.
*/
const IME_KEY_CODE = 229;
/**
* Whether an `Enter` keydown in a composer textarea should send the draft.
*
* `Enter` sends and `Shift+Enter` inserts a newline — except while an IME
* composition is open, where `Enter` belongs to the IME (it commits the
* conversion candidate) and must not reach the composer.
*
* Without this guard, Windows Voice Typing holds a composition session open
* across dictation: a physical `Enter` sends and clears the textarea, the
* composition then finalizes and fires one more `onChange`, and the dictated
* text reappears in the box the user just emptied. Every CJK IME hits the same
* path and sends a half-converted phrase instead of committing it.
*
* Consequence, shared with every IME-aware composer: the `Enter` that closes a
* composition does not send. The next one does.
*/
const shouldSubmitOnEnter = (event) => {
	if (event.key !== "Enter" || event.shiftKey) return false;
	return !event.nativeEvent.isComposing && event.keyCode !== IME_KEY_CODE;
};
//#endregion
//#region src/components/AgentInterface/components/Composer.tsx
const Composer$1 = ({ className, placeholder = "Ask anything..." }) => {
	const { textContent, setTextContent } = useComposerState();
	const processMessage = useThread((s) => s.processMessage);
	const cancelMessage = useThread((s) => s.cancelMessage);
	const isRunning = useThread((s) => s.isRunning);
	const isLoadingMessages = useThread((s) => s.isLoadingMessages);
	const inputRef = useRef(null);
	const [hasInputOverflowTop, setHasInputOverflowTop] = useState(false);
	const [hasInputOverflowBottom, setHasInputOverflowBottom] = useState(false);
	const selectedThreadId = useThreadList((s) => s.selectedThreadId);
	const { layout } = useLayoutContext();
	useAutoFocus(inputRef, {
		enabled: layout !== "mobile" && !isLoadingMessages,
		focusKey: selectedThreadId
	});
	const updateInputOverflow = useCallback(() => {
		const input = inputRef.current;
		if (!input) return;
		const maxScrollTop = input.scrollHeight - input.clientHeight;
		setHasInputOverflowTop(maxScrollTop > 0 && input.scrollTop > 0);
		setHasInputOverflowBottom(maxScrollTop > 0 && input.scrollTop < maxScrollTop - 1);
	}, []);
	const handleSubmit = () => {
		if (!textContent.trim() || isRunning || isLoadingMessages) return;
		processMessage({
			role: "user",
			content: textContent
		});
		setTextContent("");
	};
	useLayoutEffect(() => {
		const input = inputRef.current;
		if (!input) return;
		input.style.height = "0px";
		input.style.height = `${Math.max(input.scrollHeight, 32)}px`;
		updateInputOverflow();
	}, [textContent, updateInputOverflow]);
	return /* @__PURE__ */ jsx("div", {
		className: clsx("openui-agent-thread-composer", className),
		"data-drafting": textContent.length > 0 || void 0,
		onClick: (e) => {
			if (!e.target.closest("button, a, [role='button']")) inputRef.current?.focus();
		},
		children: /* @__PURE__ */ jsxs("div", {
			className: "openui-agent-thread-composer__input-wrapper",
			"data-overflow-top": hasInputOverflowTop || void 0,
			"data-overflow-bottom": hasInputOverflowBottom || void 0,
			children: [/* @__PURE__ */ jsx("textarea", {
				ref: inputRef,
				value: textContent,
				autoFocus: true,
				onChange: (e) => setTextContent(e.target.value),
				onScroll: updateInputOverflow,
				className: "openui-agent-thread-composer__input",
				placeholder,
				rows: 1,
				onKeyDown: (e) => {
					if (shouldSubmitOnEnter(e)) {
						e.preventDefault();
						handleSubmit();
					}
				}
			}), /* @__PURE__ */ jsx("div", {
				className: "openui-agent-thread-composer__action-bar",
				children: /* @__PURE__ */ jsx(IconButton, {
					onClick: isRunning ? cancelMessage : handleSubmit,
					icon: isRunning ? /* @__PURE__ */ jsx(Square, {
						size: "1em",
						fill: "currentColor"
					}) : /* @__PURE__ */ jsx(ArrowUp, { size: "1em" }),
					size: "small",
					variant: "primary",
					"aria-label": isRunning ? "Cancel message" : "Send message",
					className: "openui-agent-thread-composer__submit-button"
				})
			})]
		})
	});
};
//#endregion
//#region src/components/Carousel/Carousel.tsx
const CarouselContext = createContext(null);
const useCarousel = () => {
	const context = useContext(CarouselContext);
	if (!context) throw new Error("useCarousel must be used within a Carousel");
	return context;
};
const Carousel = forwardRef(({ itemsToScroll = 1, noSnap, showButtons = true, variant = "card", className, children, onScrollLeftEnabled, onScrollRightEnabled, ...props }, ref) => {
	const scrollDivRef = useRef(null);
	const [isPrevVisible, setIsPrevVisible] = useState(false);
	const [isNextVisible, setIsNextVisible] = useState(false);
	const scroll = useCallback((direction) => {
		if (!scrollDivRef.current) return;
		const container = scrollDivRef.current;
		const items = noSnap ? Array.from(container.children[0]?.children ?? []) : Array.from(container.children);
		if (items.length === 0) return;
		const containerRect = container.getBoundingClientRect();
		const visibleIndex = items.findIndex((child) => {
			return child.getBoundingClientRect().left >= containerRect.left;
		});
		let currentIndex = visibleIndex;
		if (visibleIndex === -1) currentIndex = items.length - 1;
		const targetElement = items[direction === "left" ? Math.max(0, currentIndex - itemsToScroll) : Math.min(items.length - 1, currentIndex + itemsToScroll)];
		if (targetElement) container.scrollTo({
			left: targetElement.offsetLeft,
			behavior: "smooth"
		});
	}, [noSnap, itemsToScroll]);
	useEffect(() => {
		if (!scrollDivRef.current) return;
		const container = scrollDivRef.current;
		const handleScroll = () => {
			const canScrollLeft = container.scrollLeft > 0;
			const canScrollRight = Math.ceil(container.scrollLeft) + container.offsetWidth < container.scrollWidth;
			setIsPrevVisible(canScrollLeft);
			setIsNextVisible(canScrollRight);
		};
		handleScroll();
		const resizeObserver = new ResizeObserver(handleScroll);
		resizeObserver.observe(container);
		const mutationObserver = new MutationObserver(handleScroll);
		mutationObserver.observe(container, {
			childList: true,
			subtree: true
		});
		container.addEventListener("scroll", handleScroll);
		return () => {
			container.removeEventListener("scroll", handleScroll);
			resizeObserver.disconnect();
			mutationObserver.disconnect();
		};
	}, []);
	useEffect(() => {
		onScrollLeftEnabled?.(isPrevVisible);
	}, [isPrevVisible, onScrollLeftEnabled]);
	useEffect(() => {
		onScrollRightEnabled?.(isNextVisible);
	}, [isNextVisible, onScrollRightEnabled]);
	useImperativeHandle(ref, () => {
		return {
			scroll,
			scrollDivRef
		};
	}, [scroll]);
	const contextValue = useMemo(() => ({
		scrollDivRef,
		scroll,
		itemsToScroll,
		noSnap,
		showButtons,
		variant,
		isPrevVisible,
		isNextVisible
	}), [
		scrollDivRef,
		scroll,
		itemsToScroll,
		noSnap,
		showButtons,
		variant,
		isPrevVisible,
		isNextVisible
	]);
	return /* @__PURE__ */ jsx(CarouselContext.Provider, {
		value: contextValue,
		children: /* @__PURE__ */ jsx("div", {
			className: clsx("openui-carousel", `openui-carousel--${variant}`, className),
			...props,
			children
		})
	});
});
const CarouselContent = forwardRef(({ className, children, ...props }, _ref) => {
	const { scrollDivRef, noSnap, isPrevVisible, isNextVisible } = useCarousel();
	const content = noSnap ? /* @__PURE__ */ jsx("div", {
		className: "openui-carousel-content-wrapper",
		children
	}) : children;
	return /* @__PURE__ */ jsx("div", {
		ref: scrollDivRef,
		className: clsx("openui-carousel-content", {
			"openui-carousel-content--mask-left": isPrevVisible,
			"openui-carousel-content--mask-right": isNextVisible
		}, className),
		...props,
		children: content
	});
});
const CarouselItem = forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ jsx("div", {
	ref,
	className: clsx("openui-carousel-item", className),
	...props,
	children
}));
const CarouselPrevious = forwardRef(({ className, style, ...props }, ref) => {
	const { scroll, showButtons, isPrevVisible } = useCarousel();
	if (!isPrevVisible || !showButtons) return null;
	return /* @__PURE__ */ jsx("div", {
		className: clsx("openui-carousel-button openui-carousel-button-left", className),
		children: /* @__PURE__ */ jsx(IconButton, {
			ref,
			shape: "square",
			variant: "secondary",
			size: "small",
			onClick: () => scroll("left"),
			style,
			...props
		})
	});
});
const CarouselNext = forwardRef(({ className, style, ...props }, ref) => {
	const { scroll, showButtons, isNextVisible } = useCarousel();
	if (!isNextVisible || !showButtons) return null;
	return /* @__PURE__ */ jsx("div", {
		className: clsx("openui-carousel-button openui-carousel-button-right", className),
		children: /* @__PURE__ */ jsx(IconButton, {
			ref,
			shape: "square",
			variant: "secondary",
			size: "small",
			onClick: () => scroll("right"),
			style,
			...props
		})
	});
});
//#endregion
//#region src/components/AgentInterface/ConversationStarter.tsx
/**
* Renders the appropriate icon based on the icon prop value
* - undefined: Show default lightbulb icon
* - ReactNode: Show the provided icon (use <></> or React.Fragment for no icon)
*/
const renderIcon = (icon) => {
	if (icon === void 0) return /* @__PURE__ */ jsx(Lightbulb, { size: 16 });
	return icon;
};
const hasRenderableIcon = (icon) => {
	if (icon === null || icon === void 0 || icon === false) return false;
	if (isValidElement(icon) && icon.type === Fragment) return Boolean(icon.props.children);
	return true;
};
const ConversationStarterItem = ({ displayText, onClick, variant, icon }) => {
	const renderedIcon = renderIcon(icon);
	const shouldRenderIcon = hasRenderableIcon(renderedIcon);
	if (variant === "short") return /* @__PURE__ */ jsxs("button", {
		type: "button",
		className: "openui-agent-conversation-starter-item-short",
		onClick,
		children: [shouldRenderIcon && /* @__PURE__ */ jsx("span", {
			className: "openui-agent-conversation-starter-item-short__icon",
			children: renderedIcon
		}), /* @__PURE__ */ jsx("span", {
			className: "openui-agent-conversation-starter-item-short__text",
			children: displayText
		})]
	});
	if (variant === "card") return /* @__PURE__ */ jsxs("button", {
		type: "button",
		className: "openui-agent-conversation-starter-item-card",
		onClick,
		children: [shouldRenderIcon && /* @__PURE__ */ jsx("span", {
			className: "openui-agent-conversation-starter-item-card__icon",
			children: renderedIcon
		}), /* @__PURE__ */ jsx("span", {
			className: "openui-agent-conversation-starter-item-card__text",
			children: displayText
		})]
	});
	return /* @__PURE__ */ jsxs("button", {
		type: "button",
		className: "openui-agent-conversation-starter-item-long",
		onClick,
		children: [/* @__PURE__ */ jsxs("div", {
			className: "openui-agent-conversation-starter-item-long__content",
			children: [shouldRenderIcon && /* @__PURE__ */ jsx("span", {
				className: "openui-agent-conversation-starter-item-long__icon",
				children: renderedIcon
			}), /* @__PURE__ */ jsx("span", {
				className: "openui-agent-conversation-starter-item-long__text",
				children: displayText
			})]
		}), /* @__PURE__ */ jsx("span", {
			className: "openui-agent-conversation-starter-item-long__arrow",
			children: /* @__PURE__ */ jsx(ArrowUp, { size: 16 })
		})]
	});
};
const ConversationStarter = ({ starters, className, variant = "short", onSelect }) => {
	const processMessage = useThread((s) => s.processMessage);
	const isRunning = useThread((s) => s.isRunning);
	const messages = useThread((s) => s.messages);
	const isLoadingMessages = useThread((s) => s.isLoadingMessages);
	const handleClick = (starter) => {
		if (isRunning) return;
		if (onSelect) {
			onSelect(starter);
			return;
		}
		processMessage({
			role: "user",
			content: starter.prompt
		});
	};
	if (!isChatEmpty$1({
		isLoadingMessages,
		messages
	})) return null;
	if (starters.length === 0) return null;
	if (variant === "short") return /* @__PURE__ */ jsx(Carousel, {
		showButtons: false,
		className: clsx("openui-agent-conversation-starter", "openui-agent-conversation-starter--short", className),
		children: /* @__PURE__ */ jsx(CarouselContent, {
			className: "openui-agent-conversation-starter__carousel-content",
			children: starters.map((item, index) => /* @__PURE__ */ jsx(ConversationStarterItem, {
				displayText: item.displayText,
				prompt: item.prompt,
				icon: item.icon,
				onClick: () => handleClick(item),
				variant
			}, `${item.displayText}-${index}`))
		})
	});
	return /* @__PURE__ */ jsx("div", {
		className: clsx("openui-agent-conversation-starter", `openui-agent-conversation-starter--${variant}`, className),
		children: starters.map((item, index) => /* @__PURE__ */ jsxs(Fragment, { children: [index > 0 && variant === "long" && /* @__PURE__ */ jsx("div", {
			className: "openui-agent-conversation-starter__separator",
			"aria-hidden": "true"
		}), /* @__PURE__ */ jsx(ConversationStarterItem, {
			displayText: item.displayText,
			prompt: item.prompt,
			icon: item.icon,
			onClick: () => handleClick(item),
			variant
		})] }, `${item.displayText}-${index}`))
	});
};
//#endregion
//#region src/components/AgentInterface/Composer.tsx
/**
* Publishes the composer slot's height on its panel as
* `--openui-agent-composer-slot-height`, so the scroll area (which runs behind
* the floating composer) can pad and fade by exactly that much. A callback ref
* re-attaches the observer whenever the slot element is replaced.
*/
const useComposerSlotHeight = () => {
	const disposeRef = useRef(null);
	return useCallback((slot) => {
		disposeRef.current?.();
		disposeRef.current = null;
		if (!slot) return;
		const update = () => slot.parentElement?.style.setProperty("--openui-agent-composer-slot-height", `${slot.offsetHeight}px`);
		update();
		const observer = new ResizeObserver(update);
		observer.observe(slot);
		const dispose = () => observer.disconnect();
		disposeRef.current = dispose;
		return dispose;
	}, []);
};
const Composer = ({ className, placeholder, starters: ownStarters, starterVariant: ownVariant, children }) => {
	const fromCtx = useStartersFromContext();
	const messages = useThread((s) => s.messages);
	const isLoadingMessages = useThread((s) => s.isLoadingMessages);
	const slotRef = useComposerSlotHeight();
	if (children != null) return /* @__PURE__ */ jsx("div", {
		ref: slotRef,
		className: clsx("openui-agent-composer-slot", className),
		children
	});
	const effectiveStarters = ownStarters ?? fromCtx.starters;
	const effectiveVariant = ownVariant ?? fromCtx.starterVariant ?? "short";
	const showStarters = isChatEmpty$1({
		isLoadingMessages,
		messages
	}) && effectiveStarters !== void 0 && effectiveStarters.length > 0;
	return /* @__PURE__ */ jsxs("div", {
		ref: slotRef,
		className: clsx("openui-agent-composer-slot", className),
		children: [showStarters && /* @__PURE__ */ jsx(ConversationStarter, {
			starters: effectiveStarters,
			variant: effectiveVariant
		}), /* @__PURE__ */ jsx(Composer$1, { placeholder })]
	});
};
//#endregion
//#region src/hooks/useElementSize.ts
const useElementSize = ({ ref }) => {
	const [size, setSize] = useState({
		width: 0,
		height: 0
	});
	useIsomorphicLayoutEffect(() => {
		if (!ref.current) return;
		const element = ref.current;
		const handleResize = () => {
			setSize({
				width: element.clientWidth,
				height: element.clientHeight
			});
		};
		const resizeObserver = new ResizeObserver(handleResize);
		resizeObserver.observe(element);
		handleResize();
		return () => {
			resizeObserver.disconnect();
		};
	}, [ref]);
	return size;
};
//#endregion
//#region src/components/AgentInterface/components/AmbientLoader.tsx
/**
* Loading state for AgentInterface surfaces: the OpenUI mascot loader, centred
* in whatever panel hosts it (min 280px tall), with a contextual label for
* screen readers. Holds still under `prefers-reduced-motion`.
*
* The label is required on purpose — every loading surface should say what is
* actually happening ("Loading artifacts…"), never a bare "Loading…".
*/
const AmbientLoader = ({ label, className }) => /* @__PURE__ */ jsx("div", {
	className: clsx("openui-agent-ambient-loader", className),
	role: "status",
	"aria-live": "polite",
	children: /* @__PURE__ */ jsxs("span", {
		className: "openui-agent-ambient-loader__status",
		children: [/* @__PURE__ */ jsx(MascotLoader, { size: 40 }), /* @__PURE__ */ jsx("span", {
			className: "openui-agent-ambient-loader__label",
			children: label
		})]
	})
});
//#endregion
//#region src/components/AgentInterface/Container.tsx
const Container = ({ children, logoUrl, agentName, className }) => {
	const ref = useRef(null);
	const { width } = useElementSize({ ref }) || {};
	const isMobile = width > 0 && width < 768;
	return /* @__PURE__ */ jsx(AgentInterfaceStoreProvider, {
		logoUrl,
		agentName,
		children: /* @__PURE__ */ jsx(ShellStoreProvider, {
			logoUrl,
			agentName,
			children: /* @__PURE__ */ jsx(LayoutContextProvider, {
				layout: isMobile ? "mobile" : width > 768 ? "fullscreen" : "tray",
				children: /* @__PURE__ */ jsx(Tooltip.Provider, {
					delayDuration: 250,
					children: /* @__PURE__ */ jsx(ContainerSurface, {
						surfaceRef: ref,
						isMobile,
						className,
						children
					})
				})
			})
		})
	});
};
const SETTLING_ATTRIBUTE = "data-openui-settling";
/** Keep in step with the loader fade in agentInterface.scss. */
const LOADER_FADE_MS = 200;
/**
* The interface's surface. Its contents stay hidden, under a loader that then
* fades out, until the saved preferences are restored (just after hydration,
* before paint), so a server-rendered page never shows the defaults and then
* switches. `visibility` (not `display`) keeps the layout measurable while
* hidden.
*/
const ContainerSurface = ({ surfaceRef, isMobile, className, children }) => {
	const isRestoring = useAgentInterfaceStore((state) => !state.isHydrated);
	const [showLoader, setShowLoader] = useState(true);
	useEffect(() => {
		if (isRestoring) return;
		const id = setTimeout(() => setShowLoader(false), LOADER_FADE_MS);
		return () => clearTimeout(id);
	}, [isRestoring]);
	useIsomorphicLayoutEffect(() => {
		const el = surfaceRef.current;
		if (!el) return;
		if (isRestoring) {
			el.setAttribute(SETTLING_ATTRIBUTE, "");
			return;
		}
		const id = setTimeout(() => {
			el.offsetWidth;
			el.removeAttribute(SETTLING_ATTRIBUTE);
		}, 0);
		return () => clearTimeout(id);
	}, [isRestoring]);
	return /* @__PURE__ */ jsxs("div", {
		className: clsx("openui-agent-container", {
			"openui-agent-container--mobile": isMobile,
			"openui-agent-container--restoring": isRestoring
		}, className),
		ref: surfaceRef,
		children: [children, showLoader && /* @__PURE__ */ jsx("div", {
			className: clsx("openui-agent-container__restore-loader", { "openui-agent-container__restore-loader--exiting": !isRestoring }),
			"aria-hidden": !isRestoring || void 0,
			children: /* @__PURE__ */ jsx(AmbientLoader, { label: "" })
		})]
	});
};
//#endregion
//#region src/components/AgentInterface/HistoryButton.tsx
/**
* Collapsed-rail shortcut to the thread history. Opens a menu of threads beside
* the rail; picking one switches to it without expanding the sidebar. The
* expanded sidebar already lists threads, so the button only renders on the
* collapsed desktop rail.
*/
const HistoryButton = ({ className }) => {
	const { isSidebarOpen } = useAgentInterfaceStore((state) => ({ isSidebarOpen: state.isSidebarOpen }));
	const sidebarVisualState = useOptionalSidebarVisualState();
	const isCollapsed = sidebarVisualState ? sidebarVisualState.isCollapsedLayout : !isSidebarOpen;
	const { layout } = useLayoutContext();
	const threads = useThreadList((s) => s.threads);
	const isLoadingThreads = useThreadList((s) => s.isLoadingThreads);
	const selectThread = useThreadList((s) => s.selectThread);
	const selectedThreadId = useThreadList((s) => s.selectedThreadId);
	const nav = useOptionalNav();
	const [open, setOpen] = useState(false);
	if (layout === "mobile" || !isCollapsed) return null;
	const handleSelect = (id) => {
		selectThread(id);
		if (nav && nav.path !== void 0) nav.navigate(void 0);
	};
	return /* @__PURE__ */ jsxs(DropdownMenu.Root, {
		open,
		onOpenChange: setOpen,
		modal: false,
		children: [/* @__PURE__ */ jsx(SidebarTooltip, {
			content: "History",
			disabled: open,
			children: /* @__PURE__ */ jsx(DropdownMenu.Trigger, {
				asChild: true,
				children: /* @__PURE__ */ jsx("button", {
					type: "button",
					className: clsx("openui-agent-history-button", className),
					"aria-label": "Chat history",
					children: /* @__PURE__ */ jsx(Clock, {
						size: "1em",
						"aria-hidden": "true"
					})
				})
			})
		}), /* @__PURE__ */ jsx(DropdownMenu.Portal, { children: /* @__PURE__ */ jsxs(DropdownMenu.Content, {
			className: "openui-agent-history-menu",
			side: "right",
			align: "start",
			sideOffset: 8,
			collisionPadding: 12,
			children: [/* @__PURE__ */ jsx(DropdownMenu.Label, {
				className: "openui-agent-history-menu__label",
				children: "Recent chats"
			}), threads.length === 0 ? /* @__PURE__ */ jsx("div", {
				className: "openui-agent-history-menu__empty",
				children: isLoadingThreads ? "Loading…" : "No chats yet"
			}) : threads.map((thread) => /* @__PURE__ */ jsx(DropdownMenu.Item, {
				className: clsx("openui-agent-history-menu__item", { "openui-agent-history-menu__item--selected": thread.id === selectedThreadId }),
				onSelect: () => handleSelect(thread.id),
				children: /* @__PURE__ */ jsx("span", {
					className: "openui-agent-history-menu__title",
					children: thread.title
				})
			}, thread.id))]
		}) })]
	});
};
//#endregion
//#region src/components/AgentInterface/MobileHeader.tsx
const MobileHeader = ({ className, logo, agentName: agentNameProp, menuButton, newChatButton, actions, children }) => {
	const switchToNewThread = useThreadList((s) => s.switchToNewThread);
	const { agentName: ctxAgentName, setIsSidebarOpen } = useAgentInterfaceStore((state) => ({
		agentName: state.agentName,
		setIsSidebarOpen: state.setIsSidebarOpen
	}));
	if (children != null) {
		if (typeof process !== "undefined" && process.env?.["NODE_ENV"] !== "production" && (logo !== void 0 || agentNameProp !== void 0 || menuButton !== void 0 || newChatButton !== void 0 || actions !== void 0)) console.warn("[AgentInterface] <AgentInterface.MobileHeader> received both children and override props; children win.");
		return /* @__PURE__ */ jsx("div", {
			className: clsx("openui-agent-mobile-header", className),
			children
		});
	}
	const defaultMenuButton = /* @__PURE__ */ jsx(IconButton, {
		size: "medium",
		icon: /* @__PURE__ */ jsx(PanelLeft, {
			size: "1em",
			strokeWidth: 2
		}),
		onClick: () => setIsSidebarOpen(true),
		variant: "tertiary",
		"aria-label": "Open sidebar"
	});
	const defaultAgentName = /* @__PURE__ */ jsx("span", {
		className: "openui-agent-mobile-header-agent-name",
		children: ctxAgentName
	});
	const defaultNewChatButton = /* @__PURE__ */ jsx(IconButton, {
		size: "medium",
		icon: /* @__PURE__ */ jsx(SquarePen, { size: "1em" }),
		className: "openui-agent-mobile-header-new-chat",
		onClick: switchToNewThread,
		variant: "primary",
		"aria-label": "New chat"
	});
	return /* @__PURE__ */ jsxs("div", {
		className: clsx("openui-agent-mobile-header", className),
		children: [
			menuButton === false ? null : menuButton ?? defaultMenuButton,
			/* @__PURE__ */ jsxs("div", {
				className: "openui-agent-mobile-header-logo-container",
				children: [logo, agentNameProp ?? defaultAgentName]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "openui-agent-mobile-header-actions",
				children: [newChatButton === false ? null : newChatButton ?? defaultNewChatButton, actions]
			})
		]
	});
};
//#endregion
//#region src/components/AgentInterface/NewChatButton.tsx
const NewChatButton = ({ className }) => {
	const switchToNewThread = useThreadList((s) => s.switchToNewThread);
	const isNewChatActive = useThreadList((s) => !s.selectedThreadId);
	const { isSidebarOpen } = useAgentInterfaceStore((state) => ({ isSidebarOpen: state.isSidebarOpen }));
	const sidebarVisualState = useOptionalSidebarVisualState();
	const showExpandedButton = sidebarVisualState ? !sidebarVisualState.isCollapsedLayout : isSidebarOpen;
	const nav = useOptionalNav();
	const { layout } = useLayoutContext();
	const isMobile = layout === "mobile";
	const handleNewChat = (e) => {
		e.stopPropagation();
		switchToNewThread();
		if (nav && nav.path !== void 0) nav.navigate(void 0);
	};
	if (isMobile) return /* @__PURE__ */ jsx(Button, {
		variant: "primary",
		size: "large",
		iconLeft: /* @__PURE__ */ jsx(SquarePen, { size: "1em" }),
		className: clsx("openui-agent-new-chat-floating-button", className),
		onClick: handleNewChat,
		"aria-label": "New chat",
		children: "New Chat"
	});
	return /* @__PURE__ */ jsx(SidebarTooltip, {
		content: "New Chat",
		disabled: showExpandedButton,
		children: /* @__PURE__ */ jsxs("button", {
			type: "button",
			className: clsx("openui-agent-new-chat-button", {
				"openui-agent-new-chat-button--collapsed": !showExpandedButton,
				"openui-agent-new-chat-button--selected": isNewChatActive
			}, className),
			onClick: handleNewChat,
			"aria-label": "New chat",
			children: [/* @__PURE__ */ jsx("div", {
				className: "openui-agent-new-chat-button__icon",
				"aria-hidden": "true",
				children: /* @__PURE__ */ jsx(SquarePen, { size: "1em" })
			}), /* @__PURE__ */ jsx("div", {
				className: "openui-agent-new-chat-button__label",
				children: "New Chat"
			})]
		})
	});
};
//#endregion
//#region src/components/AgentInterface/Route.tsx
/**
* Slot marker for a routable view. Never rendered directly — the parent
* <AgentInterface> extracts all Routes from its children, finds the one
* whose `path` matches the current nav state, and renders that Route's
* children in place of the entire thread region (MobileHeader, ThreadHeader,
* ScrollArea/Messages, Composer all hidden).
*
* Use multiple <AgentInterface.Route> siblings to define separate views.
* When no Route matches, the thread region renders normally.
*/
const Route = (_props) => null;
Route.displayName = "AgentInterface.Route";
//#endregion
//#region src/components/AgentInterface/SidebarSlot.tsx
/**
* Slot marker for the entire sidebar region. Never rendered directly — the
* parent <AgentInterface> extracts its children and arranges them inside the
* SidebarContainer in place of the default sidebar arrangement.
*
* Mode A: omitted → default sidebar renders (SidebarHeader + SidebarContent
*         with SidebarSeparator + ThreadList).
* Mode C: provided with children → children replace the entire sidebar's
*         inner content (user composes SidebarHeader, SidebarSeparator,
*         ThreadList, etc. as needed).
*/
const SidebarSlot = (_props) => null;
SidebarSlot.displayName = "AgentInterface.Sidebar";
//#endregion
//#region src/components/AgentInterface/ThemeModeToggle.tsx
/**
* Round icon button that flips between light and dark, for the sidebar footer.
* It shows the mode it switches to (a moon in light mode, a sun in dark), the
* same in the expanded sidebar and on the collapsed rail.
*/
const ThemeModeToggle = ({ mode, onModeChange, className }) => {
	const next = mode === "dark" ? "light" : "dark";
	const label = `Switch to ${next} theme`;
	return /* @__PURE__ */ jsx(SidebarTooltip, {
		content: label,
		children: /* @__PURE__ */ jsx("button", {
			type: "button",
			className: clsx("openui-agent-theme-toggle", className),
			"aria-label": label,
			onClick: () => onModeChange(next),
			children: next === "dark" ? /* @__PURE__ */ jsx(Moon, {
				size: "1em",
				"aria-hidden": "true"
			}) : /* @__PURE__ */ jsx(Sun, {
				size: "1em",
				"aria-hidden": "true"
			})
		})
	});
};
//#endregion
//#region src/hooks/useScrollToBottom.ts
const useScrollToBottom = ({ ref, lastMessage, scrollVariant, userMessageSelector = ".openui-shell-thread-message-user", isRunning, isLoadingMessages, scrollOnLoad = true }) => {
	const previousLastMessage = useRef(null);
	const lastUserMessage = useRef(null);
	const hasUserScrolledWhenIsRunning = useRef(false);
	const wasScrolledToBottomAfterLoading = useRef(false);
	useEffect(() => {
		const element = ref.current;
		if (!isRunning || !element) {
			hasUserScrolledWhenIsRunning.current = false;
			return;
		}
		let isUserScrolling = false;
		const userScrollingDisabler = () => {
			isUserScrolling = false;
		};
		const userScrollingEnabler = () => {
			isUserScrolling = true;
		};
		const scrollListener = () => {
			if (!isUserScrolling) return;
			hasUserScrolledWhenIsRunning.current = true;
			removeListeners();
		};
		const addListeners = () => {
			element.addEventListener("scroll", scrollListener);
			element.addEventListener("click", userScrollingDisabler);
			element.addEventListener("touchmove", userScrollingEnabler);
			element.addEventListener("wheel", userScrollingEnabler);
			element.addEventListener("keydown", userScrollingEnabler);
			element.addEventListener("mousedown", userScrollingEnabler);
		};
		const removeListeners = () => {
			element.removeEventListener("scroll", scrollListener);
			element.removeEventListener("click", userScrollingDisabler);
			element.removeEventListener("touchmove", userScrollingEnabler);
			element.removeEventListener("wheel", userScrollingEnabler);
			element.removeEventListener("keydown", userScrollingEnabler);
			element.removeEventListener("mousedown", userScrollingEnabler);
		};
		addListeners();
		return () => {
			removeListeners();
		};
	}, [isRunning]);
	const scrollToBottom = useCallback(() => {
		const element = ref.current;
		if (!element) return;
		if (scrollVariant === "always") {
			if (previousLastMessage.current !== lastMessage) if (element.scrollHeight - element.scrollTop - element.clientHeight > 90) element.scrollTo({
				top: element.scrollHeight,
				behavior: "smooth"
			});
			else element.scrollTop = element.scrollHeight;
		} else if (scrollVariant === "once") {
			if (previousLastMessage.current?.id !== lastMessage.id) element.scrollTo({
				top: element.scrollHeight,
				behavior: "smooth"
			});
		} else {
			const lastUserMessageDiv = Array.from(element.querySelectorAll(userMessageSelector)).pop();
			const lastUserMessageNextSibling = lastUserMessageDiv?.nextElementSibling;
			if (lastUserMessageDiv && (!lastUserMessageNextSibling?.nextElementSibling || !wasScrolledToBottomAfterLoading.current) && previousLastMessage.current?.id !== lastMessage.id) {
				const scrollPaddingTop = Number.parseFloat(window.getComputedStyle(element).scrollPaddingTop || "0") || 0;
				const scrollPosition = lastUserMessageDiv.getBoundingClientRect().top - element.getBoundingClientRect().top + element.scrollTop - scrollPaddingTop;
				element.scrollTo({
					top: Math.max(scrollPosition, 0),
					behavior: "smooth"
				});
				lastUserMessage.current = lastUserMessageDiv;
			}
		}
		previousLastMessage.current = lastMessage;
	}, [
		ref,
		lastMessage,
		scrollVariant,
		userMessageSelector
	]);
	useEffect(() => {
		if (isRunning && !hasUserScrolledWhenIsRunning.current || scrollOnLoad && !wasScrolledToBottomAfterLoading.current && !isLoadingMessages) {
			scrollToBottom();
			wasScrolledToBottomAfterLoading.current = true;
		}
		if (isLoadingMessages) wasScrolledToBottomAfterLoading.current = false;
	}, [
		scrollToBottom,
		isRunning,
		isLoadingMessages,
		scrollOnLoad
	]);
};
//#endregion
//#region src/utils/browserApis.ts
/**
* `window.matchMedia(query)`, or `undefined` where it does not exist. Callers
* treat `undefined` as "does not match" and subscribe to nothing.
*/
const safeMatchMedia = (query) => typeof window !== "undefined" && typeof window.matchMedia === "function" ? window.matchMedia(query) : void 0;
/**
* Watches `element` with a `ResizeObserver` and returns the function that
* stops watching. Where `ResizeObserver` does not exist, `onResize` never runs
* and the returned function does nothing, so the caller keeps whatever size it
* measured itself.
*/
const observeResize = (element, onResize) => {
	if (typeof ResizeObserver === "undefined") return () => {};
	const observer = new ResizeObserver(onResize);
	observer.observe(element);
	return () => observer.disconnect();
};
//#endregion
//#region src/components/ToolCall/BehindTheScenes.tsx
const BehindTheScenes = ({ isStreaming, toolCallsComplete, children }) => {
	const [userOverride, setUserOverride] = useState(null);
	const hasCompletedOnce = useRef(false);
	const prevStreaming = useRef(isStreaming);
	useEffect(() => {
		if (isStreaming && !prevStreaming.current) {
			setUserOverride(null);
			hasCompletedOnce.current = false;
		}
		prevStreaming.current = isStreaming;
	}, [isStreaming]);
	if (toolCallsComplete && !hasCompletedOnce.current) hasCompletedOnce.current = true;
	const toolsActive = !!isStreaming && !hasCompletedOnce.current;
	const isExpanded = userOverride !== null ? userOverride : toolsActive;
	const toggle = () => {
		setUserOverride((prev) => prev !== null ? !prev : !isExpanded);
	};
	const panelId = useId();
	return /* @__PURE__ */ jsxs("div", {
		className: "openui-behind-the-scenes",
		children: [/* @__PURE__ */ jsxs("button", {
			className: "openui-behind-the-scenes__toggle",
			onClick: toggle,
			type: "button",
			"aria-expanded": isExpanded,
			"aria-controls": panelId,
			children: [isExpanded ? /* @__PURE__ */ jsx(ChevronUp, {
				size: 14,
				className: "openui-behind-the-scenes__toggle-icon"
			}) : /* @__PURE__ */ jsx(ChevronDown, {
				size: 14,
				className: "openui-behind-the-scenes__toggle-icon"
			}), toolsActive ? "Working..." : "Behind the scenes"]
		}), isExpanded && /* @__PURE__ */ jsx("div", {
			className: "openui-behind-the-scenes__items",
			id: panelId,
			children
		})]
	});
};
//#endregion
//#region src/components/ToolCall/ToolCall.tsx
const ToolCallComponent = ({ toolCall, isStreaming, toolsDone, isLast = false, className }) => {
	const isRunning = !!isStreaming && !toolsDone;
	const actionLabel = isRunning ? `Calling the ${toolCall.function.name} tool` : `Called the ${toolCall.function.name} tool`;
	let parsedArgs = null;
	try {
		parsedArgs = JSON.parse(toolCall.function.arguments);
	} catch {}
	const hasRequest = parsedArgs && parsedArgs._request != null;
	const hasResponse = parsedArgs && parsedArgs._response != null;
	const requestStr = hasRequest ? JSON.stringify(parsedArgs._request, null, 2) : null;
	const responseStr = hasResponse ? JSON.stringify(parsedArgs._response, null, 2) : null;
	const plainArgs = !hasRequest && !hasResponse && toolCall.function.arguments ? (() => {
		try {
			return JSON.stringify(JSON.parse(toolCall.function.arguments), null, 2);
		} catch {
			return toolCall.function.arguments;
		}
	})() : null;
	return /* @__PURE__ */ jsxs("div", {
		className: clsx("openui-tool-call", className),
		children: [/* @__PURE__ */ jsxs("div", {
			className: "openui-tool-call__title-row",
			children: [/* @__PURE__ */ jsx("span", {
				className: clsx("openui-tool-call__icon-wrapper", { "openui-tool-call__icon--blinking": isRunning && isLast }),
				children: /* @__PURE__ */ jsx(SquareCode, {
					size: 14,
					className: "openui-tool-call__icon"
				})
			}), /* @__PURE__ */ jsx("span", {
				className: clsx("openui-tool-call__name", { "openui-tool-call__name--shimmer": isRunning && isLast }),
				children: actionLabel
			})]
		}), /* @__PURE__ */ jsx("div", {
			className: clsx("openui-tool-call__connector", { "openui-tool-call__connector--last": isLast }),
			children: /* @__PURE__ */ jsxs("div", {
				className: "openui-tool-call__args-block",
				children: [
					requestStr && /* @__PURE__ */ jsx(ToolCodeBlock, {
						type: "request",
						code: requestStr,
						isRunning: isRunning && !hasResponse,
						toolName: toolCall.function.name
					}),
					responseStr && /* @__PURE__ */ jsx(ToolCodeBlock, {
						type: "response",
						code: responseStr,
						isRunning: isRunning && isLast,
						toolName: toolCall.function.name
					}),
					plainArgs && /* @__PURE__ */ jsx(ToolCodeBlock, {
						type: "request",
						code: plainArgs,
						isRunning,
						toolName: toolCall.function.name
					})
				]
			})
		})]
	});
};
const ToolCodeBlock = ({ type, code, isRunning = false, toolName }) => {
	const [isExpanded, setIsExpanded] = useState(false);
	const label = type === "request" ? "Tool Request" : "Tool Response";
	const runningLabel = type === "request" ? `Sending request to ${toolName}...` : `Awaiting response from ${toolName}...`;
	return /* @__PURE__ */ jsxs("div", {
		className: "openui-tool-code-block",
		children: [/* @__PURE__ */ jsxs("button", {
			className: "openui-tool-code-block__header",
			onClick: () => setIsExpanded((v) => !v),
			type: "button",
			children: [/* @__PURE__ */ jsx("span", {
				className: clsx("openui-tool-code-block__label", { "openui-tool-code-block__label--loading": isRunning }),
				children: isRunning ? runningLabel : label
			}), /* @__PURE__ */ jsx(ChevronDown, {
				size: 14,
				className: clsx("openui-tool-code-block__chevron", { "openui-tool-code-block__chevron--expanded": isExpanded })
			})]
		}), isExpanded && /* @__PURE__ */ jsx("div", {
			className: "openui-tool-code-block__content",
			children: /* @__PURE__ */ jsx("pre", {
				className: "openui-tool-code-block__code",
				children: code
			})
		})]
	});
};
//#endregion
//#region src/components/ToolCall/ToolGlyphs.tsx
/**
* How the timeline draws its glyphs: 20px in a 24px slot, with a stroke lighter
* than Lucide's 2 so they carry the same weight as the mascot's ink lines.
*/
const TIMELINE_GLYPH = {
	size: 20,
	strokeWidth: 1.6
};
function GlyphFrame({ name, size = 14, animate = false, strokeWidth = 2, className, children }) {
	return /* @__PURE__ */ jsx("svg", {
		viewBox: "0 0 24 24",
		width: size,
		height: size,
		fill: "none",
		stroke: "currentColor",
		strokeWidth,
		strokeLinecap: "round",
		strokeLinejoin: "round",
		"aria-hidden": "true",
		className: clsx("openui-tool-glyph", `openui-tool-glyph--${name}`, { "openui-tool-glyph--animate": animate }, className),
		children
	});
}
/** Web search — Lucide `search`; the lens hops up, across and home. */
const SearchGlyph = (props) => /* @__PURE__ */ jsx(GlyphFrame, {
	name: "search",
	...props,
	children: /* @__PURE__ */ jsxs("g", {
		className: "openui-tool-glyph__lens",
		children: [/* @__PURE__ */ jsx("circle", {
			cx: "11",
			cy: "11",
			r: "8"
		}), /* @__PURE__ */ jsx("path", { d: "m21 21-4.3-4.3" })]
	})
});
/** Image search — Lucide `image`; the sun pops in and the hill draws across. */
const ImageSearchGlyph = (props) => /* @__PURE__ */ jsxs(GlyphFrame, {
	name: "image",
	...props,
	children: [
		/* @__PURE__ */ jsx("rect", {
			x: "3",
			y: "3",
			width: "18",
			height: "18",
			rx: "2"
		}),
		/* @__PURE__ */ jsx("circle", {
			className: "openui-tool-glyph__sun",
			cx: "9",
			cy: "9",
			r: "2"
		}),
		/* @__PURE__ */ jsx("path", {
			className: "openui-tool-glyph__hill",
			pathLength: 1,
			d: "m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"
		})
	]
});
const SUN_RAYS = [
	"M12 2v2",
	"m4.93 4.93 1.41 1.41",
	"M20 12h2",
	"m19.07 4.93-1.41 1.41",
	"M15.947 12.65a4 4 0 0 0-5.925-4.128"
];
/** Weather — Lucide `cloud-sun`; the cloud wiggles and the rays light up in turn. */
const WeatherGlyph = (props) => /* @__PURE__ */ jsxs(GlyphFrame, {
	name: "weather",
	...props,
	children: [SUN_RAYS.map((d, i) => /* @__PURE__ */ jsx("path", {
		className: "openui-tool-glyph__ray",
		style: { animationDelay: `${(i + 1) * .1}s` },
		d
	}, d)), /* @__PURE__ */ jsx("path", {
		className: "openui-tool-glyph__cloud",
		d: "M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6Z"
	})]
});
/** Artifacts and reports — Lucide `blocks`; the loose block slides into the corner and back. */
const ArtifactGlyph = (props) => /* @__PURE__ */ jsxs(GlyphFrame, {
	name: "artifact",
	...props,
	children: [/* @__PURE__ */ jsx("path", { d: "M10 21V8a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5a1 1 0 0 0-1-1H3" }), /* @__PURE__ */ jsx("rect", {
		className: "openui-tool-glyph__block",
		x: "14",
		y: "3",
		width: "7",
		height: "7",
		rx: "1"
	})]
});
/** Any other tool — Lucide `terminal`; the cursor blinks after the prompt. */
const TerminalGlyph = (props) => /* @__PURE__ */ jsxs(GlyphFrame, {
	name: "terminal",
	...props,
	children: [/* @__PURE__ */ jsx("path", {
		className: "openui-tool-glyph__prompt",
		d: "m4 17 6-6-6-6"
	}), /* @__PURE__ */ jsx("path", {
		className: "openui-tool-glyph__cursor",
		d: "M12 19h8"
	})]
});
/** Thinking steps — Lucide `brain`; the folds breathe in and out. */
const ThinkingGlyph = (props) => /* @__PURE__ */ jsxs(GlyphFrame, {
	name: "brain",
	...props,
	children: [
		/* @__PURE__ */ jsx("path", {
			className: "openui-tool-glyph__fold",
			pathLength: 1,
			d: "M12 18V5"
		}),
		/* @__PURE__ */ jsx("path", {
			className: "openui-tool-glyph__fold openui-tool-glyph__fold--side",
			pathLength: 1,
			d: "M15 13a4.17 4.17 0 0 1-3-4 4.17 4.17 0 0 1-3 4"
		}),
		/* @__PURE__ */ jsx("path", {
			className: "openui-tool-glyph__fold openui-tool-glyph__fold--top",
			pathLength: 1,
			d: "M12 5A3 3 0 1 1 17.598 6.5"
		}),
		/* @__PURE__ */ jsx("path", {
			className: "openui-tool-glyph__fold openui-tool-glyph__fold--top",
			pathLength: 1,
			d: "M12 5A3 3 0 1 0 6.402 6.5"
		}),
		/* @__PURE__ */ jsx("path", { d: "M17.997 5.125a4 4 0 0 1 2.526 5.77" }),
		/* @__PURE__ */ jsx("path", {
			className: "openui-tool-glyph__fold openui-tool-glyph__fold--lower",
			pathLength: 1,
			d: "M18 18a4 4 0 0 0 2-7.464"
		}),
		/* @__PURE__ */ jsx("path", { d: "M19.967 17.483A4 4 0 1 1 12 18a4 4 0 1 1-7.967-.517" }),
		/* @__PURE__ */ jsx("path", {
			className: "openui-tool-glyph__fold openui-tool-glyph__fold--lower",
			pathLength: 1,
			d: "M6 18a4 4 0 0 1-2-7.464"
		}),
		/* @__PURE__ */ jsx("path", { d: "M6.003 5.125a4 4 0 0 0-2.526 5.77" })
	]
});
/** Failed calls — Lucide `badge-alert`; the badge swells and shakes. */
const ErrorGlyph = (props) => /* @__PURE__ */ jsx(GlyphFrame, {
	name: "error",
	...props,
	children: /* @__PURE__ */ jsxs("g", {
		className: "openui-tool-glyph__badge",
		children: [
			/* @__PURE__ */ jsx("path", { d: "M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z" }),
			/* @__PURE__ */ jsx("path", { d: "M12 8v4" }),
			/* @__PURE__ */ jsx("path", { d: "M12 16h.01" })
		]
	})
});
const TOOL_GLYPHS = [
	{
		match: /image[_-]?search/i,
		glyph: ImageSearchGlyph
	},
	{
		match: /web[_-]?search/i,
		glyph: SearchGlyph
	},
	{
		match: /weather/i,
		glyph: WeatherGlyph
	},
	{
		match: /artifact|generate[_-]?report/i,
		glyph: ArtifactGlyph
	}
];
/**
* Picks the glyph for a tool call from its name and status.
*
* @category Functions
*/
function toolIcon(toolName, status) {
	if (status === "error") return ErrorGlyph;
	return TOOL_GLYPHS.find((entry) => entry.match.test(toolName))?.glyph ?? TerminalGlyph;
}
//#endregion
//#region src/components/ToolCall/toolLabels.tsx
const BUILT_IN_LABELS = [
	{
		match: /image[_-]?search/i,
		label: {
			running: "Finding images",
			done: "Found images",
			failed: "Image search failed"
		}
	},
	{
		match: /web[_-]?search/i,
		label: {
			running: "Searching the web",
			done: "Searched the web",
			failed: "Web search failed"
		}
	},
	{
		match: /weather/i,
		label: {
			running: "Checking the weather",
			done: "Checked the weather",
			failed: "Weather check failed"
		}
	},
	{
		match: /artifact|generate[_-]?report/i,
		label: {
			running: "Building the artifact",
			done: "Built the artifact",
			failed: "Couldn't build the artifact"
		}
	},
	{
		match: /^mcp[_-]?list[_-]?tools$/i,
		label: {
			running: "Connecting to tools",
			done: "Connected to tools",
			failed: "Couldn't connect to tools"
		}
	}
];
const VENDOR_PREFIX = /^(thesys|openui)[_-]/i;
/**
* Turns a raw tool name into words: `thesys_image_search` → "image search",
* `getWeather` → "get weather". Exported for apps that label tools themselves.
*
* @category Functions
*/
function humanizeToolName(name) {
	return name.trim().replace(VENDOR_PREFIX, "").replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/[_\-.]+/g, " ").replace(/\s+/g, " ").trim().toLowerCase();
}
const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);
/** The full label for a tool, from an override, a built-in family, or its name. */
function resolveLabel(name, overrides) {
	const words = humanizeToolName(name);
	const fallback = words ? {
		running: `Using ${words}`,
		done: `Used ${words}`,
		failed: `${capitalize(words)} failed`
	} : {
		running: "Using a tool",
		done: "Used a tool",
		failed: "Tool failed"
	};
	const builtIn = BUILT_IN_LABELS.find((entry) => entry.match.test(name))?.label ?? fallback;
	const key = Object.keys(overrides ?? {}).find((k) => k.toLowerCase() === name.toLowerCase());
	return {
		...builtIn,
		...key ? overrides[key] : void 0
	};
}
/**
* The label for a tool call at a given status.
*
* @category Functions
*/
function toolLabel(status, name, overrides) {
	const label = resolveLabel(name, overrides);
	if (status === "error") return label.failed;
	if (status === "complete") return label.done;
	return label.running;
}
/**
* @deprecated Use {@link toolLabel}. Kept so existing imports don't break.
* @category Functions
*/
const defaultLabel = toolLabel;
const ToolLabelsContext = createContext(void 0);
/**
* Gives your own tools on-brand labels everywhere tool calls render, e.g.
* `<ToolLabelsProvider labels={{ get_forecast: { running: "Checking the
* forecast", done: "Checked the forecast" } }}>`. Any stage left out falls back
* to the built-in copy.
*
* @category Components
*/
function ToolLabelsProvider({ labels, children }) {
	return /* @__PURE__ */ jsx(ToolLabelsContext.Provider, {
		value: labels,
		children
	});
}
/** Label overrides from the nearest {@link ToolLabelsProvider}, if any. @category Hooks */
function useToolLabels() {
	return useContext(ToolLabelsContext);
}
//#endregion
//#region src/components/ToolCall/ToolCallPrimitives.tsx
const ToolCallContext = createContext(null);
/** Reads the nearest {@link ToolCall.Root} context. @category Hooks */
function useToolCall() {
	const ctx = useContext(ToolCallContext);
	if (!ctx) throw new Error("ToolCall.* parts must be used inside <ToolCall.Root>");
	return ctx;
}
/**
* Renders the consumer's `render` prop if given, else the default element with
* `defaultProps`, exposing the typed `state` to the render prop. Not a hook
* (contains no hooks) despite slotting into component bodies.
*/
function renderPart(render, tag, state, defaultProps) {
	if (render) return render(state, defaultProps);
	return createElement(tag, defaultProps);
}
/** Whether a tool call is still in flight (arguments streaming or executing). */
const isToolRunning = (status) => status === "streaming" || status === "executing";
/** Pretty-prints a JSON result string, falling back to the raw string. @category Functions */
function prettyResult(value) {
	if (value == null) return "";
	try {
		return JSON.stringify(JSON.parse(value), null, 2);
	} catch {
		return value;
	}
}
const isObject = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
/** Pretty-prints any value (objects stringified, strings shown verbatim). */
function prettyValue(value) {
	if (typeof value === "string") return value;
	try {
		return JSON.stringify(value, null, 2);
	} catch {
		return String(value);
	}
}
/**
* Resolves what to show in the request panel. Honors the deprecated `_request`
* arg key (shows just that), and — when the parsed input is empty (unparseable
* / earliest streaming frame) — falls back to the raw argument string so the
* user sees the partial text instead of an empty `{}`.
*/
function resolveRequest(activity) {
	const input = activity.input;
	if (isObject(input) && input["_request"] != null) return prettyValue(input["_request"]);
	if (isObject(input) && Object.keys(input).length === 0) {
		const raw = activity.toolCall.function.arguments;
		if (raw && raw.trim()) return raw;
	}
	return prettyValue(input);
}
/** The deprecated `_response` arg key, if non-null (else `undefined`). */
function resolveLegacyResponse(activity) {
	const input = activity.input;
	const value = isObject(input) ? input["_response"] : void 0;
	return value != null ? value : void 0;
}
function Root({ activity, isLast = false, running = true, defaultOpen = false, open, onOpenChange, className, children }) {
	const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
	const isOpen = open ?? uncontrolledOpen;
	const setOpen = (value) => {
		if (open === void 0) setUncontrolledOpen(value);
		onOpenChange?.(value);
	};
	const panelId = useId();
	const triggerId = useId();
	return /* @__PURE__ */ jsx(ToolCallContext.Provider, {
		value: {
			activity,
			isLast,
			running,
			isOpen,
			setOpen,
			panelId,
			triggerId
		},
		children: /* @__PURE__ */ jsx("div", {
			className: clsx("openui-tool-call", `openui-tool-call--${activity.status}`, className),
			"data-status": activity.status,
			children
		})
	});
}
const StatusIcon = ({ render, className, size = 14 }) => {
	const { activity, isLast, running } = useToolCall();
	const spin = isToolRunning(activity.status) && isLast && running;
	const Icon = toolIcon(activity.toolName, activity.status);
	return renderPart(render, "span", { status: activity.status }, {
		className: clsx("openui-tool-call__icon-wrapper", className),
		"data-status": activity.status,
		"data-spin": spin,
		children: /* @__PURE__ */ jsx(Icon, {
			size,
			animate: spin,
			className: "openui-tool-call__icon"
		})
	});
};
const ToolName = ({ render, className }) => {
	const { activity } = useToolCall();
	return renderPart(render, "span", { toolName: activity.toolName }, {
		className,
		children: activity.toolName
	});
};
const StatusText = ({ render, className }) => {
	const { activity, isLast, running } = useToolCall();
	const labels = useToolLabels();
	const label = activity.statusMessage ?? toolLabel(activity.status, activity.toolName, labels);
	const shimmer = isToolRunning(activity.status) && isLast && running;
	return renderPart(render, "span", {
		status: activity.status,
		label
	}, {
		role: "status",
		"aria-live": "polite",
		className: clsx("openui-tool-call__name", { "openui-tool-call__name--shimmer": shimmer }, className),
		children: label
	});
};
const Parameters = ({ render, className }) => {
	const { activity } = useToolCall();
	const inputString = resolveRequest(activity);
	return renderPart(render, "pre", {
		input: activity.input,
		inputString
	}, {
		className,
		children: inputString
	});
};
const Result = ({ render, className }) => {
	const { activity } = useToolCall();
	const legacyResponse = resolveLegacyResponse(activity);
	if (activity.result == null && !activity.isError && legacyResponse === void 0) return null;
	const text = activity.isError ? activity.errorText ?? activity.result ?? "" : legacyResponse !== void 0 ? prettyValue(legacyResponse) : prettyResult(activity.result);
	return renderPart(render, "div", {
		result: activity.result,
		isError: activity.isError,
		errorText: activity.errorText
	}, {
		className: clsx({ "openui-tool-call__result--error": activity.isError }, className),
		children: text
	});
};
const Trigger = ({ render, className, children }) => {
	const { isOpen, setOpen, panelId, triggerId } = useToolCall();
	return renderPart(render, "button", { state: isOpen ? "open" : "closed" }, {
		type: "button",
		id: triggerId,
		className,
		"aria-expanded": isOpen,
		"aria-controls": panelId,
		onClick: () => setOpen(!isOpen),
		children
	});
};
const Content = ({ render, className, children }) => {
	const { isOpen, panelId, triggerId } = useToolCall();
	if (!isOpen) return null;
	return renderPart(render, "div", { isOpen }, {
		id: panelId,
		role: "region",
		"aria-labelledby": triggerId,
		"data-state": "open",
		className,
		children
	});
};
/**
* The compound tool-call primitive set. Compose `Root` + parts to render a tool
* call however a given surface needs.
*
* @category Components
*/
const ToolCall = {
	Root,
	Trigger,
	Content,
	StatusIcon,
	StatusText,
	ToolName,
	Parameters,
	Result
};
//#endregion
//#region src/components/ToolCall/DefaultToolCard.tsx
/**
* Batteries-included default tool card — the chevron-header composition of the
* compound {@link ToolCall} parts. Status comes from the data, the collapsible
* is aria-correct, and it's memoized. Used by `<ToolCallEntry>` for flat
* (non-timeline) threads, sidebars, debug panels, etc.
*
* @category Components
*/
const DefaultToolCard = memo(function DefaultToolCard({ activity, isLast, isRunning = true }) {
	return /* @__PURE__ */ jsxs(ToolCall.Root, {
		activity,
		isLast,
		running: isRunning,
		defaultOpen: activity.isError,
		className: "openui-tool-call--card",
		children: [/* @__PURE__ */ jsxs(ToolCall.Trigger, {
			className: "openui-tool-call__header",
			children: [
				/* @__PURE__ */ jsx(ToolCall.StatusIcon, {}),
				/* @__PURE__ */ jsx(ToolCall.StatusText, {}),
				/* @__PURE__ */ jsx(ChevronDown, {
					size: 14,
					className: "openui-tool-call__chevron"
				})
			]
		}), /* @__PURE__ */ jsxs(ToolCall.Content, {
			className: "openui-tool-call__panel",
			children: [/* @__PURE__ */ jsx(ToolCall.Parameters, { className: "openui-tool-call__request openui-tool-code-block__code" }), /* @__PURE__ */ jsx(ToolCall.Result, { className: "openui-tool-call__response openui-tool-code-block__code" })]
		})]
	});
});
//#endregion
//#region src/components/ToolCall/SourceIcon.tsx
/**
* Favicon for a web-search source, falling back to a globe glyph when the image
* is missing, fails to load, or resolves to a default 16×16 placeholder.
*
* @category Components
*/
const SourceIcon = ({ src }) => {
	const [failed, setFailed] = useState(false);
	if (!src || failed) return /* @__PURE__ */ jsx(Globe, {
		size: 16,
		className: "openui-tool-call__icon"
	});
	return /* @__PURE__ */ jsx("img", {
		src,
		alt: "",
		className: "openui-tool-call__source-logo",
		onLoad: (e) => {
			const img = e.currentTarget;
			if (img.naturalWidth <= 16 && img.naturalHeight <= 16) setFailed(true);
		},
		onError: () => setFailed(true)
	});
};
//#endregion
//#region src/components/ToolCall/toolSources.ts
const stripWww = (host) => host.replace(/^www\./, "");
const TWO_PART_TLD = /\.(co|com|org|net|gov|ac|edu)\.[a-z]{2}$/;
function siteNameFromHost(host) {
	const label = (TWO_PART_TLD.test(host) ? host.replace(TWO_PART_TLD, "") : host.replace(/\.[a-z]+$/i, "")).split(".").pop() || host;
	return label.charAt(0).toUpperCase() + label.slice(1);
}
const NUMBERED_LINKS = /^\[\d+\]\s*([^\n]*)\n(?:\w+ )?URL:\s*(\S+)(?:\nSource:\s*(\S+))?/gm;
function titleFromUrl(parsed, host) {
	const slug = parsed.pathname.split("/").filter(Boolean).pop();
	const words = slug ? decodeURIComponent(slug).replace(/\.[a-z0-9]+$/i, "").replace(/[-_+]+/g, " ").trim() : "";
	if (!words) return siteNameFromHost(host);
	return words.charAt(0).toUpperCase() + words.slice(1);
}
function extractNumberedLinks(result) {
	const sources = [];
	for (const match of result.matchAll(NUMBERED_LINKS)) {
		const url = match[2];
		try {
			const parsed = new URL(url);
			const host = stripWww(match[3] ?? parsed.hostname);
			sources.push({
				title: match[1].trim() || titleFromUrl(parsed, host),
				url,
				host,
				siteName: siteNameFromHost(host)
			});
		} catch {}
	}
	return sources;
}
const EXTRACTORS = [{
	matches: (toolName) => /_search$/.test(toolName),
	extract: extractNumberedLinks
}];
/**
* Link sources of a tool result, deduped by URL. `[]` when no extractor
* claims the tool or nothing in the result parses.
*/
function extractToolSources(toolName, result) {
	const extractor = EXTRACTORS.find((e) => e.matches(toolName));
	if (!extractor) return [];
	const seen = /* @__PURE__ */ new Set();
	return extractor.extract(result).filter((source) => {
		if (seen.has(source.url)) return false;
		seen.add(source.url);
		return true;
	});
}
//#endregion
//#region src/components/ToolCall/TimelineToolCard.tsx
/** Favicon + title rows for the links a tool's result carries (see
*  {@link extractToolSources} — per-tool formats live in one registry). */
const ToolSources = ({ sources }) => {
	return /* @__PURE__ */ jsx("div", {
		className: "openui-tool-call__sources",
		children: sources.map((source) => /* @__PURE__ */ jsxs("a", {
			href: source.url,
			target: "_blank",
			rel: "noopener noreferrer",
			className: "openui-tool-call__source",
			children: [/* @__PURE__ */ jsxs("span", {
				className: "openui-tool-call__source-left",
				children: [/* @__PURE__ */ jsx(SourceIcon, { src: `https://www.google.com/s2/favicons?domain=${source.host}&sz=64` }), /* @__PURE__ */ jsx("span", {
					className: "openui-tool-call__source-title",
					children: source.title
				})]
			}), /* @__PURE__ */ jsx("span", {
				className: "openui-tool-call__source-desc",
				children: source.siteName
			})]
		}, source.url))
	});
};
/**
* Timeline-shaped composition of the compound {@link ToolCall} parts: one row —
* tool glyph, status label, chevron — that expands into either the result's
* sources or a SINGLE block holding the request and the response together. The
* running affordances (animated glyph, label shimmer) are
* `(streaming|executing) && isLast`, derived from the lifecycle status rather
* than a separate `isThinking` flag. `ToolCall.Root` is the single
* `.openui-tool-call` container, so we compose *inside* it.
*
* @category Components
*/
const TimelineToolCard = memo(function TimelineToolCard({ activity, isLast, isRunning = true, inProgress, open, onOpenChange }) {
	const Icon = toolIcon(activity.toolName, activity.status);
	const running = inProgress ?? (isToolRunning(activity.status) && isLast && isRunning);
	const sources = typeof activity.result === "string" && !activity.isError ? extractToolSources(activity.toolName, activity.result) : [];
	return /* @__PURE__ */ jsxs(ToolCall.Root, {
		activity,
		isLast,
		running: isRunning,
		defaultOpen: activity.isError,
		open,
		onOpenChange,
		children: [/* @__PURE__ */ jsxs(ToolCall.Trigger, {
			className: "openui-tool-call__title-row",
			children: [
				/* @__PURE__ */ jsx("span", {
					className: "openui-tool-call__icon-wrapper",
					"data-status": activity.status,
					children: /* @__PURE__ */ jsx(Icon, {
						...TIMELINE_GLYPH,
						animate: running,
						className: "openui-tool-call__icon"
					})
				}),
				/* @__PURE__ */ jsx(ToolCall.StatusText, { render: (_state, props) => /* @__PURE__ */ jsx("span", {
					role: "status",
					"aria-live": "polite",
					className: `openui-tool-call__name${running ? " openui-tool-call__name--shimmer" : ""}`,
					children: props["children"]
				}) }),
				/* @__PURE__ */ jsx(ChevronRight, {
					size: 14,
					className: "openui-tool-call__chevron"
				})
			]
		}), /* @__PURE__ */ jsx(ToolCall.Content, {
			className: "openui-tool-call__content",
			children: sources.length > 0 ? /* @__PURE__ */ jsx(ToolSources, { sources }) : /* @__PURE__ */ jsxs("pre", {
				className: "openui-tool-call__block openui-tool-code-block__code",
				children: [/* @__PURE__ */ jsx(ToolCall.Parameters, { render: (_s, p) => /* @__PURE__ */ jsx("code", { children: p["children"] }) }), /* @__PURE__ */ jsx(ToolCall.Result, { render: (s, p) => /* @__PURE__ */ jsx("code", {
					className: s.isError ? "openui-tool-code-block__code--error" : void 0,
					children: `\n\n${p["children"]}`
				}) })]
			})
		})]
	});
});
//#endregion
//#region src/components/CodeBlock/CodeBlock.tsx
const CodeBlock = ({ language, codeString, theme }) => {
	const [copied, setCopied] = useState(false);
	const handleCopy = () => {
		navigator.clipboard.writeText(codeString);
		setCopied(true);
		setTimeout(() => setCopied(false), 1e3);
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "openui-code-block-wrapper",
		children: [/* @__PURE__ */ jsx(IconButton, {
			onClick: handleCopy,
			variant: "secondary",
			size: "small",
			className: clsx("openui-code-block-copy-button", { "openui-code-block-copy-button-copied": copied }),
			icon: copied ? /* @__PURE__ */ jsx(CheckCheck, {}) : /* @__PURE__ */ jsx(Copy, {}),
			"aria-label": copied ? "Copied to clipboard" : "Copy code"
		}), /* @__PURE__ */ jsx(Prism, {
			style: theme ?? vscDarkPlus,
			language,
			PreTag: "div",
			className: "openui-code-block-syntax-highlighter",
			children: codeString
		})]
	});
};
//#endregion
//#region src/components/Table/Table.tsx
const alignmentClasses = {
	left: "openui-table-align-left",
	center: "openui-table-align-center",
	right: "openui-table-align-right"
};
const Table = React.forwardRef(({ className, containerRef, containerClassName, containerStyle, ...props }, ref) => /* @__PURE__ */ jsx("div", {
	ref: containerRef,
	className: clsx("openui-table-container", containerClassName),
	style: containerStyle,
	children: /* @__PURE__ */ jsx("table", {
		ref,
		className: clsx("openui-table", className),
		...props
	})
}));
Table.displayName = "Table";
const TableHeader = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx("thead", {
	ref,
	className: clsx("openui-table-header", className),
	...props
}));
TableHeader.displayName = "TableHeader";
const TableBody = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx("tbody", {
	ref,
	className: clsx("openui-table-body", className),
	...props
}));
TableBody.displayName = "TableBody";
const TableFooter = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx("tfoot", {
	ref,
	className: clsx("openui-table-footer", className),
	...props
}));
TableFooter.displayName = "TableFooter";
const TableRow = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx("tr", {
	ref,
	className: clsx("openui-table-row", className),
	...props
}));
TableRow.displayName = "TableRow";
const TableHead = React.forwardRef(({ className, children, icon, align, ...props }, ref) => /* @__PURE__ */ jsx("th", {
	ref,
	className: clsx("openui-table-head", className),
	...props,
	children: /* @__PURE__ */ jsxs("div", {
		className: clsx("openui-table-head-content", align && alignmentClasses[align]),
		children: [icon && /* @__PURE__ */ jsx("div", {
			className: "openui-table-head-icon",
			children: icon
		}), /* @__PURE__ */ jsx("div", {
			className: "openui-table-head-label",
			children
		})]
	})
}));
TableHead.displayName = "TableHead";
const TableCell = React.forwardRef(({ className, align, ...props }, ref) => /* @__PURE__ */ jsx("td", {
	ref,
	className: clsx("openui-table-cell", align && alignmentClasses[align], className),
	...props
}));
TableCell.displayName = "TableCell";
const ScrollableTable = React.forwardRef(({ className, containerClassName, containerStyle, children, ...tableProps }, ref) => {
	const wrapperRef = useRef(null);
	const scrollContainerRef = useRef(null);
	const [isScrollable, setIsScrollable] = useState(false);
	const [canScrollLeft, setCanScrollLeft] = useState(false);
	const [canScrollRight, setCanScrollRight] = useState(false);
	const columnLeftsRef = useRef([]);
	useEffect(() => {
		const container = scrollContainerRef.current;
		const wrapper = wrapperRef.current;
		if (!container || !wrapper) return;
		const compute = () => {
			setIsScrollable(container.scrollWidth > container.clientWidth);
			setCanScrollLeft(container.scrollLeft > 0);
			setCanScrollRight(container.scrollLeft < container.scrollWidth - container.clientWidth - 1);
			const ths = wrapper.querySelectorAll("thead th");
			if (!ths || ths.length === 0) {
				columnLeftsRef.current = [];
				return;
			}
			const containerRect = container.getBoundingClientRect();
			const lefts = [];
			ths.forEach((th) => {
				const left = th.getBoundingClientRect().left - containerRect.left + container.scrollLeft;
				lefts.push(Math.max(0, Math.round(left)));
			});
			columnLeftsRef.current = Array.from(new Set(lefts)).sort((a, b) => a - b);
		};
		compute();
		const ro = new ResizeObserver(() => compute());
		ro.observe(container);
		const onScroll = () => {
			setCanScrollLeft(container.scrollLeft > 0);
			setCanScrollRight(container.scrollLeft < container.scrollWidth - container.clientWidth - 1);
		};
		container.addEventListener("scroll", onScroll);
		return () => {
			ro.disconnect();
			container.removeEventListener("scroll", onScroll);
		};
	}, [children]);
	const scrollToNextColumn = useCallback(() => {
		const container = scrollContainerRef.current;
		if (!container || columnLeftsRef.current.length === 0) return;
		const current = container.scrollLeft;
		const target = columnLeftsRef.current.find((l) => l > current + 1);
		const maxScroll = container.scrollWidth - container.clientWidth;
		const next = typeof target === "number" ? target : maxScroll;
		container.scrollTo({
			left: Math.min(next, maxScroll),
			behavior: "smooth"
		});
	}, []);
	const scrollToPrevColumn = useCallback(() => {
		const container = scrollContainerRef.current;
		if (!container || columnLeftsRef.current.length === 0) return;
		const current = container.scrollLeft;
		const prev = columnLeftsRef.current.filter((l) => l < current - 1).at(-1) ?? 0;
		container.scrollTo({
			left: Math.max(0, prev),
			behavior: "smooth"
		});
	}, []);
	return /* @__PURE__ */ jsxs("div", {
		className: "openui-scrollable-table-wrapper",
		ref: wrapperRef,
		tabIndex: 0,
		children: [isScrollable && /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx("div", {
			className: clsx("openui-scrollable-table-control", "openui-scrollable-table-control-left", !canScrollLeft && "openui-scrollable-table-control-disabled"),
			children: /* @__PURE__ */ jsx(IconButton, {
				"aria-label": "Scroll left",
				size: "small",
				variant: "secondary",
				onClick: scrollToPrevColumn,
				disabled: !canScrollLeft,
				icon: /* @__PURE__ */ jsx(ChevronLeft, { size: 16 })
			})
		}), /* @__PURE__ */ jsx("div", {
			className: clsx("openui-scrollable-table-control", "openui-scrollable-table-control-right", !canScrollRight && "openui-scrollable-table-control-disabled"),
			children: /* @__PURE__ */ jsx(IconButton, {
				"aria-label": "Scroll right",
				size: "small",
				variant: "secondary",
				onClick: scrollToNextColumn,
				disabled: !canScrollRight,
				icon: /* @__PURE__ */ jsx(ChevronRight, { size: 16 })
			})
		})] }), /* @__PURE__ */ jsx(Table, {
			ref,
			containerRef: scrollContainerRef,
			containerClassName: clsx("openui-scrollable-table-scroll-container", containerClassName),
			containerStyle,
			className,
			style: { width: isScrollable ? "max-content" : "100%" },
			...tableProps,
			children
		})]
	});
});
ScrollableTable.displayName = "ScrollableTable";
//#endregion
//#region src/components/MarkDownRenderer/MarkDownRenderer.tsx
function toTableAlignment(align) {
	if (align === "left" || align === "center" || align === "right") return align;
}
const MarkdownTableHead = ({ align, ...props }) => /* @__PURE__ */ jsx(TableHead, {
	...props,
	align: toTableAlignment(align)
});
const MarkdownTableCell = ({ align, ...props }) => /* @__PURE__ */ jsx(TableCell, {
	...props,
	align: toTableAlignment(align)
});
const variantStyles = {
	clear: "",
	card: "openui-markdown-renderer-card",
	sunk: "openui-markdown-renderer-card-sunk"
};
const MarkDownRenderer = memo((props) => {
	const { mode } = useTheme();
	const theme = mode === "dark" ? vscDarkPlus : oneLight;
	const components = {
		code({ className, children, ...props }) {
			const match = /language-(\w+)/.exec(className || "");
			if (match || !className && String(children).includes("\n")) return /* @__PURE__ */ jsx(CodeBlock, {
				language: match?.[1] ?? "text",
				codeString: String(children).trim(),
				theme
			});
			return /* @__PURE__ */ jsx("code", {
				className: clsx("openui-markdown-renderer-code", className),
				...props,
				children
			});
		},
		a({ href, children, ...props }) {
			return /* @__PURE__ */ jsx("a", {
				href,
				target: "_blank",
				rel: "noopener noreferrer",
				className: "openui-markdown-renderer-link",
				...props,
				children
			});
		},
		table: Table,
		thead: TableHeader,
		th: MarkdownTableHead,
		tbody: TableBody,
		tr: TableRow,
		td: MarkdownTableCell
	};
	const markdownProps = {
		...props.options,
		components: {
			...components,
			...props.options?.components
		}
	};
	return /* @__PURE__ */ jsx("div", {
		className: clsx(props["variant"] && variantStyles[props["variant"]], "openui-markdown-renderer", props.className),
		children: /* @__PURE__ */ jsx(ReactMarkdown, {
			...markdownProps,
			children: props.textMarkdown
		})
	});
});
//#endregion
//#region src/internalUtils/ref.ts
/**
* Assigns a value to a ref.
* Handles both callback refs and ref objects safely.
*
* @template T - The type of the ref value
* @param ref - The ref to assign the value to (can be callback, ref object, or null)
* @param value - The value to assign
*/
const assignRef = (ref, value) => {
	if (typeof ref === "function") ref(value);
	else if (ref) ref.current = value;
};
//#endregion
//#region src/hooks/useMultipleRefs.ts
/**
* Custom hook to merge multiple refs into a single ref callback.
*
* @template T - The type of element the ref will reference
* @param refs - Any number of refs or ref functions to merge
* @returns A callback ref that assigns the value to all provided refs
*/
const useMultipleRefs = (...refs) => {
	return useCallback((value) => {
		refs.forEach((ref) => {
			assignRef(ref, value);
		});
	}, [refs]);
};
//#endregion
//#region src/components/AgentInterface/_shared/detailed-view/DetailedViewPortalTarget.tsx
/**
* Registers a DOM node as the render target for {@link DetailedViewPanel} portals.
*
* Mount exactly one instance in your layout. Renders a `<div>` with
* `display: contents` so it doesn't affect layout flow.
*
* @category Components
*/
const DetailedViewPortalTarget = forwardRef(({ className }, ref) => {
	const { setNode } = useDetailedViewPortalTarget();
	const forwardedRef = useRef(ref);
	forwardedRef.current = ref;
	return /* @__PURE__ */ jsx("div", {
		ref: useCallback((node) => {
			setNode(node);
			const fRef = forwardedRef.current;
			if (typeof fRef === "function") fRef(node);
			else if (fRef) fRef.current = node;
		}, [setNode]),
		className,
		style: { display: "contents" }
	});
});
DetailedViewPortalTarget.displayName = "DetailedViewPortalTarget";
//#endregion
//#region src/components/AgentInterface/_shared/detailed-view/DetailedViewOverlay.tsx
/**
* Shared overlay wrapper for the detailed-view portal target.
* Used by the AgentInterface chat surface.
* Renders an absolute-positioned overlay with slide-in/slide-out animations.
*
* @category Components
*/
const DetailedViewOverlay = forwardRef(({ className }, ref) => {
	const { isDetailedViewActive } = useActiveDetailedView$1();
	const [shouldRender, setShouldRender] = useState(isDetailedViewActive);
	const [isExiting, setIsExiting] = useState(false);
	const internalRef = useRef(null);
	const mergedRef = useMultipleRefs(ref, internalRef);
	useEffect(() => {
		if (isDetailedViewActive) {
			setShouldRender(true);
			setIsExiting(false);
		} else if (shouldRender) setIsExiting(true);
	}, [isDetailedViewActive]);
	const handleAnimationEnd = useCallback((e) => {
		if (e.target !== internalRef.current) return;
		if (isExiting) {
			setShouldRender(false);
			setIsExiting(false);
		}
	}, [isExiting]);
	if (!shouldRender) return null;
	return /* @__PURE__ */ jsx("div", {
		ref: mergedRef,
		className: clsx("openui-detailed-view-overlay", { "openui-detailed-view-overlay--exiting": isExiting }, className),
		onAnimationEnd: handleAnimationEnd,
		children: /* @__PURE__ */ jsx(DetailedViewPortalTarget, {})
	});
});
DetailedViewOverlay.displayName = "DetailedViewOverlay";
//#endregion
//#region src/components/AgentInterface/_shared/detailed-view/DetailedViewPanel.tsx
/** @internal */
var DetailedViewErrorBoundary = class extends Component {
	constructor(props) {
		super(props);
		this.state = { hasError: false };
	}
	static getDerivedStateFromError() {
		return { hasError: true };
	}
	render() {
		if (this.state.hasError) return this.props.fallback ?? null;
		return this.props.children;
	}
};
/** @internal */
const DefaultHeader = ({ title, onClose }) => /* @__PURE__ */ jsxs("div", {
	className: "openui-detailed-view-panel__header",
	children: [/* @__PURE__ */ jsx("span", {
		className: "openui-detailed-view-panel__title",
		children: title
	}), /* @__PURE__ */ jsx(IconButton, {
		variant: "tertiary",
		size: "small",
		icon: /* @__PURE__ */ jsx(X, { size: "1em" }),
		onClick: onClose,
		"aria-label": "Close detailed-view panel"
	})]
});
/**
* Portals detailed-view content into the nearest {@link DetailedViewPortalTarget}.
*
* Renders nothing when the view is inactive or no portal target is mounted.
* Wraps children in an error boundary and applies theme-scoped class names.
*
* Requires `<DetailedViewPortalTarget />` to be mounted in the layout.
*
* @category Components
*/
const DetailedViewPanel = forwardRef(({ viewId, children, title, className, errorFallback, header = true }, ref) => {
	const { isActive, close } = useDetailedView$1(viewId);
	const { node: panelNode } = useDetailedViewPortalTarget();
	const { portalThemeClassName } = useTheme();
	useEffect(() => {
		if (!isActive || panelNode) return;
		const timer = setTimeout(() => {
			console.warn("[OpenUI] DetailedViewPanel: view is active but no render target is mounted. Ensure <DetailedViewPortalTarget /> is rendered in your layout.");
		}, 100);
		return () => clearTimeout(timer);
	}, [isActive, panelNode]);
	if (!isActive || !panelNode) return null;
	const handleClose = () => close();
	let headerContent = null;
	if (header === true) headerContent = /* @__PURE__ */ jsx(DefaultHeader, {
		title: title ?? "Detailed view",
		onClose: handleClose
	});
	else if (header !== false) headerContent = header;
	return createPortal(/* @__PURE__ */ jsxs("div", {
		ref,
		id: `openui-detailed-view-panel-${viewId}`,
		className: clsx("openui-detailed-view-panel", portalThemeClassName, className),
		role: "region",
		"aria-label": title ?? "Detailed view panel",
		children: [headerContent, /* @__PURE__ */ jsx(DetailedViewErrorBoundary, {
			fallback: errorFallback,
			children
		})]
	}), panelNode);
});
DetailedViewPanel.displayName = "DetailedViewPanel";
//#endregion
//#region src/components/_shared/tool-renderer/ToolCallErrorFallback.tsx
/**
* Inline fallback shown when a matched renderer's `parse`/`parser` throws.
* Keeps one bad renderer from blanking the whole thread.
*
* @internal
*/
function ToolCallErrorFallback({ error, toolName }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "openui-tool-call openui-tool-call--error",
		"data-status": "error",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "openui-tool-call__title-row",
			children: [/* @__PURE__ */ jsx("span", {
				className: "openui-tool-call__icon-wrapper",
				children: /* @__PURE__ */ jsx(AlertCircle, {
					size: 14,
					className: "openui-tool-call__icon"
				})
			}), /* @__PURE__ */ jsxs("span", {
				className: "openui-tool-call__name",
				children: [
					"Couldn’t render the ",
					toolName,
					" tool"
				]
			})]
		}), /* @__PURE__ */ jsx("div", {
			className: "openui-tool-call__connector openui-tool-call__connector--last",
			children: /* @__PURE__ */ jsx("div", {
				className: "openui-tool-call__args-block",
				children: /* @__PURE__ */ jsx("pre", {
					className: "openui-tool-code-block__code openui-tool-code-block__code--error",
					children: error
				})
			})
		})]
	});
}
//#endregion
//#region src/components/_shared/tool-renderer/ToolActivityRenderer.tsx
/**
* Runs a matched renderer for one tool activity via the `parser` contract:
* reconstruct the raw envelope from the typed activity (`args` = the raw JSON
* string, `response` = the result or null) so parsers see exactly today's input.
*/
function runRenderer(renderer, activity) {
	return renderer.parser({
		args: activity.toolCall.function.arguments,
		response: activity.result ?? null
	}, { isStreaming: activity.status === "streaming" || activity.status === "executing" });
}
/**
* Renders a matched artifact renderer for a single {@link ToolActivity}.
*
* Lifecycle mirrors the previous `RendererInstance`: run the renderer, register
* the entry in ThreadContext when `meta` is non-null, and render
* `preview(props, controls)` inline + `<DetailedViewPanel>` for the side panel.
* The renderer is wrapped in try/catch — a throw renders an inline fallback
* instead of blanking the thread.
*
* @internal
*/
function ToolActivityRenderer({ renderer, activity, detailedViewPanel: DetailedViewPanel$1 = DetailedViewPanel, fallback = null }) {
	const fallbackId = useId();
	const tcStore = useThreadContextStore();
	const dvStore = useDetailedViewStore();
	const openOnCall = useArtifactAutoOpen();
	const isStreaming = activity.status === "streaming" || activity.status === "executing";
	const { parsed, error } = useMemo(() => {
		try {
			return {
				parsed: runRenderer(renderer, activity),
				error: null
			};
		} catch (e) {
			return {
				parsed: null,
				error: String(e)
			};
		}
	}, [
		renderer,
		activity.id,
		activity.status,
		activity.toolCall.function.arguments,
		activity.result,
		activity.isError
	]);
	const meta = parsed?.meta ?? null;
	const viewId = meta ? artifactViewId(meta.id, meta.version) : fallbackId;
	useEffect(() => {
		if (!meta) return;
		tcStore.getState().registerArtifact({
			...meta,
			type: meta.type ?? renderer.type,
			updatedAt: Date.now()
		});
		return () => tcStore.getState().unregisterArtifact(meta.id, meta.version);
	}, [
		tcStore,
		renderer.type,
		meta?.id,
		meta?.version,
		meta?.heading,
		meta?.type
	]);
	const prevViewIdRef = useRef(viewId);
	useEffect(() => {
		const prev = prevViewIdRef.current;
		if (prev === viewId) return;
		prevViewIdRef.current = viewId;
		const dv = dvStore.getState();
		if (dv.activeDetailedViewId === prev) dv.setActiveDetailedView(viewId);
	}, [viewId, dvStore]);
	useEffect(() => {
		if (!meta) return;
		const dv = dvStore.getState();
		const active = dv.activeDetailedViewId;
		if (!active || active === viewId) return;
		const parsed = parseArtifactViewId(active);
		if (!parsed || parsed.id !== meta.id) return;
		if (meta.version > parsed.version) dv.setActiveDetailedView(viewId);
	}, [
		dvStore,
		viewId,
		meta?.id,
		meta?.version
	]);
	const { isActive, open, close, toggle } = useDetailedView$1(viewId);
	const shown = !error && !activity.isError && parsed !== null;
	useEffect(() => {
		if (shown && isStreaming) openOnCall(viewId);
	}, [
		shown,
		isStreaming,
		viewId,
		openOnCall
	]);
	const isRunning = useThread((s) => s.isRunning);
	const noResult = activity.result == null;
	useEffect(() => {
		const dv = dvStore.getState();
		if (dv.activeDetailedViewId !== fallbackId) return;
		if (!shown || !isRunning && noResult) dv.setActiveDetailedView(null);
	}, [
		shown,
		isRunning,
		noResult,
		dvStore,
		fallbackId
	]);
	if (error) return /* @__PURE__ */ jsx(ToolCallErrorFallback, {
		error,
		toolName: activity.toolName
	});
	if (activity.isError || parsed === null) return /* @__PURE__ */ jsx(Fragment$1, { children: fallback });
	const controls = {
		isActive,
		isStreaming,
		open,
		close,
		toggle
	};
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [renderer.preview(parsed.props, controls), /* @__PURE__ */ jsx(DetailedViewPanel$1, {
		viewId,
		title: meta?.heading ?? renderer.label ?? "Detailed view",
		header: renderer.panelHeader ?? true,
		children: renderer.actual(parsed.props, controls)
	})] });
}
//#endregion
//#region src/components/_shared/tool-renderer/TimelineEntry.tsx
const propsEqual$1 = (a, b) => a.activity.status === b.activity.status && a.activity.toolCall.function.arguments === b.activity.toolCall.function.arguments && a.activity.result === b.activity.result && a.activity.isError === b.activity.isError && a.isLast === b.isLast && a.inProgress === b.inProgress && a.forceDefault === b.forceDefault && a.fallbackToDefault === b.fallbackToDefault && a.detailedViewPanel === b.detailedViewPanel && a.open === b.open && a.onOpenChange === b.onOpenChange;
/**
* Timeline-flavoured sibling of {@link ToolCallEntry}: the same matched-renderer
* **xor** default dispatch, but the default is the timeline-shaped
* {@link TimelineToolCard} (glyph + label row) instead of the chevron card. Used
* both inside `<ToolCallTimeline>` and directly by flat threads that want the
* always-visible timeline rows.
*
* @category Components
*/
const TimelineEntry = memo(function TimelineEntry({ activity, isLast = false, inProgress, detailedViewPanel, forceDefault = false, fallbackToDefault = true, open, onOpenChange }) {
	const renderer = useArtifactRenderer(activity.toolName);
	const defaultCard = /* @__PURE__ */ jsx(TimelineToolCard, {
		activity,
		isLast,
		isRunning: useThread((s) => s.isRunning),
		inProgress,
		open,
		onOpenChange
	});
	if (forceDefault || !renderer) return defaultCard;
	return /* @__PURE__ */ jsx(ToolActivityRenderer, {
		renderer,
		activity,
		detailedViewPanel,
		fallback: fallbackToDefault ? defaultCard : null
	});
}, propsEqual$1);
//#endregion
//#region src/components/ToolCall/ToolCallTimeline.tsx
const stepKey = (step) => step.type === "text" ? `text-${step.id}` : step.activity.id;
/**
* A thinking-text step as a timeline row: brain glyph and label, expanding into
* the prose. Same markup and classes as {@link TimelineToolCard}'s row, so the
* two line up and share styles.
*/
const ThoughtRow = ({ text, live, open, onOpenChange }) => {
	const triggerId = useId();
	const panelId = useId();
	return /* @__PURE__ */ jsxs("div", {
		className: "openui-tool-call openui-tool-call--thought",
		children: [/* @__PURE__ */ jsxs("button", {
			type: "button",
			id: triggerId,
			className: "openui-tool-call__title-row",
			"aria-expanded": open,
			"aria-controls": panelId,
			onClick: () => onOpenChange(!open),
			children: [
				/* @__PURE__ */ jsx("span", {
					className: "openui-tool-call__icon-wrapper",
					children: /* @__PURE__ */ jsx(ThinkingGlyph, {
						...TIMELINE_GLYPH,
						animate: live,
						className: "openui-tool-call__icon"
					})
				}),
				/* @__PURE__ */ jsx("span", {
					className: clsx("openui-tool-call__name", { "openui-tool-call__name--shimmer": live }),
					children: live ? "Thinking" : "Thought it through"
				}),
				/* @__PURE__ */ jsx(ChevronRight, {
					size: 14,
					className: "openui-tool-call__chevron"
				})
			]
		}), open && /* @__PURE__ */ jsx("div", {
			id: panelId,
			role: "region",
			"aria-labelledby": triggerId,
			className: "openui-tool-call__content",
			children: /* @__PURE__ */ jsx(MarkDownRenderer, {
				textMarkdown: text,
				className: "openui-tool-call-timeline__text-step-body"
			})
		})]
	});
};
const TimelineStepRow = ({ step, isLast, live, detailedViewPanel, forceDefault, open, onOpenChange }) => {
	if (step.type === "text") return /* @__PURE__ */ jsx(ThoughtRow, {
		text: step.text,
		live,
		open,
		onOpenChange
	});
	return /* @__PURE__ */ jsx(TimelineEntry, {
		activity: step.activity,
		isLast,
		inProgress: live || void 0,
		detailedViewPanel,
		forceDefault,
		open,
		onOpenChange
	});
};
/**
* What the collapsed header shows for the step in progress: its glyph and label,
* animated for as long as the step holds the header (server-side tools can
* finish before the reveal reaches them, so the status alone isn't enough).
*/
const LiveStepSummary = ({ step }) => {
	const labels = useToolLabels();
	if (step.type === "text") return /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx("span", {
		className: "openui-behind-the-scenes__glyph",
		children: /* @__PURE__ */ jsx(ThinkingGlyph, {
			...TIMELINE_GLYPH,
			animate: true
		})
	}), /* @__PURE__ */ jsx("span", {
		className: "openui-behind-the-scenes__toggle-label openui-behind-the-scenes__toggle-label--shimmer",
		children: "Thinking"
	})] });
	const { activity } = step;
	const Glyph = toolIcon(activity.toolName, activity.status);
	const label = activity.statusMessage ?? toolLabel(activity.status, activity.toolName, labels);
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx("span", {
		className: "openui-behind-the-scenes__glyph",
		children: /* @__PURE__ */ jsx(Glyph, {
			...TIMELINE_GLYPH,
			animate: true
		})
	}), /* @__PURE__ */ jsx("span", {
		className: "openui-behind-the-scenes__toggle-label openui-behind-the-scenes__toggle-label--shimmer",
		children: label
	})] });
};
/**
* The timeline's header in its "Working" state, on its own: the mascot and a
* shimmering label. The thread shows it from the moment a message is sent
* until a tool call or the answer arrives, and it sits exactly where the
* timeline's header will, so the hand-over doesn't move anything.
*/
const TimelineWorkingIndicator = () => /* @__PURE__ */ jsx("div", {
	className: "openui-behind-the-scenes",
	children: /* @__PURE__ */ jsx("div", {
		className: "openui-behind-the-scenes__toggle openui-behind-the-scenes__toggle--static",
		role: "status",
		children: /* @__PURE__ */ jsx("span", {
			className: "openui-behind-the-scenes__ticker",
			children: /* @__PURE__ */ jsxs("span", {
				className: "openui-behind-the-scenes__ticker-item",
				children: [/* @__PURE__ */ jsx("span", {
					className: "openui-behind-the-scenes__glyph",
					children: /* @__PURE__ */ jsx(Mascot, {
						size: 28,
						className: "openui-behind-the-scenes__mascot"
					})
				}), /* @__PURE__ */ jsx("span", {
					className: "openui-behind-the-scenes__toggle-label openui-behind-the-scenes__toggle-label--shimmer",
					children: "Working"
				})]
			})
		})
	})
});
/** Keep in sync with the ticker animation duration in toolCall.scss. */
const TICKER_SLIDE_MS = 320;
/**
* One line of header content. When `itemKey` changes, the previous line slides
* up and out while the new one slides up into place.
*/
const HeaderTicker = ({ itemKey, children }) => {
	const [leaving, setLeaving] = useState(null);
	const last = useRef({
		key: itemKey,
		node: children
	});
	useEffect(() => {
		if (last.current.key === itemKey) return;
		setLeaving(last.current);
		const t = setTimeout(() => setLeaving(null), TICKER_SLIDE_MS);
		return () => clearTimeout(t);
	}, [itemKey]);
	useEffect(() => {
		last.current = {
			key: itemKey,
			node: children
		};
	});
	return /* @__PURE__ */ jsxs("span", {
		className: "openui-behind-the-scenes__ticker",
		children: [leaving && /* @__PURE__ */ jsx("span", {
			className: "openui-behind-the-scenes__ticker-item openui-behind-the-scenes__ticker-item--out",
			"aria-hidden": "true",
			children: leaving.node
		}, `out-${leaving.key}`), /* @__PURE__ */ jsx("span", {
			className: clsx("openui-behind-the-scenes__ticker-item", { "openui-behind-the-scenes__ticker-item--in": leaving }),
			children
		}, itemKey)]
	});
};
const REVEAL_INTERVAL = 1e3;
const NO_FADE = {
	top: false,
	bottom: false
};
const OVERFLOW_SLACK = 8;
const EDGE_SLACK = 4;
/** Visually hidden but available to screen readers. */
const VISUALLY_HIDDEN = {
	position: "absolute",
	width: 1,
	height: 1,
	overflow: "hidden",
	clipPath: "inset(50%)",
	whiteSpace: "nowrap",
	border: 0,
	padding: 0,
	margin: -1
};
/**
* The "Working / Behind the scenes" timeline, driven by {@link ToolActivity}[]
* from `useToolActivities`.
*
* - **Header.** Collapsed while a run is live, it shows the step in progress
*   (its animated glyph and label), and each new step slides the previous one
*   up and out. Otherwise it shows the mascot with "Working" or "Behind the
*   scenes".
* - **List.** Expanding shows every revealed step as rows in one card. One row
*   is open at a time.
*
* Steps are revealed one by one at a readable pace, the run counts as live
* across the tool-result → first-token gap (`awaitingResponse`), and "running"
* is read from each activity's status rather than an `isThinking` prop.
*
* (Animations are CSS-only — framer-motion is intentionally not a dependency.)
*
* @category Components
*/
function ToolCallTimeline({ activities, steps, isLast = false, detailedViewPanel, forceDefault = false, awaitingResponse = false }) {
	const displaySteps = steps ?? activities.map((activity) => ({
		type: "activity",
		activity
	}));
	const isThreadRunning = useThread((s) => s.isRunning);
	const labels = useToolLabels();
	const thinking = isThreadRunning && isLast && activities.length > 0 && (isToolRunning(activities[activities.length - 1].status) || awaitingResponse);
	const [expanded, setExpanded] = useState(false);
	const [openStep, setOpenStep] = useState(null);
	const [revealedCount, setRevealedCount] = useState(() => isLast ? 1 : Math.max(displaySteps.length, 1));
	const prevThinking = useRef(thinking);
	useEffect(() => {
		if (!prevThinking.current && thinking) {
			setRevealedCount(1);
			setExpanded(false);
			setOpenStep(null);
			followRef.current = true;
		} else if (prevThinking.current && !thinking) setRevealedCount(displaySteps.length);
		prevThinking.current = thinking;
	}, [thinking, displaySteps.length]);
	const itemsRef = useRef(null);
	const followRef = useRef(true);
	const distanceFromBottom = (el) => el.scrollHeight - el.scrollTop - el.clientHeight;
	const [fade, setFade] = useState(NO_FADE);
	const measureEdges = useCallback(() => {
		const el = itemsRef.current;
		const next = el && el.scrollHeight - el.clientHeight > OVERFLOW_SLACK ? {
			top: el.scrollTop > EDGE_SLACK,
			bottom: distanceFromBottom(el) > EDGE_SLACK
		} : NO_FADE;
		setFade((prev) => prev.top === next.top && prev.bottom === next.bottom ? prev : next);
	}, []);
	const observerRef = useRef(null);
	const attachItems = useCallback((el) => {
		itemsRef.current = el;
		observerRef.current?.disconnect();
		observerRef.current = null;
		if (!el || typeof ResizeObserver === "undefined") return;
		const observer = new ResizeObserver(() => measureEdges());
		observer.observe(el);
		observerRef.current = observer;
	}, [measureEdges]);
	useEffect(() => () => observerRef.current?.disconnect(), []);
	useLayoutEffect(() => {
		measureEdges();
	});
	const handleItemsScroll = useCallback(() => {
		const el = itemsRef.current;
		if (el && distanceFromBottom(el) < 24) followRef.current = true;
		measureEdges();
	}, [measureEdges]);
	const handleItemsWheel = useCallback((e) => {
		if (e.deltaY < 0) followRef.current = false;
	}, []);
	const handleItemsTouchMove = useCallback(() => {
		const el = itemsRef.current;
		if (el && distanceFromBottom(el) >= 24) followRef.current = false;
	}, []);
	useLayoutEffect(() => {
		if (!thinking || !expanded || !followRef.current) return;
		const el = itemsRef.current;
		if (!el || distanceFromBottom(el) < 1) return;
		const reduceMotion = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
		el.scrollTo({
			top: el.scrollHeight,
			behavior: reduceMotion ? "auto" : "smooth"
		});
	});
	const revealingStep = displaySteps[revealedCount - 1];
	const currentReady = !revealingStep || revealingStep.type === "text" ? true : revealingStep.activity.status !== "streaming";
	useEffect(() => {
		if (isLast && revealedCount < displaySteps.length && currentReady) {
			const t = setTimeout(() => setRevealedCount((c) => c + 1), REVEAL_INTERVAL);
			return () => clearTimeout(t);
		}
	}, [
		isLast,
		displaySteps.length,
		revealedCount,
		currentReady
	]);
	useEffect(() => {
		if (!isThreadRunning && revealedCount < displaySteps.length) setRevealedCount(displaySteps.length);
	}, [
		isThreadRunning,
		revealedCount,
		displaySteps.length
	]);
	if (activities.length === 0 || displaySteps.length === 0) return null;
	const revealing = revealedCount < displaySteps.length;
	const working = thinking || revealing;
	const current = displaySteps[Math.min(revealedCount - 1, displaySteps.length - 1)];
	const liveStep = working && !expanded ? current : null;
	const liveLabel = current.type === "text" ? current.text : current.activity.statusMessage ?? toolLabel(current.activity.status, current.activity.toolName, labels);
	const failedCount = working ? 0 : activities.filter((a) => a.status === "error").length;
	const toggleLabel = working ? "Working" : failedCount > 0 ? `Behind the scenes · ${failedCount} failed` : "Behind the scenes";
	return /* @__PURE__ */ jsxs("div", {
		className: clsx("openui-behind-the-scenes", {
			"openui-behind-the-scenes--working": working,
			"openui-behind-the-scenes--settled": !working
		}),
		children: [
			/* @__PURE__ */ jsx("div", {
				role: "status",
				"aria-live": "polite",
				style: VISUALLY_HIDDEN,
				children: liveLabel
			}),
			/* @__PURE__ */ jsxs("button", {
				className: "openui-behind-the-scenes__toggle",
				type: "button",
				"aria-expanded": expanded,
				onClick: () => setExpanded((open) => !open),
				children: [/* @__PURE__ */ jsx(HeaderTicker, {
					itemKey: liveStep ? stepKey(liveStep) : "summary",
					children: liveStep ? /* @__PURE__ */ jsx(LiveStepSummary, { step: liveStep }) : /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx("span", {
						className: "openui-behind-the-scenes__glyph",
						children: /* @__PURE__ */ jsx(Mascot, {
							size: 28,
							className: "openui-behind-the-scenes__mascot"
						})
					}), /* @__PURE__ */ jsx("span", {
						className: clsx("openui-behind-the-scenes__toggle-label", { "openui-behind-the-scenes__toggle-label--shimmer": working }),
						children: toggleLabel
					})] })
				}), /* @__PURE__ */ jsx(ChevronRight, {
					size: 16,
					className: "openui-behind-the-scenes__toggle-icon"
				})]
			}),
			/* @__PURE__ */ jsx("div", {
				className: clsx("openui-behind-the-scenes__collapse", { "openui-behind-the-scenes__collapse--open": expanded }),
				inert: !expanded,
				children: /* @__PURE__ */ jsx("div", {
					className: "openui-behind-the-scenes__collapse-inner",
					children: /* @__PURE__ */ jsx("div", {
						className: clsx("openui-behind-the-scenes__items", {
							"openui-behind-the-scenes__items--fade-top": fade.top,
							"openui-behind-the-scenes__items--fade-bottom": fade.bottom
						}),
						ref: attachItems,
						onScroll: handleItemsScroll,
						onWheel: handleItemsWheel,
						onTouchMove: handleItemsTouchMove,
						children: displaySteps.slice(0, revealedCount).map((step, idx) => {
							const key = stepKey(step);
							const newest = idx === revealedCount - 1;
							return /* @__PURE__ */ jsx("div", {
								className: "openui-behind-the-scenes__item",
								children: /* @__PURE__ */ jsx(TimelineStepRow, {
									step,
									isLast: isLast && newest,
									live: working && newest,
									detailedViewPanel,
									forceDefault,
									open: openStep === key,
									onOpenChange: (open) => setOpenStep(open ? key : null)
								})
							}, key);
						})
					})
				})
			})
		]
	});
}
//#endregion
//#region src/components/_shared/tool-renderer/ToolCallEntry.tsx
const propsEqual = (a, b) => a.activity.status === b.activity.status && a.activity.toolCall.function.arguments === b.activity.toolCall.function.arguments && a.activity.result === b.activity.result && a.activity.isError === b.activity.isError && a.isLast === b.isLast && a.detailedViewPanel === b.detailedViewPanel;
/**
* Renders one tool call: a matched artifact renderer (exact → RegExp → `"*"`)
* **xor** the batteries-included {@link DefaultToolCard} — never both. The
* single render path that replaces the copy-pasted call-card + result-renderer
* blocks across the thread components. Memoized so it only re-renders when the
* activity actually changes.
*
* @category Components
*/
const ToolCallEntry = memo(function ToolCallEntry({ activity, isLast = false, detailedViewPanel }) {
	const renderer = useArtifactRenderer(activity.toolName);
	const defaultCard = /* @__PURE__ */ jsx(DefaultToolCard, {
		activity,
		isLast,
		isRunning: useThread((s) => s.isRunning)
	});
	if (!renderer) return defaultCard;
	return /* @__PURE__ */ jsx(ToolActivityRenderer, {
		renderer,
		activity,
		detailedViewPanel,
		fallback: defaultCard
	});
}, propsEqual);
//#endregion
//#region src/components/_shared/tool-renderer/ToolMessageRenderer.tsx
/**
* Dispatches a tool call to a matching renderer, else renders `fallback`.
*
* @deprecated Prefer `useToolActivities` + `<ToolCallEntry>` / `<ToolCallTimeline>`,
* which pair calls↔results by id, carry real status, and render the matched
* renderer xor the default card. This wrapper now builds a single
* {@link ToolActivity} from `toolCall`/`toolMessage` and delegates to
* {@link ToolActivityRenderer}, so existing imports keep working.
*
* @category Components
*/
const ToolMessageRenderer = ({ toolMessage, toolCall, fallback, detailedViewPanel }) => {
	const renderer = useArtifactRenderer(toolCall.function.name);
	if (!renderer) return /* @__PURE__ */ jsx(Fragment$1, { children: fallback });
	const [activity] = pairToolActivity$1({
		id: `__tool_message_renderer__${toolCall.id}`,
		role: "assistant",
		content: "",
		toolCalls: [toolCall]
	}, toolMessage ? [toolMessage] : []);
	if (!activity) return /* @__PURE__ */ jsx(Fragment$1, { children: fallback });
	return /* @__PURE__ */ jsx(ToolActivityRenderer, {
		renderer,
		activity,
		detailedViewPanel
	});
};
//#endregion
//#region src/components/Callout/Callout.tsx
const variantMap$6 = {
	info: "openui-callout-info",
	danger: "openui-callout-danger",
	warning: "openui-callout-warning",
	success: "openui-callout-success",
	neutral: "openui-callout-neutral"
};
const Callout = React.forwardRef((props, ref) => {
	const { className, variant = "neutral", title, description, duration, style, ...rest } = props;
	const dismissStyle = duration ? {
		...style,
		"--callout-duration": `${duration}ms`
	} : style;
	return /* @__PURE__ */ jsxs("div", {
		ref,
		className: clsx("openui-callout", variantMap$6[variant], duration && "openui-callout-autodismiss", className),
		style: dismissStyle,
		...rest,
		children: [title && /* @__PURE__ */ jsx("span", {
			className: "openui-callout-title",
			children: title
		}), description && /* @__PURE__ */ jsx("span", {
			className: "openui-callout-description",
			children: description
		})]
	});
});
//#endregion
//#region src/components/AgentInterface/components/ScrollToLatest.tsx
const SHOW_BELOW_PX = 96;
const HIDE_BELOW_PX = 24;
/**
* Bottom of the last message's rendered CONTENT, in viewport coordinates.
* The user-message-anchor spacer inflates the last message's own box, so
* measure its children instead.
*/
function lastContent(scroller) {
	const last = scroller.querySelector(".openui-agent-thread-messages")?.lastElementChild;
	if (!last) return null;
	const children = Array.from(last.children);
	if (children.length === 0) return {
		el: last,
		bottom: last.getBoundingClientRect().bottom
	};
	let el = children[0];
	let bottom = last.getBoundingClientRect().top;
	for (const child of children) {
		const r = child.getBoundingClientRect();
		if (r.bottom > bottom) {
			bottom = r.bottom;
			el = child;
		}
	}
	return {
		el,
		bottom
	};
}
/** Down-arrow above the composer, shown only when content sits below the fold. */
const ScrollToLatest = ({ scrollRef }) => {
	const [belowFold, setBelowFold] = useState(false);
	const measure = useCallback(() => {
		const el = scrollRef.current;
		if (!el) return;
		const content = lastContent(el);
		if (!content) {
			setBelowFold(false);
			return;
		}
		const delta = content.bottom - el.getBoundingClientRect().bottom;
		setBelowFold((prev) => prev ? delta > HIDE_BELOW_PX : delta > SHOW_BELOW_PX);
	}, [scrollRef]);
	useEffect(() => {
		const el = scrollRef.current;
		if (!el) return;
		measure();
		el.addEventListener("scroll", measure, { passive: true });
		return () => el.removeEventListener("scroll", measure);
	}, [scrollRef, measure]);
	useEffect(() => {
		const el = scrollRef.current;
		measure();
		if (!el || typeof ResizeObserver === "undefined") return;
		const ro = new ResizeObserver(measure);
		ro.observe(el);
		const content = el.firstElementChild;
		if (content) ro.observe(content);
		return () => ro.disconnect();
	}, [measure, scrollRef]);
	const jump = useCallback(() => {
		const el = scrollRef.current;
		if (!el) return;
		const content = lastContent(el);
		if (!content) return;
		content.el.scrollIntoView({
			block: "end",
			behavior: "smooth"
		});
	}, [scrollRef]);
	if (!belowFold) return null;
	return /* @__PURE__ */ jsx("button", {
		type: "button",
		className: "openui-agent-thread-scroll-latest",
		onClick: jump,
		"aria-label": "Scroll to latest message",
		children: /* @__PURE__ */ jsxs("svg", {
			className: "openui-agent-thread-scroll-latest__arrow",
			width: "16",
			height: "16",
			viewBox: "0 0 24 24",
			fill: "none",
			stroke: "currentColor",
			strokeWidth: "2",
			strokeLinecap: "round",
			strokeLinejoin: "round",
			"aria-hidden": true,
			children: [/* @__PURE__ */ jsx("path", { d: "M12 5v14" }), /* @__PURE__ */ jsx("path", { d: "m19 12-7 7-7-7" })]
		})
	});
};
//#endregion
//#region src/components/AgentInterface/ResizableSeparator.tsx
const KEYBOARD_STEP = 16;
const KEYBOARD_STEP_LARGE = 64;
/**
* A draggable, keyboard-operable vertical separator for resizing panels.
* Used between chat and detailed-view panels in desktop mode.
*
* Implements the WAI-ARIA window-splitter pattern: focusable, `role="separator"`,
* Left/Right (Shift for larger steps) to resize, Home/End to snap to min/max.
*/
const ResizableSeparator = ({ onResize, onResizeStep, onDragStart, onDragEnd, getAriaValues, controlsId, ariaLabel = "Resize panel", className }) => {
	const isDraggingRef = useRef(false);
	const onResizeRef = useRef(onResize);
	const onDragStartRef = useRef(onDragStart);
	const onDragEndRef = useRef(onDragEnd);
	const [aria, setAria] = useState(null);
	const syncAria = () => setAria(getAriaValues());
	const syncAriaRef = useRef(syncAria);
	syncAriaRef.current = syncAria;
	useEffect(() => {
		onResizeRef.current = onResize;
		onDragStartRef.current = onDragStart;
		onDragEndRef.current = onDragEnd;
	}, [
		onResize,
		onDragStart,
		onDragEnd
	]);
	useEffect(() => {
		syncAriaRef.current();
	}, []);
	useEffect(() => {
		const handleMouseMove = (e) => {
			if (isDraggingRef.current) {
				e.preventDefault();
				onResizeRef.current(e.clientX);
			}
		};
		const handleMouseUp = () => {
			if (isDraggingRef.current) {
				isDraggingRef.current = false;
				onDragEndRef.current();
				document.body.style.cursor = "";
				document.body.style.userSelect = "";
				syncAriaRef.current();
			}
		};
		document.addEventListener("mousemove", handleMouseMove);
		document.addEventListener("mouseup", handleMouseUp);
		return () => {
			document.removeEventListener("mousemove", handleMouseMove);
			document.removeEventListener("mouseup", handleMouseUp);
		};
	}, []);
	const handleMouseDown = () => {
		isDraggingRef.current = true;
		onDragStartRef.current();
		document.body.style.cursor = "col-resize";
		document.body.style.userSelect = "none";
	};
	const handleKeyDown = (e) => {
		let delta = null;
		switch (e.key) {
			case "ArrowLeft":
				delta = -(e.shiftKey ? KEYBOARD_STEP_LARGE : KEYBOARD_STEP);
				break;
			case "ArrowRight":
				delta = e.shiftKey ? KEYBOARD_STEP_LARGE : KEYBOARD_STEP;
				break;
			case "Home":
				delta = -Infinity;
				break;
			case "End":
				delta = Infinity;
				break;
			default: return;
		}
		e.preventDefault();
		onResizeStep(delta);
		syncAria();
	};
	return /* @__PURE__ */ jsx("div", {
		role: "separator",
		"aria-orientation": "vertical",
		"aria-label": ariaLabel,
		"aria-controls": controlsId,
		"aria-valuenow": aria?.now,
		"aria-valuemin": aria?.min,
		"aria-valuemax": aria?.max,
		"aria-valuetext": aria ? `${aria.now}%` : void 0,
		tabIndex: 0,
		className: clsx("openui-agent-resizable-separator", className),
		onMouseDown: handleMouseDown,
		onKeyDown: handleKeyDown,
		onFocus: syncAria,
		children: /* @__PURE__ */ jsx("div", { className: "openui-agent-resizable-separator__handle" })
	});
};
//#endregion
//#region src/components/AgentInterface/useDetailedViewResize.ts
const INITIAL_CHAT_WIDTH = 420;
const MIN_CHAT_WIDTH = 420;
const MAX_CHAT_WIDTH_RATIO = .8;
/**
* Custom hook to manage detailed-view panel resizing logic (desktop only).
* Handles:
* - Chat panel width constraints
* - Resize drag events
* - Sidebar state when detailed view is active/inactive
*/
const useDetailedViewResize = ({ isDetailedViewActive, isMobile, setIsSidebarOpen }) => {
	const [isDragging, setIsDragging] = useState(false);
	const containerRef = useRef(null);
	const chatPanelRef = useRef(null);
	const detailedViewPanelRef = useRef(null);
	const widthRef = useRef(INITIAL_CHAT_WIDTH);
	const wasDetailedViewActiveRef = useRef(false);
	useEffect(() => {
		if (isMobile) return;
		const changed = wasDetailedViewActiveRef.current !== isDetailedViewActive;
		wasDetailedViewActiveRef.current = isDetailedViewActive;
		if (isDetailedViewActive) {
			if (changed) setIsSidebarOpen(false);
			if (chatPanelRef.current) chatPanelRef.current.style.width = `${INITIAL_CHAT_WIDTH}px`;
			widthRef.current = INITIAL_CHAT_WIDTH;
		} else {
			if (changed) setIsSidebarOpen(true);
			if (chatPanelRef.current) chatPanelRef.current.style.width = "100%";
			widthRef.current = INITIAL_CHAT_WIDTH;
		}
	}, [
		isDetailedViewActive,
		isMobile,
		setIsSidebarOpen
	]);
	const setChatWidth = useCallback((width) => {
		if (!chatPanelRef.current) return;
		chatPanelRef.current.style.width = `${width}px`;
		widthRef.current = width;
	}, []);
	const handleResize = useCallback((clientX) => {
		if (!containerRef.current) return;
		const containerRect = containerRef.current.getBoundingClientRect();
		if (containerRect.width <= 0) return;
		const newWidthPx = clientX - containerRect.left;
		const maxWidthPx = containerRect.width * MAX_CHAT_WIDTH_RATIO;
		setChatWidth(Math.min(Math.max(newWidthPx, MIN_CHAT_WIDTH), maxWidthPx));
	}, [setChatWidth]);
	const handleResizeStep = useCallback((deltaPx) => {
		if (!containerRef.current) return;
		const containerWidth = containerRef.current.getBoundingClientRect().width;
		if (containerWidth <= 0) return;
		const maxWidthPx = containerWidth * MAX_CHAT_WIDTH_RATIO;
		setChatWidth(Math.min(Math.max(widthRef.current + deltaPx, MIN_CHAT_WIDTH), maxWidthPx));
	}, [setChatWidth]);
	const getResizeAria = useCallback(() => {
		if (!containerRef.current) return null;
		const containerWidth = containerRef.current.getBoundingClientRect().width;
		if (containerWidth <= 0) return null;
		return {
			now: Math.round(widthRef.current / containerWidth * 100),
			min: Math.round(MIN_CHAT_WIDTH / containerWidth * 100),
			max: Math.round(MAX_CHAT_WIDTH_RATIO * 100)
		};
	}, []);
	return {
		containerRef,
		chatPanelRef,
		detailedViewPanelRef,
		isDragging,
		handleResize,
		handleResizeStep,
		handleDragStart: useCallback(() => {
			setIsDragging(true);
		}, []),
		handleDragEnd: useCallback(() => {
			setIsDragging(false);
		}, []),
		getResizeAria
	};
};
//#endregion
//#region src/components/AgentInterface/UserMessageContent.tsx
const ALLOWED_URL_SCHEMES = ["http:", "https:"];
const ALLOWED_DATA_MIME = /^(?:image|audio|video)\/|^application\/pdf$/i;
const isSafeBase64 = (v) => /^[A-Za-z0-9+/]+={0,2}$/.test(v.replace(/\s/g, ""));
/** Build a vetted `data:` URI, or `""` if the mime/payload isn't allowed. */
function buildDataUri(mimeType, value) {
	if (!mimeType || !ALLOWED_DATA_MIME.test(mimeType)) return "";
	if (!isSafeBase64(value)) return "";
	return `data:${mimeType};base64,${value}`;
}
/** Vet a source URL: allow http(s) + allowlisted `data:`, reject javascript:/etc. */
function sanitizeUrl(raw) {
	const s = raw.trim();
	if (s.startsWith("data:")) {
		const semi = s.indexOf(";");
		const mime = semi > 5 ? s.slice(5, semi) : "";
		return ALLOWED_DATA_MIME.test(mime) ? s : "";
	}
	try {
		return ALLOWED_URL_SCHEMES.includes(new URL(s).protocol) ? s : "";
	} catch {
		return s;
	}
}
/** mimeType → modality, used to route a `binary` part (which has no `type`). */
function modalityFromMime(mime) {
	if (mime.startsWith("image/")) return "image";
	if (mime.startsWith("audio/")) return "audio";
	if (mime.startsWith("video/")) return "video";
	return "file";
}
/** mimeType → short badge label for the file chip. */
function fileBadge(mime) {
	if (!mime) return "FILE";
	if (mime.includes("pdf")) return "PDF";
	if (mime.includes("sheet") || mime.includes("excel")) return "XLS";
	if (mime.includes("presentation") || mime.includes("powerpoint")) return "PPT";
	if (mime.includes("word") || mime.includes("document")) return "DOC";
	if (mime.startsWith("text/")) return "TXT";
	if (mime.startsWith("image/")) return "IMG";
	if (mime.startsWith("audio/")) return "AUD";
	if (mime.startsWith("video/")) return "VID";
	return "FILE";
}
/** Best-effort filename from an optional `metadata` bag (image/audio/video/document). */
function metaFilename(metadata) {
	if (metadata && typeof metadata === "object" && "filename" in metadata) {
		const f = metadata["filename"];
		if (typeof f === "string" && f.length > 0) return f;
	}
}
/** Resolve a media-style `source` ({ type:"data"|"url", value, mimeType }) to a vetted src. */
function resolveSource(source) {
	return source.type === "url" ? sanitizeUrl(source.value) : buildDataUri(source.mimeType, source.value);
}
/** Resolve any `InputContent` part to a render-ready descriptor. */
function resolveInputPart(part) {
	switch (part.type) {
		case "text": return {
			kind: "text",
			src: "",
			text: part.text,
			label: part.text
		};
		case "image":
		case "audio":
		case "video": {
			const filename = metaFilename(part.metadata);
			return {
				kind: part.type,
				src: resolveSource(part.source),
				filename,
				mimeType: part.source.mimeType,
				label: filename ?? `${part.type} attachment`
			};
		}
		case "document": {
			const filename = metaFilename(part.metadata);
			const mimeType = part.source.mimeType;
			return {
				kind: "file",
				src: resolveSource(part.source),
				filename,
				mimeType,
				label: filename ?? mimeType ?? "File"
			};
		}
		case "binary": {
			const { mimeType } = part;
			const src = part.url ? sanitizeUrl(part.url) : part.data ? buildDataUri(mimeType, part.data) : "";
			return {
				kind: modalityFromMime(mimeType),
				src,
				filename: part.filename,
				mimeType,
				label: part.filename ?? mimeType ?? "File"
			};
		}
		default: return {
			kind: "file",
			src: "",
			label: "Unsupported attachment"
		};
	}
}
const FileChip = ({ part, broken = false }) => {
	const name = part.filename ?? part.mimeType ?? "Attachment";
	const body = /* @__PURE__ */ jsxs("span", {
		className: clsx("openui-agent-thread-message-user__chip", { "openui-agent-thread-message-user__chip--broken": broken }),
		children: [/* @__PURE__ */ jsx("span", {
			className: "openui-agent-thread-message-user__chip-badge",
			"aria-hidden": "true",
			children: fileBadge(part.mimeType)
		}), /* @__PURE__ */ jsx("span", {
			className: "openui-agent-thread-message-user__chip-name",
			children: name
		})]
	});
	return part.src ? /* @__PURE__ */ jsx("a", {
		href: part.src,
		download: part.filename ?? "",
		rel: "noreferrer",
		target: "_blank",
		className: "openui-agent-thread-message-user__chip-link",
		"aria-label": `Download ${name}`,
		children: body
	}) : body;
};
const MediaPart = ({ part }) => {
	const [error, setError] = useState(false);
	if (!part.src || error && part.kind !== "file") return /* @__PURE__ */ jsx(FileChip, {
		part,
		broken: Boolean(part.src) && error
	});
	switch (part.kind) {
		case "image": return /* @__PURE__ */ jsx("img", {
			src: part.src,
			alt: part.label,
			loading: "lazy",
			className: "openui-agent-thread-message-user__image",
			onError: () => setError(true)
		});
		case "audio": return /* @__PURE__ */ jsxs("figure", {
			className: "openui-agent-thread-message-user__media",
			children: [/* @__PURE__ */ jsx("audio", {
				controls: true,
				preload: "metadata",
				src: part.src,
				className: "openui-agent-thread-message-user__audio",
				"aria-label": part.label,
				onError: () => setError(true)
			}), part.filename && /* @__PURE__ */ jsx("figcaption", {
				className: "openui-agent-thread-message-user__filename",
				children: part.filename
			})]
		});
		case "video": return /* @__PURE__ */ jsx("video", {
			controls: true,
			preload: "metadata",
			src: part.src,
			className: "openui-agent-thread-message-user__video",
			"aria-label": part.label,
			onError: () => setError(true)
		});
		default: return /* @__PURE__ */ jsx(FileChip, { part });
	}
};
const UserMessageContent = ({ message }) => {
	if (message.role !== "user") return null;
	const content = message.content;
	if (typeof content === "string") {
		const { content: humanText } = readMessage(content);
		return /* @__PURE__ */ jsx(Fragment$1, { children: humanText });
	}
	if (!content?.length) return null;
	return /* @__PURE__ */ jsx(Fragment$1, { children: content.map((part, i) => {
		const resolved = resolveInputPart(part);
		if (resolved.kind === "text") return resolved.text?.trim() ? /* @__PURE__ */ jsx("span", {
			className: "openui-agent-thread-message-user__text",
			children: resolved.text
		}, i) : null;
		return /* @__PURE__ */ jsx(MediaPart, { part: resolved }, i);
	}) });
};
//#endregion
//#region src/components/AgentInterface/components/DesktopWelcomeComposer.tsx
const DesktopWelcomeComposer = ({ className, placeholder = "Ask anything...", value, onChange, drafting, inputRef }) => {
	const internal = useComposerState();
	const isControlled = value !== void 0;
	const textContent = isControlled ? value : internal.textContent;
	const setTextContent = isControlled ? onChange ?? (() => void 0) : internal.setTextContent;
	const processMessage = useThread((s) => s.processMessage);
	const cancelMessage = useThread((s) => s.cancelMessage);
	const isRunning = useThread((s) => s.isRunning);
	const isLoadingMessages = useThread((s) => s.isLoadingMessages);
	const ownRef = useRef(null);
	const textareaRef = inputRef ?? ownRef;
	const selectedThreadId = useThreadList((s) => s.selectedThreadId);
	const { layout } = useLayoutContext();
	useAutoFocus(textareaRef, {
		enabled: layout !== "mobile" && !isLoadingMessages,
		focusKey: selectedThreadId
	});
	const handleSubmit = () => {
		if (!textContent.trim() || isRunning || isLoadingMessages) return;
		processMessage({
			role: "user",
			content: textContent
		});
		setTextContent("");
	};
	useLayoutEffect(() => {
		const input = textareaRef.current;
		if (!input) return;
		input.style.height = "0px";
		input.style.height = `${Math.max(input.scrollHeight, 32)}px`;
	}, [textContent, textareaRef]);
	return /* @__PURE__ */ jsxs("div", {
		className: clsx("openui-agent-desktop-welcome-composer", className),
		"data-drafting": (drafting ?? textContent.length > 0) || void 0,
		children: [/* @__PURE__ */ jsx("textarea", {
			ref: textareaRef,
			value: textContent,
			onChange: (e) => setTextContent(e.target.value),
			className: "openui-agent-desktop-welcome-composer__input",
			placeholder,
			rows: 1,
			onKeyDown: (e) => {
				if (shouldSubmitOnEnter(e)) {
					e.preventDefault();
					handleSubmit();
				}
			}
		}), /* @__PURE__ */ jsx("div", {
			className: "openui-agent-desktop-welcome-composer__action-bar",
			children: /* @__PURE__ */ jsx(IconButton, {
				onClick: isRunning ? cancelMessage : handleSubmit,
				disabled: !textContent.trim() && !isRunning,
				"aria-label": isRunning ? "Cancel" : "Send",
				icon: isRunning ? /* @__PURE__ */ jsx(Square, {
					size: "1em",
					fill: "currentColor"
				}) : /* @__PURE__ */ jsx(ArrowUp, { size: "1em" }),
				size: "small",
				variant: "primary",
				className: "openui-agent-desktop-welcome-composer__submit-button"
			})
		})]
	});
};
//#endregion
//#region src/components/AgentInterface/components/WelcomePrefillChips.tsx
const PrefillTab = ({ label, icon, selected, disabled, onClick }) => /* @__PURE__ */ jsxs("button", {
	type: "button",
	role: "tab",
	"aria-selected": selected,
	className: "openui-agent-prefill-chip",
	disabled,
	onClick,
	children: [icon && /* @__PURE__ */ jsx("span", {
		className: "openui-agent-prefill-chip__icon",
		"aria-hidden": true,
		children: icon
	}), /* @__PURE__ */ jsx("span", {
		className: "openui-agent-prefill-chip__label",
		children: label
	})]
});
/**
* Tab row + starters for the prefill-chips welcome. A leading tab shows the
* default starters; each prompt template is a tab that drops its stem into the
* composer and swaps in its completions, which submit the completed prompt
* (see WelcomeScreen). Free typing hides the row via `visibility` so the
* layout doesn't jump.
*/
const WelcomePrefillChips = ({ chips, starters, starterVariant, draft, selectedChip, onChipClick, onStartersClick, onContextualSelect, disabled, startersLabel = "Getting started", startersIcon = /* @__PURE__ */ jsx(Rocket, { size: 14 }) }) => {
	const isFreeTyping = draft.length > 0 && !selectedChip;
	const contextualVariant = starterVariant === "card" ? "card" : "long";
	return /* @__PURE__ */ jsx("div", {
		className: "openui-agent-welcome-screen__desktop-starters openui-agent-welcome-screen__starters-layers",
		children: /* @__PURE__ */ jsxs("div", {
			className: "openui-agent-welcome-screen__starters-layer",
			"data-hidden": isFreeTyping || void 0,
			"aria-hidden": isFreeTyping || void 0,
			children: [/* @__PURE__ */ jsxs("div", {
				className: "openui-agent-welcome-screen__chip-row",
				role: "tablist",
				children: [starters.length > 0 && /* @__PURE__ */ jsx(PrefillTab, {
					label: startersLabel,
					icon: startersIcon,
					selected: !selectedChip,
					disabled,
					onClick: onStartersClick
				}), chips.map((chip, index) => /* @__PURE__ */ jsx(PrefillTab, {
					label: chip.displayText,
					icon: chip.icon,
					selected: selectedChip === chip,
					disabled,
					onClick: () => onChipClick(chip)
				}, `${chip.displayText}-${index}`))]
			}), selectedChip ? /* @__PURE__ */ jsx(ConversationStarter, {
				starters: selectedChip.completions,
				variant: contextualVariant,
				onSelect: onContextualSelect
			}) : /* @__PURE__ */ jsx(ConversationStarter, {
				starters,
				variant: starterVariant
			})]
		})
	});
};
//#endregion
//#region src/components/AgentInterface/Thread.tsx
const ThreadContainer = ({ children, className }) => {
	const { layout } = useLayoutContext();
	const isMobile = layout === "mobile";
	const { isDetailedViewActive } = useActiveDetailedView$1();
	const { setIsSidebarOpen } = useAgentInterfaceStore((state) => ({ setIsSidebarOpen: state.setIsSidebarOpen }));
	const isLoadingMessages = useThread((s) => s.isLoadingMessages);
	const { containerRef, chatPanelRef, detailedViewPanelRef, isDragging, handleResize, handleResizeStep, handleDragStart, handleDragEnd, getResizeAria } = useDetailedViewResize({
		isDetailedViewActive,
		isMobile,
		setIsSidebarOpen
	});
	const chatPanelId = useId();
	const detailPanelId = useId();
	return /* @__PURE__ */ jsxs("div", {
		className: clsx("openui-agent-thread-container", className, { "openui-agent-thread-container--detailed-view-active": isDetailedViewActive }),
		children: [isLoadingMessages && /* @__PURE__ */ jsx(AmbientLoader, {
			className: "openui-agent-thread-container__loading",
			label: "Loading conversation…"
		}), /* @__PURE__ */ jsxs("div", {
			className: "openui-agent-thread-wrapper",
			ref: containerRef,
			style: { visibility: isLoadingMessages ? "hidden" : void 0 },
			children: [/* @__PURE__ */ jsxs("div", {
				ref: chatPanelRef,
				id: chatPanelId,
				className: clsx("openui-agent-thread-chat-panel", { "openui-agent-thread-chat-panel--animating": !isDragging }),
				children: [children, isMobile && /* @__PURE__ */ jsx(DetailedViewOverlay, {})]
			}), !isMobile && isDetailedViewActive && /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(ResizableSeparator, {
				onResize: handleResize,
				onResizeStep: handleResizeStep,
				onDragStart: handleDragStart,
				onDragEnd: handleDragEnd,
				getAriaValues: getResizeAria,
				controlsId: `${chatPanelId} ${detailPanelId}`,
				ariaLabel: "Resize chat panel"
			}), /* @__PURE__ */ jsx("div", {
				ref: detailedViewPanelRef,
				id: detailPanelId,
				className: clsx("openui-agent-thread-detailed-view-panel", { "openui-agent-thread-detailed-view-panel--animating": !isDragging }),
				children: /* @__PURE__ */ jsx(DetailedViewPortalTarget, {})
			})] })]
		})]
	});
};
const ScrollArea = ({ children, className, scrollVariant = "user-message-anchor", userMessageSelector = ".openui-agent-thread-message-user, .openui-shell-thread-message-user", scrollOnLoad = true }) => {
	const ref = useRef(null);
	const messages = useThread((s) => s.messages);
	const isRunning = useThread((s) => s.isRunning);
	const isLoadingMessages = useThread((s) => s.isLoadingMessages);
	useScrollToBottom({
		ref,
		lastMessage: messages[messages.length - 1] || { id: "" },
		scrollVariant,
		userMessageSelector,
		isRunning,
		isLoadingMessages,
		scrollOnLoad
	});
	return /* @__PURE__ */ jsxs("div", {
		className: "openui-agent-thread-scroll-container",
		children: [/* @__PURE__ */ jsx("div", {
			ref,
			className: clsx("openui-agent-thread-scroll-area", { "openui-agent-thread-scroll-area--user-message-anchor": scrollVariant === "user-message-anchor" }, className),
			children
		}), /* @__PURE__ */ jsx(ScrollToLatest, { scrollRef: ref })]
	});
};
const AssistantMessageContainer = ({ children, className }) => {
	return /* @__PURE__ */ jsx("div", {
		className: clsx("openui-agent-thread-message-assistant", className),
		children: /* @__PURE__ */ jsx("div", {
			className: "openui-agent-thread-message-assistant__content",
			children
		})
	});
};
const UserMessageContainer = ({ children, className }) => {
	return /* @__PURE__ */ jsx("div", {
		className: clsx("openui-agent-thread-message-user", className),
		children: /* @__PURE__ */ jsx("div", {
			className: "openui-agent-thread-message-user__content",
			children
		})
	});
};
const AssistantMessageContent = ({ message, allMessages, isLast }) => {
	const activities = useToolActivities$1(message, allMessages);
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [message.content && /* @__PURE__ */ jsx(MarkDownRenderer, {
		textMarkdown: message.content,
		className: "openui-agent-thread-message-assistant__text"
	}), activities.map((activity, idx) => /* @__PURE__ */ jsx(TimelineEntry, {
		activity,
		isLast: isLast && idx === activities.length - 1,
		detailedViewPanel: DetailedViewPanel
	}, activity.id))] });
};
const RenderMessage = memo(({ message, className, allMessages, assistantMessage: CustomAssistantMessage, userMessage: CustomUserMessage, isStreaming, isLast }) => {
	if (message.role === "tool") return null;
	if (message.role === "assistant") {
		if (CustomAssistantMessage) return /* @__PURE__ */ jsx(CustomAssistantMessage, {
			message,
			isStreaming
		});
		return /* @__PURE__ */ jsx(AssistantMessageContainer, {
			className,
			children: /* @__PURE__ */ jsx(AssistantMessageContent, {
				message,
				allMessages,
				isLast
			})
		});
	}
	if (message.role === "user") {
		if (CustomUserMessage) return /* @__PURE__ */ jsx(CustomUserMessage, { message });
		return /* @__PURE__ */ jsx(UserMessageContainer, {
			className,
			children: /* @__PURE__ */ jsx(UserMessageContent, { message })
		});
	}
	return null;
});
const MessageLoading = () => {
	return /* @__PURE__ */ jsx("div", {
		className: "openui-agent-thread-message-loading",
		children: /* @__PURE__ */ jsx(TimelineWorkingIndicator, {})
	});
};
const ThreadError = () => {
	const threadError = useThread((s) => s.threadError);
	if (!threadError) return null;
	return /* @__PURE__ */ jsx("div", {
		className: "openui-agent-thread-error",
		children: /* @__PURE__ */ jsx(Callout, {
			variant: "danger",
			title: "Something went wrong",
			description: threadError.message || "An unexpected error occurred. Please try again."
		})
	});
};
/**
* Groups a message list into turns: a run of consecutive assistant/tool
* messages becomes ONE group; every other message (user, system, …) stands alone.
* `startIndex` is the group's position in the original list.
*/
function groupIntoTurns(messages) {
	const groups = [];
	let current = null;
	messages.forEach((message, i) => {
		if (message.role === "assistant" || message.role === "tool") {
			if (!current) {
				current = {
					messages: [],
					startIndex: i
				};
				groups.push(current);
			}
			current.messages.push(message);
		} else {
			current = null;
			groups.push({
				messages: [message],
				startIndex: i
			});
		}
	});
	return groups;
}
/**
* A whole turn as one unit. Owned here rather than per-message
* so the tray is a single element keyed by the turn's first segment ({@link Messages})
*/
const InterleavedTurn = ({ segments, allMessages, assistantMessage: CustomAssistantMessage, toolCallTimeline: CustomToolCallTimeline, className, isRunning, lastAssistantId }) => {
	const activeSegments = useMemo(() => {
		const withBody = segments.filter((s) => (s.content?.length ?? 0) > 0 || (s.toolCalls?.length ?? 0) > 0);
		return withBody.length > 0 ? withBody : segments;
	}, [segments]);
	const last = activeSegments[activeSegments.length - 1];
	const turnLive = isRunning && lastAssistantId === last.id;
	const turnActivities = useToolActivities$1(useMemo(() => ({
		...activeSegments[0],
		toolCalls: activeSegments.flatMap((s) => s.toolCalls ?? [])
	}), [activeSegments]), allMessages);
	const lastContent = readMessage(last.content ?? "", turnLive).content;
	const answer = !turnLive || hasLangSyntax(lastContent) ? last : null;
	const answerMessage = useMemo(() => answer ? {
		...answer,
		toolCalls: []
	} : null, [answer]);
	const steps = useMemo(() => {
		const byCallId = new Map(turnActivities.map((a) => [a.toolCall.id, a]));
		const rows = [];
		const claimed = /* @__PURE__ */ new Set();
		for (const seg of activeSegments) {
			if (seg.id !== answer?.id) {
				const prose = readMessage(seg.content ?? "", turnLive && seg === last).content;
				if (prose) rows.push({
					type: "text",
					id: seg.id,
					text: prose
				});
			}
			for (const tc of seg.toolCalls ?? []) {
				const activity = byCallId.get(tc.id);
				if (activity) {
					rows.push({
						type: "activity",
						activity
					});
					claimed.add(tc.id);
				}
			}
		}
		for (const activity of turnActivities) if (!claimed.has(activity.toolCall.id)) rows.push({
			type: "activity",
			activity
		});
		return rows;
	}, [
		activeSegments,
		turnActivities,
		answer?.id,
		turnLive,
		last
	]);
	const matched = getMatchedRendererActivities(useArtifactRendererRegistry(), turnActivities);
	const answerStarted = !!answer && lastContent.length > 0;
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [
		turnActivities.length > 0 && (CustomToolCallTimeline ? /* @__PURE__ */ jsx(CustomToolCallTimeline, {
			activities: turnActivities,
			steps,
			isLast: turnLive,
			awaitingResponse: turnLive && !answerStarted
		}) : /* @__PURE__ */ jsx(ToolCallTimeline, {
			activities: turnActivities,
			steps,
			isLast: turnLive,
			forceDefault: true,
			awaitingResponse: turnLive && !answerStarted
		})),
		matched.map((activity) => /* @__PURE__ */ jsx(TimelineEntry, {
			activity,
			isLast: turnLive,
			fallbackToDefault: false
		}, activity.id)),
		answer && answerMessage && /* @__PURE__ */ jsx(MessageProvider, {
			message: answerMessage,
			children: CustomAssistantMessage ? /* @__PURE__ */ jsx(CustomAssistantMessage, {
				message: answerMessage,
				isStreaming: isRunning && lastAssistantId === answer.id
			}) : /* @__PURE__ */ jsx(AssistantMessageContainer, {
				className,
				children: /* @__PURE__ */ jsx(AssistantMessageContent, {
					message: answerMessage,
					allMessages,
					isLast: isRunning && lastAssistantId === answer.id
				})
			})
		}, answer.id)
	] });
};
/** Renders one turn (a group from {@link groupIntoTurns}). */
const RenderGroup = ({ group, allMessages, assistantMessage: CustomAssistantMessage, toolCallTimeline, userMessage, className, isRunning, lastAssistantId }) => {
	const assistants = group.filter((m) => m.role === "assistant");
	const message = group[0];
	return assistants.length > 0 ? /* @__PURE__ */ jsx(InterleavedTurn, {
		segments: assistants,
		allMessages,
		assistantMessage: CustomAssistantMessage,
		toolCallTimeline,
		className,
		isRunning,
		lastAssistantId
	}) : /* @__PURE__ */ jsx(MessageProvider, {
		message,
		children: /* @__PURE__ */ jsx(RenderMessage, {
			message,
			allMessages,
			assistantMessage: CustomAssistantMessage,
			userMessage,
			isStreaming: isRunning && message.id === lastAssistantId,
			isLast: message.id === lastAssistantId,
			className
		})
	}, message.id);
};
/**
* Lifts a freshly sent user message up from the composer into its place in the
* thread. Runs on the bubble's DOM node (no wrapper), so custom `UserMessage`
* renderers animate too and the scroll anchor's sibling checks stay intact.
* History loads and thread switches never animate; reduced motion skips it.
*/
const USER_MESSAGE_SELECTOR = ".openui-agent-thread-message-user, .openui-shell-thread-message-user";
const SEND_ANIMATION_MAX_OFFSET = 48;
function useUserMessageSendAnimation(containerRef, messages, isRunning) {
	const lastMessage = messages[messages.length - 1];
	const sentId = isRunning && lastMessage?.role === "user" ? lastMessage.id : null;
	const animatedId = useRef(null);
	useLayoutEffect(() => {
		if (!sentId || animatedId.current === sentId) return;
		animatedId.current = sentId;
		const container = containerRef.current;
		const bubble = Array.from(container?.querySelectorAll(USER_MESSAGE_SELECTOR) ?? []).pop();
		const composer = container?.closest(".openui-agent-thread-chat-panel")?.querySelector(".openui-agent-thread-composer__input-wrapper");
		if (!bubble || !composer || typeof bubble.animate !== "function") return;
		if (safeMatchMedia("(prefers-reduced-motion: reduce)")?.matches) return;
		bubble.style.opacity = "0";
		let frame = requestAnimationFrame(() => {
			frame = requestAnimationFrame(() => {
				bubble.style.opacity = "";
				const distance = composer.getBoundingClientRect().top - bubble.getBoundingClientRect().top;
				const offset = Math.min(Math.max(distance, 0), SEND_ANIMATION_MAX_OFFSET);
				bubble.animate([
					{
						transform: `translateY(${offset}px) scale(0.96)`,
						opacity: 0
					},
					{
						opacity: 1,
						offset: .3
					},
					{
						transform: "none",
						opacity: 1
					}
				], {
					duration: 360,
					easing: "cubic-bezier(0.22, 1, 0.36, 1)"
				});
			});
		});
		return () => {
			cancelAnimationFrame(frame);
			bubble.style.opacity = "";
		};
	}, [sentId, containerRef]);
}
/**
* Flags user bubbles whose text wraps (`data-multiline`) so they can take
* roomier vertical padding while a single line stays a compact pill. Works on
* the DOM so the default and GenUI user renderers are both covered.
*/
const USER_BUBBLE_CONTENT_SELECTOR = ".openui-agent-thread-message-user__content, .openui-shell-thread-message-user__content";
function useMultilineUserBubbles(containerRef, messages) {
	useLayoutEffect(() => {
		const container = containerRef.current;
		if (!container || typeof ResizeObserver === "undefined") return;
		const update = (bubble) => {
			const style = getComputedStyle(bubble);
			const lineHeight = Number.parseFloat(style.lineHeight) || 0;
			const textHeight = bubble.clientHeight - Number.parseFloat(style.paddingTop) - Number.parseFloat(style.paddingBottom);
			bubble.toggleAttribute("data-multiline", lineHeight > 0 && textHeight > lineHeight * 1.5);
		};
		const observer = new ResizeObserver((entries) => {
			entries.forEach((entry) => update(entry.target));
		});
		container.querySelectorAll(USER_BUBBLE_CONTENT_SELECTOR).forEach((bubble) => {
			update(bubble);
			observer.observe(bubble);
		});
		return () => observer.disconnect();
	}, [containerRef, messages]);
}
const Messages = ({ className, loader, assistantMessage, userMessage, toolCallTimeline }) => {
	const messages = useThread((s) => s.messages);
	const isRunning = useThread((s) => s.isRunning);
	const threadError = useThread((s) => s.threadError);
	const groups = useMemo(() => groupIntoTurns(messages), [messages]);
	const lastAssistantId = useMemo(() => getLastAssistantMessageId(messages), [messages]);
	const messagesRef = useRef(null);
	useUserMessageSendAnimation(messagesRef, messages, isRunning);
	useMultilineUserBubbles(messagesRef, messages);
	return /* @__PURE__ */ jsxs("div", {
		ref: messagesRef,
		className: clsx("openui-agent-thread-messages", className),
		children: [
			groups.map((group) => /* @__PURE__ */ jsx(RenderGroup, {
				group: group.messages,
				allMessages: messages,
				assistantMessage,
				userMessage,
				toolCallTimeline,
				className,
				isRunning,
				lastAssistantId
			}, group.messages[0].id)),
			isRunning && /* @__PURE__ */ jsx("div", { children: loader }),
			!isRunning && threadError && /* @__PURE__ */ jsx(ThreadError, {})
		]
	});
};
const WorkspaceToggleButton = () => {
	const artifacts = useArtifactList();
	const { isDetailedViewActive } = useActiveDetailedView$1();
	const { workspaceToggle } = useAgentInterfaceLabels();
	const { isWorkspaceOpen, setIsWorkspaceOpen } = useAgentInterfaceStore((state) => ({
		isWorkspaceOpen: state.isWorkspaceOpen,
		setIsWorkspaceOpen: state.setIsWorkspaceOpen
	}));
	const hasArtifacts = Object.keys(artifacts).length > 0;
	if (!hasArtifacts || isDetailedViewActive) return null;
	return /* @__PURE__ */ jsx(AgentInterfaceTooltip, {
		content: workspaceToggle,
		side: "left",
		children: /* @__PURE__ */ jsx(IconButton, {
			icon: /* @__PURE__ */ jsx(GalleryHorizontalEndIcon, { size: "1em" }),
			onClick: () => {
				if (hasArtifacts) setIsWorkspaceOpen(!isWorkspaceOpen);
			},
			size: "small",
			variant: "tertiary",
			"aria-label": isWorkspaceOpen ? "Collapse workspace" : "Expand workspace",
			className: "openui-agent-thread-header__workspace-toggle-button"
		})
	});
};
//#endregion
//#region src/components/FormControl/context.tsx
const FormControlContext = createContext(null);
function useFormControlContext() {
	return useContext(FormControlContext);
}
function FormControlProvider(props) {
	const { value, children } = props;
	return /* @__PURE__ */ jsx(FormControlContext.Provider, {
		value,
		children
	});
}
//#endregion
//#region src/components/Input/Input.tsx
const sizes = {
	small: "openui-input-small",
	medium: "openui-input-medium",
	large: "openui-input-large"
};
const Input = React.forwardRef(({ className, styles, size = "medium", hasError, ...props }, ref) => {
	const ctx = useFormControlContext();
	const resolvedHasError = hasError ?? ctx?.hasError ?? false;
	return /* @__PURE__ */ jsx("input", {
		autoComplete: "off",
		ref,
		className: clsx("openui-input", sizes[size], className, { "openui-input-error": resolvedHasError }),
		style: styles,
		...props
	});
});
Input.displayName = "Input";
//#endregion
//#region src/components/AgentInterface/RenameChatDialog.tsx
/**
* Small dialog for renaming a chat: a title field prefilled with the current
* name, Save / Cancel. Enter saves, Escape closes. Shared by the sidebar thread
* menu and the ThreadHeader actions menu.
*/
const RenameChatDialog = ({ threadId, open, onOpenChange }) => {
	const thread = useThreadList((s) => s.threads.find((t) => t.id === threadId));
	const updateThread = useThreadList((s) => s.updateThread);
	const [title, setTitle] = useState(thread?.title ?? "");
	const inputRef = useRef(null);
	useEffect(() => {
		if (open) setTitle(thread?.title ?? "");
	}, [open, thread?.title]);
	const trimmed = title.trim();
	const canSave = !!thread && trimmed.length > 0 && trimmed !== thread.title;
	const handleSubmit = (e) => {
		e.preventDefault();
		if (!thread) return;
		if (canSave) updateThread({
			...thread,
			title: trimmed
		});
		onOpenChange(false);
	};
	return /* @__PURE__ */ jsx(Dialog.Root, {
		open,
		onOpenChange,
		children: /* @__PURE__ */ jsxs(Dialog.Portal, { children: [/* @__PURE__ */ jsx(Dialog.Overlay, { className: "openui-agent-rename-dialog__overlay" }), /* @__PURE__ */ jsx(Dialog.Content, {
			className: "openui-agent-rename-dialog",
			"aria-describedby": void 0,
			onOpenAutoFocus: (e) => {
				e.preventDefault();
				inputRef.current?.focus();
				inputRef.current?.select();
			},
			children: /* @__PURE__ */ jsxs("form", {
				className: "openui-agent-rename-dialog__form",
				onSubmit: handleSubmit,
				children: [
					/* @__PURE__ */ jsx(Dialog.Title, {
						className: "openui-agent-rename-dialog__title",
						children: "Rename chat"
					}),
					/* @__PURE__ */ jsx(Input, {
						ref: inputRef,
						value: title,
						onChange: (e) => setTitle(e.target.value),
						"aria-label": "Chat title",
						placeholder: "Chat title",
						className: "openui-agent-rename-dialog__input"
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "openui-agent-rename-dialog__actions",
						children: [/* @__PURE__ */ jsx(Dialog.Close, {
							asChild: true,
							children: /* @__PURE__ */ jsx(Button, {
								type: "button",
								variant: "tertiary",
								size: "small",
								children: "Cancel"
							})
						}), /* @__PURE__ */ jsx(Button, {
							type: "submit",
							variant: "primary",
							size: "small",
							disabled: !canSave,
							children: "Save"
						})]
					})
				]
			})
		})] })
	});
};
//#endregion
//#region src/components/AgentInterface/ThreadHeader.tsx
const useSelectedThread = () => {
	const selectedThreadId = useThreadList((s) => s.selectedThreadId);
	const threads = useThreadList((s) => s.threads);
	if (!selectedThreadId) return null;
	return threads.find((thread) => thread.id === selectedThreadId) ?? null;
};
const ChatTitle = ({ title }) => /* @__PURE__ */ jsx("div", {
	className: "openui-agent-thread-header__title",
	title,
	children: /* @__PURE__ */ jsx("span", {
		className: "openui-agent-thread-header__title-text",
		children: title
	})
});
const ChatActions = ({ threadId, canRename }) => {
	const deleteThread = useThreadList((s) => s.deleteThread);
	const [isRenameOpen, setIsRenameOpen] = useState(false);
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsxs(DropdownMenu.Root, { children: [/* @__PURE__ */ jsx(DropdownMenu.Trigger, {
		asChild: true,
		children: /* @__PURE__ */ jsx(IconButton, {
			className: "openui-agent-thread-header__actions-trigger",
			icon: /* @__PURE__ */ jsx(EllipsisIcon, { size: "1em" }),
			size: "small",
			variant: "tertiary",
			"aria-label": "Chat actions"
		})
	}), /* @__PURE__ */ jsx(DropdownMenu.Portal, { children: /* @__PURE__ */ jsxs(DropdownMenu.Content, {
		className: "openui-agent-thread-header__actions-menu",
		side: "bottom",
		align: "end",
		sideOffset: 4,
		onCloseAutoFocus: (e) => {
			if (isRenameOpen) e.preventDefault();
		},
		children: [canRename && /* @__PURE__ */ jsxs(DropdownMenu.Item, {
			className: "openui-agent-thread-header__actions-item",
			onSelect: () => setIsRenameOpen(true),
			children: [/* @__PURE__ */ jsx(PencilIcon, {
				size: 14,
				"aria-hidden": true
			}), "Rename"]
		}), /* @__PURE__ */ jsxs(DropdownMenu.Item, {
			className: "openui-agent-thread-header__actions-item openui-agent-thread-header__actions-item--destructive",
			onSelect: () => deleteThread(threadId),
			children: [/* @__PURE__ */ jsx(Trash2Icon, {
				size: 14,
				"aria-hidden": true
			}), "Delete"]
		})]
	}) })] }), canRename && /* @__PURE__ */ jsx(RenameChatDialog, {
		threadId,
		open: isRenameOpen,
		onOpenChange: setIsRenameOpen
	})] });
};
/**
* Desktop header for the thread card. Its 32px row shares a vertical centre
* with the sidebar's logo row, and its leading inset matches its top inset,
* so controls placed here line up with the rail's brand mark. Lays out
* `start` content on the left, the selected chat's title in the centre, and
* the workspace toggle plus a chat actions menu on the right. Hidden on
* mobile (use `MobileHeader`).
*/
const ThreadHeader = ({ start, center, end, children, showChatTitle = true, showChatActions = true, className }) => {
	const thread = useSelectedThread();
	const isTitleShown = center === void 0 && showChatTitle;
	return /* @__PURE__ */ jsxs("header", {
		className: clsx("openui-agent-thread-header", className),
		children: [
			/* @__PURE__ */ jsx("div", {
				className: "openui-agent-thread-header__start",
				children: start
			}),
			/* @__PURE__ */ jsx("div", {
				className: "openui-agent-thread-header__center",
				children: center ?? (isTitleShown && thread?.title && /* @__PURE__ */ jsx(ChatTitle, { title: thread.title }))
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "openui-agent-thread-header__end",
				children: [
					end ?? children,
					/* @__PURE__ */ jsx(WorkspaceToggleButton, {}),
					showChatActions && thread && /* @__PURE__ */ jsx(ChatActions, {
						threadId: thread.id,
						canRename: isTitleShown
					})
				]
			})
		]
	});
};
//#endregion
//#region src/components/Skeleton/Skeleton.tsx
function SkeletonBar({ height, width, borderRadius }) {
	return /* @__PURE__ */ jsx("div", {
		className: "openui-skeleton-bar",
		style: {
			height,
			width,
			...borderRadius ? { borderRadius } : {}
		}
	});
}
function Skeleton({ count = 1, height = "16px", width = "100%", borderRadius, className }) {
	return /* @__PURE__ */ jsx("div", {
		className: clsx("openui-skeleton-stack", className),
		children: Array.from({ length: count }, (_, i) => /* @__PURE__ */ jsx(SkeletonBar, {
			height,
			width,
			borderRadius
		}, i))
	});
}
function PieChartSkeleton({ size = 200, legendItems = 4, variant = "pie", appearance = "circular" }) {
	const isSemi = appearance === "semiCircular";
	const isDonut = variant === "donut";
	return /* @__PURE__ */ jsxs("div", {
		className: "openui-skeleton-pie-chart-wrapper",
		children: [/* @__PURE__ */ jsx("div", {
			className: "openui-skeleton-pie-chart-container",
			children: /* @__PURE__ */ jsx("div", {
				className: clsx("openui-skeleton-pie-chart-shape", isSemi && isDonut ? "openui-skeleton-pie-chart-semi-donut" : isSemi ? "openui-skeleton-pie-chart-semi" : isDonut ? "openui-skeleton-pie-chart-donut" : void 0),
				style: {
					width: size,
					height: isSemi ? size / 2 : size
				}
			})
		}), /* @__PURE__ */ jsx("div", {
			className: "openui-skeleton-pie-chart-legend",
			children: Array.from({ length: legendItems }, (_, i) => /* @__PURE__ */ jsxs("div", {
				className: "openui-skeleton-pie-chart-legend-item",
				children: [/* @__PURE__ */ jsx("div", { className: "openui-skeleton-pie-chart-legend-dot" }), /* @__PURE__ */ jsx(SkeletonBar, {
					height: "12px",
					width: `${50 + i * 15 % 40}%`
				})]
			}, i))
		})]
	});
}
function TableSkeleton({ rows = 5, columns = 4 }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "openui-skeleton-table",
		children: [/* @__PURE__ */ jsx("div", {
			className: "openui-skeleton-table-row",
			style: { gridTemplateColumns: `repeat(${columns}, 1fr)` },
			children: Array.from({ length: columns }, (_, i) => /* @__PURE__ */ jsx("div", {
				className: clsx("openui-skeleton-table-cell", "openui-skeleton-table-cell-short"),
				children: /* @__PURE__ */ jsx(SkeletonBar, {
					height: "14px",
					width: "100%"
				})
			}, `h-${i}`))
		}), Array.from({ length: rows }, (_, ri) => /* @__PURE__ */ jsx("div", {
			className: "openui-skeleton-table-row",
			style: { gridTemplateColumns: `repeat(${columns}, 1fr)` },
			children: Array.from({ length: columns }, (_, ci) => /* @__PURE__ */ jsx("div", {
				className: "openui-skeleton-table-cell",
				children: /* @__PURE__ */ jsx(SkeletonBar, {
					height: "14px",
					width: `${50 + (ri * 7 + ci * 13) % 40}%`
				})
			}, `c-${ri}-${ci}`))
		}, `r-${ri}`))]
	});
}
//#endregion
//#region src/components/AgentInterface/ThreadList.tsx
const THREAD_SKELETON_WIDTHS = [
	"78%",
	"62%",
	"86%",
	"70%"
];
const ThreadListSkeleton = () => /* @__PURE__ */ jsxs("div", {
	className: "openui-agent-thread-list-skeleton",
	role: "status",
	"aria-live": "polite",
	"aria-label": "Loading threads",
	children: [/* @__PURE__ */ jsx("div", {
		className: "openui-agent-thread-list-skeleton__group",
		"aria-hidden": "true",
		children: /* @__PURE__ */ jsx(Skeleton, {
			height: "12px",
			width: "48px"
		})
	}), THREAD_SKELETON_WIDTHS.map((width, index) => /* @__PURE__ */ jsx("div", {
		className: "openui-agent-thread-list-skeleton__row",
		"aria-hidden": "true",
		children: /* @__PURE__ */ jsx(Skeleton, {
			height: "14px",
			width
		})
	}, `${width}-${index}`))]
});
const ThreadButton = ({ id, title, className }) => {
	const selectThread = useThreadList((s) => s.selectThread);
	const deleteThread = useThreadList((s) => s.deleteThread);
	const selectedThreadId = useThreadList((s) => s.selectedThreadId);
	const { isSidebarOpen, setIsSidebarOpen } = useAgentInterfaceStore((state) => ({
		isSidebarOpen: state.isSidebarOpen,
		setIsSidebarOpen: state.setIsSidebarOpen
	}));
	const { layout } = useLayoutContext();
	const nav = useOptionalNav();
	const [isActionsOpen, setIsActionsOpen] = useState(false);
	const [isRenameOpen, setIsRenameOpen] = useState(false);
	return /* @__PURE__ */ jsxs("div", {
		className: clsx("openui-agent-thread-button", {
			"openui-agent-thread-button--selected": selectedThreadId === id,
			"openui-agent-thread-button--actions-open": isActionsOpen
		}, className),
		children: [
			/* @__PURE__ */ jsxs("button", {
				className: "openui-agent-thread-button-title",
				onClick: () => {
					if (layout === "mobile") setIsSidebarOpen(!isSidebarOpen);
					selectThread(id);
					if (nav && nav.path !== void 0) nav.navigate(void 0);
				},
				children: [/* @__PURE__ */ jsx(MessageCircle, {
					className: "openui-agent-thread-button-icon",
					size: "1em",
					"aria-hidden": "true"
				}), /* @__PURE__ */ jsx("span", {
					className: "openui-agent-thread-button-label",
					children: title
				})]
			}),
			/* @__PURE__ */ jsxs(DropdownMenu.Root, {
				open: isActionsOpen,
				onOpenChange: setIsActionsOpen,
				children: [/* @__PURE__ */ jsx(DropdownMenu.Trigger, {
					asChild: true,
					children: /* @__PURE__ */ jsx(IconButton, {
						className: "openui-agent-thread-button-dropdown-trigger",
						icon: /* @__PURE__ */ jsx(EllipsisIcon, { size: "1em" }),
						size: "2-extra-small",
						variant: "tertiary",
						"aria-label": "Thread actions"
					})
				}), /* @__PURE__ */ jsx(DropdownMenu.Portal, { children: /* @__PURE__ */ jsxs(DropdownMenu.Content, {
					className: "openui-agent-thread-button-dropdown-menu",
					side: "bottom",
					align: "start",
					sideOffset: 4,
					onCloseAutoFocus: (e) => {
						if (isRenameOpen) e.preventDefault();
					},
					children: [/* @__PURE__ */ jsx(DropdownMenu.Item, {
						asChild: true,
						onSelect: () => setIsRenameOpen(true),
						children: /* @__PURE__ */ jsx(Button, {
							className: "openui-agent-thread-button-dropdown-menu-item",
							iconLeft: /* @__PURE__ */ jsx(PencilIcon, { size: "1em" }),
							size: "extra-small",
							variant: "tertiary",
							children: "Rename"
						})
					}), /* @__PURE__ */ jsx(DropdownMenu.Item, {
						asChild: true,
						onSelect: () => {
							deleteThread(id);
						},
						children: /* @__PURE__ */ jsx(Button, {
							buttonType: "destructive",
							className: "openui-agent-thread-button-dropdown-menu-item",
							iconLeft: /* @__PURE__ */ jsx(Trash2Icon, { size: "1em" }),
							size: "extra-small",
							variant: "tertiary",
							children: "Delete"
						})
					})]
				}) })]
			}),
			/* @__PURE__ */ jsx(RenameChatDialog, {
				threadId: id,
				open: isRenameOpen,
				onOpenChange: setIsRenameOpen
			})
		]
	});
};
const ThreadList = ({ className }) => {
	const threads = useThreadList((s) => s.threads);
	const isLoadingThreads = useThreadList((s) => s.isLoadingThreads);
	const loadThreads = useThreadList((s) => s.loadThreads);
	const [hasRequestedThreads, setHasRequestedThreads] = useState(false);
	const [scrollMasks, setScrollMasks] = useState({
		top: false,
		bottom: false
	});
	const listRef = useRef(null);
	const updateScrollMasks = useCallback(() => {
		const list = listRef.current;
		if (!list) return;
		const maxScrollTop = list.scrollHeight - list.clientHeight;
		const nextMasks = {
			top: maxScrollTop > 0 && list.scrollTop > 1,
			bottom: maxScrollTop > 0 && list.scrollTop < maxScrollTop - 1
		};
		setScrollMasks((current) => current.top === nextMasks.top && current.bottom === nextMasks.bottom ? current : nextMasks);
	}, []);
	useEffect(() => {
		setHasRequestedThreads(true);
		loadThreads();
	}, []);
	useEffect(() => {
		const list = listRef.current;
		if (!list) return;
		updateScrollMasks();
		const resizeObserver = new ResizeObserver(updateScrollMasks);
		resizeObserver.observe(list);
		const mutationObserver = new MutationObserver(updateScrollMasks);
		mutationObserver.observe(list, {
			childList: true,
			subtree: true
		});
		list.addEventListener("scroll", updateScrollMasks, { passive: true });
		return () => {
			resizeObserver.disconnect();
			mutationObserver.disconnect();
			list.removeEventListener("scroll", updateScrollMasks);
		};
	}, [updateScrollMasks]);
	const showSkeleton = !hasRequestedThreads || isLoadingThreads;
	return /* @__PURE__ */ jsx("div", {
		ref: listRef,
		className: clsx("openui-agent-thread-list", {
			"openui-agent-thread-list--mask-top": scrollMasks.top,
			"openui-agent-thread-list--mask-bottom": scrollMasks.bottom
		}, className),
		children: showSkeleton ? /* @__PURE__ */ jsx(ThreadListSkeleton, {}) : /* @__PURE__ */ jsxs("div", {
			className: "openui-agent-thread-list-content",
			children: [threads.length > 0 && /* @__PURE__ */ jsx("div", {
				className: "openui-agent-thread-list-group",
				children: "Threads"
			}), threads.map((thread) => /* @__PURE__ */ jsx(ThreadButton, {
				id: thread.id,
				title: thread.title
			}, thread.id))]
		})
	});
};
//#endregion
//#region src/components/AgentInterface/WelcomeDither.tsx
const WAVE = {
	angle: 24,
	frequency: .5,
	amplitude: .15,
	thickness: .4,
	softness: .7,
	speed: 1.2,
	position: {
		x: .69,
		y: .7
	}
};
const FALLOFF = 360;
const CONVERGE_EASE = 1.6;
const DITHER = {
	threshold: .41,
	spread: 1,
	pixelSize: 4
};
const VERTEX = `
attribute vec2 a_position;
void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;
const FRAGMENT = `
precision highp float;

uniform vec2 u_resolution;
uniform float u_pixel;
uniform float u_time;
uniform vec4 u_color;
// The composer's box in canvas pixels (centre xy, half size zw), y up.
uniform vec4 u_box;
uniform float u_falloff;

const float TAU = 6.28318530718;

float bayerQuad(float a, float b) {
  return b * 3.0 + a * 2.0 - a * b * 4.0;
}

float bayer8(vec2 coord) {
  vec2 t = mod(coord, 8.0);
  vec2 c2 = mod(t, 2.0);
  vec2 c4 = floor(mod(t, 4.0) / 2.0);
  vec2 c8 = floor(t / 4.0);
  return (bayerQuad(c2.x, c2.y) * 16.0 + bayerQuad(c4.x, c4.y) * 4.0 + bayerQuad(c8.x, c8.y)) / 64.0;
}

float sineWave(vec2 uv) {
  float aspect = u_resolution.x / max(u_resolution.y, 1e-6);
  vec2 p = vec2(uv.x * aspect - ${WAVE.position.x.toFixed(4)} * aspect, uv.y - (1.0 - ${WAVE.position.y.toFixed(4)}));
  float a = radians(${WAVE.angle.toFixed(4)});
  vec2 r = vec2(p.x * cos(a) - p.y * sin(a), p.x * sin(a) + p.y * cos(a));
  float wave = sin(r.x * ${WAVE.frequency.toFixed(4)} * TAU + u_time) * ${WAVE.amplitude.toFixed(4)};
  float d = abs(r.y - wave);
  float halfThickness = ${(WAVE.thickness / 2).toFixed(4)};
  float halfSoftness = ${(WAVE.softness / 2).toFixed(4)};
  return 1.0 - smoothstep(halfThickness - halfSoftness, halfThickness + halfSoftness, d);
}

void main() {
  vec2 coord = floor(gl_FragCoord.xy / u_pixel);
  vec2 uv = (coord + 0.5) * u_pixel / u_resolution;
  // Ink thickens towards the composer: distance to its box drives a ramp,
  // and the site's wave only modulates it, so the motion stays but the
  // picture reads as a gradient into the input.
  vec2 q = abs((coord + 0.5) * u_pixel - u_box.xy) - u_box.zw;
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
  float ramp = 1.0 - smoothstep(0.0, u_falloff, d);
  float luminance = ramp * ramp * mix(0.65, 1.0, sineWave(uv));
  float threshold = 0.5 + (bayer8(coord) - 0.5) * ${DITHER.spread.toFixed(4)};
  float on = step(threshold, luminance + ${(DITHER.threshold - .5).toFixed(4)});
  gl_FragColor = vec4(u_color.rgb * u_color.a * on, u_color.a * on);
}
`;
function readColor(el) {
	const value = getComputedStyle(el).color;
	const nums = (value.match(/[\d.]+/g) ?? []).map(Number);
	if (value.startsWith("color(")) {
		const [r = 0, g = 0, b = 0, a = 1] = nums;
		return [
			r,
			g,
			b,
			a
		];
	}
	const [r = 0, g = 0, b = 0, a = 1] = nums;
	return [
		r / 255,
		g / 255,
		b / 255,
		a
	];
}
function compile(gl, type, source) {
	const shader = gl.createShader(type);
	if (!shader) return null;
	gl.shaderSource(shader, source);
	gl.compileShader(shader);
	if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
		gl.deleteShader(shader);
		return null;
	}
	return shader;
}
/**
* Draws the dither every frame until unmounted. The caller owns when it shows
* and fades (through CSS on `className`); this only draws frames.
*/
const WelcomeDither = ({ className, onDone }) => {
	const canvasRef = useRef(null);
	useEffect(() => {
		const canvas = canvasRef.current;
		if (!canvas || safeMatchMedia("(prefers-reduced-motion: reduce)")?.matches) return;
		const gl = canvas.getContext("webgl", {
			premultipliedAlpha: true,
			antialias: false
		});
		if (!gl) return;
		const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
		const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
		const program = gl.createProgram();
		if (!vertex || !fragment || !program) return;
		gl.attachShader(program, vertex);
		gl.attachShader(program, fragment);
		gl.linkProgram(program);
		if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
		gl.useProgram(program);
		const buffer = gl.createBuffer();
		gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
		gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
			-1,
			-1,
			3,
			-1,
			-1,
			3
		]), gl.STATIC_DRAW);
		const position = gl.getAttribLocation(program, "a_position");
		gl.enableVertexAttribArray(position);
		gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
		const uResolution = gl.getUniformLocation(program, "u_resolution");
		const uPixel = gl.getUniformLocation(program, "u_pixel");
		const uTime = gl.getUniformLocation(program, "u_time");
		const uColor = gl.getUniformLocation(program, "u_color");
		const uBox = gl.getUniformLocation(program, "u_box");
		const uFalloff = gl.getUniformLocation(program, "u_falloff");
		let width = 0;
		let height = 0;
		const resize = () => {
			const dpr = window.devicePixelRatio || 1;
			const rect = canvas.getBoundingClientRect();
			width = Math.max(1, Math.round(rect.width * dpr));
			height = Math.max(1, Math.round(rect.height * dpr));
			canvas.width = width;
			canvas.height = height;
			gl.viewport(0, 0, width, height);
			gl.uniform2f(uResolution, width, height);
			gl.uniform1f(uPixel, DITHER.pixelSize * dpr);
			gl.uniform4f(uColor, ...readColor(canvas));
			const box = canvas.parentElement?.getBoundingClientRect() ?? rect;
			gl.uniform4f(uBox, (box.left + box.width / 2 - rect.left) * dpr, (rect.bottom - (box.top + box.height / 2)) * dpr, box.width / 2 * dpr, box.height / 2 * dpr);
		};
		resize();
		const observer = new ResizeObserver(resize);
		observer.observe(canvas);
		const style = getComputedStyle(canvas);
		const delayMs = (parseFloat(style.animationDelay) || 0) * 1e3;
		const durationMs = (parseFloat(style.animationDuration) || 1) * 1e3;
		let frame = 0;
		const start = performance.now();
		const draw = (now) => {
			const progress = Math.min(Math.max((now - start - delayMs) / durationMs, 0), 1);
			const dpr = window.devicePixelRatio || 1;
			gl.uniform1f(uFalloff, Math.max(FALLOFF * (1 - progress ** CONVERGE_EASE), 1) * dpr);
			gl.uniform1f(uTime, (now - start) / 1e3 * WAVE.speed);
			gl.clearColor(0, 0, 0, 0);
			gl.clear(gl.COLOR_BUFFER_BIT);
			gl.drawArrays(gl.TRIANGLES, 0, 3);
			frame = requestAnimationFrame(draw);
		};
		frame = requestAnimationFrame(draw);
		return () => {
			cancelAnimationFrame(frame);
			observer.disconnect();
			gl.deleteBuffer(buffer);
			gl.deleteProgram(program);
			gl.deleteShader(vertex);
			gl.deleteShader(fragment);
		};
	}, []);
	return /* @__PURE__ */ jsx("canvas", {
		ref: canvasRef,
		"aria-hidden": "true",
		className,
		onAnimationEnd: (event) => {
			if (event.target === event.currentTarget) onDone?.();
		}
	});
};
//#endregion
//#region src/components/AgentInterface/WelcomeGlow.tsx
const WelcomeGlowContext = createContext(false);
let ditherPlayed = false;
const WelcomeGlowProvider = ({ children, enabled }) => /* @__PURE__ */ jsx(WelcomeGlowContext.Provider, {
	value: enabled,
	children
});
/**
* Positions the optional welcome glow around a custom composer. The animation
* is enabled by the nearest <AgentInterface.Welcome glowAnimation> ancestor.
*/
const WelcomeGlow = ({ children, className }) => {
	const enabled = useContext(WelcomeGlowContext);
	const [ditherDone, setDitherDone] = useState(ditherPlayed);
	useEffect(() => {
		if (enabled) ditherPlayed = true;
	}, [enabled]);
	if (!enabled) return /* @__PURE__ */ jsx(Fragment$1, { children });
	return /* @__PURE__ */ jsxs("div", {
		className: clsx("openui-agent-welcome-glow", className),
		children: [!ditherDone && /* @__PURE__ */ jsx(WelcomeDither, {
			className: "openui-agent-welcome-glow__dither",
			onDone: () => setDitherDone(true)
		}), children]
	});
};
//#endregion
//#region src/components/AgentInterface/_shared/utils/welcomePrefill.ts
/**
* Joins a contextual-starter prompt onto the current draft, inserting a single
* space separator unless the draft is empty or already ends with a space.
* (Prefill chips end their prompt with a trailing space on purpose.)
*/
const appendStarterPrompt = (draft, prompt) => {
	return `${draft}${draft.length > 0 && !draft.endsWith(" ") ? " " : ""}${prompt}`;
};
/** Composes a contextual starter with the current draft and submits it. */
const submitStarterPrompt = (processMessage, draft, prompt) => processMessage({
	role: "user",
	content: appendStarterPrompt(draft, prompt)
});
//#endregion
//#region src/components/AgentInterface/WelcomeScreen.tsx
/**
* Type guard to check if image is a URL object
*/
const isImageUrl = (image) => {
	return typeof image === "object" && image !== null && "url" in image;
};
const WelcomeScreen = (props) => {
	const { className, glowAnimation = false } = props;
	const fromCtx = useStartersFromContext();
	const ownStarters = "starters" in props ? props.starters : void 0;
	const ownVariant = "starterVariant" in props ? props.starterVariant : void 0;
	const starters = ownStarters ?? fromCtx.starters ?? [];
	const starterVariant = ownVariant ?? fromCtx.starterVariant ?? "long";
	const promptTemplates = ("promptTemplates" in props ? props.promptTemplates : void 0) ?? [];
	const hasChips = promptTemplates.length > 0;
	const messages = useThread((s) => s.messages);
	const isLoadingMessages = useThread((s) => s.isLoadingMessages);
	const isRunning = useThread((s) => s.isRunning);
	const processMessage = useThread((s) => s.processMessage);
	const [draft, setDraft] = useState("");
	const [selectedChip, setSelectedChip] = useState(null);
	const inputRef = useRef(null);
	useEffect(() => {
		setDraft("");
		setSelectedChip(null);
	}, [useThreadList((s) => s.selectedThreadId)]);
	if (!isChatEmpty$1({
		isLoadingMessages,
		messages
	})) return null;
	if ("children" in props && props.children) return /* @__PURE__ */ jsx(WelcomeGlowProvider, {
		enabled: glowAnimation,
		children: /* @__PURE__ */ jsx("div", {
			className: clsx("openui-agent-welcome-screen", className, { "openui-agent-welcome-screen--animated": glowAnimation }),
			children: props.children
		})
	});
	const { title, description, image, startersTabLabel, startersTabIcon } = props;
	const renderImage = () => {
		if (!image) return null;
		if (isImageUrl(image)) return /* @__PURE__ */ jsx("img", {
			src: image.url,
			alt: title || "",
			className: "openui-agent-welcome-screen__image"
		});
		return image;
	};
	const handleDraftChange = (value) => {
		setDraft(value);
		if (!value) setSelectedChip(null);
	};
	const handleChipClick = (chip) => {
		if (isRunning) return;
		setDraft(chip.prompt);
		setSelectedChip(chip);
		const input = inputRef.current;
		if (!input) return;
		input.focus();
		requestAnimationFrame(() => {
			input.setSelectionRange(chip.prompt.length, chip.prompt.length);
		});
	};
	const handleStartersClick = () => {
		if (isRunning || !selectedChip) return;
		if (draft === selectedChip.prompt) setDraft("");
		setSelectedChip(null);
	};
	const handleContextualSelect = (starter) => {
		submitStarterPrompt(processMessage, draft, starter.prompt);
		setDraft("");
		setSelectedChip(null);
	};
	return /* @__PURE__ */ jsx(WelcomeGlowProvider, {
		enabled: glowAnimation,
		children: /* @__PURE__ */ jsxs("div", {
			className: clsx("openui-agent-welcome-screen", "openui-agent-welcome-screen--with-composer", className, { "openui-agent-welcome-screen--animated": glowAnimation }),
			children: [/* @__PURE__ */ jsxs("div", {
				className: "openui-agent-welcome-screen__header",
				children: [image && /* @__PURE__ */ jsx("div", {
					className: "openui-agent-welcome-screen__image-container",
					children: renderImage()
				}), (title || description) && /* @__PURE__ */ jsxs("div", {
					className: "openui-agent-welcome-screen__content",
					children: [title && /* @__PURE__ */ jsx("h2", {
						className: "openui-agent-welcome-screen__title",
						children: title
					}), description && /* @__PURE__ */ jsx("p", {
						className: "openui-agent-welcome-screen__description",
						children: description
					})]
				})]
			}), /* @__PURE__ */ jsxs("div", {
				className: "openui-agent-welcome-screen__composer-starters-container",
				"data-has-prefill-chips": hasChips && (draft.length === 0 || !!selectedChip) || void 0,
				children: [/* @__PURE__ */ jsx("div", {
					className: "openui-agent-welcome-screen__desktop-composer",
					children: /* @__PURE__ */ jsx(WelcomeGlow, { children: hasChips ? /* @__PURE__ */ jsx(DesktopWelcomeComposer, {
						value: draft,
						onChange: handleDraftChange,
						drafting: draft.length > 0 && !selectedChip,
						inputRef
					}) : /* @__PURE__ */ jsx(DesktopWelcomeComposer, {}) })
				}), hasChips ? /* @__PURE__ */ jsx(WelcomePrefillChips, {
					chips: promptTemplates,
					starters,
					starterVariant,
					draft,
					selectedChip,
					onChipClick: handleChipClick,
					onStartersClick: handleStartersClick,
					startersLabel: startersTabLabel,
					startersIcon: startersTabIcon,
					onContextualSelect: handleContextualSelect,
					disabled: isRunning
				}) : starters.length > 0 && /* @__PURE__ */ jsx("div", {
					className: "openui-agent-welcome-screen__desktop-starters",
					children: /* @__PURE__ */ jsx(ConversationStarter, {
						starters,
						variant: starterVariant
					})
				})]
			})]
		})
	});
};
//#endregion
//#region src/components/AgentInterface/Workspace.tsx
/**
* Per-thread workspace rail (right edge of the layout) listing the artifacts
* registered in the active thread.
*
* - Renders nothing while the registry is empty — drop-in users without
*   artifact renderers never see it. Visibility is controlled by the header
*   workspace toggle.
* - Lists every registered artifact, grouped into one section per
*   `artifactCategories` entry configured on `<AgentInterface>`; a single
*   "Artifacts" section lists everything when no categories are configured.
*   There are no tabs or filtering — the rail shows it all.
* - Item click activates the corresponding DetailedView; the rail closes while
*   a DetailedView is open.
* - Rendered only in the thread view — hidden on Route pages and the
*   artifact browser. Hidden on mobile.
*
* Modes: A (omit → default above) and C (children replace the rail).
*
* @category Components
*/
const Workspace = ({ className, children }) => {
	if (children != null) return /* @__PURE__ */ jsx(Fragment$1, { children });
	return /* @__PURE__ */ jsx(DefaultWorkspace, { className });
};
const DefaultWorkspace = ({ className }) => {
	const { isWorkspaceOpen, setIsWorkspaceOpen } = useAgentInterfaceStore((state) => ({
		isWorkspaceOpen: state.isWorkspaceOpen,
		setIsWorkspaceOpen: state.setIsWorkspaceOpen
	}));
	const { isDetailedViewActive } = useActiveDetailedView$1();
	const { layout } = useLayoutContext();
	const categories = useArtifactCategories();
	const all = useArtifactList();
	const { workspaceToggle } = useAgentInterfaceLabels();
	const entries = latestPerId(all);
	const shouldShowWorkspace = isWorkspaceOpen && !isDetailedViewActive;
	useEffect(() => {
		if (isDetailedViewActive && isWorkspaceOpen) setIsWorkspaceOpen(false);
	}, [
		isDetailedViewActive,
		isWorkspaceOpen,
		setIsWorkspaceOpen
	]);
	if (entries.length === 0) return null;
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [layout === "mobile" && /* @__PURE__ */ jsx("div", {
		className: clsx("openui-agent-workspace-sidebar__overlay", { "openui-agent-workspace-sidebar__overlay--collapsed": !shouldShowWorkspace }),
		onClick: () => setIsWorkspaceOpen(false)
	}), /* @__PURE__ */ jsxs("div", {
		className: clsx("openui-agent-workspace-sidebar", { "openui-agent-workspace-sidebar--collapsed": !shouldShowWorkspace }, className),
		children: [/* @__PURE__ */ jsx("div", {
			className: "openui-agent-workspace-sidebar__header",
			children: /* @__PURE__ */ jsx("h2", {
				className: "openui-agent-workspace-sidebar__title",
				children: workspaceToggle
			})
		}), /* @__PURE__ */ jsx("div", {
			className: "openui-agent-workspace-sidebar__content",
			children: categories.length > 0 ? /* @__PURE__ */ jsx(WorkspaceSections, {
				categories,
				entries
			}) : /* @__PURE__ */ jsx(WorkspaceSection, { entries })
		})]
	})] });
};
const WorkspaceSections = ({ categories, entries }) => {
	const visibleCategories = categories.filter((category) => entries.some((entry) => entryMatchesCategory(entry, category)));
	const uncategorized = entries.filter((entry) => !categories.some((category) => entryMatchesCategory(entry, category)));
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [visibleCategories.map((category) => /* @__PURE__ */ jsx(WorkspaceSection, { entries: entries.filter((entry) => entryMatchesCategory(entry, category)) }, category.name)), uncategorized.length > 0 && /* @__PURE__ */ jsx(WorkspaceSection, { entries: uncategorized }, "__uncategorized__")] });
};
const WorkspaceSection = ({ entries, emptyHint }) => {
	if (entries.length === 0) {
		if (!emptyHint) return null;
		return /* @__PURE__ */ jsx("div", {
			className: "openui-agent-workspace-sidebar__section-empty",
			children: emptyHint
		});
	}
	return /* @__PURE__ */ jsx("ul", {
		className: "openui-agent-workspace-sidebar__list",
		children: entries.map((entry) => /* @__PURE__ */ jsx(WorkspaceItem, { entry }, entry.id))
	});
};
const WorkspaceItem = ({ entry }) => {
	const viewId = artifactViewId(entry.id, entry.version);
	const { isActive } = useDetailedView$1(viewId);
	const store = useDetailedViewStore();
	const onClick = () => store.getState().setActiveDetailedView(viewId);
	const icon = useArtifactIcon(entry.type);
	const updatedAt = formatArtifactUpdatedAt(entry.updatedAt);
	const metadata = [useArtifactTypeLabel(entry.type), updatedAt].filter(Boolean).join(" · ");
	return /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs("button", {
		type: "button",
		onClick,
		"aria-pressed": isActive,
		className: clsx("openui-agent-workspace-sidebar__item", { "openui-agent-workspace-sidebar__item--active": isActive }),
		children: [/* @__PURE__ */ jsx("span", {
			className: "openui-agent-workspace-sidebar__item-icon",
			children: icon
		}), /* @__PURE__ */ jsxs("span", {
			className: "openui-agent-workspace-sidebar__item-body",
			children: [/* @__PURE__ */ jsx("span", {
				className: "openui-agent-workspace-sidebar__item-label",
				children: entry.heading
			}), metadata && /* @__PURE__ */ jsx("span", {
				className: "openui-agent-workspace-sidebar__item-meta",
				children: metadata
			})]
		})]
	}) });
};
/** Picks the latest version (highest version number, kept as the last element after sort). */
function latestPerId(registry) {
	return Object.values(registry).map((versions) => versions[versions.length - 1]).filter((entry) => entry !== void 0);
}
function entryMatchesCategory(entry, category) {
	return category.filter.type.includes(entry.type);
}
//#endregion
//#region src/components/AgentInterface/AgentInterface.tsx
const SLOT_KEY_BY_TYPE = new Map([
	[SidebarSlot, "sidebar"],
	[SidebarHeader, "sidebarHeader"],
	[SidebarFooter, "sidebarFooter"],
	[MobileHeader, "mobileHeader"],
	[ThreadHeader, "threadHeader"],
	[WelcomeScreen, "welcome"],
	[Composer, "composer"],
	[Workspace, "workspace"]
]);
const isDev = () => typeof process !== "undefined" && process.env?.["NODE_ENV"] !== "production";
function extractSlots(children) {
	const result = {
		routes: [],
		rest: []
	};
	Children.forEach(children, (child) => {
		if (!isValidElement(child)) {
			result.rest.push(child);
			return;
		}
		if (child.type === Route) {
			result.routes.push(child);
			return;
		}
		const key = SLOT_KEY_BY_TYPE.get(child.type);
		if (!key) {
			result.rest.push(child);
			return;
		}
		if (result[key]) {
			if (isDev()) console.warn(`[AgentInterface] Multiple <AgentInterface.${key}> slot children — using the first; ignoring the rest.`);
			return;
		}
		result[key] = child;
	});
	return result;
}
const DummyThemeProvider = ({ children }) => /* @__PURE__ */ jsx(Fragment$1, { children });
const AgentInterface = ((props) => {
	const { storage, llm, artifactRenderers, artifactCategories, artifactAutoOpen, componentLibrary, onAction, components, theme, disableThemeProvider, logoUrl, agentName, labels, starters, starterVariant, path, defaultPath, onNavigate, scrollVariant, scrollOnLoad, children } = props;
	const slots = useMemo(() => extractSlots(children), [children]);
	if (slots.sidebar && slots.sidebarHeader) {
		if (isDev()) console.warn("[AgentInterface] <AgentInterface.SidebarHeader> at top level is ignored because <AgentInterface.Sidebar> is provided. Put SidebarHeader inside Sidebar instead.");
		slots.sidebarHeader = void 0;
	}
	const onActionRef = useRef(onAction);
	onActionRef.current = onAction;
	const forwardAction = useCallback((event) => onActionRef.current?.(event), []);
	const resolvedAssistantMessage = useMemo(() => {
		if (components?.AssistantMessage) return components.AssistantMessage;
		if (componentLibrary) {
			const Cmp = ({ message }) => /* @__PURE__ */ jsx(GenUIAssistantMessage, {
				message,
				library: componentLibrary,
				onAction: forwardAction
			});
			return Cmp;
		}
	}, [
		components?.AssistantMessage,
		componentLibrary,
		forwardAction
	]);
	const resolvedUserMessage = useMemo(() => {
		if (components?.UserMessage) return components.UserMessage;
		if (componentLibrary) {
			const Cmp = ({ message }) => /* @__PURE__ */ jsx(GenUIUserMessage, { message });
			return Cmp;
		}
	}, [components?.UserMessage, componentLibrary]);
	return /* @__PURE__ */ jsx(disableThemeProvider ? DummyThemeProvider : ThemeProvider, {
		...theme,
		children: /* @__PURE__ */ jsx(ChatProvider, {
			storage,
			llm,
			artifactRenderers,
			artifactCategories,
			artifactAutoOpen,
			children: /* @__PURE__ */ jsx(NavProvider, {
				path,
				defaultPath,
				onNavigate,
				children: /* @__PURE__ */ jsx(StartersProvider, {
					starters,
					starterVariant,
					children: /* @__PURE__ */ jsx(LabelsProvider, {
						labels,
						children: /* @__PURE__ */ jsx(AgentInterfaceBody, {
							slots,
							logoUrl: logoUrl ?? "",
							agentName: agentName ?? "",
							resolvedAssistantMessage,
							resolvedUserMessage,
							toolCallTimeline: components?.ToolCallTimeline,
							scrollVariant,
							scrollOnLoad
						})
					})
				})
			})
		})
	});
});
const ArtifactViewMobileHeader = ({ artifactId, categoryName }) => {
	const storage = useArtifactStorage();
	const selectThread = useThreadList((s) => s.selectThread);
	const { navigate } = useNav();
	const [artifact, setArtifact] = useState(null);
	const requestIdRef = useRef(0);
	useEffect(() => {
		if (!storage) {
			setArtifact(null);
			return;
		}
		const requestId = ++requestIdRef.current;
		setArtifact(null);
		storage.get(artifactId).then((a) => {
			if (requestId !== requestIdRef.current) return;
			setArtifact(a);
		}).catch(() => {
			if (requestId !== requestIdRef.current) return;
			setArtifact(null);
		});
	}, [storage, artifactId]);
	const backToList = () => navigate(artifactListPath(categoryName));
	const goToThread = () => {
		if (!artifact) return;
		selectThread(artifact.threadId);
		navigate(void 0);
	};
	return /* @__PURE__ */ jsx(MobileHeader, {
		menuButton: /* @__PURE__ */ jsx(IconButton, {
			size: "medium",
			icon: /* @__PURE__ */ jsx(ArrowLeft, { size: "1em" }),
			onClick: backToList,
			variant: "secondary",
			"aria-label": "Back to artifacts"
		}),
		agentName: /* @__PURE__ */ jsx("span", {
			className: "openui-agent-mobile-header-agent-name",
			children: artifact?.title ?? ""
		}),
		newChatButton: /* @__PURE__ */ jsx(IconButton, {
			size: "medium",
			icon: /* @__PURE__ */ jsx(MessageSquare, { size: "1em" }),
			onClick: goToThread,
			variant: "secondary",
			"aria-label": "Go to thread",
			disabled: !artifact
		})
	});
};
const MobileWorkspaceToggleButton = () => {
	const artifacts = useArtifactList();
	const { isDetailedViewActive } = useActiveDetailedView$1();
	const { workspaceToggle } = useAgentInterfaceLabels();
	const { isWorkspaceOpen, setIsWorkspaceOpen } = useAgentInterfaceStore((state) => ({
		isWorkspaceOpen: state.isWorkspaceOpen,
		setIsWorkspaceOpen: state.setIsWorkspaceOpen
	}));
	if (!(Object.keys(artifacts).length > 0) || isDetailedViewActive) return null;
	return /* @__PURE__ */ jsx(AgentInterfaceTooltip, {
		content: workspaceToggle,
		side: "left",
		children: /* @__PURE__ */ jsx(IconButton, {
			size: "medium",
			icon: /* @__PURE__ */ jsx(GalleryHorizontalEndIcon, { size: "1em" }),
			onClick: () => setIsWorkspaceOpen(!isWorkspaceOpen),
			variant: "secondary",
			"aria-label": isWorkspaceOpen ? "Collapse workspace" : "Expand workspace"
		})
	});
};
const AgentInterfaceBody = ({ slots, logoUrl, agentName, resolvedAssistantMessage, resolvedUserMessage, toolCallTimeline, scrollVariant, scrollOnLoad }) => {
	const { path } = useNav();
	const artifactPath = useMemo(() => path === void 0 ? null : parseArtifactPath(path), [path]);
	const activeRoute = useMemo(() => {
		if (path === void 0 || artifactPath) return void 0;
		return slots.routes.find((route) => route.props.path === path);
	}, [
		path,
		artifactPath,
		slots.routes
	]);
	return /* @__PURE__ */ jsxs(Container, {
		logoUrl,
		agentName,
		children: [
			/* @__PURE__ */ jsx(SidebarContainer, { children: slots.sidebar ? slots.sidebar.props.children : /* @__PURE__ */ jsxs(Fragment$1, { children: [
				/* @__PURE__ */ jsxs("div", {
					className: "openui-agent-sidebar-actions",
					children: [slots.sidebarHeader ?? /* @__PURE__ */ jsx(SidebarHeader, {}), /* @__PURE__ */ jsxs("div", {
						className: "openui-agent-sidebar-primary-actions",
						children: [
							/* @__PURE__ */ jsx(NewChatButton, {}),
							/* @__PURE__ */ jsx(HistoryButton, {}),
							/* @__PURE__ */ jsx(ArtifactNav, { className: "openui-agent-sidebar-artifact-nav" })
						]
					})]
				}),
				/* @__PURE__ */ jsx(SidebarContent, { children: /* @__PURE__ */ jsx(ThreadList, {}) }),
				slots.sidebarFooter
			] }) }),
			artifactPath ? /* @__PURE__ */ jsxs(ThreadContainer, { children: [slots.mobileHeader ?? (artifactPath.kind === "view" ? /* @__PURE__ */ jsx(ArtifactViewMobileHeader, {
				artifactId: artifactPath.artifactId,
				categoryName: artifactPath.categoryName
			}) : /* @__PURE__ */ jsx(MobileHeader, {})), artifactPath.kind === "list" ? /* @__PURE__ */ jsx(ArtifactBrowserPage, { categoryName: artifactPath.categoryName }, artifactPath.categoryName ?? "__all__") : /* @__PURE__ */ jsx(ArtifactViewPage, {
				artifactId: artifactPath.artifactId,
				categoryName: artifactPath.categoryName
			})] }) : activeRoute ? /* @__PURE__ */ jsx(ThreadContainer, { children: activeRoute.props.children }) : /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsxs(ThreadContainer, { children: [
				slots.mobileHeader ?? /* @__PURE__ */ jsx(MobileHeader, { actions: /* @__PURE__ */ jsx(MobileWorkspaceToggleButton, {}) }),
				slots.threadHeader ?? /* @__PURE__ */ jsx(ThreadHeader, {}),
				slots.welcome,
				/* @__PURE__ */ jsx(ScrollArea, {
					scrollVariant,
					scrollOnLoad,
					children: /* @__PURE__ */ jsx(Messages, {
						loader: /* @__PURE__ */ jsx(MessageLoading, {}),
						assistantMessage: resolvedAssistantMessage,
						userMessage: resolvedUserMessage,
						toolCallTimeline
					})
				}),
				slots.composer ?? /* @__PURE__ */ jsx(Composer, {})
			] }), slots.workspace ?? /* @__PURE__ */ jsx(Workspace, {})] }),
			slots.rest
		]
	});
};
AgentInterface.Sidebar = SidebarSlot;
AgentInterface.SidebarHeader = SidebarHeader;
AgentInterface.SidebarContent = SidebarContent;
AgentInterface.SidebarSeparator = SidebarSeparator;
AgentInterface.SidebarFooter = SidebarFooter;
AgentInterface.ThemeModeToggle = ThemeModeToggle;
AgentInterface.SidebarItem = SidebarItem;
AgentInterface.ArtifactNav = ArtifactNav;
AgentInterface.Workspace = Workspace;
AgentInterface.Route = Route;
AgentInterface.MobileHeader = MobileHeader;
AgentInterface.ThreadHeader = ThreadHeader;
AgentInterface.Welcome = WelcomeScreen;
AgentInterface.WelcomeGlow = WelcomeGlow;
AgentInterface.Composer = Composer;
AgentInterface.NewChatButton = NewChatButton;
AgentInterface.HistoryButton = HistoryButton;
AgentInterface.ThreadList = ThreadList;
AgentInterface.Messages = Messages;
AgentInterface.MessageLoading = MessageLoading;
AgentInterface.ScrollArea = ScrollArea;
//#endregion
//#region src/components/AgentInterface/components/WelcomeMascot.tsx
const VIEWBOX_WIDTH = 201;
const MAX_OFFSET = 2;
const NEAR_PX = 180;
const EASE = .08;
const GLINT_EXTRA = .35;
const prefersReducedMotion$2 = () => safeMatchMedia("(prefers-reduced-motion: reduce)")?.matches ?? false;
/**
* The OpenUI mascot for the welcome screen: it blinks once when it appears,
* its eyes gently follow the cursor while it is nearby, and it squishes when
* clicked. Static under `prefers-reduced-motion`. Pass it as
* `<AgentInterface.Welcome image={<WelcomeMascot />} />`.
*/
const WelcomeMascot = ({ className, label = "OpenUI" }) => {
	const svgRef = useRef(null);
	const eyeRefs = useRef([]);
	const glintRefs = useRef([]);
	const [blinking, setBlinking] = useState(false);
	const [squish, setSquish] = useState(0);
	useEffect(() => {
		const svg = svgRef.current;
		if (!svg || prefersReducedMotion$2()) return;
		const target = MASCOT_EYES.map(() => ({
			x: 0,
			y: 0
		}));
		const current = MASCOT_EYES.map(() => ({
			x: 0,
			y: 0
		}));
		let frame = 0;
		const tick = () => {
			let moving = false;
			current.forEach((c, i) => {
				const t = target[i];
				c.x += (t.x - c.x) * EASE;
				c.y += (t.y - c.y) * EASE;
				if (Math.abs(t.x - c.x) > .01 || Math.abs(t.y - c.y) > .01) moving = true;
				eyeRefs.current[i]?.setAttribute("transform", `translate(${c.x.toFixed(3)} ${c.y.toFixed(3)})`);
				glintRefs.current[i]?.setAttribute("transform", `translate(${(c.x * GLINT_EXTRA).toFixed(3)} ${(c.y * GLINT_EXTRA).toFixed(3)})`);
			});
			frame = moving ? requestAnimationFrame(tick) : 0;
		};
		const kick = () => {
			if (!frame) frame = requestAnimationFrame(tick);
		};
		const onMove = (e) => {
			const rect = svg.getBoundingClientRect();
			const near = Math.hypot(e.clientX - (rect.left + rect.width / 2), e.clientY - (rect.top + rect.height / 2)) < NEAR_PX;
			const scale = rect.width / VIEWBOX_WIDTH;
			MASCOT_EYES.forEach((eye, i) => {
				if (!near) {
					target[i] = {
						x: 0,
						y: 0
					};
					return;
				}
				const dx = e.clientX - (rect.left + eye.cx * scale);
				const dy = e.clientY - (rect.top + eye.cy * scale);
				const dist = Math.hypot(dx, dy) || 1;
				const reach = Math.min(dist / NEAR_PX, 1) * MAX_OFFSET;
				target[i] = {
					x: dx / dist * reach,
					y: dy / dist * reach
				};
			});
			kick();
		};
		const onLeave = () => {
			target.forEach((t) => {
				t.x = 0;
				t.y = 0;
			});
			kick();
		};
		const timers = [setTimeout(() => setBlinking(true), 600), setTimeout(() => setBlinking(false), 760)];
		window.addEventListener("pointermove", onMove, { passive: true });
		document.documentElement.addEventListener("pointerleave", onLeave);
		return () => {
			window.removeEventListener("pointermove", onMove);
			document.documentElement.removeEventListener("pointerleave", onLeave);
			cancelAnimationFrame(frame);
			timers.forEach(clearTimeout);
		};
	}, []);
	const onPress = () => {
		if (prefersReducedMotion$2()) return;
		setSquish((n) => n + 1);
	};
	return /* @__PURE__ */ jsx("svg", {
		ref: svgRef,
		viewBox: MASCOT_VIEWBOX,
		fill: "none",
		xmlns: "http://www.w3.org/2000/svg",
		role: "img",
		"aria-label": label,
		className: clsx("openui-agent-welcome-mascot", className),
		onPointerDown: onPress,
		children: /* @__PURE__ */ jsxs("g", {
			className: squish ? "openui-agent-welcome-mascot__body--squish" : void 0,
			children: [MASCOT_BODY_PATHS.map((p, i) => /* @__PURE__ */ jsx("path", {
				d: p.d,
				fill: p.fill
			}, i)), MASCOT_EYES.map((eye, i) => /* @__PURE__ */ jsx("g", {
				className: "openui-agent-welcome-mascot__lid",
				style: { transformOrigin: `${eye.cx}px ${eye.cy}px` },
				"data-blinking": blinking || void 0,
				children: /* @__PURE__ */ jsxs("g", {
					ref: (el) => void (eyeRefs.current[i] = el),
					children: [/* @__PURE__ */ jsx("path", {
						d: eye.eye,
						fill: "black"
					}), /* @__PURE__ */ jsx("path", {
						ref: (el) => void (glintRefs.current[i] = el),
						d: eye.glint,
						fill: "white"
					})]
				})
			}, i))]
		}, squish)
	});
};
//#endregion
//#region src/components/_shared/Collapsible.tsx
/**
* Content-agnostic, aria-correct collapsible — the extracted version of the old
* `ToolCodeBlock` (chevron + `aria-expanded`/`aria-controls`, the `--loading`
* label state) so request/response (and anything else) can slot into it.
*
* @category Components
*/
function Collapsible({ label, labelLoading, loading = false, defaultOpen = false, children }) {
	const [isExpanded, setIsExpanded] = useState(defaultOpen);
	const panelId = useId();
	const labelId = useId();
	const shownLabel = loading && labelLoading ? labelLoading : label;
	return /* @__PURE__ */ jsxs("div", {
		className: "openui-tool-code-block",
		children: [/* @__PURE__ */ jsxs("button", {
			className: "openui-tool-code-block__header",
			type: "button",
			"aria-expanded": isExpanded,
			"aria-controls": panelId,
			onClick: () => setIsExpanded((v) => !v),
			children: [/* @__PURE__ */ jsx("span", {
				id: labelId,
				className: clsx("openui-tool-code-block__label", { "openui-tool-code-block__label--loading": loading }),
				children: shownLabel
			}), /* @__PURE__ */ jsx(ChevronDown, {
				size: 14,
				className: clsx("openui-tool-code-block__chevron", { "openui-tool-code-block__chevron--expanded": isExpanded })
			})]
		}), isExpanded && /* @__PURE__ */ jsx("div", {
			className: "openui-tool-code-block__content",
			id: panelId,
			role: "region",
			"aria-labelledby": labelId,
			children
		})]
	});
}
//#endregion
//#region src/components/Buttons/Buttons.tsx
const variantMap$5 = {
	vertical: "openui-buttons-vertical",
	horizontal: "openui-buttons-horizontal"
};
const Buttons = forwardRef((props, ref) => {
	const { className, style, variant = "horizontal", children, ...rest } = props;
	return /* @__PURE__ */ jsx("div", {
		ref,
		className: clsx("openui-buttons", variantMap$5[variant], className),
		style,
		...rest,
		children
	});
});
Buttons.displayName = "Buttons";
//#endregion
//#region src/components/Select/Select.tsx
const SelectSizeContext = createContext(null);
const useSelectSizeContext = () => useContext(SelectSizeContext);
const Select = ({ size = "md", ...props }) => {
	const [currentSize, setCurrentSize] = useState(size);
	useEffect(() => {
		setCurrentSize(size);
	}, [size]);
	const contextValue = useMemo(() => ({
		size: currentSize,
		setSize: setCurrentSize
	}), [currentSize]);
	return /* @__PURE__ */ jsx(SelectSizeContext.Provider, {
		value: contextValue,
		children: /* @__PURE__ */ jsx(SelectPrimitive.Root, { ...props })
	});
};
const SelectGroup = forwardRef(({ className, style, ...props }, ref) => /* @__PURE__ */ jsx(SelectPrimitive.Group, {
	ref,
	className: clsx("openui-select-group", className),
	style,
	...props
}));
const SelectValue = SelectPrimitive.Value;
const sizeMap$1 = {
	sm: "openui-select-trigger-sm",
	md: "openui-select-trigger-md",
	lg: "openui-select-trigger-lg"
};
const SelectTrigger = forwardRef(({ className, style, children, hideDropdownIcon, size, ...props }, ref) => {
	const sizeContext = useSelectSizeContext();
	const resolvedSize = size ?? sizeContext?.size ?? "md";
	useEffect(() => {
		if (sizeContext && sizeContext.size !== resolvedSize) sizeContext.setSize(resolvedSize);
	}, [resolvedSize, sizeContext]);
	return /* @__PURE__ */ jsxs(SelectPrimitive.Trigger, {
		ref,
		className: clsx("openui-select-trigger", sizeMap$1[resolvedSize], className),
		style,
		...props,
		children: [children, /* @__PURE__ */ jsx(SelectPrimitive.Icon, {
			asChild: true,
			children: !hideDropdownIcon && /* @__PURE__ */ jsx(ChevronDown, { className: "openui-select-trigger-icon" })
		})]
	});
});
const SelectContent = forwardRef(({ className, children, position = "popper", ...props }, ref) => {
	const { portalThemeClassName } = useTheme();
	const sizeContext = useSelectSizeContext();
	return /* @__PURE__ */ jsx(SelectPrimitive.Portal, { children: /* @__PURE__ */ jsx(SelectPrimitive.Content, {
		ref,
		className: clsx("openui-select-content", sizeContext && `openui-select-content-${sizeContext.size}`, className, portalThemeClassName),
		position,
		sideOffset: 2,
		...props,
		children: /* @__PURE__ */ jsx(SelectPrimitive.Viewport, {
			className: "openui-select-viewport",
			"data-position": position,
			children
		})
	}) });
});
const SelectLabel = forwardRef(({ className, style, ...props }, ref) => /* @__PURE__ */ jsx(SelectPrimitive.Label, {
	ref,
	className: clsx("openui-select-label", className),
	style,
	...props
}));
const SelectItem = forwardRef(({ className, style, children, showTick = true, textValue, ...props }, ref) => /* @__PURE__ */ jsxs(SelectPrimitive.Item, {
	ref,
	className: clsx("openui-select-item", showTick ? "openui-select-item--with-tick" : "openui-select-item--without-tick", className),
	style,
	...props,
	children: [
		showTick && /* @__PURE__ */ jsx("span", {
			className: "openui-select-item-check-wrapper",
			children: /* @__PURE__ */ jsx(SelectPrimitive.ItemIndicator, { children: /* @__PURE__ */ jsx(Check, { className: "openui-select-item-check-icon" }) })
		}),
		/* @__PURE__ */ jsx(SelectPrimitive.ItemText, {
			className: "openui-select-item-text",
			children
		}),
		textValue && /* @__PURE__ */ jsx("span", {
			className: "openui-select-item-text-value",
			children: textValue
		})
	]
}));
const SelectSeparator = forwardRef(({ className, style, ...props }, ref) => /* @__PURE__ */ jsx(SelectPrimitive.Separator, {
	ref,
	className: clsx("openui-select-separator", className),
	style,
	...props
}));
//#endregion
//#region src/components/Calendar/utils/helperFn.tsx
const getMonthName = (monthNumber) => {
	switch (monthNumber) {
		case 0: return "January";
		case 1: return "February";
		case 2: return "March";
		case 3: return "April";
		case 4: return "May";
		case 5: return "June";
		case 6: return "July";
		case 7: return "August";
		case 8: return "September";
		case 9: return "October";
		case 10: return "November";
		case 11: return "December";
		default: return "Invalid Month";
	}
};
const getMonthNumber = (monthName) => {
	switch (monthName) {
		case "January": return 0;
		case "February": return 1;
		case "March": return 2;
		case "April": return 3;
		case "May": return 4;
		case "June": return 5;
		case "July": return 6;
		case "August": return 7;
		case "September": return 8;
		case "October": return 9;
		case "November": return 10;
		case "December": return 11;
		default: return -1;
	}
};
//#endregion
//#region src/components/Calendar/components/helperComponents.tsx
const SelectContent$1 = forwardRef(({ className, children, position = "popper", viewportClassName, container, ...props }, ref) => /* @__PURE__ */ jsx(SelectPrimitive.Portal, {
	container: container || document.body,
	children: /* @__PURE__ */ jsx(SelectPrimitive.Content, {
		ref,
		className: clsx("openui-select-content", className),
		position,
		...props,
		children: /* @__PURE__ */ jsx(SelectPrimitive.Viewport, {
			className: clsx("openui-select-viewport", viewportClassName),
			"data-position": position,
			children
		})
	})
}));
const MonthsDropdown = (props) => {
	const { className, disabled, onChange, options, value, key, "aria-label": ariaLabel, container } = props;
	const [containerWidth, setContainerWidth] = useState(0);
	const [containerHeight, setContainerHeight] = useState(0);
	useEffect(() => {
		if (!container) return;
		const targetElement = container.children[0]?.children[0];
		if (!targetElement) return;
		const resizeObserver = new ResizeObserver(debounce((entries) => {
			const { width, height } = entries[0]?.contentRect || {};
			setContainerWidth(width || 0);
			setContainerHeight(height || 0);
		}, 100));
		resizeObserver.observe(targetElement);
		return () => {
			resizeObserver.disconnect();
		};
	}, [container]);
	return /* @__PURE__ */ jsxs(Select, {
		onValueChange: (value) => onChange?.({ target: { value: getMonthNumber(value) } }),
		value: getMonthName(Number(value)),
		disabled,
		"aria-label": ariaLabel,
		children: [/* @__PURE__ */ jsx(SelectTrigger, {
			className: clsx("openui-calendar-select-trigger", className),
			children: /* @__PURE__ */ jsx(SelectValue, { placeholder: "Select a month" })
		}), /* @__PURE__ */ jsx(SelectContent$1, {
			container,
			className: "openui-calendar-select-content-months",
			sideOffset: 4,
			alignOffset: 0,
			style: {
				maxHeight: `${containerHeight - 45}px`,
				minWidth: `${containerWidth}px`
			},
			children: options?.map((option) => /* @__PURE__ */ jsx(SelectItem, {
				value: getMonthName(option.value),
				disabled: option.disabled,
				children: option.label
			}, option.value))
		})]
	}, key);
};
const YearsDropdown = (props) => {
	const { className, disabled, onChange, options, value, key, "aria-label": ariaLabel, container, botType } = props;
	const [containerHeight, setContainerHeight] = useState(0);
	useEffect(() => {
		if (!container) return;
		const targetElement = container.children[0]?.children[0];
		if (!targetElement) return;
		const resizeObserver = new ResizeObserver(debounce((entries) => {
			const { height } = entries[0]?.contentRect || {};
			setContainerHeight(height || 0);
		}, 100));
		resizeObserver.observe(targetElement);
		return () => {
			resizeObserver.disconnect();
		};
	}, [container]);
	return /* @__PURE__ */ jsxs(Select, {
		onValueChange: (value) => onChange?.({ target: { value: Number(value) } }),
		value: String(value),
		disabled,
		"aria-label": ariaLabel,
		children: [/* @__PURE__ */ jsx(SelectTrigger, {
			className: clsx("openui-calendar-select-trigger", className),
			children: /* @__PURE__ */ jsx(SelectValue, { placeholder: "Select a month" })
		}), /* @__PURE__ */ jsx(SelectContent$1, {
			container,
			className: "openui-calendar-select-content-years",
			viewportClassName: clsx("openui-calendar-select-viewport", botType === "mobile" && "openui-calendar-select-viewport-mobile"),
			sideOffset: 4,
			alignOffset: -75,
			style: {
				minHeight: `${containerHeight - 45}px`,
				maxHeight: `${containerHeight - 45}px`
			},
			children: options?.map((option) => /* @__PURE__ */ jsx(SelectItem, {
				value: String(option.value),
				disabled: option.disabled,
				showTick: false,
				className: "openui-calendar-select-item",
				children: option.label
			}, option.value))
		})]
	}, key);
};
//#endregion
//#region src/components/Calendar/utils/styles.tsx
const getDayPickerStyles = (botType) => {
	const defaultClassNames = getDefaultClassNames();
	const commonClassNames = {
		root: `${defaultClassNames.root} openui-calendar-root`,
		nav: `${defaultClassNames.nav} ${{
			mobile: "openui-calendar-nav-mobile",
			fullscreen: "openui-calendar-nav-fullscreen",
			tray: "openui-calendar-nav-tray",
			copilot: "openui-calendar-nav-copilot"
		}[botType]}`,
		dropdowns: `${defaultClassNames.dropdowns} ${{
			mobile: "openui-calendar-dropdowns-mobile",
			fullscreen: "openui-calendar-dropdowns-fullscreen",
			tray: "openui-calendar-dropdowns-tray",
			copilot: "openui-calendar-dropdowns-copilot"
		}[botType]}`,
		month_caption: `openui-calendar-month-caption`,
		month_grid: `openui-calendar-month-grid`,
		button_next: `openui-calendar-button-next `,
		button_previous: `openui-calendar-button-previous `,
		today: `openui-calendar-today`,
		disabled: `openui-calendar-disabled`,
		weekdays: `openui-calendar-weekdays`,
		weekday: `openui-calendar-weekday`,
		chevron: `openui-calendar-chevron`,
		month: `openui-calendar-month`,
		months_dropdown: `openui-calendar-months-dropdown`,
		years_dropdown: `openui-calendar-years-dropdown`,
		footer: `openui-calendar-footer`
	};
	return {
		DateSingleClasses: {
			...commonClassNames,
			day_button: "openui-calendar-single-day-button",
			day: "openui-calendar-single-day",
			selected: "openui-calendar-single-day-selected"
		},
		DateRangeClasses: {
			...commonClassNames,
			selected: "",
			range_start: "openui-calendar-range-start",
			range_middle: "openui-calendar-range-middle",
			range_end: "openui-calendar-range-end",
			day_button: "openui-calendar-range-day-button",
			day: "openui-calendar-range-day"
		}
	};
};
//#endregion
//#region src/components/Calendar/Calendar.tsx
const Calendar = forwardRef(({ className, classNames, ...props }, ref) => {
	const { layout } = useLayoutContext();
	const { DateSingleClasses, DateRangeClasses } = getDayPickerStyles(layout);
	const containerRef = useRef(null);
	return /* @__PURE__ */ jsx("div", {
		ref: useMultipleRefs(ref, containerRef),
		className: clsx("openui-calendar-container", className),
		children: /* @__PURE__ */ jsx(DayPicker, {
			captionLayout: "dropdown",
			components: {
				MonthsDropdown: (props) => /* @__PURE__ */ jsx(MonthsDropdown, {
					...props,
					container: containerRef.current
				}),
				YearsDropdown: (props) => /* @__PURE__ */ jsx(YearsDropdown, {
					...props,
					container: containerRef.current
				})
			},
			...props,
			classNames: {
				...props.mode === "single" || props.mode === "multiple" ? DateSingleClasses : DateRangeClasses,
				...classNames
			}
		})
	});
});
//#endregion
//#region src/components/Card/Card.tsx
const variantMap$4 = {
	clear: "openui-card-clear",
	card: "openui-card-card",
	sunk: "openui-card-sunk"
};
const widthMap = {
	standard: "openui-card-standard",
	full: "openui-card-full"
};
const Card = React.forwardRef((props, ref) => {
	const { className, children, variant = "card", width = "standard", ...rest } = props;
	return /* @__PURE__ */ jsx("div", {
		ref,
		className: clsx("openui-card", className, variantMap$4[variant], widthMap[width]),
		...rest,
		children
	});
});
Card.displayName = "Card";
//#endregion
//#region src/components/CardHeader/CardHeader.tsx
const CardHeader = forwardRef((props, ref) => {
	const { icon, title, subtitle, actions, className, styles, ...rest } = props;
	return /* @__PURE__ */ jsxs("div", {
		ref,
		className: clsx("openui-header", className),
		style: styles,
		...rest,
		children: [/* @__PURE__ */ jsxs("div", {
			className: "openui-header-top",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "openui-header-top-left",
				children: [icon && /* @__PURE__ */ jsx("span", {
					className: "openui-header-top-left-icon",
					children: icon
				}), title]
			}), /* @__PURE__ */ jsx("div", {
				className: "openui-header-top-right",
				children: Array.isArray(actions) ? actions.map((action, index) => cloneElement(action, { key: index })) : actions
			})]
		}), subtitle && /* @__PURE__ */ jsx("div", {
			className: "openui-header-bottom",
			children: subtitle
		})]
	});
});
CardHeader.displayName = "CardHeader";
//#endregion
//#region src/components/Charts/hooks/cartesian/useAutoAngleCalculation.ts
const DEFAULT_X_AXIS_HEIGHT = 30;
const MIN_ROTATION_ANGLE = 0;
const X_AXIS_PADDING = 20;
/**
* Calculates the optimal rotation angle and height for X-axis labels using trigonometry.
*
* Uses the Pythagorean theorem:
* - Hypotenuse = maxLabelWidth (the label length)
* - Base = widthOfData or X_AXIS_PADDING (available horizontal space)
* - Height = sqrt(hypotenuse^2 - base^2)
* - Angle = atan(height / base) converted to degrees
*/
const useAutoAngleCalculation = (maxLabelWidth, enabled, widthOfData) => {
	return useMemo(() => {
		if (!enabled) return {
			angle: 0,
			height: DEFAULT_X_AXIS_HEIGHT
		};
		const base = widthOfData ?? X_AXIS_PADDING;
		const hypotenuse = maxLabelWidth;
		if (base >= hypotenuse) {
			const angleRadians = MIN_ROTATION_ANGLE * Math.PI / 180;
			const height = Math.ceil(hypotenuse * Math.sin(angleRadians));
			return {
				angle: -MIN_ROTATION_ANGLE,
				height: Math.max(height, DEFAULT_X_AXIS_HEIGHT)
			};
		}
		const heightSquared = hypotenuse * hypotenuse - base * base;
		const height = Math.sqrt(Math.max(0, heightSquared));
		const angleDegrees = Math.atan(height / base) * 180 / Math.PI;
		const finalAngle = Math.max(angleDegrees, MIN_ROTATION_ANGLE);
		const finalHeight = finalAngle > angleDegrees ? Math.ceil(hypotenuse * Math.sin(finalAngle * Math.PI / 180)) : Math.ceil(height);
		return {
			angle: -finalAngle,
			height: Math.max(finalHeight + 16, DEFAULT_X_AXIS_HEIGHT)
		};
	}, [
		maxLabelWidth,
		enabled,
		widthOfData
	]);
};
//#endregion
//#region src/components/Charts/utils/buildContainerStyle.ts
function buildContainerStyle(chartStyle, fixedWidth, height) {
	const s = { ...chartStyle };
	if (typeof fixedWidth === "string") s["width"] = fixedWidth;
	if (typeof height === "string") s["height"] = height;
	return s;
}
//#endregion
//#region src/components/Charts/utils/dataUtils.ts
const EMPTY = Object.freeze([]);
/** The data, or an empty list if it isn't an array (e.g. null). */
function toChartData(data) {
	return Array.isArray(data) ? data : EMPTY;
}
/** Series keys from every row, in first-seen order. */
const getDataKeys = (data, categoryKey) => {
	const keys = /* @__PURE__ */ new Set();
	for (const row of data) for (const key of Object.keys(row)) if (key !== categoryKey) keys.add(key);
	return Array.from(keys);
};
const get2dChartConfig = (dataKeys, colors, transformedKeys, icons) => {
	return dataKeys.reduce((config, key, index) => ({
		...config,
		[key]: {
			label: key,
			icon: icons?.[key],
			color: colors[index],
			transformed: transformedKeys[key]
		}
	}), {});
};
const getLegendItems = (dataKeys, colors, icons) => {
	return dataKeys.map((key, index) => ({
		key,
		label: key,
		color: colors[index] ?? "#000000",
		icon: icons?.[key]
	}));
};
//#endregion
//#region src/components/Charts/utils/colorLuminance.ts
/** WCAG 2.x relative luminance from 8-bit sRGB channels. Pure. */
const relativeLuminanceFromRgb = (r, g, b) => {
	const linear = (v) => {
		const s = v / 255;
		return s <= .04045 ? s / 12.92 : Math.pow((s + .055) / 1.055, 2.4);
	};
	return .2126 * linear(r) + .7152 * linear(g) + .0722 * linear(b);
};
let normalizerContext;
const luminanceCache = /* @__PURE__ */ new Map();
const LUMINANCE_CACHE_LIMIT = 512;
/**
* Relative luminance of any CSS color string, or null when it can't be
* resolved (SSR, canvas unavailable). Uses canvas fillStyle normalization:
* assigning any valid CSS color reads back as '#rrggbb' (or 'rgba(…)' with
* alpha) per the canvas spec — named colors, hsl(), rgb(), hex shorthand all
* covered with zero parsing code. Invalid colors leave the priming black in
* place and resolve to luminance 0 (light text), a deterministic fallback.
*/
const getColorLuminance = (color) => {
	const cached = luminanceCache.get(color);
	if (cached !== void 0) return cached;
	if (normalizerContext === void 0) normalizerContext = typeof document === "undefined" ? null : document.createElement("canvas").getContext("2d");
	if (!normalizerContext) return null;
	normalizerContext.fillStyle = "#000000";
	normalizerContext.fillStyle = color;
	const normalized = String(normalizerContext.fillStyle);
	let luminance = null;
	if (normalized.startsWith("#") && normalized.length === 7) luminance = relativeLuminanceFromRgb(parseInt(normalized.slice(1, 3), 16), parseInt(normalized.slice(3, 5), 16), parseInt(normalized.slice(5, 7), 16));
	else {
		const match = normalized.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
		if (match) luminance = relativeLuminanceFromRgb(Number(match[1]), Number(match[2]), Number(match[3]));
	}
	if (luminanceCache.size >= LUMINANCE_CACHE_LIMIT) luminanceCache.clear();
	luminanceCache.set(color, luminance);
	return luminance;
};
//#endregion
//#region src/components/Charts/utils/paletteUtils.ts
/**
* The single built-in default ramp.
*
* Predefined named palettes were removed: chart colors now come from the
* react-ui `ThemeProvider`'s `ChartColorPalette` (its `defaultChartPalette` plus
* the per-type tokens). This ramp is only the *floor* — used when the active
* theme provides no chart palette at all. Future presets are expressed by
* configuring that theme layer (e.g. `createTheme({ defaultChartPalette: … })`),
* not by baking palettes into this package.
*/
const OCEAN_DEFAULT = [
	"#0D47A1",
	"#1565C0",
	"#1976D2",
	"#1E88E5",
	"#2196F3",
	"#42A5F5",
	"#64B5F6",
	"#90CAF9",
	"#BBDEFB",
	"#E3F2FD",
	"#EFF8FF"
];
/**
* Built-in diverging ramps for the heatmap's `rampMode="diverging"` when no
* `customPalette` is given. Two hues (blue = negative, orange = positive —
* colorblind-safer than red/green) meeting at a quiet neutral middle bucket;
* zero always lands there because the domain is forced symmetric. Mode-keyed
* because "visually quiet at zero" inverts with the background: near-white
* mid on light surfaces, near-black mid on dark ones, with the EXTREMES
* carrying the saturation in both. Replace with a react-ui
* `divergingChartPalette` token when upstream ships one (same upstream gap
* as `heatmapChartPalette`).
*/
const DIVERGING_DEFAULT_LIGHT = [
	"#0D47A1",
	"#1976D2",
	"#42A5F5",
	"#90CAF9",
	"#D2E6F9",
	"#EEF1F4",
	"#FFE3BF",
	"#FFC97E",
	"#FB9E2C",
	"#EF6C00",
	"#B74D00"
];
const DIVERGING_DEFAULT_DARK = [
	"#8AB8FF",
	"#5C9BF5",
	"#3578D6",
	"#1F56A3",
	"#143A6E",
	"#20242B",
	"#6E4A1A",
	"#A56A1D",
	"#D88B20",
	"#F5A623",
	"#FFC85C"
];
const getDistributedColors = (colors, dataLength) => {
	const n = colors.length;
	if (n === 0 || dataLength <= 0) return [];
	const midIndex = Math.floor(n / 2);
	const wrap = (index) => colors[(index % n + n) % n];
	if (dataLength === 1) return [colors[midIndex]];
	if (dataLength === 2) return [colors[Math.max(midIndex - 1, 0)], colors[Math.min(midIndex + 1, n - 1)]];
	const result = [];
	const offset = Math.floor((dataLength - 1) / 2);
	for (let i = 0; i < dataLength; i++) result.push(wrap(midIndex + (i - offset)));
	return result;
};
/**
* Resolve the color ramp for a chart, in priority order:
*   1. `customPalette`            — explicit per-call override (a raw array)
*   2. `theme[themePaletteName]`  — the per-type token (e.g. `barChartPalette`)
*   3. `theme.defaultChartPalette`— the theme's catch-all chart palette
*   4. `OCEAN_DEFAULT`            — the built-in floor
*
* Pure (no hooks) so it can be unit-tested directly.
*/
const resolvePalette = (theme, themePaletteName, customPalette) => {
	return [
		customPalette,
		theme[themePaletteName],
		theme.defaultChartPalette
	].find((p) => p && p.length > 0) ?? OCEAN_DEFAULT;
};
/**
* Distributed series colors for a chart, themed via the react-ui ThemeProvider.
* `themePaletteName` is the per-type token the chart asks for (callers pass
* `"barChartPalette"`, `"lineChartPalette"`, … or `"defaultChartPalette"`).
*/
const useChartPalette = ({ customPalette, themePaletteName, dataLength }) => {
	const { theme } = useTheme();
	const palette = resolvePalette(theme, themePaletteName, customPalette);
	return useMemo(() => {
		return getDistributedColors(palette, dataLength);
	}, [palette, dataLength]);
};
/**
* A palette read as a sequential low → high ramp (heatmap, calendar levels),
* oriented so its low end is the color nearest the surface: the lightest in
* light mode, the darkest in dark mode. Low values then fade into the
* background and high values stand out. Theme and built-in palettes run dark →
* light (the series order), so light mode reverses them.
*/
const orientRampToSurface = (ramp, mode) => {
	if (ramp.length < 2) return ramp;
	const first = getColorLuminance(ramp[0]);
	const last = getColorLuminance(ramp[ramp.length - 1]);
	return (first !== null && last !== null ? first > last : false) === (mode !== "dark") ? ramp : [...ramp].reverse();
};
//#endregion
//#region src/components/Charts/hooks/core/useSeriesVisibility.ts
function useSeriesVisibility(seriesKeys) {
	const [hiddenSeries, setHiddenSeries] = useState(/* @__PURE__ */ new Set());
	return {
		hiddenSeries,
		toggleSeries: useCallback((key) => {
			setHiddenSeries((prev) => {
				const next = new Set(prev);
				if (next.has(key)) next.delete(key);
				else {
					if (seriesKeys.filter((k) => next.has(k)).length >= seriesKeys.length - 1) return prev;
					next.add(key);
				}
				return next;
			});
		}, [seriesKeys])
	};
}
//#endregion
//#region src/components/Charts/hooks/core/useTransformedKeys.ts
const useTransformedKeys = (keys) => {
	const nextIdRef = useRef(0);
	const cacheRef = useRef({});
	return useMemo(() => {
		return keys.reduce((acc, key) => {
			if (!cacheRef.current[key]) cacheRef.current[key] = `tk-${nextIdRef.current++}`;
			acc[key] = cacheRef.current[key];
			return acc;
		}, {});
	}, [keys]);
};
//#endregion
//#region src/components/Charts/hooks/core/useChartData.ts
function useChartData({ data, categoryKey, themePaletteName, customPalette, icons }) {
	const catKey = String(categoryKey);
	const allDataKeys = useMemo(() => getDataKeys(data, catKey), [data, catKey]);
	const { hiddenSeries, toggleSeries } = useSeriesVisibility(allDataKeys);
	const dataKeys = useMemo(() => allDataKeys.filter((k) => !hiddenSeries.has(k)), [allDataKeys, hiddenSeries]);
	const colors = useChartPalette({
		customPalette,
		themePaletteName,
		dataLength: allDataKeys.length
	});
	const transformedKeys = useTransformedKeys(allDataKeys);
	const chartConfig = useMemo(() => get2dChartConfig(allDataKeys, colors, transformedKeys, icons), [
		allDataKeys,
		colors,
		transformedKeys,
		icons
	]);
	return {
		catKey,
		allDataKeys,
		dataKeys,
		hiddenSeries,
		toggleSeries,
		colors,
		transformedKeys,
		chartConfig,
		colorMap: useMemo(() => {
			return allDataKeys.reduce((map, key) => {
				map[key] = chartConfig[key]?.color ?? "#000";
				return map;
			}, {});
		}, [allDataKeys, chartConfig]),
		chartStyle: useMemo(() => {
			return allDataKeys.reduce((styles, key) => {
				const transformedKey = transformedKeys[key];
				const color = chartConfig[key]?.color;
				return {
					...styles,
					[`--color-${transformedKey}`]: color
				};
			}, {});
		}, [
			allDataKeys,
			transformedKeys,
			chartConfig
		]),
		legendItems: useMemo(() => getLegendItems(allDataKeys, colors, icons), [
			allDataKeys,
			colors,
			icons
		])
	};
}
//#endregion
//#region src/components/Charts/hooks/core/useChartHover.ts
function useChartHover({ data, onClick }) {
	const [hoveredIndex, setHoveredIndex] = useState(null);
	const [mousePos, setMousePos] = useState(null);
	return {
		hoveredIndex,
		mousePos,
		createMouseHandlers: useCallback((findIndex) => {
			const handleMouseMove = (event) => {
				const [mouseX, mouseY] = pointer(event.nativeEvent, event.currentTarget);
				setHoveredIndex(findIndex(mouseX, mouseY));
				setMousePos({
					x: event.clientX,
					y: event.clientY
				});
			};
			const handleMouseLeave = () => {
				setHoveredIndex(null);
				setMousePos(null);
			};
			const handleTouchMove = (event) => {
				const touch = event.touches[0];
				if (!touch) return;
				const svgRect = event.currentTarget.getBoundingClientRect();
				setHoveredIndex(findIndex(touch.clientX - svgRect.left, touch.clientY - svgRect.top));
				setMousePos({
					x: touch.clientX,
					y: touch.clientY
				});
			};
			const handleTouchEnd = () => {
				setHoveredIndex(null);
				setMousePos(null);
			};
			return {
				handleMouseMove,
				handleMouseLeave,
				handleTouchMove,
				handleTouchEnd,
				handleClick: onClick ? (event) => {
					const [mouseX, mouseY] = pointer(event.nativeEvent, event.currentTarget);
					const idx = findIndex(mouseX, mouseY);
					if (idx >= 0 && idx < data.length) onClick(data[idx], idx);
				} : void 0
			};
		}, [onClick, data])
	};
}
//#endregion
//#region src/components/Charts/utils/chartValue.ts
/** A value as a number, or null if missing (null, NaN, "", non-numeric). 0 stays 0. */
function toChartNumber(value) {
	if (typeof value === "number") return Number.isFinite(value) ? value : null;
	if (typeof value === "boolean") return value ? 1 : 0;
	if (typeof value === "bigint" || value instanceof Date) {
		const n = Number(value);
		return Number.isFinite(n) ? n : null;
	}
	if (typeof value === "string") {
		if (value.trim() === "") return null;
		const n = Number(value);
		return Number.isFinite(n) ? n : null;
	}
	return null;
}
/** Tooltip text for a missing value. */
const MISSING_VALUE_LABEL = "No data";
/** Values per row and series, null where missing. */
function stackInputRows(data, dataKeys) {
	return data.map((row) => dataKeys.map((key) => toChartNumber(row[key])));
}
/** The stack input for `data`: one row per data row, one column per series. */
function stackValues(data, dataKeys) {
	const rows = stackInputRows(data, dataKeys);
	return {
		values: rows.map((row) => row.map((v) => v ?? 0)),
		drawn: rows.map((row) => row.map((v) => v !== null))
	};
}
//#endregion
//#region src/components/Charts/hooks/core/useTooltipPayload.ts
/**
* Content equality for tooltip payloads — the memo key `useTooltipPayload`
* uses to keep a stable object identity across data ticks. Pure; unit-tested.
*/
function tooltipPayloadEqual(a, b) {
	if (a === b) return true;
	if (a === null || b === null) return false;
	if (a.label !== b.label || a.items.length !== b.items.length) return false;
	for (let i = 0; i < a.items.length; i++) {
		const x = a.items[i];
		const y = b.items[i];
		if (x.name !== y.name || x.value !== y.value || x.color !== y.color) return false;
	}
	return true;
}
function useTooltipPayload(hoveredIndex, data, dataKeys, catKey, chartConfig) {
	const lastRef = useRef(null);
	return useMemo(() => {
		if (hoveredIndex === null || hoveredIndex >= data.length) return null;
		const row = data[hoveredIndex];
		const next = {
			label: String(row[catKey]),
			items: dataKeys.map((key) => ({
				name: key,
				value: toChartNumber(row[key]) ?? "No data",
				color: chartConfig[key]?.color ?? "#000"
			}))
		};
		if (tooltipPayloadEqual(lastRef.current, next)) return lastRef.current;
		lastRef.current = next;
		return next;
	}, [
		hoveredIndex,
		data,
		dataKeys,
		catKey,
		chartConfig
	]);
}
//#endregion
//#region src/components/Charts/utils/constants.ts
/**
* Brand prefix for every chart class name and `@keyframes` name the library
* emits (`openui-bar-chart-container`, `openui-chart-tooltip`,
* `openui-fade-appear`, …). Always compose class names from this constant;
* never hardcode the brand token in TSX/TS.
* SCSS can't read TS constants: `_prefix.scss` mirrors this as `$prefix`
* — change BOTH or the stylesheets stop matching the DOM.
* NOTE: the `data-openui-chart` print/PPTX attribute is a backend contract and
* deliberately NOT derived from this prefix (see `useExportChartData`).
*/
const CHART_CLASS_PREFIX = "openui";
/**
* Resolve the d3 tick-count hint for the y-axis (labels) AND the horizontal
* gridlines — they share the y-scale, so both MUST call this with the same
* arguments to stay in lockstep.
*
* - When `override` is a finite number the caller-supplied hint wins, floored
*   at 2 (a chart with fewer than two ticks reads as broken).
* - Otherwise the count is derived from the chart height at ~1 tick per
*   `MIN_TICK_SPACING` (40) px, floored at 2 — the historical default. With
*   `override` absent this is byte-identical to the old inline formula
*   `Math.max(2, Math.floor(chartHeight / MIN_TICK_SPACING))`.
*
* The result is only a HINT: d3's `scale.ticks(count)` treats it as a target
* and returns nice round values near it, so the rendered tick count can differ.
*/
const resolveTickCount = (chartHeight, override) => override != null && Number.isFinite(override) ? Math.max(2, Math.floor(override)) : Math.max(2, Math.floor(chartHeight / 40));
//#endregion
//#region src/components/Charts/utils/resolveShouldFitLegend.ts
/**
* Whether the legend's measured height should be deducted from the chart's
* drawing height (legend laid out INSIDE the pinned box) versus placed below an
* auto-height chart.
*
* An explicit `fitLegendInHeight` always wins; otherwise default to "fit" when
* the consumer pinned a `height`. The test is `height !== undefined`, NOT
* `!!height` — a pinned `height: 0` (or `""`) is still an explicit height and
* must count as "fit"; `!!height` wrongly collapsed those to false (the R10
* skew, where one cartesian site disagreed with the five non-cartesian ones).
*/
function resolveShouldFitLegend(fitLegendInHeight, height) {
	return fitLegendInHeight ?? height !== void 0;
}
//#endregion
//#region src/components/Charts/utils/scrollUtils.ts
const DENSITY_SPACING = {
	compact: 48,
	default: 72,
	spacious: 96
};
const MIN_SINGLE_POINT_WIDTH = 200;
const getWidthOfData = (data, containerWidth, groupWidth = getWidthOfGroup()) => {
	if (data.length === 0) return containerWidth;
	const width = data.length * groupWidth;
	if (containerWidth >= width) return containerWidth;
	if (data.length === 1) return Math.max(width, MIN_SINGLE_POINT_WIDTH);
	return width;
};
const findNearestSnapPosition = (snapPositions, currentScroll, direction) => {
	let currentIndex = 0;
	for (let i = 0; i < snapPositions.length; i++) {
		const snapPosition = snapPositions[i];
		if (snapPosition !== void 0 && currentScroll >= snapPosition) currentIndex = i;
		else break;
	}
	if (direction === "left") return Math.max(0, currentIndex - 1);
	else return Math.min(snapPositions.length - 1, currentIndex + 1);
};
function getWidthOfGroup(density = "default") {
	return DENSITY_SPACING[density];
}
const getSnapPositions = (data, groupWidth = getWidthOfGroup()) => {
	if (data.length === 0) return [0];
	const positions = [0];
	for (let i = 1; i < data.length; i++) positions.push(i * groupWidth);
	return positions;
};
const ELLIPSIS = "…";
const measure = (ctx, s) => ctx.measureText(s).width;
/**
* Parse line-height (px) from a CSS font shorthand.
* Handles px line-heights ("400 12px/15px Inter") and unitless multipliers
* ("400 12px/1.25 Inter"); falls back to the browser default (1.2×).
*/
function parseLineHeight(fontShorthand) {
	const sizeMatch = fontShorthand.match(/(\d+(?:\.\d+)?)px/);
	const fontSize = sizeMatch ? parseFloat(sizeMatch[1]) : 12;
	const lhMatch = fontShorthand.match(/\/(\d+(?:\.\d+)?)(px)?/);
	if (!lhMatch) return Math.ceil(fontSize * 1.2);
	const lhValue = parseFloat(lhMatch[1]);
	return !!lhMatch[2] ? lhValue : Math.ceil(fontSize * lhValue);
}
/** Trim `line` and append an ellipsis so it fits within `maxWidth`. */
function withEllipsis(ctx, line, maxWidth) {
	let chars = Array.from(line);
	while (chars.length > 0 && measure(ctx, chars.join("") + ELLIPSIS) > maxWidth) chars = chars.slice(0, -1);
	return chars.join("").trimEnd() + ELLIPSIS;
}
/** Single-line: return `text` unchanged if it fits, else a measured-trim ellipsis. */
function truncateToWidth(ctx, text, maxWidth) {
	if (maxWidth <= 0 || !text) return text;
	if (measure(ctx, text) <= maxWidth) return text;
	return withEllipsis(ctx, text, maxWidth);
}
/**
* Wrap `text` into lines that each fit `maxWidth` (CSS `break-word` behaviour:
* over-long words break mid-word), capped at `maxLines`. If the text overflows
* the cap, the last kept line is ellipsized. Returns the lines to render as
* `<tspan>`s — and `.length` is the line count the axis band reserves space for.
*/
function wrapLabelLines(ctx, text, maxWidth, maxLines = 3) {
	if (!text) return [""];
	if (maxWidth <= 0) return [text];
	const words = text.split(/\s+/).filter(Boolean);
	const lines = [];
	let line = "";
	const commit = () => {
		if (line) {
			lines.push(line);
			line = "";
		}
	};
	for (const word of words) if (measure(ctx, word) > maxWidth) for (const ch of word) {
		if (line && measure(ctx, line + ch) > maxWidth) commit();
		line += ch;
	}
	else {
		const candidate = line ? `${line} ${word}` : word;
		if (line && measure(ctx, candidate) > maxWidth) {
			commit();
			line = word;
		} else line = candidate;
	}
	commit();
	if (lines.length === 0) return [text];
	if (lines.length <= maxLines) return lines;
	const kept = lines.slice(0, maxLines);
	kept[maxLines - 1] = withEllipsis(ctx, kept[maxLines - 1], maxWidth);
	return kept;
}
//#endregion
//#region src/components/Charts/utils/xAxisLabelLayout.ts
/**
* The x-axis label band never takes more than this share of the chart's
* drawable height, so the plot always keeps the rest. Labels that don't fit
* are truncated instead of growing the band.
*/
const MAX_X_AXIS_HEIGHT_SHARE = .5;
const X_AXIS_LABEL_PADDING$1 = 13;
const MIN_X_AXIS_HEIGHT = 30;
/** Horizontal space kept between neighbouring labels in the condensed layout. */
const LABEL_GAP$2 = 8;
/**
* The narrowest box a horizontal condensed label is truncated into. When a
* category is narrower than this, only every n-th label is drawn so each one
* still has room for a few characters.
*/
const MIN_LABEL_WIDTH = 40;
/** The scrolling layout grows a category to at most this many times `slotWidth`. */
const MAX_SLOT_GROWTH = 3;
/**
* Whether `label` shows in full at `width`: on one line when `maxLines` is 1,
* otherwise wrapped into at most `maxLines` lines without breaking a word.
*/
function fitsInFull(ctx, label, width, maxLines) {
	if (ctx.measureText(label).width <= width) return true;
	if (maxLines <= 1) return false;
	return label.split(/\s+/).every((word) => ctx.measureText(word).width <= width) && wrapLabelLines(ctx, label, width, Number.POSITIVE_INFINITY).length <= maxLines;
}
/**
* The narrowest width in `[lo, hi]` at which `label` shows in full, given that
* it does at `hi`. Greedy wrapping never needs more lines at a larger width,
* so this bisects, then snaps to the widest line of the wrap it found: the
* wrap is the same at that width, so the result is an exact text width
* whatever the search bounds.
*/
function narrowestFullWidth(ctx, label, maxLines, lo, hi) {
	if (fitsInFull(ctx, label, lo, maxLines)) return lo;
	while (hi - lo > .5) {
		const mid = (lo + hi) / 2;
		if (fitsInFull(ctx, label, mid, maxLines)) hi = mid;
		else lo = mid;
	}
	const lines = wrapLabelLines(ctx, label, hi, Number.POSITIVE_INFINITY);
	return Math.max(...lines.map((line) => ctx.measureText(line).width));
}
/**
* Lays out the x-axis category labels inside a band capped at `maxHeight`.
* The band never grows past the cap. The condensed layout truncates labels
* that don't fit it with an ellipsis (the renderer shows the full text on
* hover); the scrolling layout first widens its categories (see
* `visibleWidth`) so the labels show in full.
*/
function layoutXAxisLabels(ctx, labels, { variant, slotWidth: minSlotWidth, maxHeight, lineHeight, condensed, visibleWidth = 0, labelShare = 1 }) {
	const singleLineHeight = Math.max(lineHeight + X_AXIS_LABEL_PADDING$1, MIN_X_AXIS_HEIGHT);
	const cap = Math.max(singleLineHeight, Math.floor(maxHeight));
	const lineCap = Math.max(1, Math.min(3, Math.floor((cap - X_AXIS_LABEL_PADDING$1) / lineHeight)));
	let slotWidth = minSlotWidth;
	if (!condensed && labels.length > 0 && visibleWidth > minSlotWidth) {
		const maxSlotWidth = Math.max(minSlotWidth, Math.min(MAX_SLOT_GROWTH * minSlotWidth, visibleWidth / 2));
		const lines = variant === "multiLine" ? lineCap : 1;
		const floor = minSlotWidth * labelShare;
		const ceiling = maxSlotWidth * labelShare;
		let needed = floor;
		for (const label of new Set(labels)) {
			if (fitsInFull(ctx, label, needed, lines) || !fitsInFull(ctx, label, ceiling, lines)) continue;
			const oneLine = ctx.measureText(label).width;
			needed = lines <= 1 ? oneLine : narrowestFullWidth(ctx, label, lines, needed, Math.min(ceiling, oneLine));
		}
		if (needed > floor) {
			const tight = Math.ceil(needed / labelShare);
			const unscrolled = visibleWidth / labels.length;
			const roomy = tight <= unscrolled ? Math.min(tight + LABEL_GAP$2, unscrolled) : tight + LABEL_GAP$2;
			slotWidth = Math.min(maxSlotWidth, Math.max(minSlotWidth, roomy));
		}
	}
	const singleLine = {
		angle: 0,
		interval: 1,
		labelWidth: condensed ? slotWidth : slotWidth * labelShare,
		maxLines: 1,
		height: singleLineHeight,
		slotWidth
	};
	if (labels.length === 0 || slotWidth <= 0) return singleLine;
	const widest = Math.max(...labels.map((label) => ctx.measureText(label).width));
	if (condensed && variant === "angled" && widest > slotWidth - LABEL_GAP$2) {
		const sin = Math.sin(Math.abs(-45) * Math.PI / 180);
		const interval = Math.max(1, Math.ceil(lineHeight / sin / slotWidth));
		const needed = Math.ceil((widest + lineHeight) * sin) + 4;
		const height = Math.min(cap, Math.max(singleLineHeight, needed));
		return {
			angle: -45,
			interval,
			labelWidth: Math.max(0, (height - 4) / sin - lineHeight),
			maxLines: 1,
			height,
			slotWidth
		};
	}
	let interval = 1;
	let labelWidth = singleLine.labelWidth;
	if (condensed) {
		const minWidth = Math.min(widest, MIN_LABEL_WIDTH) + LABEL_GAP$2;
		interval = Math.min(labels.length, Math.max(1, Math.ceil(minWidth / slotWidth)));
		labelWidth = slotWidth * interval - LABEL_GAP$2;
	}
	if (variant !== "multiLine") return {
		...singleLine,
		interval,
		labelWidth
	};
	let lines = 1;
	labels.forEach((label, i) => {
		if (i % interval !== 0) return;
		lines = Math.max(lines, wrapLabelLines(ctx, label, labelWidth, lineCap).length);
	});
	const height = Math.max(lines * lineHeight + X_AXIS_LABEL_PADDING$1, MIN_X_AXIS_HEIGHT);
	return {
		angle: 0,
		interval,
		labelWidth,
		maxLines: lines,
		height,
		slotWidth
	};
}
//#endregion
//#region src/components/Charts/hooks/core/useContainerSize.ts
function useContainerSize(ref, fixedWidth, fixedHeight) {
	const [size, setSize] = useState({
		width: 0,
		height: 0
	});
	const numericWidth = typeof fixedWidth === "number" ? fixedWidth : void 0;
	const numericHeight = typeof fixedHeight === "number" ? fixedHeight : void 0;
	useEffect(() => {
		if (numericWidth && numericHeight || !ref.current) return;
		const stopObserving = observeResize(ref.current, (entries) => {
			for (const entry of entries) setSize({
				width: entry.contentRect.width,
				height: entry.contentRect.height
			});
		});
		setSize({
			width: ref.current.clientWidth,
			height: ref.current.clientHeight
		});
		return stopObserving;
	}, [
		numericWidth,
		numericHeight,
		ref
	]);
	return {
		width: numericWidth ?? size.width,
		height: numericHeight ?? (typeof fixedHeight === "string" ? size.height : 0)
	};
}
//#endregion
//#region src/components/Charts/hooks/core/useLegendHeight.ts
/**
* Observed height of a legend-like element below the chart.
*
* `showLegend` is the ONLY live dependency — `legendRef` is a stable useRef
* object, so the effect cannot see the element being swapped for a new node.
* Consumers that conditionally UNMOUNT the measured element (e.g. charts
* hiding their legend while data is empty) must therefore flip `showLegend`
* in lockstep (`show && !isEmpty`): the flip re-runs the effect, which
* re-observes whatever node is mounted by then. Without the flip, the
* observer would stay on the detached node and the height would go stale.
*/
function useLegendHeight(legendRef, showLegend) {
	const [legendHeight, setLegendHeight] = useState(0);
	useEffect(() => {
		const el = legendRef.current;
		if (!el) {
			setLegendHeight(0);
			return;
		}
		setLegendHeight(el.getBoundingClientRect().height);
		return observeResize(el, (entries) => {
			for (const entry of entries) setLegendHeight(entry.contentRect.height);
		});
	}, [showLegend, legendRef]);
	return legendHeight;
}
//#endregion
//#region src/components/Charts/hooks/core/measureFontScope.ts
/**
* The CSS custom properties that style every native-SVG tick/axis label — the
* `svg-tick-label` mixin (shared/cartesian/chartBase.scss) compiles to
* `font: var(--openui-text-label-xs); letter-spacing: var(--openui-text-label-xs-letter-spacing)`.
* Text measurement MUST read the same channel: resolving the font from the JS
* theme context instead once clipped every axis label inside presentation
* slides, because a duplicated @openuidev/react-ui module gave the charts a
* different ThemeContext instance (12px default) than the one the slide's
* ThemeProvider wrote its 20px tokens to — while the CSS cascade, immune to JS
* module identity, rendered the 20px var. Same-channel measurement makes the
* budgets immune to that entire failure class (context splits, portals,
* out-of-scope rendering).
*/
const TICK_FONT_CSS_VAR = "--openui-text-label-xs";
const TICK_LETTER_SPACING_CSS_VAR = "--openui-text-label-xs-letter-spacing";
/**
* The element whose computed styles carry the theme scope the chart renders
* under. Provided by the chart containers (ChartShell, CartesianChartLayout)
* with their persistent container ref, so any measuring component rendered
* inside them — XAxis, RadarAxisLabels, HeatmapCells, the legend — picks up
* the render-scope font with no prop threading. Orchestrator-level hooks run
* ABOVE the provider and pass their own container ref explicitly instead.
*/
const MeasureFontScopeContext = createContext(null);
/**
* Measurement-font precedence: the CSS var actually styling the ticks wins;
* the JS theme token is the fallback (no DOM scope yet — e.g. the render
* before refs attach); the react-ui default is the floor. Pure — unit-tested
* without a DOM.
*/
function resolveMeasureFont(cssVarFont, themeFont) {
	const fromCss = cssVarFont?.trim();
	if (fromCss) return fromCss;
	const fromTheme = themeFont?.trim();
	if (fromTheme) return fromTheme;
	return "400 12px/1.25 Inter";
}
//#endregion
//#region src/components/Charts/hooks/core/useHydrated.ts
const emptySubscribe = () => () => {};
/**
* False during SSR AND during the hydration render — so server HTML and the
* first client render agree — then true immediately after hydration (React
* re-renders subscribers when the server snapshot differs). On pure client
* mounts (no SSR) it is true from the very first render, so client-only
* consumers pay nothing.
*
* Use this instead of `typeof window` checks for anything that affects
* RENDERED OUTPUT (measured widths, label geometry): a `typeof window` branch
* flips between the server render and the hydration render, which is exactly
* the hydration-mismatch React warns about — and mismatched attributes are
* never patched, so the DOM keeps the stale server value forever.
*/
function useHydrated$1() {
	return useSyncExternalStore(emptySubscribe, () => true, () => false);
}
//#endregion
//#region src/components/Charts/hooks/core/useCanvasContextForLabelSize.ts
const subscribeFontsReady = (onStoreChange) => {
	if (typeof document === "undefined" || document.fonts?.status === "loaded") return () => {};
	let active = true;
	document.fonts?.ready.then(() => {
		if (active) onStoreChange();
	});
	return () => {
		active = false;
	};
};
const getFontsReady = () => typeof document !== "undefined" && document.fonts?.status === "loaded";
const getServerFontsReady = () => false;
const useCanvasContextForLabelSize = (scopeRef) => {
	const { theme: userTheme } = useTheme();
	const hydrated = useHydrated$1();
	const contextScope = useContext(MeasureFontScopeContext);
	const fontsReady = useSyncExternalStore(subscribeFontsReady, getFontsReady, getServerFontsReady);
	const scope = scopeRef ?? contextScope;
	const [scopeEl, setScopeEl] = useState(null);
	useIsomorphicLayoutEffect(() => {
		setScopeEl((prev) => {
			const el = scope?.current ?? null;
			return prev === el ? prev : el;
		});
	});
	return useMemo(() => {
		const themeFont = userTheme.textLabelXs;
		if (!hydrated || typeof document === "undefined") return {
			measureText: () => ({ width: 0 }),
			font: resolveMeasureFont(null, themeFont)
		};
		const scopeStyle = scopeEl ? getComputedStyle(scopeEl) : null;
		const font = resolveMeasureFont(scopeStyle?.getPropertyValue(TICK_FONT_CSS_VAR), themeFont);
		const letterSpacing = scopeStyle?.getPropertyValue(TICK_LETTER_SPACING_CSS_VAR).trim();
		const context = document.createElement("canvas").getContext("2d");
		if (!context) return {
			measureText: () => ({ width: 0 }),
			font
		};
		context.font = font;
		if (letterSpacing && "letterSpacing" in context) context.letterSpacing = letterSpacing;
		return {
			measureText: (text) => context.measureText(text),
			font
		};
	}, [
		userTheme.textLabelXs,
		hydrated,
		scopeEl,
		fontsReady
	]);
};
//#endregion
//#region src/components/Charts/hooks/cartesian/useXAxisLabelLayout.ts
/**
* The x-axis label layout (`layoutXAxisLabels`) measured with the render-scope
* tick font (`scopeRef` — see measureFontScope.ts).
*/
const useXAxisLabelLayout = (data, categoryKey, options, scopeRef) => {
	const context = useCanvasContextForLabelSize(scopeRef);
	const { variant, slotWidth, maxHeight, condensed, visibleWidth, labelShare } = options;
	return useMemo(() => layoutXAxisLabels(context, data.map((d) => String(d[categoryKey])), {
		variant,
		slotWidth,
		maxHeight,
		condensed,
		visibleWidth,
		labelShare,
		lineHeight: parseLineHeight(context.font)
	}), [
		context,
		data,
		categoryKey,
		variant,
		slotWidth,
		maxHeight,
		condensed,
		visibleWidth,
		labelShare
	]);
};
//#endregion
//#region src/components/Charts/utils/styleUtils.ts
const numberTickFormatter = (value) => {
	if (typeof value === "number") {
		const absValue = Math.abs(value);
		if (absValue >= 0xe8d4a51000) return (value / 0xe8d4a51000).toFixed(absValue >= 0x9184e72a000 ? 0 : 1) + "T";
		else if (absValue >= 1e9) return (value / 1e9).toFixed(absValue >= 1e10 ? 0 : 1) + "B";
		else if (absValue >= 1e6) return (value / 1e6).toFixed(absValue >= 1e7 ? 0 : 1) + "M";
		else if (absValue >= 1e3) return (value / 1e3).toFixed(absValue >= 1e4 ? 0 : 1) + "K";
		else {
			if (value % 1 !== 0) return value.toFixed(2);
			return value.toString();
		}
	}
	return String(value);
};
const createAxisTickFormatter = (ticks) => {
	const [first, second] = ticks;
	if (first === void 0 || second === void 0) return numberTickFormatter;
	const gap = Math.abs(second - first);
	if (!Number.isFinite(gap) || gap === 0) return numberTickFormatter;
	const roundingError = Math.max(Math.abs(first), Math.abs(second)) * Number.EPSILON;
	const precision = Math.max(0, -Math.floor(Math.log10(gap + roundingError)));
	return (value) => {
		if (value === 0 || Math.abs(value) >= 1e3) return numberTickFormatter(value);
		return precision <= 100 ? value.toFixed(precision) : value.toString();
	};
};
const DEFAULT_MIN_Y_AXIS_WIDTH = 20;
const DEFAULT_MAX_Y_AXIS_WIDTH = 200;
const DEFAULT_Y_AXIS_PADDING = 10;
const measureYAxisWidth = (ticks, context, options) => {
	const minWidth = options?.minWidth ?? DEFAULT_MIN_Y_AXIS_WIDTH;
	const maxWidth = options?.maxWidth ?? DEFAULT_MAX_Y_AXIS_WIDTH;
	const padding = options?.padding ?? DEFAULT_Y_AXIS_PADDING;
	const formatTick = createAxisTickFormatter(ticks);
	let maxTextWidth = 0;
	for (const tick of ticks) {
		const w = context.measureText(formatTick(tick)).width;
		if (w > maxTextWidth) maxTextWidth = w;
	}
	return Math.max(minWidth, Math.min(maxWidth, Math.ceil(maxTextWidth) + padding));
};
/**
* Width for a y-axis whose tick count is only known as a range.
*
* The axis draws `scale.ticks(count)` and the count follows the chart height,
* which is not always settled when the width is needed. A different count can
* mean a different tick gap, and the gap sets how many decimals the labels
* carry, so the width must fit the widest set the axis can end up drawing.
*/
const measureYAxisWidthForTickCounts = (scale, minCount, maxCount, context) => {
	const from = Math.min(minCount, maxCount);
	const to = Math.max(minCount, maxCount);
	let width = 0;
	for (let count = from; count <= to; count++) width = Math.max(width, measureYAxisWidth(scale.ticks(count), context));
	return width;
};
//#endregion
//#region src/components/Charts/utils/stackGroups.ts
function getBarSlots(dataKeys, stackGroups) {
	const slots = [];
	const groups = /* @__PURE__ */ new Map();
	for (const key of dataKeys) {
		const id = stackGroups && Object.hasOwn(stackGroups, key) ? stackGroups[key] : void 0;
		const existing = id === void 0 ? void 0 : groups.get(id);
		if (existing) existing.push(key);
		else {
			const slot = [key];
			slots.push(slot);
			if (id !== void 0) groups.set(id, slot);
		}
	}
	return slots;
}
function getBarSegments(row, keys) {
	if (keys.length === 1) {
		const key = keys[0];
		return [{
			key,
			from: 0,
			to: Number(row[key]) || 0,
			rounded: true
		}];
	}
	const segments = [];
	let positive = 0;
	let negative = 0;
	let lastPositive;
	let lastNegative;
	for (const key of keys) {
		const value = toChartNumber(row[key]) ?? 0;
		if (value > 0) {
			lastPositive = {
				key,
				from: positive,
				to: positive + value,
				rounded: false
			};
			positive = lastPositive.to;
			segments.push(lastPositive);
		} else if (value < 0) {
			lastNegative = {
				key,
				from: negative,
				to: negative + value,
				rounded: false
			};
			negative = lastNegative.to;
			segments.push(lastNegative);
		}
	}
	if (lastPositive) lastPositive.rounded = true;
	if (lastNegative) lastNegative.rounded = true;
	return segments;
}
//#endregion
//#region src/components/Charts/utils/yDomain.ts
/**
* The y domain for cartesian value charts, always anchored through zero.
*
* Non-stacked: `[min(0, dataMin), max(0, dataMax)]`. Stacked with `"sign"`:
* per-row positive values stack up from zero and negative values stack down —
* the offset `useStackedData` applies — so the extent is
* `[min(0, lowest negative sum), max(0, highest positive sum)]`. Stacked with
* `"none"`: the extent covers every intermediate running total of each row.
* All-non-negative data yields `[0, max]` either way.
*
* Single source of truth for BOTH `useYScale` (the rendered scale) and
* `useYAxisWidth` (tick-label measurement): the measured ticks are exactly the
* rendered ones by construction, including stacked totals — the old width hook
* measured per-value maxima and clipped stacked top ticks.
*/
const computeYDomain = (data, dataKeys, stacked, stackOffset = "sign", stackGroups) => {
	let min = 0;
	let max = 0;
	const area = stacked && stackOffset === "none" ? stackValues(data, dataKeys) : null;
	const slots = !stacked && stackGroups ? getBarSlots(dataKeys, stackGroups) : void 0;
	data.forEach((row, rowIndex) => {
		if (area) {
			let total = 0;
			area.values[rowIndex].forEach((value, k) => {
				total += value;
				if (!area.drawn[rowIndex][k]) return;
				if (total > max) max = total;
				if (total < min) min = total;
			});
		} else if (stacked) {
			let positiveSum = 0;
			let negativeSum = 0;
			for (const key of dataKeys) {
				const value = Number(row[key]) || 0;
				if (value >= 0) positiveSum += value;
				else negativeSum += value;
			}
			if (positiveSum > max) max = positiveSum;
			if (negativeSum < min) min = negativeSum;
		} else if (slots) for (const slot of slots) {
			let positiveSum = 0;
			let negativeSum = 0;
			for (const key of slot) {
				const value = slot.length === 1 ? Number(row[key]) || 0 : toChartNumber(row[key]) ?? 0;
				if (value >= 0) positiveSum += value;
				else negativeSum += value;
			}
			if (positiveSum > max) max = positiveSum;
			if (negativeSum < min) min = negativeSum;
		}
		else for (const key of dataKeys) {
			const value = Number(row[key]) || 0;
			if (value > max) max = value;
			if (value < min) min = value;
		}
	});
	return [min, max];
};
//#endregion
//#region src/components/Charts/hooks/cartesian/useYAxisWidth.ts
const DEFAULT_Y_AXIS_WIDTH = 40;
/**
* Width reserved for the y-axis labels.
*
* The axis only ever renders the scale's `.ticks()` — a handful of "nice" round
* numbers — so we size against exactly those, via the shared `measureYAxisWidth`
* helper (the scatter chart already sizes this way). Measuring every raw data
* value instead, as this hook used to, is both wasteful (O(rows × series)
* `measureText` calls) and wrong:
*   - `.nice()` lifts the domain, so a data max of 950 yields a top tick of
*     "1.0K" (4 chars) — wider than the raw "950" the old code measured, so the
*     real tick label clipped.
*   - fractional data (e.g. 47.38) formats to a string the axis never shows.
*
* The domain comes from the same `computeYDomain` the rendered scale uses —
* stacked totals and negative extents included — so the measured labels are
* the rendered ones by construction.
*/
const useYAxisWidth = (data, dataKeys, stacked, options) => {
	const { tickCount, chartHeightRange, scopeRef, stackOffset = "sign", stackGroups } = options ?? {};
	const minChartHeight = chartHeightRange?.min;
	const maxChartHeight = chartHeightRange?.max;
	const context = useCanvasContextForLabelSize(scopeRef);
	const hydrated = useHydrated$1();
	return { yAxisWidth: useMemo(() => {
		if (!hydrated || !data || data.length === 0 || !dataKeys.length || !context) return DEFAULT_Y_AXIS_WIDTH;
		const scale = scaleLinear().domain(computeYDomain(data, dataKeys, stacked, stackOffset, stackGroups)).nice();
		if (tickCount != null && Number.isFinite(tickCount)) return measureYAxisWidth(scale.ticks(resolveTickCount(0, tickCount)), context);
		if (minChartHeight == null || maxChartHeight == null) return measureYAxisWidth(scale.ticks(), context);
		return measureYAxisWidthForTickCounts(scale, resolveTickCount(minChartHeight), resolveTickCount(maxChartHeight), context);
	}, [
		hydrated,
		data,
		dataKeys,
		stacked,
		stackOffset,
		stackGroups,
		tickCount,
		minChartHeight,
		maxChartHeight,
		context
	]) };
};
//#endregion
//#region src/components/Charts/hooks/cartesian/useChartDimensions.ts
/**
* The single geometry source for the two cartesian modes. Every sub-hook is
* called unconditionally (Rules of Hooks — `layout` is a prop that can change
* between renders); only derived *values* branch on the mode. The two x-axis
* sub-hooks both run every render and the live one is selected by `layout`.
*/
function useChartDimensions({ layout, containerRef, legendRef, data, catKey, dataKeys, showYAxis, showLegend, height, fixedWidth, fitLegendInHeight, tickVariantProp, density, stacked = false, stackOffset, stackGroups, yTickCount, labelShare }) {
	const isFit = layout === "fit";
	const legendHeight = useLegendHeight(legendRef, showLegend);
	const { width: containerWidth, height: containerHeight } = useContainerSize(containerRef, fixedWidth, height);
	const resolvedHeight = typeof height === "number" ? height : containerHeight > 0 ? containerHeight : 296;
	const svgAvailableHeight = resolveShouldFitLegend(fitLegendInHeight, height) ? resolvedHeight - legendHeight : resolvedHeight;
	const maxChartInnerHeight = Math.max(0, svgAvailableHeight - 10);
	const { yAxisWidth } = useYAxisWidth(data, dataKeys, stacked, {
		tickCount: yTickCount,
		chartHeightRange: {
			min: maxChartInnerHeight * (1 - MAX_X_AXIS_HEIGHT_SHARE),
			max: maxChartInnerHeight
		},
		scopeRef: containerRef,
		stackOffset,
		stackGroups
	});
	const effectiveYAxisWidth = showYAxis ? yAxisWidth : 0;
	const availableWidth = Math.max(0, containerWidth - effectiveYAxisWidth);
	const tickVariant = isFit || tickVariantProp !== "angled" && containerWidth >= 300 ? tickVariantProp : "singleLine";
	const labelLayout = useXAxisLabelLayout(data, catKey, {
		variant: tickVariant,
		slotWidth: isFit ? data.length > 0 ? availableWidth / data.length : 0 : getWidthOfGroup(density),
		maxHeight: (svgAvailableHeight - 10) * MAX_X_AXIS_HEIGHT_SHARE,
		condensed: isFit,
		visibleWidth: isFit ? void 0 : availableWidth,
		labelShare
	}, containerRef);
	const widthOfGroup = labelLayout.slotWidth;
	const dataWidth = useMemo(() => isFit ? availableWidth : getWidthOfData(data, availableWidth, widthOfGroup), [
		isFit,
		data,
		availableWidth,
		widthOfGroup
	]);
	const needsScroll = isFit ? false : dataWidth > availableWidth;
	const chartAreaWidth = needsScroll ? dataWidth : availableWidth;
	const labelInterval = labelLayout.interval;
	const xAxis = {
		angle: labelLayout.angle,
		xAxisHeight: labelLayout.height,
		labelWidth: labelLayout.labelWidth,
		maxLines: labelLayout.maxLines
	};
	return {
		containerWidth,
		effectiveYAxisWidth,
		chartAreaWidth,
		widthOfGroup,
		chartInnerHeight: Math.max(0, svgAvailableHeight - 10 - xAxis.xAxisHeight),
		totalHeight: svgAvailableHeight,
		totalSvgWidth: effectiveYAxisWidth + chartAreaWidth,
		dataWidth,
		needsScroll,
		tickVariant,
		labelInterval,
		marginTop: 10,
		xAxis
	};
}
//#endregion
//#region src/components/Charts/hooks/cartesian/useChartScroll.ts
function useChartScroll({ mainContainerRef, data, needsScroll, widthOfGroup }) {
	const [canScrollLeft, setCanScrollLeft] = useState(false);
	const [canScrollRight, setCanScrollRight] = useState(needsScroll);
	useEffect(() => {
		if (!needsScroll) {
			setCanScrollLeft(false);
			setCanScrollRight(false);
			return;
		}
		const el = mainContainerRef.current;
		if (el) {
			setCanScrollLeft(el.scrollLeft > 1);
			setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 1);
		} else setCanScrollRight(true);
	}, [needsScroll, mainContainerRef]);
	return {
		canScrollLeft,
		canScrollRight,
		handleScroll: useCallback(() => {
			const el = mainContainerRef.current;
			if (!el) return;
			setCanScrollLeft(el.scrollLeft > 1);
			setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 1);
		}, [mainContainerRef]),
		scrollTo: useCallback((direction) => {
			const el = mainContainerRef.current;
			if (!el) return;
			const snaps = getSnapPositions(data, widthOfGroup);
			const target = snaps[findNearestSnapPosition(snaps, el.scrollLeft, direction)] ?? 0;
			el.scrollTo({
				left: target,
				behavior: "smooth"
			});
		}, [
			data,
			mainContainerRef,
			widthOfGroup
		])
	};
}
//#endregion
//#region src/components/Charts/hooks/cartesian/useCartesianChartOrchestrator.ts
/**
* Composes the data / geometry / hover / scroll / tooltip hooks behind one
* cartesian contract. `layout` flows into `useChartDimensions` (which owns the
* scroll-vs-fit value branching); the slices below are mode-agnostic. Every hook
* is called unconditionally so the orchestrator obeys the Rules of Hooks across
* a `layout` change.
*/
function useCartesianChartOrchestrator({ layout, data, categoryKey, themePaletteName, customPalette, showLegend, showYAxis, height, fixedWidth, fitLegendInHeight, tickVariantProp, chartIdPrefix, icons, onClick, density, stacked, stackOffset, stackGroups, yTickCount, labelShare }) {
	const containerRef = useRef(null);
	const mainContainerRef = useRef(null);
	const legendRef = useRef(null);
	const chartId = `${chartIdPrefix}-${useId()}`;
	const chartData = useChartData({
		data,
		categoryKey,
		themePaletteName,
		customPalette,
		icons
	});
	const dimensions = useChartDimensions({
		layout,
		containerRef,
		legendRef,
		data,
		catKey: chartData.catKey,
		dataKeys: chartData.dataKeys,
		showYAxis,
		showLegend,
		height,
		fixedWidth,
		fitLegendInHeight,
		tickVariantProp,
		density,
		stacked,
		stackOffset,
		stackGroups,
		yTickCount,
		labelShare
	});
	const hover = useChartHover({
		data,
		onClick
	});
	const scroll = useChartScroll({
		mainContainerRef,
		data,
		needsScroll: dimensions.needsScroll,
		widthOfGroup: dimensions.widthOfGroup
	});
	const [isLegendExpanded, setIsLegendExpanded] = useState(false);
	const tooltipPayload = useTooltipPayload(hover.hoveredIndex, data, chartData.dataKeys, chartData.catKey, chartData.chartConfig);
	const containerStyle = useMemo(() => buildContainerStyle(chartData.chartStyle, fixedWidth, height), [
		chartData.chartStyle,
		fixedWidth,
		height
	]);
	return {
		layout,
		refs: {
			containerRef,
			mainContainerRef,
			legendRef
		},
		identity: { chartId },
		data: {
			catKey: chartData.catKey,
			allDataKeys: chartData.allDataKeys,
			dataKeys: chartData.dataKeys,
			colors: chartData.colors,
			transformedKeys: chartData.transformedKeys,
			chartConfig: chartData.chartConfig,
			colorMap: chartData.colorMap
		},
		dimensions: {
			containerWidth: dimensions.containerWidth,
			effectiveYAxisWidth: dimensions.effectiveYAxisWidth,
			chartAreaWidth: dimensions.chartAreaWidth,
			widthOfGroup: dimensions.widthOfGroup,
			chartInnerHeight: dimensions.chartInnerHeight,
			totalHeight: dimensions.totalHeight,
			totalSvgWidth: dimensions.totalSvgWidth,
			dataWidth: dimensions.dataWidth,
			needsScroll: dimensions.needsScroll,
			tickVariant: dimensions.tickVariant,
			labelInterval: dimensions.labelInterval,
			marginTop: dimensions.marginTop
		},
		xAxis: dimensions.xAxis,
		scroll: {
			canScrollLeft: scroll.canScrollLeft,
			canScrollRight: scroll.canScrollRight,
			handleScroll: scroll.handleScroll,
			scrollTo: scroll.scrollTo
		},
		hover: {
			hoveredIndex: hover.hoveredIndex,
			mousePos: hover.mousePos,
			createMouseHandlers: hover.createMouseHandlers
		},
		legend: {
			legendItems: chartData.legendItems,
			hiddenSeries: chartData.hiddenSeries,
			isLegendExpanded,
			setIsLegendExpanded,
			toggleSeries: chartData.toggleSeries
		},
		tooltip: { tooltipPayload },
		style: {
			containerStyle,
			chartStyle: chartData.chartStyle
		}
	};
}
//#endregion
//#region src/components/Charts/hooks/cartesian/useMaxLabelWidth.ts
/**
* Measures the pixel width of each category label and returns the maximum width found.
* Uses a canvas context to accurately measure text dimensions based on the
* render-scope font (`scopeRef` — see measureFontScope.ts).
*/
const useMaxLabelWidth = (data, categoryKey, scopeRef) => {
	const context = useCanvasContextForLabelSize(scopeRef);
	return useMemo(() => {
		if (!data || data.length === 0) return 0;
		let maxWidth = 0;
		for (const item of data) {
			const labelValue = String(item[categoryKey] ?? "");
			const width = context.measureText(labelValue).width;
			if (width > maxWidth) maxWidth = width;
		}
		return maxWidth;
	}, [
		data,
		categoryKey,
		context
	]);
};
//#endregion
//#region src/components/Charts/utils/layoutNumericXTicks.ts
const TARGET_TICK_SPACING = 60;
const MIN_LABEL_GAP = 4;
/**
* D3 treats the count as a hint. Try progressively coarser steps until the
* formatted labels fit at their actual SVG anchors. The grid uses these same
* positions, so changing density never moves ticks away from their gridlines.
*/
function layoutNumericXTicks(scale, chartWidth, context, edgeAlign = false) {
	if (!Number.isFinite(chartWidth) || chartWidth <= 0) return [];
	const target = Math.max(2, Math.floor(chartWidth / TARGET_TICK_SPACING));
	let fallback = [];
	for (let count = target; count >= 2; count--) {
		const values = scale.ticks(count);
		const format = createAxisTickFormatter(values);
		const ticks = [];
		let right = -Infinity;
		for (const [index, value] of values.entries()) {
			const x = scale(value);
			const label = values.length === 1 && Math.abs(value) < 1e3 ? String(value) : format(value);
			const width = Math.ceil(context.measureText(label).width);
			let anchor = "middle";
			if (index === 0 && (edgeAlign || x < width / 2)) anchor = "start";
			else if (index === values.length - 1 && (edgeAlign || x + width / 2 > chartWidth)) anchor = "end";
			const left = anchor === "start" ? x : anchor === "end" ? x - width : x - width / 2;
			if (left < 0 || left + width > chartWidth || left < right + MIN_LABEL_GAP) continue;
			ticks.push({
				value,
				x,
				label,
				anchor
			});
			right = left + width;
		}
		if (ticks.length === values.length && ticks.length >= 2) return ticks;
		if (ticks.length > fallback.length) fallback = ticks;
	}
	return fallback;
}
//#endregion
//#region src/components/Charts/hooks/core/usePrintContext.ts
/**
* Detects when the browser is in print mode (Ctrl+P / Cmd+P).
* Useful for disabling animations and ensuring the chart renders
* its final state for print output.
*/
const usePrintContext$1 = () => {
	const [isPrinting, setIsPrinting] = useState(false);
	useEffect(() => {
		const mediaQuery = safeMatchMedia("print");
		if (!mediaQuery) return;
		const handleChange = (e) => {
			setIsPrinting(e.matches);
		};
		setIsPrinting(mediaQuery.matches);
		mediaQuery.addEventListener("change", handleChange);
		return () => mediaQuery.removeEventListener("change", handleChange);
	}, []);
	return isPrinting;
};
//#endregion
//#region src/components/Charts/hooks/core/useChartShell.ts
/**
* The measurement + emptiness + legend preamble shared by the five
* non-cartesian orchestrators (funnel / scatter / heatmap / the categorical
* pie & radial / radar). Owns the persistent container's measured size, the
* empty-state flag, the legend-height deduction, and the legend-expanded
* toggle.
*
* The container/legend refs are created BY the orchestrator and passed in — an
* orchestrator may own extra refs (heatmap's color-scale strip) and must keep
* them adjacent. `useCanvasContextForLabelSize` is deliberately NOT folded in:
* only the three cartesian-geometry charts (funnel/scatter/heatmap) need it,
* and the polar charts (categorical/radar) do not call it at all.
*/
function useChartShell({ data, showLegend, containerRef, legendRef, width, height, fitLegendInHeight, isEmptyOverride }) {
	const [isLegendExpanded, setIsLegendExpanded] = useState(false);
	const isPrinting = usePrintContext$1();
	const { width: containerWidth, height: containerHeight } = useContainerSize(containerRef, width, height);
	const isEmpty = isEmptyOverride ?? (!data || data.length === 0);
	return {
		isPrinting,
		containerWidth,
		containerHeight,
		isEmpty,
		legendHeight: useLegendHeight(legendRef, showLegend && !isEmpty),
		shouldFitLegend: resolveShouldFitLegend(fitLegendInHeight, height),
		isLegendExpanded,
		setIsLegendExpanded
	};
}
//#endregion
//#region src/components/Charts/hooks/cartesian/useScatterChartOrchestrator.ts
const SNAP_RADIUS = 30;
const X_AXIS_HEIGHT = 28;
function useScatterChartOrchestrator({ data, themePaletteName, customPalette, showLegend, showYAxis, height, width, fitLegendInHeight, xAxisLabel, yAxisLabel, onClick }) {
	const containerRef = useRef(null);
	const legendRef = useRef(null);
	const [hoveredPoint, setHoveredPoint] = useState(null);
	const [mousePos, setMousePos] = useState(null);
	const { isPrinting, containerWidth, containerHeight, isEmpty, legendHeight, shouldFitLegend, isLegendExpanded, setIsLegendExpanded } = useChartShell({
		data,
		showLegend,
		containerRef,
		legendRef,
		width,
		height,
		fitLegendInHeight,
		isEmptyOverride: !Array.isArray(data) || !data.some((ds) => ds.data.length > 0)
	});
	const context = useCanvasContextForLabelSize(containerRef);
	const datasetNames = useMemo(() => data.map((ds) => ds.name), [data]);
	const distributedColors = useChartPalette({
		customPalette,
		themePaletteName,
		dataLength: datasetNames.length
	});
	const colorMap = useMemo(() => {
		const map = {};
		datasetNames.forEach((name, i) => {
			map[name] = distributedColors[i] ?? "#000";
		});
		return map;
	}, [datasetNames, distributedColors]);
	const { hiddenSeries, toggleSeries } = useSeriesVisibility(datasetNames);
	const visibleDatasets = useMemo(() => data.map((dataset, originalIndex) => ({
		dataset,
		originalIndex
	})).filter(({ dataset }) => !hiddenSeries.has(dataset.name)), [data, hiddenSeries]);
	const { xMin, xMax, yMin, yMax } = useMemo(() => {
		let xMin = Infinity;
		let xMax = -Infinity;
		let yMin = Infinity;
		let yMax = -Infinity;
		for (const ds of data) for (const pt of ds.data) {
			if (pt.x < xMin) xMin = pt.x;
			if (pt.x > xMax) xMax = pt.x;
			if (pt.y < yMin) yMin = pt.y;
			if (pt.y > yMax) yMax = pt.y;
		}
		if (!isFinite(xMin)) {
			xMin = 0;
			xMax = 100;
			yMin = 0;
			yMax = 100;
		}
		return {
			xMin,
			xMax,
			yMin,
			yMax
		};
	}, [data]);
	const totalHeight = containerHeight || (typeof height === "number" ? height : 0) || 296;
	const legendDeduction = showLegend && shouldFitLegend ? legendHeight : 0;
	const chartInnerHeight = totalHeight - 10 - X_AXIS_HEIGHT - legendDeduction;
	const yAxisWidth = useMemo(() => {
		if (!showYAxis) return 0;
		return measureYAxisWidth(scaleLinear().domain([yMin, yMax]).nice().ticks(resolveTickCount(Math.max(0, chartInnerHeight))), context);
	}, [
		showYAxis,
		yMin,
		yMax,
		chartInnerHeight,
		context
	]);
	const chartAreaWidth = Math.max(0, (containerWidth || 0) - yAxisWidth);
	const totalSvgWidth = containerWidth || 0;
	const totalSvgHeight = 10 + Math.max(0, chartInnerHeight) + X_AXIS_HEIGHT;
	const xScale = useMemo(() => scaleLinear().domain([xMin, xMax]).range([0, chartAreaWidth]).nice(), [
		xMin,
		xMax,
		chartAreaWidth
	]);
	const xTicks = useMemo(() => layoutNumericXTicks(xScale, chartAreaWidth, context), [
		xScale,
		chartAreaWidth,
		context
	]);
	const yScale = useMemo(() => scaleLinear().domain([yMin, yMax]).range([chartInnerHeight, 0]).nice(), [
		yMin,
		yMax,
		chartInnerHeight
	]);
	const findNearestPoint = useCallback((clientX, clientY, currentTarget) => {
		const [mx, my] = pointer({
			clientX,
			clientY
		}, currentTarget);
		let minDist = Infinity;
		let closest = null;
		for (const { dataset: ds, originalIndex } of visibleDatasets) for (let ptIdx = 0; ptIdx < ds.data.length; ptIdx++) {
			const pt = ds.data[ptIdx];
			const px = xScale(pt.x);
			const py = yScale(pt.y);
			const dist = Math.sqrt((mx - px) ** 2 + (my - py) ** 2);
			if (dist < minDist) {
				minDist = dist;
				closest = {
					datasetIndex: originalIndex,
					pointIndex: ptIdx,
					point: pt,
					datasetName: ds.name
				};
			}
		}
		if (closest && minDist <= SNAP_RADIUS) setHoveredPoint(closest);
		else setHoveredPoint(null);
		setMousePos({
			x: clientX,
			y: clientY
		});
	}, [
		visibleDatasets,
		xScale,
		yScale
	]);
	const handleMouseMove = useCallback((event) => {
		findNearestPoint(event.clientX, event.clientY, event.currentTarget);
	}, [findNearestPoint]);
	const handleMouseLeave = useCallback(() => {
		setHoveredPoint(null);
		setMousePos(null);
	}, []);
	const handleTouchMove = useCallback((event) => {
		const touch = event.touches[0];
		if (!touch) return;
		findNearestPoint(touch.clientX, touch.clientY, event.currentTarget);
	}, [findNearestPoint]);
	const handleTouchEnd = useCallback(() => {
		setHoveredPoint(null);
		setMousePos(null);
	}, []);
	const handleClick = useCallback((event) => {
		if (!onClick || !hoveredPoint) return;
		event.stopPropagation();
		onClick(hoveredPoint.point, hoveredPoint.datasetName, hoveredPoint.datasetIndex, hoveredPoint.pointIndex);
	}, [onClick, hoveredPoint]);
	const tooltipPayload = useMemo(() => {
		if (!hoveredPoint) return null;
		const color = colorMap[hoveredPoint.datasetName] ?? "#000";
		return {
			label: hoveredPoint.datasetName,
			items: [{
				name: xAxisLabel ?? "X",
				value: hoveredPoint.point.x,
				color
			}, {
				name: yAxisLabel ?? "Y",
				value: hoveredPoint.point.y,
				color
			}]
		};
	}, [
		hoveredPoint,
		colorMap,
		xAxisLabel,
		yAxisLabel
	]);
	const legendItems = useMemo(() => datasetNames.map((name) => ({
		key: name,
		label: name,
		color: colorMap[name] ?? "#000"
	})), [datasetNames, colorMap]);
	const containerStyle = useMemo(() => buildContainerStyle({}, width, height), [width, height]);
	return {
		refs: {
			containerRef,
			legendRef
		},
		isPrinting,
		isEmpty,
		data: {
			visibleDatasets,
			datasetNames,
			colorMap
		},
		dimensions: {
			containerWidth,
			effectiveYAxisWidth: yAxisWidth,
			chartAreaWidth,
			chartInnerHeight: Math.max(0, chartInnerHeight),
			totalSvgWidth,
			totalSvgHeight,
			xAxisHeight: X_AXIS_HEIGHT,
			CHART_MARGIN_TOP: 10
		},
		scales: {
			xScale,
			yScale
		},
		xTicks,
		hover: {
			hoveredPoint,
			mousePos,
			handleMouseMove,
			handleMouseLeave,
			handleTouchMove,
			handleTouchEnd,
			handleClick
		},
		legend: {
			legendItems,
			hiddenSeries,
			toggleSeries,
			isLegendExpanded,
			setIsLegendExpanded
		},
		tooltip: { tooltipPayload },
		style: { containerStyle }
	};
}
//#endregion
//#region src/components/Charts/hooks/cartesian/useStackedData.ts
/**
* d3's stackOffsetDiverging with ONE change: zero-value segments ride the
* positive running total instead of being re-based to [0, 0]. d3's zero branch
* (`d[0] = 0, d[1] = dy`) pins zeros to the baseline, which visibly drops a
* stacked AREA series' band/line to the floor wherever a value is exactly 0 —
* stackOffsetNone (the previous offset) kept zeros at the running cumulative.
* With this branch, all-non-negative data produces output identical to
* stackOffsetNone (pixel-compat), while mixed signs still diverge: positives
* stack up from zero, negatives stack down.
*/
const stackOffsetDivergingZeroPreserving = (series, order) => {
	const orderArr = Array.from(order);
	const n = series.length;
	if (n === 0) return;
	const m = series[orderArr[0]].length;
	for (let j = 0; j < m; ++j) {
		let positiveSum = 0;
		let negativeSum = 0;
		for (let i = 0; i < n; ++i) {
			const d = series[orderArr[i]][j];
			const dy = d[1] - d[0];
			if (dy > 0) {
				d[0] = positiveSum;
				d[1] = positiveSum += dy;
			} else if (dy < 0) {
				d[1] = negativeSum;
				d[0] = negativeSum += dy;
			} else {
				d[0] = positiveSum;
				d[1] = positiveSum;
			}
		}
	}
};
const useStackedData = (data, dataKeys, stacked, stackOffset = "sign") => {
	return useMemo(() => {
		if (!stacked || dataKeys.length === 0) return null;
		const { values } = stackValues(data, dataKeys);
		const column = new Map(dataKeys.map((key, k) => [key, k]));
		return stack().keys(dataKeys).value((_row, key, i) => values[i]?.[column.get(key)] ?? 0).order(stackOrderNone).offset(stackOffset === "none" ? stackOffsetNone : stackOffsetDivergingZeroPreserving)(data);
	}, [
		data,
		dataKeys,
		stacked,
		stackOffset
	]);
};
//#endregion
//#region src/components/Charts/hooks/cartesian/useXAxisHeight.ts
const MIN_HEIGHT = 30;
const X_AXIS_LABEL_PADDING = 13;
/**
* Height (px) to reserve for the x-axis label band.
*
* Single-line: one line + padding. Multi-line: the tallest wrapped label ×
* line-height + padding. Uses the SAME `wrapLabelLines` the renderer (`XAxis`)
* uses, so the reserved height always matches what gets drawn — replacing the
* old `MAX_LABEL_LINES`↔`-webkit-line-clamp: 3` magic-number contract.
*
* (canvas measureText ignores letter-spacing — a pre-existing limitation shared
* with useYAxisWidth and useMaxLabelWidth.)
*/
const useXAxisHeight = (data, categoryKey, tickVariant, widthOfGroup = 70, scopeRef) => {
	const context = useCanvasContextForLabelSize(scopeRef);
	return useMemo(() => {
		const lineHeight = parseLineHeight(context.font);
		const singleLineHeight = Math.max(lineHeight + X_AXIS_LABEL_PADDING, MIN_HEIGHT);
		if (tickVariant !== "multiLine") return singleLineHeight;
		if (!data || data.length === 0) return singleLineHeight;
		if (widthOfGroup <= 0) return singleLineHeight;
		let maxLines = 1;
		for (const item of data) {
			const lines = wrapLabelLines(context, String(item[categoryKey]), widthOfGroup, 3).length;
			if (lines > maxLines) maxLines = lines;
		}
		const labelHeight = maxLines * lineHeight;
		return Math.max(labelHeight + X_AXIS_LABEL_PADDING, MIN_HEIGHT);
	}, [
		data,
		categoryKey,
		tickVariant,
		widthOfGroup,
		context
	]);
};
//#endregion
//#region src/components/Charts/hooks/cartesian/useXBandScale.ts
/** Default gap between bands, as a share of each category's step. */
const BAND_PADDING_INNER = .2;
const useXBandScale = (data, categoryKey, svgWidth, paddingInner, paddingOuter) => {
	return useMemo(() => {
		return scaleBand().domain(data.map((d) => String(d[categoryKey]))).range([0, svgWidth]).paddingInner(paddingInner ?? .2).paddingOuter(paddingOuter ?? .1);
	}, [
		data,
		categoryKey,
		svgWidth,
		paddingInner,
		paddingOuter
	]);
};
//#endregion
//#region src/components/Charts/hooks/cartesian/useXScale.ts
const useXScale = (data, categoryKey, svgWidth, widthOfGroup) => {
	return useMemo(() => {
		return scalePoint().domain(data.map((d) => String(d[categoryKey]))).range([widthOfGroup / 2, svgWidth - widthOfGroup / 2]).padding(0);
	}, [
		data,
		categoryKey,
		svgWidth,
		widthOfGroup
	]);
};
//#endregion
//#region src/components/Charts/hooks/cartesian/useYScale.ts
const useYScale = (data, dataKeys, chartInnerHeight, stacked, stackOffset = "sign", stackGroups) => {
	return useMemo(() => {
		return scaleLinear().domain(computeYDomain(data, dataKeys, stacked, stackOffset, stackGroups)).range([chartInnerHeight, 0]).nice();
	}, [
		data,
		dataKeys,
		stacked,
		stackOffset,
		stackGroups,
		chartInnerHeight
	]);
};
//#endregion
//#region src/components/Charts/utils/polarUtils.ts
/**
* The hover transition shared by the polar fill shapes (pie wedge, radial bar):
* the non-hovered `fill-opacity` dim + the hovered `filter` brightness, both
* 200ms. One const so the two charts can't drift apart.
*/
const POLAR_HOVER_TRANSITION = "fill-opacity 0.2s ease, filter 0.2s ease";
function sortByValueDescending(data, dataKey) {
	return [...data].sort((a, b) => {
		const aVal = Number(a[dataKey]) || 0;
		return (Number(b[dataKey]) || 0) - aVal;
	});
}
function getSliceStyle(index, hoveredIndex) {
	if (hoveredIndex === null) return {};
	if (index === hoveredIndex) return {
		fillOpacity: 1,
		filter: "brightness(1.08)"
	};
	return { fillOpacity: .4 };
}
function formatPercentage(value, total) {
	if (total === 0) return "0%";
	return `${(value / total * 100).toFixed(1)}%`;
}
function radarAxisAngle(index, total) {
	return 2 * Math.PI * index / total - Math.PI / 2;
}
function radarLabelAnchor(angle) {
	const EPSILON = .1;
	const cos = Math.cos(angle);
	if (Math.abs(cos) < EPSILON) return "middle";
	return cos > 0 ? "start" : "end";
}
/** Radar: runs of axes that have a value (null if all do). */
function radarPresentRuns(present) {
	const n = present.length;
	const firstMissing = present.indexOf(false);
	if (firstMissing === -1) return null;
	const runs = [];
	let run = [];
	for (let step = 1; step <= n; step++) {
		const i = (firstMissing + step) % n;
		if (present[i]) run.push(i);
		else if (run.length) {
			runs.push(run);
			run = [];
		}
	}
	if (run.length) runs.push(run);
	return runs;
}
//#endregion
//#region src/components/Charts/hooks/core/useCategoricalChartData.ts
function useCategoricalChartData({ data, categoryKey, dataKey, themePaletteName, customPalette, format = "number" }) {
	const catKey = String(categoryKey);
	const valKey = String(dataKey);
	const sortedData = useMemo(() => sortByValueDescending(data, valKey), [data, valKey]);
	const { hiddenSeries: hiddenSlices, toggleSeries: toggleSlice } = useSeriesVisibility(useMemo(() => sortedData.map((row) => String(row[catKey])), [sortedData, catKey]));
	const colors = useChartPalette({
		customPalette,
		themePaletteName,
		dataLength: sortedData.length
	});
	const total = useMemo(() => sortedData.reduce((sum, row) => {
		if (hiddenSlices.has(String(row[catKey]))) return sum;
		return sum + (Number(row[valKey]) || 0);
	}, 0), [
		sortedData,
		catKey,
		valKey,
		hiddenSlices
	]);
	const slices = useMemo(() => sortedData.map((row, i) => {
		const raw = toChartNumber(row[valKey]);
		const value = raw ?? 0;
		return {
			label: String(row[catKey]),
			value,
			color: colors[i] ?? "#000",
			percentage: total > 0 ? value / total * 100 : 0,
			...raw === null ? { missing: true } : {}
		};
	}), [
		sortedData,
		catKey,
		valKey,
		colors,
		total
	]);
	return {
		catKey,
		valKey,
		sortedData,
		slices,
		total,
		hiddenSlices,
		toggleSlice,
		legendItems: useMemo(() => slices.map((s) => ({
			key: s.label,
			label: s.label,
			color: s.color,
			percentage: format === "percentage" ? s.percentage : void 0,
			...s.missing ? { missing: true } : {}
		})), [slices, format]),
		chartStyle: useMemo(() => {
			return slices.reduce((styles, s, i) => ({
				...styles,
				[`--slice-color-${i}`]: s.color
			}), {});
		}, [slices])
	};
}
//#endregion
//#region src/components/Charts/hooks/core/useEffectiveAnimation.ts
/**
* The single source of "should entrance animations run":
* `isAnimationActive ∧ ¬printing`. Every chart entry folds its public prop
* through this once and hands parts ONE pre-folded boolean — parts never see
* isPrinting. This is also the seam where a future global entrance policy
* (e.g. a reduced-motion gate, decision D-3) would live.
*/
function useEffectiveAnimation(isAnimationActive) {
	const isPrinting = usePrintContext$1();
	return isAnimationActive && !isPrinting;
}
//#endregion
//#region src/context/PrintContext.tsx
const PrintContext = createContext(null);
const usePrintContext = () => {
	return useContext(PrintContext);
};
const PrintContextProvider = ({ children }) => {
	const memoizedValue = useMemo(() => ({}), []);
	return /* @__PURE__ */ jsx(PrintContext.Provider, {
		value: memoizedValue,
		children
	});
};
//#endregion
//#region src/components/Charts/hooks/core/useExportChartData.ts
/**
* PURE transform: props → the `ExportChartData` object. Extracted from the
* hook so it can be unit-tested without a React/DOM environment (the hook
* itself needs a provider and is exercised at runtime):
*   • 2D charts → one series per `dataKeys` entry, `labels` = the category
*     value of every row, `values` = each row's value (null if missing).
*   • options → `chartColors`, `showLegend`, the cat/val axis-title pair
*     (present only when the label is a string), then `...extraOptions`.
*/
function buildExportChartData({ type, data, categoryKey, dataKeys, colors, legend, xAxisLabel, yAxisLabel, extraOptions, customDataTransform }) {
	return {
		type,
		data: customDataTransform ? customDataTransform() : (dataKeys || []).map((key) => ({
			name: key,
			labels: data.map((item) => categoryKey ? String(item[categoryKey]) : ""),
			values: data.map((item) => toChartNumber(item[key]))
		})),
		options: {
			chartColors: colors,
			showLegend: legend,
			catAxisTitle: typeof xAxisLabel === "string" ? xAxisLabel : void 0,
			showCatAxisTitle: typeof xAxisLabel === "string",
			valAxisTitle: typeof yAxisLabel === "string" ? yAxisLabel : void 0,
			showValAxisTitle: typeof yAxisLabel === "string",
			...extraOptions
		}
	};
}
/**
* Emits the `data-openui-chart` payload for PPTX export. Returns the JSON string ONLY inside a
* react-ui `<PrintContextProvider>` (the export path); `undefined` otherwise,
* so a chart binding `data-openui-chart={exportData}` drops the attribute
* entirely off the print path (React omits `undefined` attributes). Charts that
* pass the result to a container which sets its own `data-openui-chart` (the
* cartesian layout does) let this value take precedence when defined.
*/
const useExportChartData = (props) => {
	const printContext = usePrintContext();
	const { type, data, categoryKey, dataKeys, colors, legend, xAxisLabel, yAxisLabel, extraOptions, customDataTransform } = props;
	return useMemo(() => {
		if (!printContext) return;
		return JSON.stringify(buildExportChartData({
			type,
			data,
			categoryKey,
			dataKeys,
			colors,
			legend,
			xAxisLabel,
			yAxisLabel,
			extraOptions,
			customDataTransform
		}));
	}, [
		type,
		data,
		dataKeys,
		categoryKey,
		colors,
		legend,
		xAxisLabel,
		yAxisLabel,
		extraOptions,
		customDataTransform,
		printContext
	]);
};
//#endregion
//#region src/components/Charts/hooks/core/usePerElementHover.ts
/**
* Per-element hover state for the charts where each element reports its own
* identity on mouseover — funnel stages, pie/radial slices, heatmap cells. The
* painter passes the hovered item straight in (`handleMouseMove(event, item)`),
* so there's no hit-testing here.
*
* This is the counterpart to {@link useChartHover}, the position-based regime
* where an SVG-level `findIndex(x, y)` resolves the index from the pointer
* (radar, scatter, the cartesian line charts) — do not conflate the two.
*
* `T` defaults to `number` (the element index, used by funnel and the
* categorical pie/radial); heatmap passes its richer `HoveredHeatmapCell`.
*/
function usePerElementHover() {
	const [hovered, setHovered] = useState(null);
	const [mousePos, setMousePos] = useState(null);
	return {
		hovered,
		mousePos,
		handleMouseMove: useCallback((event, item) => {
			setHovered(item);
			setMousePos({
				x: event.clientX,
				y: event.clientY
			});
		}, []),
		handleMouseLeave: useCallback(() => {
			setHovered(null);
			setMousePos(null);
		}, [])
	};
}
//#endregion
//#region src/components/Charts/shared/core/legend/legendSelectors.ts
/** Build legend items from the orchestrator's slices. Item key = slice label
*  (the same key space hiddenSlices/toggleSlice already use). */
const stackedItemsFromSlices = (slices) => slices.map((s) => ({
	key: s.label,
	label: s.label,
	color: s.color,
	value: s.value,
	...s.missing ? { missing: true } : {}
}));
const indexToKey = (slices, index) => index == null ? null : slices[index]?.label ?? null;
const keyToIndex = (slices, key) => {
	if (key == null) return null;
	const i = slices.findIndex((s) => s.label === key);
	return i < 0 ? null : i;
};
//#endregion
//#region src/components/Charts/shared/core/legend/legendStore.ts
/**
* Factory — one store per LegendStoreProvider instance (NOT a module singleton),
* so state is scoped to the subtree and SSR-safe.
*/
const createLegendStore = () => {
	const publisherCounts = /* @__PURE__ */ new Map();
	return create((set) => ({
		entries: {},
		publish: (key, items, format) => set((s) => {
			const prev = s.entries[key];
			const newKeys = new Set(items.map((it) => it.key));
			let nextHidden = (prev?.hiddenKeys ?? []).filter((k) => newKeys.has(k));
			if (nextHidden.length >= items.length) nextHidden = [];
			const nextActive = prev?.activeKey && newKeys.has(prev.activeKey) ? prev.activeKey : null;
			return { entries: {
				...s.entries,
				[key]: {
					items,
					activeKey: nextActive,
					hiddenKeys: nextHidden,
					format: format ?? prev?.format
				}
			} };
		}),
		unpublish: (key) => set((s) => {
			if (!s.entries[key]) return {};
			const next = { ...s.entries };
			delete next[key];
			return { entries: next };
		}),
		setActive: (key, itemKey) => set((s) => {
			const prev = s.entries[key];
			if (!prev || prev.activeKey === itemKey) return {};
			return { entries: {
				...s.entries,
				[key]: {
					...prev,
					activeKey: itemKey
				}
			} };
		}),
		toggle: (key, itemKey) => set((s) => {
			const prev = s.entries[key];
			if (!prev) return {};
			const hidden = new Set(prev.hiddenKeys);
			if (hidden.has(itemKey)) hidden.delete(itemKey);
			else {
				if (prev.items.length - prev.hiddenKeys.length <= 1) return {};
				hidden.add(itemKey);
			}
			return { entries: {
				...s.entries,
				[key]: {
					...prev,
					hiddenKeys: [...hidden]
				}
			} };
		}),
		registerPublisher: (key) => {
			const count = (publisherCounts.get(key) ?? 0) + 1;
			publisherCounts.set(key, count);
			if (count > 1) console.warn(`[@openuidev/react-ui] Duplicate legendKey "${key}": more than one chart publishes to it. Legends will collide — give each chart a unique legendKey.`);
		},
		unregisterPublisher: (key) => {
			const count = (publisherCounts.get(key) ?? 0) - 1;
			if (count <= 0) publisherCounts.delete(key);
			else publisherCounts.set(key, count);
		}
	}));
};
//#endregion
//#region src/components/Charts/shared/core/legend/LegendStoreProvider.tsx
const LegendStoreContext = createContext(null);
/**
* Default legend key supplied by the nearest provider. Charts and
* <StackedLegend> fall back to it when they have no explicit `legendKey`
* prop, so a locally-scoped composition only states its key once — on the
* provider — instead of threading the same id into both sides.
*/
const LegendKeyContext = createContext(void 0);
/**
* Resolve the effective legend key: an explicit prop wins, else the nearest
* provider's `legendKey`, else undefined (no store participation).
*/
const useResolvedLegendKey = (key) => {
	const contextKey = useContext(LegendKeyContext);
	return key ?? contextKey;
};
/**
* Shared read-only fallback used when there's no provider. It is never written
* (no publisher mounts without a provider, and the hooks below only READ from
* it), so a single module-level instance is safe to share across all
* subscribers and SSR-safe.
*/
const EMPTY_LEGEND_STORE = createLegendStore();
const LegendStoreProvider = ({ legendKey, children }) => {
	const ref = useRef(null);
	if (!ref.current) ref.current = createLegendStore();
	return /* @__PURE__ */ jsx(LegendStoreContext.Provider, {
		value: ref.current,
		children: /* @__PURE__ */ jsx(LegendKeyContext.Provider, {
			value: legendKey,
			children
		})
	});
};
/**
* Subscribe to a single key's entry. Degrades gracefully: with no provider we
* read from a stable empty fallback store, so the store hook is ALWAYS called
* (no conditional-hook violation) and the result is simply `undefined`.
*/
const useLegendEntry = (key) => {
	const store = useContext(LegendStoreContext);
	const resolvedKey = useResolvedLegendKey(key);
	return (store ?? EMPTY_LEGEND_STORE)(useShallow((s) => resolvedKey ? s.entries[resolvedKey] : void 0));
};
/** Chart side: register on mount (dup-warn), publish items on change, clean up on unmount. */
const useLegendPublisher = (key, items, format) => {
	const store = useContext(LegendStoreContext);
	const resolvedKey = useResolvedLegendKey(key);
	useEffect(() => {
		if (!resolvedKey || !store) return;
		store.getState().registerPublisher(resolvedKey);
		return () => {
			store.getState().unregisterPublisher(resolvedKey);
			store.getState().unpublish(resolvedKey);
		};
	}, [resolvedKey, store]);
	useEffect(() => {
		if (!resolvedKey || !store) return;
		store.getState().publish(resolvedKey, items, format);
	}, [
		resolvedKey,
		store,
		items,
		format
	]);
};
/**
* Chart side: store-backed interaction handles when `key` + provider exist,
* else `null` (chart falls back to local state). The entry subscription hook is
* always called; the null decision happens after.
*/
const useLegendBridge = (key) => {
	const store = useContext(LegendStoreContext);
	const resolvedKey = useResolvedLegendKey(key);
	const entry = useLegendEntry(resolvedKey);
	const hiddenKeys = useMemo(() => new Set(entry?.hiddenKeys ?? []), [entry?.hiddenKeys]);
	if (!resolvedKey || !store) return null;
	return {
		activeKey: entry?.activeKey ?? null,
		hiddenKeys,
		setActive: (itemKey) => store.getState().setActive(resolvedKey, itemKey),
		toggle: (itemKey) => store.getState().toggle(resolvedKey, itemKey)
	};
};
//#endregion
//#region src/components/Charts/hooks/polar/useCategoricalChartOrchestrator.ts
function useCategoricalChartOrchestrator({ data, categoryKey, dataKey, themePaletteName, customPalette, format = "number", showLegend, isSemiCircular, maxChartSize, minChartSize, height, width, fitLegendInHeight, legendKey }) {
	const containerRef = useRef(null);
	const legendRef = useRef(null);
	const { isPrinting, containerWidth, containerHeight, isEmpty, legendHeight, shouldFitLegend, isLegendExpanded, setIsLegendExpanded } = useChartShell({
		data,
		showLegend,
		containerRef,
		legendRef,
		width,
		height,
		fitLegendInHeight
	});
	const { slices, total, hiddenSlices, toggleSlice, legendItems, chartStyle, sortedData } = useCategoricalChartData({
		data,
		categoryKey,
		dataKey,
		themePaletteName,
		customPalette,
		format
	});
	const availableHeight = (containerHeight || 300) - (showLegend && shouldFitLegend ? legendHeight : 0);
	const availableWidth = containerWidth || 300;
	const chartSize = Math.max(minChartSize, Math.min(maxChartSize, availableWidth, isSemiCircular ? availableHeight * 2 : availableHeight));
	const svgWidth = chartSize;
	const svgHeight = isSemiCircular ? chartSize / 2 + 10 : chartSize;
	const centerX = svgWidth / 2;
	const centerY = isSemiCircular ? svgHeight - 10 : svgHeight / 2;
	const { hovered: hoveredIndex, mousePos, handleMouseMove, handleMouseLeave } = usePerElementHover();
	const resolvedLegendKey = useResolvedLegendKey(legendKey);
	const bridge = useLegendBridge(resolvedLegendKey);
	const effectiveHidden = bridge ? bridge.hiddenKeys : hiddenSlices;
	useLegendPublisher(legendKey, useMemo(() => stackedItemsFromSlices(slices), [slices]), format);
	const visibleSlices = useMemo(() => slices.filter((s) => !effectiveHidden.has(s.label)), [slices, effectiveHidden]);
	const visibleSlicesRef = useRef(visibleSlices);
	visibleSlicesRef.current = visibleSlices;
	const visibleTotal = useMemo(() => visibleSlices.reduce((sum, s) => sum + s.value, 0), [visibleSlices]);
	const catKey = String(categoryKey);
	const visibleRows = useMemo(() => sortedData.filter((row) => !effectiveHidden.has(String(row[catKey]))), [
		sortedData,
		effectiveHidden,
		catKey
	]);
	useEffect(() => {
		if (!bridge) return;
		bridge.setActive(hoveredIndex != null ? indexToKey(visibleSlicesRef.current, hoveredIndex) : null);
	}, [hoveredIndex, resolvedLegendKey]);
	const effectiveHoveredIndex = hoveredIndex ?? (bridge ? keyToIndex(visibleSlices, bridge.activeKey) : null);
	const tooltipPayload = useMemo(() => {
		if (hoveredIndex === null) return null;
		const slice = visibleSlices[hoveredIndex];
		if (!slice) return null;
		const items = [{
			name: slice.label,
			value: slice.missing ? MISSING_VALUE_LABEL : format === "percentage" ? formatPercentage(slice.value, visibleTotal) : slice.value,
			color: slice.color
		}];
		return {
			label: slice.label,
			items
		};
	}, [
		hoveredIndex,
		visibleSlices,
		format,
		visibleTotal
	]);
	const containerStyle = useMemo(() => buildContainerStyle(chartStyle, width, height), [
		chartStyle,
		width,
		height
	]);
	return {
		refs: {
			containerRef,
			legendRef
		},
		isEmpty,
		data: {
			slices,
			visibleSlices,
			visibleRows,
			total,
			hiddenSlices,
			toggleSlice,
			sortedData,
			catKey,
			valKey: String(dataKey),
			legendItems
		},
		dimensions: {
			containerWidth,
			availableWidth,
			availableHeight,
			chartSize,
			svgWidth,
			svgHeight,
			centerX,
			centerY
		},
		isPrinting,
		hover: {
			hoveredIndex: effectiveHoveredIndex,
			mousePos,
			handleMouseMove,
			handleMouseLeave
		},
		usesRemoteLegend: bridge != null,
		legend: {
			isLegendExpanded,
			setIsLegendExpanded
		},
		tooltip: { tooltipPayload },
		style: { containerStyle }
	};
}
//#endregion
//#region src/components/Charts/hooks/polar/useRadarChartOrchestrator.ts
function useRadarChartOrchestrator({ data, categoryKey, themePaletteName, customPalette, icons, showLegend, maxChartSize, minChartSize, height, width, fitLegendInHeight, onClick }) {
	const containerRef = useRef(null);
	const legendRef = useRef(null);
	const { isPrinting, containerWidth, containerHeight, isEmpty, legendHeight, shouldFitLegend, isLegendExpanded, setIsLegendExpanded } = useChartShell({
		data,
		showLegend,
		containerRef,
		legendRef,
		width,
		height,
		fitLegendInHeight
	});
	const { catKey, allDataKeys, dataKeys, hiddenSeries, toggleSeries, chartConfig, colorMap, chartStyle, legendItems } = useChartData({
		data,
		categoryKey,
		themePaletteName,
		customPalette,
		icons
	});
	const availableHeight = (containerHeight || 300) - (showLegend && shouldFitLegend ? legendHeight : 0);
	const chartSize = Math.max(minChartSize, Math.min(maxChartSize, containerWidth || 300, availableHeight));
	const svgWidth = chartSize;
	const svgHeight = chartSize;
	const centerX = chartSize / 2;
	const centerY = chartSize / 2;
	const maxRadius = chartSize * .35;
	const maxValue = useMemo(() => {
		let max = 0;
		for (const row of data) for (const key of dataKeys) {
			const val = Number(row[key]) || 0;
			if (val > max) max = val;
		}
		return max;
	}, [data, dataKeys]);
	const radialScale = useMemo(() => scaleLinear().domain([0, maxValue || 1]).range([0, maxRadius]), [maxValue, maxRadius]);
	const hover = useChartHover({
		data,
		onClick
	});
	const tooltipPayload = useTooltipPayload(hover.hoveredIndex, data, dataKeys, catKey, chartConfig);
	const containerStyle = useMemo(() => buildContainerStyle(chartStyle, width, height), [
		chartStyle,
		width,
		height
	]);
	return {
		refs: {
			containerRef,
			legendRef
		},
		isEmpty,
		data: {
			catKey,
			allDataKeys,
			dataKeys,
			colorMap,
			chartConfig
		},
		dimensions: {
			containerWidth,
			chartSize,
			svgWidth,
			svgHeight,
			centerX,
			centerY,
			maxRadius,
			radialScale
		},
		isPrinting,
		hover: {
			hoveredIndex: hover.hoveredIndex,
			mousePos: hover.mousePos,
			createMouseHandlers: hover.createMouseHandlers
		},
		legend: {
			legendItems,
			hiddenSeries,
			isLegendExpanded,
			setIsLegendExpanded,
			toggleSeries
		},
		tooltip: { tooltipPayload },
		style: { containerStyle }
	};
}
//#endregion
//#region src/components/Charts/shared/core/LabelTooltip/LabelTooltip.tsx
const DEFAULT_DELAY_DURATION = 300;
const DEFAULT_SKIP_DELAY_DURATION = 300;
const DEFAULT_DISABLE_HOVERABLE_CONTENT = false;
const LabelTooltipProvider = (props) => {
	const { children, delayDuration = DEFAULT_DELAY_DURATION, skipDelayDuration = DEFAULT_SKIP_DELAY_DURATION, disableHoverableContent = DEFAULT_DISABLE_HOVERABLE_CONTENT } = props;
	return /* @__PURE__ */ jsx(Tooltip.Provider, {
		delayDuration,
		skipDelayDuration,
		disableHoverableContent,
		children
	});
};
const LabelTooltip = React.forwardRef((props, ref) => {
	const { children, content, side = "top", sideOffset = 1, delayDuration = DEFAULT_DELAY_DURATION, className = `${CHART_CLASS_PREFIX}-chart-label-tooltip`, disabled = false, open, defaultOpen, onOpenChange } = props;
	if (disabled) return children;
	return /* @__PURE__ */ jsxs(Tooltip.Root, {
		delayDuration,
		open,
		defaultOpen,
		onOpenChange,
		children: [/* @__PURE__ */ jsx(Tooltip.Trigger, {
			asChild: true,
			children
		}), /* @__PURE__ */ jsx(Tooltip.Portal, { children: /* @__PURE__ */ jsx(Tooltip.Content, {
			ref,
			className,
			side,
			sideOffset,
			children: content
		}) })]
	});
});
LabelTooltip.displayName = "LabelTooltip";
//#endregion
//#region src/components/Charts/shared/cartesian/axes/CondensedXAxis.tsx
function isBandScale$1(scale) {
	return typeof scale.paddingInner === "function";
}
/**
* The condensed (fit) x-axis. Labels are laid out by `layoutXAxisLabels`:
* horizontal by default, rotated when `angle` is set, thinned to every n-th
* label when categories are too narrow, and truncated with an ellipsis when
* they don't fit — the full text shows on hover.
*/
const CondensedXAxis = ({ scale, angle, labelInterval, labelWidth, maxLines, labelHeight, chartWidth, yAxisWidth, classPrefix }) => {
	const ctx = useCanvasContextForLabelSize();
	const lineHeight = parseLineHeight(ctx.font);
	const domain = scale.domain();
	const centerOf = (category) => (scale(category) ?? 0) + (isBandScale$1(scale) ? scale.bandwidth() / 2 : 0);
	const isAngled = angle !== 0;
	return /* @__PURE__ */ jsx("g", {
		className: `${classPrefix}-x-axis`,
		children: domain.map((category, i) => {
			if (i % labelInterval !== 0) return null;
			const label = String(category);
			const cx = centerOf(category);
			const y = 4;
			if (isAngled) {
				const reach = (cx + yAxisWidth) / Math.cos(angle * Math.PI / 180);
				const text = truncateToWidth(ctx, label, Math.min(labelWidth, reach));
				const textWidth = ctx.measureText(text).width;
				const transform = `rotate(${angle}, ${cx}, ${y})`;
				return /* @__PURE__ */ jsx(LabelTooltip, {
					content: label,
					disabled: text === label,
					children: /* @__PURE__ */ jsxs("g", { children: [text !== label && /* @__PURE__ */ jsx("rect", {
						x: cx - textWidth,
						y,
						width: textWidth,
						height: lineHeight,
						transform,
						fill: "transparent"
					}), /* @__PURE__ */ jsx("text", {
						x: cx,
						y,
						textAnchor: "end",
						dominantBaseline: "hanging",
						className: `${classPrefix}-x-tick-angled`,
						transform,
						children: text
					})] })
				}, category);
			}
			const left = Math.max(0, cx - labelWidth / 2);
			const right = Math.min(chartWidth, cx + labelWidth / 2);
			const lines = maxLines > 1 ? wrapLabelLines(ctx, label, right - left, maxLines) : [truncateToWidth(ctx, label, right - left)];
			const truncated = lines.some((line) => line.endsWith("…"));
			const half = Math.max(...lines.map((line) => ctx.measureText(line).width)) / 2;
			const x = Math.min(Math.max(cx, left + half), right - half);
			return /* @__PURE__ */ jsx(LabelTooltip, {
				content: label,
				disabled: !truncated,
				children: /* @__PURE__ */ jsxs("g", { children: [truncated && /* @__PURE__ */ jsx("rect", {
					x: left,
					y: 0,
					width: right - left,
					height: labelHeight,
					fill: "transparent"
				}), /* @__PURE__ */ jsx("text", {
					x,
					y,
					textAnchor: "middle",
					dominantBaseline: "hanging",
					className: `${classPrefix}-x-tick`,
					children: lines.map((line, li) => /* @__PURE__ */ jsx("tspan", {
						x,
						dy: li === 0 ? 0 : lineHeight,
						children: line
					}, li))
				})] })
			}, category);
		})
	});
};
//#endregion
//#region src/components/Charts/shared/cartesian/axes/XAxis.tsx
const X_AXIS_TOP_GAP = 4;
/** Space kept between neighbouring labels on a thinned axis. */
const THINNED_LABEL_GAP = 8;
function isBandScale(scale) {
	return typeof scale.paddingInner === "function";
}
/**
* X-axis category labels as native SVG `<text>` (multi-line via `<tspan>`,
* measured-trim ellipsis), matching the YAxis/CondensedXAxis. Native text — rather
* than `<foreignObject>` HTML — so labels survive print/PDF and server-side
* rasterization. A transparent `<rect>` provides the hover target for the
* full-label tooltip when a label is truncated.
*/
const XAxis = ({ scale, tickVariant, widthOfGroup, labelHeight, labelInterval = 1, maxLines = 3, classPrefix }) => {
	const ctx = useCanvasContextForLabelSize();
	const lineHeight = parseLineHeight(ctx.font);
	const domain = scale.domain();
	const band = isBandScale(scale);
	const bandWidth = band ? scale.bandwidth() : widthOfGroup ?? 0;
	const step = band ? scale.step() : widthOfGroup ?? 0;
	const shown = domain.map((_, i) => i).filter((i) => labelInterval <= 1 || i % labelInterval === 0 || i === domain.length - 1);
	if (labelInterval > 1 && shown.length > 2) {
		const [prev, last] = shown.slice(-2);
		if (last - prev < labelInterval) shown.splice(-2, 1);
	}
	const labelWidthAt = (pos) => {
		if (labelInterval <= 1) return bandWidth;
		const i = shown[pos];
		const gaps = [shown[pos - 1], shown[pos + 1]].filter((n) => n !== void 0).map((n) => Math.abs(n - i));
		const span = gaps.length ? Math.min(...gaps) : 1;
		return Math.max(bandWidth, step * span - THINNED_LABEL_GAP);
	};
	return /* @__PURE__ */ jsx("g", {
		className: `${classPrefix}-x-axis`,
		children: shown.map((i, pos) => {
			const category = domain[i];
			const labelWidth = labelWidthAt(pos);
			const rawX = scale(category) ?? 0;
			const cx = band ? rawX + bandWidth / 2 : rawX;
			const label = String(category);
			const lines = tickVariant === "multiLine" ? wrapLabelLines(ctx, label, labelWidth, maxLines) : [truncateToWidth(ctx, label, labelWidth)];
			const truncated = lines.some((line) => line.endsWith("…"));
			const text = /* @__PURE__ */ jsx("text", {
				x: cx,
				y: X_AXIS_TOP_GAP,
				textAnchor: "middle",
				dominantBaseline: "hanging",
				className: `${classPrefix}-x-tick`,
				children: lines.map((line, li) => /* @__PURE__ */ jsx("tspan", {
					x: cx,
					dy: li === 0 ? 0 : lineHeight,
					children: line
				}, li))
			});
			return /* @__PURE__ */ jsx(LabelTooltip, {
				content: label,
				disabled: !truncated,
				children: /* @__PURE__ */ jsxs("g", { children: [truncated && /* @__PURE__ */ jsx("rect", {
					x: cx - labelWidth / 2,
					y: 0,
					width: labelWidth,
					height: labelHeight,
					fill: "transparent"
				}), text] })
			}, category);
		})
	});
};
//#endregion
//#region src/components/Charts/shared/cartesian/axes/CartesianXAxis.tsx
/**
* The scroll-vs-fit x-axis switch shared by the cartesian line charts
* (area / line / bar). `scroll` mode renders the full <XAxis> (multi-line
* ticks, group width, label interval); `fit` mode renders the
* <CondensedXAxis>. Area and line were byte-identical here; bar differs only by
* omitting `widthOfGroup`. Heatmap's x-axis is deliberately different (its own
* single-line variant, no angled branch) and is NOT routed through this.
*/
const CartesianXAxis = ({ mode, scale, classPrefix, tickVariant, widthOfGroup, labelHeight, labelInterval = 1, labelWidth, maxLines, angle, chartWidth, yAxisWidth }) => mode === "scroll" ? /* @__PURE__ */ jsx(XAxis, {
	scale,
	tickVariant,
	widthOfGroup,
	labelHeight,
	labelInterval,
	maxLines,
	classPrefix
}) : /* @__PURE__ */ jsx(CondensedXAxis, {
	scale,
	angle,
	labelInterval,
	labelWidth,
	maxLines,
	labelHeight,
	chartWidth,
	yAxisWidth,
	classPrefix
});
//#endregion
//#region src/components/Charts/shared/core/DefaultLegend/hooks/useDefaultLegend.ts
const CHARACTER_WIDTH = 7;
const INDICATOR_WIDTH = 10;
const GAP_WIDTH = 12;
const useDefaultLegend = ({ items, containerWidth, buttonWidth, isExpanded }) => {
	const canvasContext = useCanvasContextForLabelSize();
	const calculateItemWidth = useMemo(() => (item) => {
		let displayText = item.label;
		if (item.percentage !== void 0) displayText += ` (${item.percentage.toFixed(1)}%)`;
		if (canvasContext) return canvasContext.measureText(displayText).width + INDICATOR_WIDTH + GAP_WIDTH;
		return displayText.length * CHARACTER_WIDTH + INDICATOR_WIDTH + GAP_WIDTH;
	}, [canvasContext]);
	const { visibleItems, hasMoreItems } = useMemo(() => {
		if (!containerWidth || items.length === 0) return {
			visibleItems: items,
			hasMoreItems: false
		};
		const availableWidth = containerWidth - (buttonWidth ?? 0);
		let currentWidth = 0;
		let visibleCount = 0;
		for (let i = 0; i < items.length; i++) {
			const item = items[i];
			if (!item) continue;
			const itemWidth = calculateItemWidth(item);
			const requiredWidth = visibleCount > 0 ? itemWidth + GAP_WIDTH : itemWidth;
			if (currentWidth + requiredWidth <= availableWidth) {
				currentWidth += requiredWidth;
				visibleCount++;
			} else break;
		}
		if (visibleCount === items.length) return {
			visibleItems: items,
			hasMoreItems: false
		};
		if (visibleCount === 0 && items[0]) return {
			visibleItems: [items[0]],
			hasMoreItems: items.length > 1
		};
		return {
			visibleItems: items.slice(0, visibleCount),
			hasMoreItems: items.length > visibleCount
		};
	}, [
		items,
		containerWidth,
		buttonWidth,
		calculateItemWidth
	]);
	return {
		displayItems: useMemo(() => isExpanded ? items : visibleItems, [
			isExpanded,
			items,
			visibleItems
		]),
		hasMoreItems,
		toggleButtonText: useMemo(() => {
			if (isExpanded) return "Show Less";
			return `${items.length - visibleItems.length} more`;
		}, [
			isExpanded,
			items.length,
			visibleItems.length
		])
	};
};
//#endregion
//#region src/components/Charts/shared/core/DefaultLegend/DefaultLegend.tsx
const DefaultLegend = memo(React.forwardRef(({ items, className, yAxisLabel, xAxisLabel, containerWidth, isExpanded, setIsExpanded, style, onItemClick, hiddenSeries }, ref) => {
	const [buttonWidth, setButtonWidth] = useState(0);
	const { displayItems, hasMoreItems, toggleButtonText } = useDefaultLegend({
		items,
		containerWidth,
		buttonWidth,
		isExpanded
	});
	const buttonRef = useCallback((node) => {
		if (node) {
			if (node.clientWidth !== buttonWidth) setButtonWidth(node.clientWidth);
		}
	}, [buttonWidth]);
	const handleToggleExpanded = () => {
		setIsExpanded(!isExpanded);
	};
	const showToggleButton = hasMoreItems;
	return /* @__PURE__ */ jsxs("div", {
		ref,
		className: clsx(`${CHART_CLASS_PREFIX}-chart-legend-container ${CHART_CLASS_PREFIX}-chart-legend--bottom`, className),
		style,
		children: [(xAxisLabel || yAxisLabel) && /* @__PURE__ */ jsxs("div", {
			className: `openui-chart-legend-axis-label-container`,
			children: [xAxisLabel && /* @__PURE__ */ jsxs("span", {
				className: `openui-chart-legend-axis-label`,
				children: [
					"X-Axis:",
					" ",
					/* @__PURE__ */ jsx("span", {
						className: `openui-chart-legend-axis-label-text`,
						children: xAxisLabel
					})
				]
			}), yAxisLabel && /* @__PURE__ */ jsxs("span", {
				className: `openui-chart-legend-axis-label`,
				children: [
					"Y-Axis:",
					" ",
					/* @__PURE__ */ jsx("span", {
						className: `openui-chart-legend-axis-label-text`,
						children: yAxisLabel
					})
				]
			})]
		}), /* @__PURE__ */ jsxs("div", {
			className: clsx(`${CHART_CLASS_PREFIX}-chart-legend`, {
				[`${CHART_CLASS_PREFIX}-chart-legend--expanded`]: isExpanded,
				[`${CHART_CLASS_PREFIX}-chart-legend--collapsed`]: !isExpanded && showToggleButton
			}),
			children: [displayItems.map((item) => {
				const isHidden = hiddenSeries?.has(item.key);
				return /* @__PURE__ */ jsxs("div", {
					className: `${CHART_CLASS_PREFIX}-chart-legend-item`,
					style: {
						cursor: onItemClick ? "pointer" : void 0,
						opacity: isHidden ? .3 : 1
					},
					onClick: onItemClick ? () => onItemClick(item.key) : void 0,
					children: [item.icon ? /* @__PURE__ */ jsx(item.icon, {}) : /* @__PURE__ */ jsx("div", {
						className: `${CHART_CLASS_PREFIX}-chart-legend-item-indicator`,
						style: { backgroundColor: item.color }
					}), /* @__PURE__ */ jsxs("div", {
						className: `${CHART_CLASS_PREFIX}-chart-legend-item-label-container`,
						children: [/* @__PURE__ */ jsx("span", {
							className: `${CHART_CLASS_PREFIX}-chart-legend-item-label`,
							children: item.label
						}), item.missing ? /* @__PURE__ */ jsx("span", {
							className: `${CHART_CLASS_PREFIX}-chart-legend-item-percentage`,
							children: MISSING_VALUE_LABEL
						}) : item.percentage !== void 0 && /* @__PURE__ */ jsxs("span", {
							className: `openui-chart-legend-item-percentage`,
							children: [item.percentage.toFixed(1), "%"]
						})]
					})]
				}, item.key);
			}), showToggleButton && /* @__PURE__ */ jsx(Button, {
				variant: "tertiary",
				size: "small",
				ref: buttonRef,
				className: `openui-chart-legend-toggle-button`,
				onClick: handleToggleExpanded,
				iconRight: isExpanded ? /* @__PURE__ */ jsx(ChevronUpIcon, { className: `openui-chart-legend-toggle-button-icon` }) : /* @__PURE__ */ jsx(ChevronDownIcon, { className: `openui-chart-legend-toggle-button-icon` }),
				children: toggleButtonText
			})]
		})]
	});
}));
DefaultLegend.displayName = "DefaultLegend";
//#endregion
//#region src/components/Charts/shared/core/spring/ticker.ts
const active = /* @__PURE__ */ new Set();
let rafId = null;
let lastTime = 0;
function frame(now) {
	const dt = lastTime === 0 ? 0 : (now - lastTime) / 1e3;
	lastTime = now;
	for (const tick of [...active]) if (!tick(dt)) active.delete(tick);
	if (active.size > 0) rafId = requestAnimationFrame(frame);
	else {
		rafId = null;
		lastTime = 0;
	}
}
function registerTick(tick) {
	active.add(tick);
	if (rafId === null) {
		lastTime = 0;
		rafId = requestAnimationFrame(frame);
	}
}
function unregisterTick(tick) {
	active.delete(tick);
}
//#endregion
//#region src/components/Charts/shared/core/spring/spring.ts
/** Fixed substep (s) — integrate in small steps so behaviour is frame-rate
*  independent and stable even when a frame is late (tab refocus). */
const FIXED_STEP = 1 / 120;
/** Clamp a single frame's dt (s) so a long gap can't explode the integration. */
const MAX_FRAME = .064;
/**
* Advance `state` by `dt` seconds under `config` (semi-implicit Euler, substepped).
* Pure: mutates and returns `state`, touches nothing else. Unit-test this directly.
*/
function advance(state, dt, config) {
	const k = config.stiffness;
	const c = config.damping;
	let remaining = Math.min(dt, MAX_FRAME);
	while (remaining > 0) {
		const h = Math.min(FIXED_STEP, remaining);
		const force = -k * (state.value - state.target) - c * state.velocity;
		state.velocity += force * h;
		state.value += state.velocity * h;
		remaining -= h;
	}
	return state;
}
/** Whether the spring is within its rest thresholds of the target. */
function isAtRest(state, config) {
	const restDelta = config.restDelta ?? .01;
	const restSpeed = config.restSpeed ?? .01;
	return Math.abs(state.value - state.target) < restDelta && Math.abs(state.velocity) < restSpeed;
}
function prefersReducedMotion$1() {
	return typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function createSpring(initial, config, onUpdate) {
	const state = {
		value: initial,
		velocity: 0,
		target: initial
	};
	let cfg = config;
	let reduced = prefersReducedMotion$1();
	let running = false;
	const tick = (dt) => {
		advance(state, dt, cfg);
		if (isAtRest(state, cfg)) {
			state.value = state.target;
			state.velocity = 0;
			onUpdate(state.value);
			running = false;
			return false;
		}
		onUpdate(state.value);
		return true;
	};
	const start = () => {
		if (!running) {
			running = true;
			registerTick(tick);
		}
	};
	return {
		set(target) {
			state.target = target;
			if (reduced) {
				state.value = target;
				state.velocity = 0;
				onUpdate(target);
				return;
			}
			if (state.value !== target || state.velocity !== 0) start();
		},
		jump(value) {
			state.value = value;
			state.target = value;
			state.velocity = 0;
			onUpdate(value);
		},
		get: () => state.value,
		setConfig(next) {
			cfg = next;
			reduced = prefersReducedMotion$1();
		},
		stop() {
			running = false;
			unregisterTick(tick);
		}
	};
}
//#endregion
//#region src/components/Charts/shared/core/spring/dataMorph.ts
const scratch = {
	value: 0,
	velocity: 0,
	target: 0
};
/**
* Advance every scalar by `dt` seconds under `config`. Component-wise
* identical to spring.ts's `advance`. Pure: mutates and returns `state`.
*/
function advanceVector(state, dt, config) {
	for (let i = 0; i < state.values.length; i++) {
		const value = state.values[i];
		const target = state.targets[i];
		if (!Number.isFinite(value) || !Number.isFinite(target)) {
			state.values[i] = target;
			state.velocities[i] = 0;
			continue;
		}
		scratch.value = value;
		scratch.velocity = state.velocities[i];
		scratch.target = target;
		advance(scratch, dt, config);
		state.values[i] = scratch.value;
		state.velocities[i] = scratch.velocity;
	}
	return state;
}
/** Whether EVERY scalar is within its rest thresholds (the slowest one gates). */
function vectorAtRest(state, config) {
	for (let i = 0; i < state.values.length; i++) {
		const value = state.values[i];
		const target = state.targets[i];
		if (!Number.isFinite(value) || !Number.isFinite(target)) {
			if (!Object.is(value, target)) return false;
			continue;
		}
		scratch.value = value;
		scratch.velocity = state.velocities[i];
		scratch.target = target;
		if (!isAtRest(scratch, config)) return false;
	}
	return true;
}
/**
* Point the state at `targets`. Same length → glide (values + velocities
* survive, only targets move — the retarget-from-flight property). Different
* length (or no state yet) → rebuild snapped AT the targets, since old and
* new geometry have no point correspondence. Pure.
*/
function retargetVector(state, targets) {
	if (state === null || state.values.length !== targets.length) return {
		state: {
			values: Float64Array.from(targets),
			velocities: new Float64Array(targets.length),
			targets: Float64Array.from(targets)
		},
		resized: true
	};
	state.targets.set(targets);
	return {
		state,
		resized: false
	};
}
/**
* The snap-vs-glide decision, in one testable place:
* snap when the caller says so (`isAnimationActive` off — the default and
* every c1 surface — or printing, folded upstream by useEffectiveAnimation),
* when the user prefers reduced motion, or when the point count changed.
*/
function morphAimMode(snapRequested, reducedMotion, resized) {
	return snapRequested || reducedMotion || resized ? "snap" : "glide";
}
let reducedMotionQuery;
function prefersReducedMotion() {
	if (reducedMotionQuery === void 0) reducedMotionQuery = typeof window !== "undefined" && typeof window.matchMedia === "function" ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
	return reducedMotionQuery?.matches ?? false;
}
function createDataMorph(config, onUpdate) {
	let state = null;
	let cfg = config;
	let running = false;
	const tick = (dt) => {
		if (state === null) {
			running = false;
			return false;
		}
		advanceVector(state, dt, cfg);
		if (vectorAtRest(state, cfg)) {
			state.values.set(state.targets);
			state.velocities.fill(0);
			onUpdate(state.values);
			running = false;
			return false;
		}
		onUpdate(state.values);
		return true;
	};
	return {
		aim(targets, snap = false) {
			const next = retargetVector(state, targets);
			state = next.state;
			if (morphAimMode(snap, prefersReducedMotion(), next.resized) === "snap") {
				state.values.set(state.targets);
				state.velocities.fill(0);
				if (running) {
					running = false;
					unregisterTick(tick);
				}
				onUpdate(state.values);
				return;
			}
			onUpdate(state.values);
			if (!vectorAtRest(state, cfg) && !running) {
				running = true;
				registerTick(tick);
			}
		},
		setConfig(next) {
			cfg = next;
		},
		stop() {
			running = false;
			unregisterTick(tick);
		}
	};
}
//#endregion
//#region src/components/Charts/shared/core/spring/presets.ts
/**
* Named motion presets — the one table that defines how hover motion FEELS
* across the library. Cross-chart parity (the bar band matching the line/area
* crosshair, for instance) is structural here instead of comment-enforced in
* scattered per-file constants. Tuning guide: stiffness ↑ = tighter tracking;
* damping ≈ 2·√stiffness is critical (no overshoot), lower = bouncier. Edit a
* value and the bench shows it live via HMR.
*
* Internal — never export from src/index.ts.
*/
const springPresets = {
	/** Snappy-but-smooth follower: crosshair line, active dots, bar hover band. */
	crosshair: {
		stiffness: 320,
		damping: 26
	},
	/** Softer — the highlight band glides/stretches a touch behind the dots. */
	highlight: {
		stiffness: 180,
		damping: 28
	},
	/** Pie slice pop-out (matches bklit's pie hover feel). */
	popOut: {
		stiffness: 400,
		damping: 25
	},
	/** Tooltip soft-follow — fast, critical damping (480/38 ⇒ no overshoot). */
	tooltip: {
		stiffness: 480,
		damping: 38
	},
	/**
	* Line/area series data morph (replaces the removed `transition: d 0.3s`).
	* Critical damping (44 ≈ 2·√480) — data must never overshoot its value —
	* tuned so a typical retarget is visually settled in ~300–400ms, matching
	* the old tween's feel. Rest thresholds are much looser than the hover
	* springs': these scalars are pixel geometry, so a quarter-pixel at under
	* 5px/s is invisible — a tight threshold only kept the ticker running
	* through a motionless tail.
	*/
	dataMorph: {
		stiffness: 480,
		damping: 44,
		restDelta: .25,
		restSpeed: 5
	}
};
//#endregion
//#region src/components/Charts/shared/core/spring/useSeededAim.ts
/**
* The follower protocol shared by every always-mounted hover follower: while
* `visible`, aim the spring(s) before paint — JUMP on the first show of a
* hover session (so a newly-shown follower never glides in from stale
* coordinates), GLIDE on every aim after that, and reset the session when
* `visible` goes false. The consumer owns its spring(s); `aim(first)` decides
* what jumping/gliding means (translate, arc-length, a band's x+width pair…).
*
* `aim` may return `false` to skip seeding — e.g. the target geometry isn't
* ready yet — so a session that has never seeded still jumps on its first
* successful aim. (It never UN-seeds: only `visible` going false resets.)
*
* Deliberate non-consumers (do not migrate them onto this): pie's `Slice`
* (rest IS home — it never seeds) and `ChartTooltip` (mount-per-session;
* its remount is the reset).
*/
function useSeededAim(visible, deps, aim) {
	const seeded = useRef(false);
	useIsomorphicLayoutEffect(() => {
		if (!visible) {
			seeded.current = false;
			return;
		}
		if (aim(!seeded.current) !== false) seeded.current = true;
	}, [visible, ...deps]);
}
//#endregion
//#region src/components/Charts/shared/core/spring/useSpring.ts
function useSpring(config, onUpdate, initial = 0) {
	const onUpdateRef = useRef(onUpdate);
	onUpdateRef.current = onUpdate;
	const springRef = useRef(null);
	if (springRef.current === null && typeof window !== "undefined") springRef.current = createSpring(initial, config, (v) => onUpdateRef.current(v));
	useEffect(() => {
		springRef.current?.setConfig(config);
	}, [
		config.stiffness,
		config.damping,
		config.restDelta,
		config.restSpeed
	]);
	useEffect(() => {
		const spring = springRef.current;
		return () => spring?.stop();
	}, []);
	const handleRef = useRef(null);
	if (handleRef.current === null) handleRef.current = {
		set: (target) => springRef.current?.set(target),
		jump: (value) => springRef.current?.jump(value)
	};
	return handleRef.current;
}
//#endregion
//#region src/components/Charts/shared/core/spring/useTranslate.ts
function useTranslate(config) {
	const elRef = useRef(null);
	const pos = useRef({
		x: 0,
		y: 0
	});
	const write = () => {
		const el = elRef.current;
		if (el) el.style.transform = `translate(${pos.current.x}px, ${pos.current.y}px)`;
	};
	const sx = useSpring(config, (v) => {
		pos.current.x = v;
		write();
	});
	const sy = useSpring(config, (v) => {
		pos.current.y = v;
		write();
	});
	const apiRef = useRef(null);
	if (apiRef.current === null) apiRef.current = {
		bind: (el) => {
			elRef.current = el;
			write();
		},
		to: (x, y) => {
			sx.set(x);
			sy.set(y);
		},
		jump: (x, y) => {
			pos.current = {
				x,
				y
			};
			sx.jump(x);
			sy.jump(y);
			write();
		}
	};
	return apiRef.current;
}
//#endregion
//#region src/components/Charts/shared/core/spring/FadeFollower.tsx
/**
* The complete translate-shaped hover follower: an always-mounted <g> that
* springs to (x, y) under the seeded protocol (jump on first show, glide
* after, reset on hide) and hides via CSS opacity so the spring persists and
* re-hover glides. Render it UNCONDITIONALLY inside the plot group with
* static children at the origin — "add a hover highlight to chart X" is this
* plus a nullable hover index. Followers whose spring drives something other
* than a translate (arc-length dots, the highlight band's clip rect) use
* useSeededAim directly instead.
*/
function FadeFollower({ x, y = 0, visible, config = springPresets.crosshair, fadeMs = 120, children }) {
	const follow = useTranslate(config);
	useSeededAim(visible, [x, y], (first) => {
		if (first) follow.jump(x, y);
		else follow.to(x, y);
	});
	return /* @__PURE__ */ jsx("g", {
		ref: follow.bind,
		style: {
			opacity: visible ? 1 : 0,
			transition: `opacity ${fadeMs}ms ease`
		},
		children
	});
}
//#endregion
//#region src/components/Charts/shared/core/spring/useDataMorph.ts
function useDataMorph(config, onUpdate) {
	const onUpdateRef = useRef(onUpdate);
	onUpdateRef.current = onUpdate;
	const configRef = useRef(config);
	configRef.current = config;
	const morphRef = useRef(null);
	useEffect(() => {
		morphRef.current?.setConfig(config);
	}, [
		config.stiffness,
		config.damping,
		config.restDelta,
		config.restSpeed
	]);
	useEffect(() => {
		return () => morphRef.current?.stop();
	}, []);
	const aimRef = useRef(null);
	if (aimRef.current === null) aimRef.current = (targets, snap) => {
		if (morphRef.current === null) {
			if (snap || typeof window === "undefined") return;
			morphRef.current = createDataMorph(configRef.current, (values) => onUpdateRef.current(values));
		}
		morphRef.current.aim(targets, snap);
	};
	return aimRef.current;
}
//#endregion
//#region src/components/Charts/shared/core/PortalTooltip/utils/index.ts
const tooltipNumberFormatter = (value) => {
	const isNegative = value < 0;
	const absValue = Math.abs(value);
	if (absValue < 1e5) return (isNegative ? "-" : "") + absValue.toLocaleString();
	const units = [
		"",
		"K",
		"M",
		"B",
		"T"
	];
	let unitIndex = 0;
	let scaledValue = absValue;
	while (scaledValue >= 1e3 && unitIndex < units.length - 1) {
		scaledValue /= 1e3;
		unitIndex++;
	}
	const formattedValue = Math.floor(scaledValue * 10) / 10;
	return (isNegative ? "-" : "") + `${formattedValue}${units[unitIndex]}`;
};
//#endregion
//#region src/components/Charts/shared/core/PortalTooltip/ChartTooltip.tsx
function ChartTooltipRender({ label, items, viewportPosition, className, placement = "right-start" }) {
	const { portalThemeClassName } = useTheme();
	const virtualEl = useMemo(() => ({ getBoundingClientRect: () => ({
		x: viewportPosition.x,
		y: viewportPosition.y,
		width: 0,
		height: 0,
		top: viewportPosition.y,
		left: viewportPosition.x,
		right: viewportPosition.x,
		bottom: viewportPosition.y
	}) }), [viewportPosition.x, viewportPosition.y]);
	const { x, y, strategy, refs, isPositioned } = useFloating({
		placement,
		middleware: [
			offset(20),
			flip(),
			shift({ padding: 8 })
		],
		elements: { reference: virtualEl }
	});
	const follow = useTranslate(springPresets.tooltip);
	const seeded = useRef(false);
	useLayoutEffect(() => {
		if (!isPositioned) return;
		if (seeded.current) follow.to(x, y);
		else {
			follow.jump(x, y);
			seeded.current = true;
		}
	}, [
		x,
		y,
		isPositioned,
		follow
	]);
	const setFloatingRef = useCallback((el) => {
		refs.setFloating(el);
		follow.bind(el);
	}, [refs, follow]);
	const isGreaterThanTen = items.length > 10;
	const remainingItems = isGreaterThanTen ? items.length - 5 : 0;
	const displayItems = isGreaterThanTen ? items.slice(0, 5) : items;
	const isTwoItemsLayout = items.length <= 2;
	return createPortal(/* @__PURE__ */ jsx("div", {
		ref: setFloatingRef,
		className: clsx(`${CHART_CLASS_PREFIX}-portal-tooltip`, portalThemeClassName),
		style: {
			position: strategy,
			top: 0,
			left: 0,
			opacity: isPositioned ? 1 : 0,
			transition: "opacity 0.12s ease"
		},
		children: /* @__PURE__ */ jsxs("div", {
			className: clsx(`${CHART_CLASS_PREFIX}-chart-tooltip`, className),
			children: [
				/* @__PURE__ */ jsx("div", {
					className: `${CHART_CLASS_PREFIX}-chart-tooltip-label`,
					children: label
				}),
				/* @__PURE__ */ jsx("div", { className: `${CHART_CLASS_PREFIX}-chart-tooltip-content-item-separator` }),
				/* @__PURE__ */ jsx("div", {
					className: `${CHART_CLASS_PREFIX}-chart-tooltip-content`,
					children: displayItems.map((item, index) => /* @__PURE__ */ jsxs("div", {
						className: clsx(`${CHART_CLASS_PREFIX}-chart-tooltip-content-item`, !isTwoItemsLayout && `openui-chart-tooltip-content-item--dot`),
						children: [
							/* @__PURE__ */ jsx("div", {
								className: clsx(`${CHART_CLASS_PREFIX}-chart-tooltip-content-indicator`, `${CHART_CLASS_PREFIX}-chart-tooltip-content-indicator--dot`, isTwoItemsLayout && `openui-chart-tooltip-content-indicator--two-items`),
								style: {
									"--color-bg": item.color,
									"--color-border": item.color
								}
							}),
							/* @__PURE__ */ jsxs("div", {
								className: clsx(`${CHART_CLASS_PREFIX}-chart-tooltip-content-value-wrapper`, isTwoItemsLayout && `openui-chart-tooltip-content-value-wrapper--vertical`, `${CHART_CLASS_PREFIX}-chart-tooltip-content-value-wrapper--standard`),
								children: [/* @__PURE__ */ jsx("div", {
									className: `${CHART_CLASS_PREFIX}-chart-tooltip-content-label`,
									children: /* @__PURE__ */ jsx("span", { children: item.name })
								}), /* @__PURE__ */ jsx("span", {
									className: `${CHART_CLASS_PREFIX}-chart-tooltip-content-value`,
									children: typeof item.value === "number" ? tooltipNumberFormatter(item.value) : item.value
								})]
							}),
							/* @__PURE__ */ jsx("div", { className: `${CHART_CLASS_PREFIX}-chart-tooltip-content-item-separator` })
						]
					}, `${item.name}-${index}`))
				}),
				isGreaterThanTen && /* @__PURE__ */ jsx("div", { className: `openui-chart-tooltip-content-item-separator` }),
				isGreaterThanTen && /* @__PURE__ */ jsxs("div", {
					className: `openui-chart-tooltip-content-view-more`,
					children: ["Click to view all ", remainingItems]
				})
			]
		})
	}), document.body);
}
const ChartTooltip = memo(ChartTooltipRender);
ChartTooltip.displayName = "ChartTooltip";
//#endregion
//#region src/components/Charts/shared/cartesian/Grid.tsx
const Grid = ({ yScale, chartWidth, chartHeight, className, tickCount: tickCountOverride }) => {
	const tickCount = resolveTickCount(chartHeight, tickCountOverride);
	const ticks = yScale.ticks(tickCount);
	const spansNegative = (yScale.domain()[0] ?? 0) < 0;
	return /* @__PURE__ */ jsx("g", {
		className,
		children: ticks.map((tick) => /* @__PURE__ */ jsx("line", {
			className: spansNegative && tick === 0 ? `${CHART_CLASS_PREFIX}-grid-zero-line` : void 0,
			x1: 0,
			x2: chartWidth,
			y1: yScale(tick),
			y2: yScale(tick)
		}, tick))
	});
};
//#endregion
//#region src/components/Charts/shared/cartesian/ScrollButtonsHorizontal/ScrollButtonsHorizontal.tsx
const ScrollButtonsHorizontal = React.memo(({ dataWidth, effectiveWidth, canScrollLeft, canScrollRight, onScrollLeft, onScrollRight }) => {
	if (dataWidth <= effectiveWidth) return null;
	return /* @__PURE__ */ jsxs("div", {
		className: `${CHART_CLASS_PREFIX}-chart-horizontal-scroll-buttons-container`,
		children: [/* @__PURE__ */ jsx(IconButton, {
			className: clsx(`${CHART_CLASS_PREFIX}-chart-horizontal-scroll-button ${CHART_CLASS_PREFIX}-chart-horizontal-scroll-button--left`, { [`${CHART_CLASS_PREFIX}-chart-horizontal-scroll-button--disabled`]: !canScrollLeft }),
			icon: /* @__PURE__ */ jsx(ChevronLeft, {}),
			variant: "secondary",
			onClick: onScrollLeft,
			size: "2-extra-small",
			disabled: !canScrollLeft
		}), /* @__PURE__ */ jsx(IconButton, {
			className: clsx(`${CHART_CLASS_PREFIX}-chart-horizontal-scroll-button ${CHART_CLASS_PREFIX}-chart-horizontal-scroll-button--right`, { [`${CHART_CLASS_PREFIX}-chart-horizontal-scroll-button--disabled`]: !canScrollRight }),
			icon: /* @__PURE__ */ jsx(ChevronRight, {}),
			variant: "secondary",
			size: "2-extra-small",
			onClick: onScrollRight,
			disabled: !canScrollRight
		})]
	});
});
ScrollButtonsHorizontal.displayName = "ScrollButtonsHorizontal";
//#endregion
//#region src/components/Charts/shared/cartesian/axes/YAxis.tsx
const YAxis = ({ scale, width, chartHeight, className, tickClassName, tickCount: tickCountOverride }) => {
	const tickCount = resolveTickCount(chartHeight, tickCountOverride);
	const ticks = scale.ticks(tickCount);
	const formatTick = createAxisTickFormatter(ticks);
	return /* @__PURE__ */ jsx("g", {
		className,
		children: ticks.map((tick) => /* @__PURE__ */ jsx("text", {
			className: tickClassName,
			x: width - 8,
			y: scale(tick),
			textAnchor: "end",
			dominantBaseline: "middle",
			children: formatTick(tick)
		}, tick))
	});
};
//#endregion
//#region src/components/Charts/shared/cartesian/layouts/CartesianChartLayout.tsx
/**
* The two cartesian layouts unified. `orch.layout` is the discriminant:
* "scroll" keeps the y-axis in a fixed `<svg>` beside a horizontally-scrolling
* main `<svg>` (with scroll buttons); "fit" packs everything into one `<svg>`
* with translated `<g>`s (no scroll). The shared chrome — container, legend,
* tooltip — is identical and lives here; the divergent SVG trees are
* `ScrollBody`/`FitBody`.
*/
function CartesianChartLayout(props) {
	const { orch } = props;
	const prefix = `${CHART_CLASS_PREFIX}-${props.classPrefix}`;
	const isFit = orch.layout === "fit";
	return /* @__PURE__ */ jsx(LabelTooltipProvider, { children: /* @__PURE__ */ jsx(MeasureFontScopeContext.Provider, {
		value: orch.refs.containerRef,
		children: /* @__PURE__ */ jsxs("div", {
			ref: orch.refs.containerRef,
			className: clsx(`${prefix}-container`, props.className),
			style: orch.style.containerStyle,
			"data-openui-chart": props.exportData ?? props.chartType,
			children: [
				isFit && props.yAxisLabel && /* @__PURE__ */ jsx("div", {
					className: `openui-cartesian-y-axis-label`,
					children: props.yAxisLabel
				}),
				orch.layout === "scroll" ? /* @__PURE__ */ jsx(ScrollBody, {
					...props,
					prefix
				}) : /* @__PURE__ */ jsx(FitBody, {
					...props,
					prefix
				}),
				isFit && props.xAxisLabel && /* @__PURE__ */ jsx("div", {
					className: `openui-cartesian-x-axis-label`,
					children: props.xAxisLabel
				}),
				props.showLegend && /* @__PURE__ */ jsx(DefaultLegend, {
					ref: orch.refs.legendRef,
					items: orch.legend.legendItems,
					hiddenSeries: orch.legend.hiddenSeries,
					onItemClick: orch.legend.toggleSeries,
					isExpanded: orch.legend.isLegendExpanded,
					setIsExpanded: orch.legend.setIsLegendExpanded,
					containerWidth: orch.dimensions.containerWidth,
					xAxisLabel: isFit ? void 0 : props.xAxisLabel,
					yAxisLabel: isFit ? void 0 : props.yAxisLabel
				}),
				orch.tooltip.tooltipPayload && orch.hover.mousePos && /* @__PURE__ */ jsx(ChartTooltip, {
					label: orch.tooltip.tooltipPayload.label,
					items: orch.tooltip.tooltipPayload.items,
					viewportPosition: orch.hover.mousePos
				})
			]
		})
	}) });
}
function ScrollBody({ orch, yScale, mouseHandlers, defs, series, xAxis, showYAxis, grid, yTickCount, ariaLabel, prefix }) {
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsxs("div", {
		className: `${prefix}-container-inner`,
		children: [showYAxis && /* @__PURE__ */ jsx("div", {
			className: `${prefix}-y-axis-container`,
			children: /* @__PURE__ */ jsx("svg", {
				width: orch.dimensions.effectiveYAxisWidth,
				height: orch.dimensions.totalHeight,
				style: { overflow: "visible" },
				children: /* @__PURE__ */ jsx("g", {
					transform: `translate(0, ${orch.dimensions.marginTop})`,
					children: /* @__PURE__ */ jsx(YAxis, {
						className: `${prefix}-y-axis`,
						tickClassName: `${prefix}-y-tick`,
						scale: yScale,
						width: orch.dimensions.effectiveYAxisWidth,
						chartHeight: orch.dimensions.chartInnerHeight,
						tickCount: yTickCount
					})
				})
			})
		}), /* @__PURE__ */ jsx("div", {
			ref: orch.refs.mainContainerRef,
			className: `${prefix}-main-container`,
			onScroll: orch.scroll.handleScroll,
			children: /* @__PURE__ */ jsxs("svg", {
				role: "img",
				"aria-label": ariaLabel,
				width: orch.dimensions.chartAreaWidth,
				height: orch.dimensions.totalHeight,
				onMouseMove: mouseHandlers.handleMouseMove,
				onMouseLeave: mouseHandlers.handleMouseLeave,
				onTouchMove: mouseHandlers.handleTouchMove,
				onTouchEnd: mouseHandlers.handleTouchEnd,
				onClick: mouseHandlers.handleClick,
				children: [
					defs,
					/* @__PURE__ */ jsxs("g", {
						transform: `translate(0, ${orch.dimensions.marginTop})`,
						clipPath: `url(#clip-${orch.identity.chartId})`,
						children: [grid && /* @__PURE__ */ jsx(Grid, {
							className: `${prefix}-grid`,
							yScale,
							chartWidth: orch.dimensions.chartAreaWidth,
							chartHeight: orch.dimensions.chartInnerHeight,
							tickCount: yTickCount
						}), series]
					}),
					/* @__PURE__ */ jsx("g", {
						transform: `translate(0, ${orch.dimensions.chartInnerHeight + orch.dimensions.marginTop})`,
						children: xAxis
					})
				]
			})
		})]
	}), /* @__PURE__ */ jsx(ScrollButtonsHorizontal, {
		dataWidth: orch.dimensions.dataWidth,
		effectiveWidth: orch.dimensions.containerWidth - orch.dimensions.effectiveYAxisWidth,
		canScrollLeft: orch.scroll.canScrollLeft,
		canScrollRight: orch.scroll.canScrollRight,
		onScrollLeft: () => orch.scroll.scrollTo("left"),
		onScrollRight: () => orch.scroll.scrollTo("right")
	})] });
}
function FitBody({ orch, yScale, mouseHandlers, defs, series, xAxis, showYAxis, grid, yTickCount, ariaLabel, prefix }) {
	return /* @__PURE__ */ jsxs("svg", {
		role: "img",
		"aria-label": ariaLabel,
		width: orch.dimensions.totalSvgWidth,
		height: orch.dimensions.totalHeight,
		style: { overflow: "visible" },
		children: [
			defs,
			showYAxis && /* @__PURE__ */ jsx("g", {
				transform: `translate(0, ${orch.dimensions.marginTop})`,
				children: /* @__PURE__ */ jsx(YAxis, {
					className: `${prefix}-y-axis`,
					tickClassName: `${prefix}-y-tick`,
					scale: yScale,
					width: orch.dimensions.effectiveYAxisWidth,
					chartHeight: orch.dimensions.chartInnerHeight,
					tickCount: yTickCount
				})
			}),
			/* @__PURE__ */ jsxs("g", {
				transform: `translate(${orch.dimensions.effectiveYAxisWidth}, ${orch.dimensions.marginTop})`,
				onMouseMove: mouseHandlers.handleMouseMove,
				onMouseLeave: mouseHandlers.handleMouseLeave,
				onTouchMove: mouseHandlers.handleTouchMove,
				onTouchEnd: mouseHandlers.handleTouchEnd,
				onClick: mouseHandlers.handleClick,
				children: [/* @__PURE__ */ jsx("rect", {
					width: orch.dimensions.chartAreaWidth,
					height: orch.dimensions.chartInnerHeight,
					fill: "transparent"
				}), /* @__PURE__ */ jsxs("g", {
					clipPath: `url(#clip-${orch.identity.chartId})`,
					children: [grid && /* @__PURE__ */ jsx(Grid, {
						className: `${prefix}-grid`,
						yScale,
						chartWidth: orch.dimensions.chartAreaWidth,
						chartHeight: orch.dimensions.chartInnerHeight,
						tickCount: yTickCount
					}), series]
				})]
			}),
			/* @__PURE__ */ jsx("g", {
				transform: `translate(${orch.dimensions.effectiveYAxisWidth}, ${orch.dimensions.chartInnerHeight + orch.dimensions.marginTop})`,
				children: xAxis
			})
		]
	});
}
//#endregion
//#region src/components/Charts/shared/cartesian/LineDotCrosshair.tsx
/**
* The hover crosshair + active dots. Kept mounted (the parent always renders it
* with a possibly-null `hoveredIndex`), so the followers' springs persist and the
* crosshair/dots GLIDE to the hovered point instead of snapping. The crosshair
* line slides in x; the dots travel ALONG the series' line path (sampled with
* `getPointAtLength`) so they ride the real curve — natural, step, etc. — instead
* of cutting a straight chord between points.
*/
const LineDotCrosshair = ({ hoveredIndex, xScale, yScale, data, dataKeys, categoryKey, colors, chartHeight, getYValue, classPrefix, crosshair = true, highlight = true, activeDots = true }) => {
	const groupRef = useRef(null);
	const getLinePath = useCallback((seriesIndex) => {
		const svg = groupRef.current?.ownerSVGElement;
		if (!svg) return null;
		return svg.querySelectorAll(`.${classPrefix}-line, .${classPrefix}-area-line`)[seriesIndex] ?? null;
	}, [classPrefix]);
	const visible = hoveredIndex !== null && hoveredIndex >= 0 && hoveredIndex < data.length;
	const row = visible ? data[hoveredIndex] : void 0;
	const x = row ? xScale(String(row[categoryKey])) ?? 0 : 0;
	return /* @__PURE__ */ jsxs("g", {
		ref: groupRef,
		className: `${classPrefix}-crosshair`,
		children: [
			highlight && /* @__PURE__ */ jsx(HighlightLayer, {
				hoveredIndex,
				visible,
				data,
				xScale,
				categoryKey,
				dataKeys,
				colors,
				chartHeight,
				getPath: getLinePath
			}),
			crosshair && /* @__PURE__ */ jsx(FadeFollower, {
				x,
				visible,
				children: /* @__PURE__ */ jsx("line", {
					className: `${classPrefix}-crosshair-line`,
					x1: 0,
					x2: 0,
					y1: 0,
					y2: chartHeight
				})
			}),
			activeDots && dataKeys.map((key, seriesIndex) => {
				const y = row ? getYValue(row, key, seriesIndex) : null;
				return /* @__PURE__ */ jsx(ActiveDot, {
					targetX: x,
					fallbackY: y === null ? 0 : yScale(y),
					visible: visible && y !== null,
					color: colors[key] ?? "#000",
					classPrefix,
					getPath: () => getLinePath(seriesIndex)
				}, key);
			})
		]
	});
};
const lengthAtXCache = /* @__PURE__ */ new WeakMap();
/** Arc-length on a (left-to-right monotonic-x) path where the path reaches `x`. */
function lengthAtX(path, x) {
	const d = path.getAttribute("d");
	const cached = lengthAtXCache.get(path);
	if (cached && cached.d === d && cached.x === x) return cached.len;
	const total = path.getTotalLength();
	if (total === 0) return 0;
	let lo = 0;
	let hi = total;
	while (hi - lo > .5) {
		const mid = (lo + hi) / 2;
		if (path.getPointAtLength(mid).x < x) lo = mid;
		else hi = mid;
	}
	const len = (lo + hi) / 2;
	lengthAtXCache.set(path, {
		d,
		x,
		len
	});
	return len;
}
function ActiveDot({ targetX, fallbackY, visible, color, classPrefix, getPath }) {
	const gRef = useRef(null);
	const pathRef = useRef(null);
	const pinnedRef = useRef(false);
	const write = (px, py) => {
		if (gRef.current) gRef.current.style.transform = `translate(${px}px, ${py}px)`;
	};
	const spring = useSpring(springPresets.crosshair, (len) => {
		if (pinnedRef.current) return;
		const p = pathRef.current?.getPointAtLength(len);
		if (p) write(p.x, p.y);
	});
	useSeededAim(visible, [targetX, fallbackY], (first) => {
		pathRef.current = getPath();
		const path = pathRef.current;
		if (!path) {
			write(targetX, fallbackY);
			return false;
		}
		const targetLen = lengthAtX(path, targetX);
		pinnedRef.current = Math.abs(path.getPointAtLength(targetLen).x - targetX) > 1;
		if (pinnedRef.current) {
			write(targetX, fallbackY);
			return false;
		}
		if (first) spring.jump(targetLen);
		else spring.set(targetLen);
		return true;
	});
	return /* @__PURE__ */ jsxs("g", {
		ref: gRef,
		style: {
			opacity: visible ? 1 : 0,
			transition: "opacity 0.12s ease"
		},
		children: [/* @__PURE__ */ jsx("circle", {
			cx: 0,
			cy: 0,
			r: 4,
			className: `${classPrefix}-active-dot-outer`
		}), /* @__PURE__ */ jsx("circle", {
			cx: 0,
			cy: 0,
			r: 2,
			fill: color,
			className: `${classPrefix}-active-dot-inner`
		})]
	});
}
function HighlightLayer({ hoveredIndex, visible, data, xScale, categoryKey, dataKeys, colors, chartHeight, getPath }) {
	const clipId = useId();
	const rectRef = useRef(null);
	const pathRefs = useRef([]);
	const groupRefs = useRef([]);
	const xSpring = useSpring(springPresets.highlight, (v) => {
		rectRef.current?.setAttribute("x", String(v));
	});
	const wSpring = useSpring(springPresets.highlight, (v) => {
		rectRef.current?.setAttribute("width", String(v));
	});
	useSeededAim(visible && hoveredIndex !== null, [hoveredIndex], (first) => {
		const startIdx = Math.max(0, hoveredIndex - 1);
		const endIdx = Math.min(data.length - 1, hoveredIndex + 1);
		const startX = xScale(String(data[startIdx]?.[categoryKey])) ?? 0;
		const endX = xScale(String(data[endIdx]?.[categoryKey])) ?? 0;
		const bandX = startX;
		const bandW = Math.max(0, endX - startX);
		dataKeys.forEach((_, i) => {
			const real = getPath(i);
			const hp = pathRefs.current[i];
			if (real && hp) hp.setAttribute("d", real.getAttribute("d") ?? "");
			const group = groupRefs.current[i];
			const ownClip = real?.getAttribute("clip-path");
			if (group) if (ownClip) group.setAttribute("clip-path", ownClip);
			else group.removeAttribute("clip-path");
		});
		if (first) {
			xSpring.jump(bandX);
			wSpring.jump(bandW);
		} else {
			xSpring.set(bandX);
			wSpring.set(bandW);
		}
	});
	return /* @__PURE__ */ jsxs("g", {
		"aria-hidden": "true",
		style: {
			opacity: visible ? 1 : 0,
			transition: "opacity 0.15s ease"
		},
		children: [/* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsx("clipPath", {
			id: clipId,
			children: /* @__PURE__ */ jsx("rect", {
				ref: rectRef,
				y: 0,
				height: chartHeight
			})
		}) }), dataKeys.map((key, i) => /* @__PURE__ */ jsx("g", {
			ref: (el) => {
				groupRefs.current[i] = el;
			},
			children: /* @__PURE__ */ jsx("path", {
				ref: (el) => {
					pathRefs.current[i] = el;
				},
				clipPath: `url(#${clipId})`,
				fill: "none",
				stroke: colors[key] ?? "#000",
				strokeWidth: 3.5,
				strokeLinecap: "round",
				strokeLinejoin: "round"
			})
		}, key))]
	});
}
//#endregion
//#region src/components/Charts/utils/mouseUtils.ts
function findNearestDataIndex(xScale, mouseX) {
	const domain = xScale.domain();
	let nearestIdx = 0;
	let minDist = Infinity;
	domain.forEach((cat, idx) => {
		const catX = xScale(cat) ?? 0;
		const dist = Math.abs(mouseX - catX);
		if (dist < minDist) {
			minDist = dist;
			nearestIdx = idx;
		}
	});
	return nearestIdx;
}
function findBandIndex(xScale, mouseX) {
	const domain = xScale.domain();
	const step = xScale.step();
	if (step === 0) return 0;
	const paddingOuter = xScale.paddingOuter() * step;
	const index = Math.floor((mouseX - paddingOuter) / step);
	return Math.max(0, Math.min(domain.length - 1, index));
}
//#endregion
//#region src/components/Charts/shared/cartesian/AnimatedPath.tsx
/**
* A series line that can draw itself on. The stroke-dash draw-on keyframe
* (`${CHART_CLASS_PREFIX}-draw-line`, chartBase.scss) needs the path's length in the
* `--path-length` CSS var; it is measured in a LAYOUT effect — a plain
* useEffect ran after paint, so `stroke-dasharray: var(--path-length)` was
* invalid-at-computed-value-time for one frame, fell back to `none`, and the
* fully-drawn line flashed before the draw-on started.
*/
function AnimatedPath({ d, color, className, isAnimationActive, pathRef, clipPath }) {
	const internalRef = useRef(null);
	const ref = pathRef ?? internalRef;
	useIsomorphicLayoutEffect(() => {
		if (isAnimationActive && ref.current) {
			const length = ref.current.getTotalLength();
			ref.current.style.setProperty("--path-length", String(length));
		}
	}, [d, isAnimationActive]);
	return /* @__PURE__ */ jsx("path", {
		ref,
		className: `${className}${isAnimationActive ? ` ${className}--animated` : ""}`,
		d,
		fill: "none",
		stroke: color,
		strokeWidth: 2,
		clipPath
	});
}
/**
* The line/area curve for a chart `variant`. "step" steps halfway between
* points, as the Recharts charts did, so the first and last values get a flat
* run too (step-after left the last value as a bare vertical tick). Anything
* else falls back to "natural", the charts' default: while streaming, the
* parser can hand over a placeholder (e.g. "") before the real value arrives,
* and d3-shape throws "curve is not a function" on an undefined curve.
*/
function seriesCurve(variant) {
	switch (variant) {
		case "linear": return curveLinear;
		case "step": return curveStep;
		default: return curveMonotoneX;
	}
}
/** Index array [0..n) — what the d3 generators iterate while accessors read
*  the flat vector. Tiny (≤ point count) and short-lived. */
const indices = (n) => Array.from({ length: n }, (_, i) => i);
/** Whether the scalar at `i` is a real value (not a missing-value NaN). */
const finiteAt = (values, i) => Number.isFinite(values[i]);
/** Line `d` from `[x, y]` scalars. Breaks the line where y is missing. */
function buildLineD(values, curve) {
	const n = Math.floor(values.length / 2);
	return line().defined((i) => finiteAt(values, i * 2 + 1)).x((i) => values[i * 2] ?? 0).y((i) => values[i * 2 + 1] ?? 0).curve(curve)(indices(n)) ?? "";
}
/** Area fill `d` from `[x, y0, y1, yEdge]` scalars; breaks where y1 is missing. */
function buildAreaD(values, curve) {
	const n = Math.floor(values.length / 4);
	return area().defined((i) => finiteAt(values, i * 4 + 2)).x((i) => values[i * 4] ?? 0).y0((i) => values[i * 4 + 1] ?? 0).y1((i) => values[i * 4 + 2] ?? 0).curve(curve)(indices(n)) ?? "";
}
/** Area edge stroke `d`; breaks where yEdge is missing. */
function buildAreaEdgeD(values, curve) {
	const n = Math.floor(values.length / 4);
	return line().defined((i) => finiteAt(values, i * 4 + 3)).x((i) => values[i * 4] ?? 0).y((i) => values[i * 4 + 3] ?? 0).curve(curve)(indices(n)) ?? "";
}
//#endregion
//#region src/components/Charts/AreaChart/parts/AreaSeries.tsx
/** Stacked: clip ranges for each run of rows with a value, and which rows get a dot. */
function stackedVisibility(drawn, x, step) {
	const runs = [];
	const dots = drawn.map(() => false);
	const last = drawn.length - 1;
	let start = -1;
	drawn.forEach((on, i) => {
		if (on && start < 0) start = i;
		if (start >= 0 && (!on || i === last)) {
			const end = on ? i : i - 1;
			if (step) {
				const x0 = start > 0 ? (x(start - 1) + x(start)) / 2 : x(start);
				const x1 = end < last ? (x(end) + x(end + 1)) / 2 : x(end);
				runs.push([x0, x1]);
			} else if (start === end) dots[start] = true;
			else runs.push([x(start), x(end)]);
			start = -1;
		}
	});
	return {
		runs,
		dots
	};
}
const AreaSeries = ({ data, dataKeys, xScale, yScale, variant, stackedData, stackDrawn, categoryKey, transformedKeys, colors, chartId, isAnimationActive }) => {
	const curve = seriesCurve(variant);
	const seriesGeom = useMemo(() => {
		const xAt = (i) => xScale(String(data[i][categoryKey])) ?? 0;
		if (stackedData) return stackedData.map((series) => {
			const points = series;
			const values = new Float64Array(points.length * 4);
			const { runs, dots } = stackedVisibility(points.map((_, i) => stackDrawn?.[i]?.[series.index] ?? true), xAt, variant === "step");
			points.forEach((point, i) => {
				values[i * 4] = xAt(i);
				values[i * 4 + 1] = yScale(point[0]);
				values[i * 4 + 2] = yScale(point[1]);
				values[i * 4 + 3] = yScale(point[1]);
			});
			return {
				key: series.key,
				values,
				dots,
				clipRuns: runs,
				areaPath: buildAreaD(values, curve),
				linePath: buildAreaEdgeD(values, curve)
			};
		});
		return dataKeys.map((key) => {
			const values = new Float64Array(data.length * 4);
			const present = [];
			data.forEach((row, i) => {
				const value = toChartNumber(row[key]);
				const y = value === null ? NaN : yScale(value);
				present[i] = value !== null;
				values[i * 4] = xAt(i);
				values[i * 4 + 1] = yScale(0);
				values[i * 4 + 2] = y;
				values[i * 4 + 3] = y;
			});
			return {
				key,
				values,
				dots: present.map((p, i) => p && !present[i - 1] && !present[i + 1]),
				clipRuns: null,
				areaPath: buildAreaD(values, curve),
				linePath: buildAreaEdgeD(values, curve)
			};
		});
	}, [
		data,
		dataKeys,
		xScale,
		yScale,
		stackedData,
		stackDrawn,
		categoryKey,
		curve,
		variant
	]);
	return /* @__PURE__ */ jsx("g", {
		className: `${CHART_CLASS_PREFIX}-area-chart-areas`,
		children: seriesGeom.map(({ key, values, dots, clipRuns, areaPath, linePath }) => /* @__PURE__ */ jsx(AreaSeriesItem, {
			values,
			dots,
			clipRuns,
			clipId: `clip-${chartId}-${transformedKeys[key]}`,
			areaPath,
			linePath,
			curve,
			color: colors[key] ?? "#000",
			gradientId: `grad-${chartId}-${transformedKeys[key]}`,
			isAnimationActive
		}, key))
	});
};
/**
* One series' fill + value-edge stroke under the spring data morph — same
* design as LineSeriesItem (see there for the streaming rationale). ONE morph
* drives both paths from the same scalars, so fill and stroke can never seam
* apart mid-animation.
*/
function AreaSeriesItem({ values, dots: dotMask, clipRuns, clipId, areaPath, linePath, curve, color, gradientId, isAnimationActive }) {
	const areaRef = useRef(null);
	const lineRef = useRef(null);
	const dotsRef = useRef(null);
	const curveRef = useRef(curve);
	curveRef.current = curve;
	const aim = useDataMorph(springPresets.dataMorph, (animated) => {
		areaRef.current?.setAttribute("d", buildAreaD(animated, curveRef.current));
		lineRef.current?.setAttribute("d", buildAreaEdgeD(animated, curveRef.current));
		const dots = dotsRef.current?.children;
		if (dots) {
			const n = Math.min(dots.length, Math.floor(animated.length / 4));
			for (let i = 0; i < n; i++) {
				const cy = animated[i * 4 + 3];
				if (!Number.isFinite(cy)) continue;
				const dot = dots[i];
				dot.setAttribute("cx", String(animated[i * 4]));
				dot.setAttribute("cy", String(cy));
			}
		}
	});
	useIsomorphicLayoutEffect(() => {
		aim(values, !isAnimationActive);
	}, [
		values,
		isAnimationActive,
		aim
	]);
	const clip = clipRuns ? `url(#${clipId})` : void 0;
	return /* @__PURE__ */ jsxs("g", { children: [
		clipRuns && /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsx("clipPath", {
			id: clipId,
			children: clipRuns.map(([x0, x1], r) => /* @__PURE__ */ jsx("rect", {
				x: x0 - 1,
				y: -1e5,
				width: x1 - x0 + 2,
				height: 2e5
			}, r))
		}) }),
		/* @__PURE__ */ jsx("path", {
			ref: areaRef,
			className: `${CHART_CLASS_PREFIX}-area-chart-area-path${isAnimationActive ? ` ${CHART_CLASS_PREFIX}-area-chart-area-path--animated` : ""}`,
			d: areaPath,
			fill: `url(#${gradientId})`,
			clipPath: clip
		}),
		/* @__PURE__ */ jsx(AnimatedPath, {
			d: linePath,
			color,
			className: `${CHART_CLASS_PREFIX}-area-chart-area-line`,
			isAnimationActive,
			pathRef: lineRef,
			clipPath: clip
		}),
		dotMask.some(Boolean) && /* @__PURE__ */ jsx("g", {
			ref: dotsRef,
			children: dotMask.map((lone, i) => {
				const cy = values[i * 4 + 3];
				return /* @__PURE__ */ jsx("circle", {
					cx: values[i * 4],
					cy: Number.isFinite(cy) ? cy : 0,
					r: 3,
					fill: color,
					display: lone ? void 0 : "none",
					className: `openui-area-chart-dot`
				}, i);
			})
		})
	] });
}
//#endregion
//#region src/components/Charts/shared/cartesian/ClipDefs.tsx
const CLIP_OVERFLOW = 6;
const ClipDefs = ({ chartId, chartWidth, chartHeight }) => {
	return /* @__PURE__ */ jsx("clipPath", {
		id: `clip-${chartId}`,
		children: /* @__PURE__ */ jsx("rect", {
			y: -CLIP_OVERFLOW,
			width: Math.max(0, chartWidth),
			height: chartHeight + CLIP_OVERFLOW
		})
	});
};
//#endregion
//#region src/components/Charts/AreaChart/parts/GradientDefs.tsx
const GRADIENT_TOP_OPACITY = .6;
const GRADIENT_BOTTOM_OPACITY = 0;
const GradientDefs = ({ dataKeys, transformedKeys, colors, chartId, chartWidth, chartHeight, negativeKeys }) => {
	return /* @__PURE__ */ jsxs("defs", { children: [/* @__PURE__ */ jsx(ClipDefs, {
		chartId,
		chartWidth,
		chartHeight
	}), dataKeys.map((key) => {
		const transformedKey = transformedKeys[key];
		const color = colors[key] ?? "#000";
		const flip = negativeKeys?.has(key) ?? false;
		return /* @__PURE__ */ jsxs("linearGradient", {
			id: `grad-${chartId}-${transformedKey}`,
			x1: "0",
			y1: flip ? "1" : "0",
			x2: "0",
			y2: flip ? "0" : "1",
			children: [/* @__PURE__ */ jsx("stop", {
				offset: "5%",
				stopColor: color,
				stopOpacity: GRADIENT_TOP_OPACITY
			}), /* @__PURE__ */ jsx("stop", {
				offset: "95%",
				stopColor: color,
				stopOpacity: GRADIENT_BOTTOM_OPACITY
			})]
		}, key);
	})] });
};
//#endregion
//#region src/components/Charts/AreaChart/AreaChart.tsx
/**
* Empty-data guard lives here, in a hook-free dispatcher: the chart impl below
* calls hooks unconditionally, so the "no data" branch must short-circuit
* *before* any hook runs (a count → 0 transition on a mounted chart would
* otherwise break the Rules of Hooks).
*/
function AreaChart(props) {
	if (!props.data || props.data.length === 0) return /* @__PURE__ */ jsx("div", {
		className: clsx(`${CHART_CLASS_PREFIX}-area-chart-container ${CHART_CLASS_PREFIX}-chart-empty`, props.className),
		children: /* @__PURE__ */ jsx("span", {
			className: `${CHART_CLASS_PREFIX}-chart-empty-text`,
			children: "No data available"
		})
	});
	return /* @__PURE__ */ jsx(AreaChartImpl, { ...props });
}
const AREA_STACK_OFFSET = "none";
function AreaChartImpl({ data: rawData, categoryKey, customPalette, variant = "natural", tickVariant: tickVariantProp, stacked = true, grid = true, legend: showLegend = true, icons, isAnimationActive = false, showYAxis = true, xAxisLabel, yAxisLabel, className, height, width: fixedWidth, fitLegendInHeight, condensed = false, density, onClick, crosshair = false, highlight = false, activeDots = true, yTickCount }) {
	const data = toChartData(rawData);
	const animate = useEffectiveAnimation(isAnimationActive);
	const mode = condensed ? "fit" : "scroll";
	const orch = useCartesianChartOrchestrator({
		layout: mode,
		data,
		categoryKey,
		themePaletteName: "areaChartPalette",
		customPalette,
		showLegend,
		showYAxis,
		height,
		fixedWidth,
		fitLegendInHeight,
		tickVariantProp: tickVariantProp ?? (condensed ? "singleLine" : "multiLine"),
		chartIdPrefix: "d3ac",
		icons,
		onClick,
		density,
		stacked,
		stackOffset: AREA_STACK_OFFSET,
		yTickCount
	});
	const xScale = useXScale(data, orch.data.catKey, orch.dimensions.chartAreaWidth, orch.dimensions.widthOfGroup);
	const stackedData = useStackedData(data, orch.data.dataKeys, stacked, AREA_STACK_OFFSET);
	const stackDrawn = useMemo(() => stacked ? stackValues(data, orch.data.dataKeys).drawn : null, [
		data,
		orch.data.dataKeys,
		stacked
	]);
	const negativeKeys = useMemo(() => {
		const keys = /* @__PURE__ */ new Set();
		if (stacked) return keys;
		for (const key of orch.data.dataKeys) {
			let max = -Infinity;
			for (const row of data) max = Math.max(max, Number(row[key]) || 0);
			if (max <= 0) keys.add(key);
		}
		return keys;
	}, [
		data,
		orch.data.dataKeys,
		stacked
	]);
	const yScale = useYScale(data, orch.data.dataKeys, orch.dimensions.chartInnerHeight, stacked, AREA_STACK_OFFSET);
	const getYValue = useCallback((row, key, seriesIndex) => {
		const value = toChartNumber(row[key]);
		if (value === null) return null;
		if (stackedData && orch.hover.hoveredIndex !== null) {
			if (stackDrawn?.[orch.hover.hoveredIndex]?.[seriesIndex] === false) return null;
			const point = stackedData[seriesIndex]?.[orch.hover.hoveredIndex];
			return point ? point[1] : 0;
		}
		return value;
	}, [
		stackedData,
		stackDrawn,
		orch.hover.hoveredIndex
	]);
	const findIndex = useCallback((mouseX) => findNearestDataIndex(xScale, mouseX), [xScale]);
	return /* @__PURE__ */ jsx(CartesianChartLayout, {
		orch,
		yScale,
		mouseHandlers: orch.hover.createMouseHandlers(findIndex),
		classPrefix: "area-chart",
		chartType: "area",
		exportData: useExportChartData({
			type: "area",
			data,
			categoryKey: orch.data.catKey,
			dataKeys: orch.data.dataKeys,
			colors: orch.data.colors,
			legend: showLegend,
			xAxisLabel,
			yAxisLabel
		}),
		ariaLabel: "Area chart",
		showYAxis,
		grid,
		showLegend,
		xAxisLabel,
		yAxisLabel,
		yTickCount,
		className,
		defs: /* @__PURE__ */ jsx(GradientDefs, {
			negativeKeys,
			dataKeys: orch.data.dataKeys,
			transformedKeys: orch.data.transformedKeys,
			colors: orch.data.colorMap,
			chartId: orch.identity.chartId,
			chartWidth: orch.dimensions.chartAreaWidth,
			chartHeight: orch.dimensions.chartInnerHeight
		}),
		series: /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(AreaSeries, {
			data,
			dataKeys: orch.data.dataKeys,
			xScale,
			yScale,
			variant,
			stackedData,
			stackDrawn,
			categoryKey: orch.data.catKey,
			transformedKeys: orch.data.transformedKeys,
			colors: orch.data.colorMap,
			chartId: orch.identity.chartId,
			isAnimationActive: animate
		}), /* @__PURE__ */ jsx(LineDotCrosshair, {
			hoveredIndex: orch.hover.hoveredIndex,
			xScale,
			yScale,
			data,
			dataKeys: orch.data.dataKeys,
			categoryKey: orch.data.catKey,
			colors: orch.data.colorMap,
			chartHeight: orch.dimensions.chartInnerHeight,
			getYValue,
			classPrefix: `${CHART_CLASS_PREFIX}-area-chart`,
			crosshair,
			highlight,
			activeDots
		})] }),
		xAxis: /* @__PURE__ */ jsx(CartesianXAxis, {
			mode,
			scale: xScale,
			classPrefix: `${CHART_CLASS_PREFIX}-area-chart`,
			tickVariant: orch.dimensions.tickVariant,
			widthOfGroup: orch.dimensions.widthOfGroup,
			labelHeight: orch.xAxis.xAxisHeight,
			labelWidth: orch.xAxis.labelWidth,
			maxLines: orch.xAxis.maxLines,
			labelInterval: orch.dimensions.labelInterval,
			angle: orch.xAxis.angle,
			chartWidth: orch.dimensions.chartAreaWidth,
			yAxisWidth: orch.dimensions.effectiveYAxisWidth
		})
	});
}
//#endregion
//#region src/components/Charts/AreaChart/AreaChartCondensed.tsx
/** An `AreaChart` that fits its container's width instead of scrolling. */
const AreaChartCondensed = (props) => /* @__PURE__ */ jsx(AreaChart, {
	...props,
	condensed: true
});
//#endregion
//#region src/components/Charts/LineChart/parts/LineSeries.tsx
const LineSeries = ({ data, dataKeys, xScale, yScale, variant, categoryKey, colors, showDots, dotRadius, isAnimationActive }) => {
	const curve = seriesCurve(variant);
	const seriesGeom = useMemo(() => {
		return dataKeys.map((key) => {
			const points = new Float64Array(data.length * 2);
			data.forEach((row, i) => {
				const value = toChartNumber(row[key]);
				points[i * 2] = xScale(String(row[categoryKey])) ?? 0;
				points[i * 2 + 1] = value === null ? NaN : yScale(value);
			});
			return {
				key,
				points,
				linePath: buildLineD(points, curve)
			};
		});
	}, [
		data,
		dataKeys,
		xScale,
		yScale,
		categoryKey,
		curve
	]);
	return /* @__PURE__ */ jsx("g", {
		className: `${CHART_CLASS_PREFIX}-line-chart-lines`,
		children: seriesGeom.map(({ key, points, linePath }) => /* @__PURE__ */ jsx(LineSeriesItem, {
			points,
			linePath,
			curve,
			color: colors[key] ?? "#000",
			showDots,
			dotRadius,
			isAnimationActive
		}, key))
	});
};
/**
* One series' line (+ optional dots) under the spring data morph. When target
* geometry changes with `isAnimationActive` on, the point vector springs from
* its live position/velocity and `d` (and dot cx/cy) regenerate per ticker
* tick — per-frame data churn (streaming) retargets the spring mid-flight and
* converges, where the removed CSS `transition: d` restarted at progress 0 on
* every write and pinned the rendered geometry. With the flag off (the
* default, and every c1 surface) there is no morph at all: React's own
* attribute commit IS the snap. The dots ride the same scalars, so stroke and
* dots can never seam apart.
*/
function LineSeriesItem({ points, linePath, curve, color, showDots, dotRadius, isAnimationActive }) {
	const pathRef = useRef(null);
	const dotsRef = useRef(null);
	const curveRef = useRef(curve);
	curveRef.current = curve;
	const aim = useDataMorph(springPresets.dataMorph, (values) => {
		pathRef.current?.setAttribute("d", buildLineD(values, curveRef.current));
		const dots = dotsRef.current?.children;
		if (dots) {
			const n = Math.min(dots.length, Math.floor(values.length / 2));
			for (let i = 0; i < n; i++) {
				const cy = values[i * 2 + 1];
				if (!Number.isFinite(cy)) continue;
				const dot = dots[i];
				dot.setAttribute("cx", String(values[i * 2]));
				dot.setAttribute("cy", String(cy));
			}
		}
	});
	useIsomorphicLayoutEffect(() => {
		aim(points, !isAnimationActive);
	}, [
		points,
		isAnimationActive,
		aim
	]);
	const dotVisible = useMemo(() => {
		const n = points.length / 2;
		const present = (i) => i >= 0 && i < n && Number.isFinite(points[i * 2 + 1]);
		return Array.from({ length: n }, (_, i) => present(i) && (showDots || !present(i - 1) && !present(i + 1)));
	}, [points, showDots]);
	const anyDot = dotVisible.some(Boolean);
	return /* @__PURE__ */ jsxs("g", { children: [/* @__PURE__ */ jsx(AnimatedPath, {
		d: linePath,
		color,
		className: `${CHART_CLASS_PREFIX}-line-chart-line`,
		isAnimationActive,
		pathRef
	}), anyDot && /* @__PURE__ */ jsx("g", {
		ref: dotsRef,
		children: dotVisible.map((visible, i) => {
			const cy = points[i * 2 + 1];
			return /* @__PURE__ */ jsx("circle", {
				cx: points[i * 2],
				cy: Number.isFinite(cy) ? cy : 0,
				r: dotRadius,
				fill: color,
				display: visible ? void 0 : "none",
				className: `openui-line-chart-dot`
			}, i);
		})
	})] });
}
//#endregion
//#region src/components/Charts/LineChart/LineChart.tsx
/**
* Empty-data guard lives here, in a hook-free dispatcher: the chart impl below
* calls hooks unconditionally, so the "no data" branch must short-circuit
* *before* any hook runs (a count → 0 transition on a mounted chart would
* otherwise break the Rules of Hooks).
*/
function LineChart(props) {
	if (!props.data || props.data.length === 0) return /* @__PURE__ */ jsx("div", {
		className: clsx(`${CHART_CLASS_PREFIX}-line-chart-container ${CHART_CLASS_PREFIX}-chart-empty`, props.className),
		children: /* @__PURE__ */ jsx("span", {
			className: `${CHART_CLASS_PREFIX}-chart-empty-text`,
			children: "No data available"
		})
	});
	return /* @__PURE__ */ jsx(LineChartImpl, { ...props });
}
function LineChartImpl({ data: rawData, categoryKey, customPalette, variant = "natural", tickVariant: tickVariantProp, showDots = false, dotRadius = 3, grid = true, legend: showLegend = true, icons, isAnimationActive = false, showYAxis = true, xAxisLabel, yAxisLabel, className, height, width: fixedWidth, fitLegendInHeight, condensed = false, density, onClick, crosshair = false, highlight = false, activeDots = true, yTickCount }) {
	const data = toChartData(rawData);
	const animate = useEffectiveAnimation(isAnimationActive);
	const mode = condensed ? "fit" : "scroll";
	const orch = useCartesianChartOrchestrator({
		layout: mode,
		data,
		categoryKey,
		themePaletteName: "lineChartPalette",
		customPalette,
		showLegend,
		showYAxis,
		height,
		fixedWidth,
		fitLegendInHeight,
		tickVariantProp: tickVariantProp ?? (condensed ? "singleLine" : "multiLine"),
		chartIdPrefix: "d3lc",
		icons,
		onClick,
		density,
		yTickCount
	});
	const xScale = useXScale(data, orch.data.catKey, orch.dimensions.chartAreaWidth, orch.dimensions.widthOfGroup);
	const yScale = useYScale(data, orch.data.dataKeys, orch.dimensions.chartInnerHeight, false);
	const getYValue = useCallback((row, key) => toChartNumber(row[key]), []);
	const findIndex = useCallback((mouseX) => findNearestDataIndex(xScale, mouseX), [xScale]);
	return /* @__PURE__ */ jsx(CartesianChartLayout, {
		orch,
		yScale,
		mouseHandlers: orch.hover.createMouseHandlers(findIndex),
		classPrefix: "line-chart",
		chartType: "line",
		exportData: useExportChartData({
			type: "line",
			data,
			categoryKey: orch.data.catKey,
			dataKeys: orch.data.dataKeys,
			colors: orch.data.colors,
			legend: showLegend,
			xAxisLabel,
			yAxisLabel
		}),
		ariaLabel: "Line chart",
		showYAxis,
		grid,
		showLegend,
		xAxisLabel,
		yAxisLabel,
		yTickCount,
		className,
		defs: /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsx(ClipDefs, {
			chartId: orch.identity.chartId,
			chartWidth: orch.dimensions.chartAreaWidth,
			chartHeight: orch.dimensions.chartInnerHeight
		}) }),
		series: /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(LineSeries, {
			data,
			dataKeys: orch.data.dataKeys,
			xScale,
			yScale,
			variant,
			categoryKey: orch.data.catKey,
			colors: orch.data.colorMap,
			showDots,
			dotRadius,
			isAnimationActive: animate
		}), /* @__PURE__ */ jsx(LineDotCrosshair, {
			hoveredIndex: orch.hover.hoveredIndex,
			xScale,
			yScale,
			data,
			dataKeys: orch.data.dataKeys,
			categoryKey: orch.data.catKey,
			colors: orch.data.colorMap,
			chartHeight: orch.dimensions.chartInnerHeight,
			getYValue,
			classPrefix: `${CHART_CLASS_PREFIX}-line-chart`,
			crosshair,
			highlight,
			activeDots
		})] }),
		xAxis: /* @__PURE__ */ jsx(CartesianXAxis, {
			mode,
			scale: xScale,
			classPrefix: `${CHART_CLASS_PREFIX}-line-chart`,
			tickVariant: orch.dimensions.tickVariant,
			widthOfGroup: orch.dimensions.widthOfGroup,
			labelHeight: orch.xAxis.xAxisHeight,
			labelWidth: orch.xAxis.labelWidth,
			maxLines: orch.xAxis.maxLines,
			labelInterval: orch.dimensions.labelInterval,
			angle: orch.xAxis.angle,
			chartWidth: orch.dimensions.chartAreaWidth,
			yAxisWidth: orch.dimensions.effectiveYAxisWidth
		})
	});
}
//#endregion
//#region src/components/Charts/LineChart/LineChartCondensed.tsx
/** A `LineChart` that fits its container's width instead of scrolling. */
const LineChartCondensed = (props) => /* @__PURE__ */ jsx(LineChart, {
	...props,
	condensed: true
});
/**
* SVG `<path d>` for a bar as a rounded rectangle at `(x, y)` of size `w × h`,
* with per-corner radii `[tl, tr, br, bl]`. Traversed clockwise (top edge
* →, right ↓, bottom ←, left ↑) with `sweep=1` convex quarter-arcs; a corner
* with radius 0 is a plain `L`. All rounding is SUPPRESSED — the bar becomes a
* plain rectangle — when the bar is too thin (`h < 7`) or too short
* (`w < MIN_BAR_WIDTH`), matching openui's LineInBarShape thresholds. Each
* corner radius is then CLAMPED per corner to the bar's half-dimensions
* (`min(r, w/2, h/2)`) so a narrow or short bar can never produce a
* self-crossing or overhanging path (a coordinate left of `x` / above `y`) —
* stricter than openui, which omits this clamp. The caller always passes a
* non-negative `w` (it positions `x` at the left edge for negative bars), so
* this stays sign-agnostic. Orientation-neutral: vertical bars round their
* top/bottom corners, horizontal bars their left/right — the caller picks the
* radii array.
*/
function roundedBarPath(x, y, w, h, radii) {
	const base = h < 7 || w < 2 ? [
		0,
		0,
		0,
		0
	] : radii;
	const maxRadius = Math.min(w / 2, h / 2);
	const tl = Math.min(base[0], maxRadius);
	const tr = Math.min(base[1], maxRadius);
	const br = Math.min(base[2], maxRadius);
	const bl = Math.min(base[3], maxRadius);
	const right = x + w;
	const bottom = y + h;
	return [
		`M ${x + tl},${y}`,
		`L ${right - tr},${y}`,
		tr > 0 ? `A ${tr},${tr} 0 0 1 ${right},${y + tr}` : `L ${right},${y}`,
		`L ${right},${bottom - br}`,
		br > 0 ? `A ${br},${br} 0 0 1 ${right - br},${bottom}` : `L ${right},${bottom}`,
		`L ${x + bl},${bottom}`,
		bl > 0 ? `A ${bl},${bl} 0 0 1 ${x},${bottom - bl}` : `L ${x},${bottom}`,
		`L ${x},${y + tl}`,
		tl > 0 ? `A ${tl},${tl} 0 0 1 ${x + tl},${y}` : `L ${x},${y}`,
		"Z"
	].join(" ");
}
//#endregion
//#region src/components/Charts/utils/entranceUtils.ts
/**
* Per-element entrance stagger, shared by every painter's element map.
*
* PURE, not a hook — 6 of the 7 painters call this inside `data.map(...)`,
* where a hook would violate rules-of-hooks. The caller passes a pre-computed
* `delayMs` so each chart keeps its own intentional stagger basis (scatter
* per-point, radar per-series, heatmap per-column, …) and cap (heatmap clamps
* the delay; the others don't).
*
* Owns only the half that's identical everywhere: gate the `--animated`
* modifier and format the delay on `animate`. The base class and any other
* modifiers (`--negative`, `--empty`, funnel's `-stage`) stay in the caller's
* className expression; the returned `animationDelay` is the raw value (not a
* wrapped `style`) so callers merge it into their own style object.
*/
const entranceProps = (animate, animatedClass, delayMs) => ({
	className: animate ? animatedClass : "",
	animationDelay: animate ? `${delayMs}ms` : void 0
});
//#endregion
//#region src/components/Charts/BarChart/parts/verticalBarRadii.ts
/**
* Per-corner radii `[tl, tr, br, bl]` for one VERTICAL bar, matching react-ui:
* only the OUTER corners round, so a bar stays flat against its baseline.
* - `rounded === false` → no rounding, `[0, 0, 0, 0]` (inner stacked segments).
* - positive bar (grows up from the baseline) rounds its TOP two corners,
*   `[radius, radius, 0, 0]`.
* - negative bar (grows down from the baseline) rounds its BOTTOM two corners,
*   `[0, 0, radius, radius]`.
*
* The vertical counterpart of the horizontal `radiusArray`; fed to
* `roundedBarPath` alongside the bar box.
*/
function verticalBarRadii(radius, isNegative, rounded) {
	if (!rounded) return [
		0,
		0,
		0,
		0
	];
	return isNegative ? [
		0,
		0,
		radius,
		radius
	] : [
		radius,
		radius,
		0,
		0
	];
}
//#endregion
//#region src/components/Charts/BarChart/parts/BarSeries.tsx
const DEFAULT_MAX_BAR_WIDTH = 16;
const MIN_BAR_HEIGHT_FOR_LINE = 8;
const LINE_PADDING = 6;
/**
* Computes capped bar width and centering offset within a band.
* When bandwidth exceeds maxBarWidth, the bar is capped and centered.
*/
function getBarLayout(bandwidth, maxBarWidth) {
	const cappedWidth = Math.min(bandwidth, maxBarWidth);
	return {
		barWidth: cappedWidth,
		offset: (bandwidth - cappedWidth) / 2
	};
}
const BarSeries = ({ data, dataKeys, xScale, yScale, variant, stackGroups, stackedData, categoryKey, colors, barRadius, maxBarWidth = DEFAULT_MAX_BAR_WIDTH, internalLine = false, internalLineColor = "rgba(255, 255, 255, 0.3)", internalLineWidth = 1, isAnimationActive }) => {
	const bandwidth = xScale.bandwidth();
	const slots = useMemo(() => variant === "grouped" ? getBarSlots(dataKeys, stackGroups) : [], [
		variant,
		dataKeys,
		stackGroups
	]);
	const innerScale = useMemo(() => {
		if (variant !== "grouped") return null;
		return scaleBand().domain(slots.map((_, index) => index)).range([0, xScale.bandwidth()]).padding(.05);
	}, [
		variant,
		slots,
		xScale
	]);
	const groupedBarLayout = useMemo(() => {
		if (variant !== "grouped" || !innerScale) return null;
		return getBarLayout(innerScale.bandwidth(), maxBarWidth);
	}, [
		variant,
		innerScale,
		maxBarWidth
	]);
	const stackedBarLayout = useMemo(() => {
		if (variant !== "stacked") return null;
		return getBarLayout(bandwidth, maxBarWidth);
	}, [
		variant,
		bandwidth,
		maxBarWidth
	]);
	if (variant === "stacked" && stackedData && stackedBarLayout) {
		const { barWidth, offset } = stackedBarLayout;
		const lastPositiveSeries = new Array(data.length).fill(-1);
		const lastNegativeSeries = new Array(data.length).fill(-1);
		stackedData.forEach((series, seriesIndex) => {
			series.forEach((point, i) => {
				if (point[0] === point[1]) return;
				if (point[0] < 0) lastNegativeSeries[i] = seriesIndex;
				else lastPositiveSeries[i] = seriesIndex;
			});
		});
		return /* @__PURE__ */ jsx("g", {
			className: `${CHART_CLASS_PREFIX}-bar-chart-bars`,
			children: stackedData.map((series, seriesIndex) => {
				const color = colors[series.key] ?? "#000";
				return /* @__PURE__ */ jsx("g", { children: series.map((point, i) => {
					const barX = (xScale(String(data[i][categoryKey])) ?? 0) + offset;
					const y0 = yScale(point[0]);
					const y1 = yScale(point[1]);
					const barY = Math.min(y0, y1);
					const barHeight = Math.abs(y0 - y1);
					const isNegative = point[0] < 0;
					const rounded = isNegative ? seriesIndex === lastNegativeSeries[i] : seriesIndex === lastPositiveSeries[i];
					const { className: animatedClass, animationDelay } = entranceProps(isAnimationActive, `${CHART_CLASS_PREFIX}-bar-chart-bar--animated`, i * 30);
					const animatedSuffix = animatedClass ? ` ${animatedClass}` : "";
					return /* @__PURE__ */ jsxs("g", { children: [/* @__PURE__ */ jsx("path", {
						className: `${CHART_CLASS_PREFIX}-bar-chart-bar${isNegative ? ` ${CHART_CLASS_PREFIX}-bar-chart-bar--negative` : ""}${animatedSuffix}`,
						d: roundedBarPath(barX, barY, barWidth, barHeight, verticalBarRadii(barRadius, isNegative, rounded)),
						fill: color,
						style: animationDelay ? { animationDelay } : void 0
					}), internalLine && barHeight >= MIN_BAR_HEIGHT_FOR_LINE && barWidth >= 3 && /* @__PURE__ */ jsx("line", {
						className: `openui-bar-chart-internal-line${isNegative ? ` openui-bar-chart-bar--negative` : ""}${animatedSuffix}`,
						x1: barX + barWidth / 2,
						y1: barY + LINE_PADDING,
						x2: barX + barWidth / 2,
						y2: barY + barHeight - LINE_PADDING,
						stroke: internalLineColor,
						strokeWidth: internalLineWidth,
						strokeLinecap: "round",
						style: animationDelay ? { animationDelay } : void 0
					})] }, i);
				}) }, series.key);
			})
		});
	}
	return /* @__PURE__ */ jsx("g", {
		className: `${CHART_CLASS_PREFIX}-bar-chart-bars`,
		children: data.map((row, i) => {
			const category = String(row[categoryKey]);
			const groupX = xScale(category) ?? 0;
			const { className: animatedClass, animationDelay } = entranceProps(isAnimationActive, `${CHART_CLASS_PREFIX}-bar-chart-bar--animated`, i * 30);
			const animatedSuffix = animatedClass ? ` ${animatedClass}` : "";
			return /* @__PURE__ */ jsx("g", { children: slots.flatMap((keys, slotIndex) => {
				const barX = groupX + (innerScale?.(slotIndex) ?? 0) + (groupedBarLayout?.offset ?? 0);
				return getBarSegments(row, keys).map(({ key, from, to, rounded }) => {
					const startY = yScale(from);
					const endY = yScale(to);
					const barY = Math.min(startY, endY);
					const barHeight = Math.abs(endY - startY);
					const isNegative = to < 0;
					const barWidth = groupedBarLayout?.barWidth ?? innerScale?.bandwidth() ?? bandwidth;
					const color = colors[key] ?? "#000";
					return /* @__PURE__ */ jsxs("g", { children: [/* @__PURE__ */ jsx("path", {
						className: `${CHART_CLASS_PREFIX}-bar-chart-bar${isNegative ? ` ${CHART_CLASS_PREFIX}-bar-chart-bar--negative` : ""}${animatedSuffix}`,
						d: roundedBarPath(barX, barY, barWidth, barHeight, verticalBarRadii(barRadius, isNegative, rounded)),
						fill: color,
						style: animationDelay ? { animationDelay } : void 0
					}), internalLine && barHeight >= MIN_BAR_HEIGHT_FOR_LINE && barWidth >= 3 && /* @__PURE__ */ jsx("line", {
						className: `openui-bar-chart-internal-line${isNegative ? ` openui-bar-chart-bar--negative` : ""}${animatedSuffix}`,
						x1: barX + barWidth / 2,
						y1: barY + LINE_PADDING,
						x2: barX + barWidth / 2,
						y2: barY + barHeight - LINE_PADDING,
						stroke: internalLineColor,
						strokeWidth: internalLineWidth,
						strokeLinecap: "round",
						style: animationDelay ? { animationDelay } : void 0
					})] }, key);
				});
			}) }, category);
		})
	});
};
//#endregion
//#region src/components/Charts/BarChart/parts/Crosshair.tsx
/**
* The hovered-column highlight. Kept mounted (the parent always renders it with a
* possibly-null `hoveredIndex`), so the spring persists and the band GLIDES between
* columns instead of snapping. The band is bar-width (`xScale.bandwidth()`), so
* only its x springs; it jumps in on first show and fades out when nothing's
* hovered.
*/
const Crosshair = ({ hoveredIndex, xScale, data, categoryKey, chartHeight }) => {
	const visible = hoveredIndex !== null && hoveredIndex >= 0 && hoveredIndex < data.length;
	const row = visible ? data[hoveredIndex] : void 0;
	const x = row ? xScale(String(row[categoryKey])) ?? 0 : 0;
	const width = xScale.bandwidth();
	return /* @__PURE__ */ jsx(FadeFollower, {
		x,
		visible,
		children: /* @__PURE__ */ jsx("rect", {
			className: `${CHART_CLASS_PREFIX}-bar-chart-hover-highlight`,
			x: 0,
			y: 0,
			width,
			height: chartHeight,
			rx: 4
		})
	});
};
/**
* Height of one category group: its label plus the bar stack plus the trailing
* group padding.
* - grouped: every series gets its own `BAR_HEIGHT` bar separated by `BAR_GAP`
*   (n bars → n-1 gaps), so `n*(BAR_HEIGHT+BAR_GAP) - BAR_GAP`.
* - stacked: all series share a single `BAR_HEIGHT` bar, so `seriesCount` is
*   irrelevant.
* `labelHeight` is the measured category-label height (caller measures it).
*/
function groupHeight(seriesCount, variant, labelHeight) {
	return (variant === "stacked" ? 16 : seriesCount * 26 - 10) + labelHeight + 16;
}
/**
* Total scrollable content height for `rowCount` categories. Empty → 0. A lone
* category is floored at `SINGLE_ROW_MIN` so a single row doesn't collapse to a
* sliver.
*/
function contentHeight(rowCount, groupHeight) {
	if (rowCount === 0) return 0;
	const total = rowCount * groupHeight;
	if (rowCount === 1) return Math.max(total, 80);
	return total;
}
/**
* Vertical pad that centers the content within the scroll body. When the
* content overflows the body (`paddingValue < 0`) fall back to a fixed
* `{top:10, bottom:10}` inset so the first/last rows aren't flush to the edges;
* otherwise split the slack evenly top and bottom.
*/
function verticalPadding(contentHeight, bodyHeight) {
	const paddingValue = bodyHeight - contentHeight;
	if (paddingValue < 0) return {
		top: 10,
		bottom: 10
	};
	return {
		top: paddingValue / 2,
		bottom: paddingValue / 2
	};
}
/**
* Cumulative y (top) of each category row: `topPad + i*groupHeight`. Empty → [].
*/
function rowOffsets(rowCount, groupHeight, topPad) {
	return Array.from({ length: rowCount }, (_, i) => topPad + i * groupHeight);
}
/**
* Snap-scroll targets, one per category: `[0, g, 2g, …]`. Empty → `[0]` so the
* caller always has a valid target to scroll to.
*/
function snapPositions(rowCount, groupHeight) {
	if (rowCount === 0) return [0];
	return Array.from({ length: rowCount }, (_, i) => i * groupHeight);
}
/**
* Index of the snap to scroll to. Finds the highest snap at or before `current`
* (the enclosing row), then steps one row in `dir`, clamped to the ends. The
* caller scrolls to `positions[idx] ?? 0`.
*/
function nearestSnap(positions, current, dir) {
	let idx = 0;
	for (let i = 0; i < positions.length; i++) if (positions[i] <= current) idx = i;
	return dir === "up" ? Math.max(0, idx - 1) : Math.min(positions.length - 1, idx + 1);
}
/**
* A single row value as a finite number. Anything non-numeric (`undefined`,
* `null`, a non-numeric string, `NaN`, `±Infinity`) collapses to 0; the SIGN is
* kept — unlike the SegmentedBar, negatives are meaningful here (they draw left
* of the value-zero line), so we clamp only to finiteness, never to `>= 0`.
*/
function barValue(raw) {
	const value = Number(raw);
	return Number.isFinite(value) ? value : 0;
}
/**
* The value-axis domain, always anchored through zero (the bar origin), so 0 is
* ALWAYS inside the returned range.
* - grouped: the global `[min(0, minValue), max(0, maxValue)]` over every
*   series value (each bar is independent).
* - stacked: per-row signed sums — positives sum rightward, negatives sum
*   leftward (d3 `stackOffsetDiverging`) — so the extent is
*   `[min(0, lowest negative sum), max(0, highest positive sum)]`.
*
* Empty data → `[0, 0]` (matching `computeYDomain`). The caller applies
* `.nice()`; this stays exact.
*/
function valueDomain(data, dataKeys, variant) {
	let min = 0;
	let max = 0;
	for (const row of data) if (variant === "stacked") {
		let positiveSum = 0;
		let negativeSum = 0;
		for (const key of dataKeys) {
			const value = barValue(row[key]);
			if (value >= 0) positiveSum += value;
			else negativeSum += value;
		}
		if (positiveSum > max) max = positiveSum;
		if (negativeSum < min) min = negativeSum;
	} else for (const key of dataKeys) {
		const value = barValue(row[key]);
		if (value > max) max = value;
		if (value < min) min = value;
	}
	return [min, max];
}
/**
* Split a stacked row's values into its ordered positive and negative segments.
* Series keep their `dataKeys` order within each sign group, so positives read
* left→right from the zero line (index 0 innermost, growing rightward) and
* negatives read right→left from it (index 0 innermost, growing leftward) — the
* order d3's diverging stack lays them out. Zero-valued keys join the positive
* group (openui `>= 0`), matching `getBarStackInfo`; they render zero-width so
* their placement is immaterial. The first/last flags per group drive corner
* rounding: only the OUTERMOST (`isLast`) segment rounds its far end.
*/
function stackSegments(rowValues, dataKeys) {
	const positives = [];
	const negatives = [];
	for (const key of dataKeys) {
		const value = barValue(rowValues[key]);
		const isNegative = value < 0;
		const segment = {
			key,
			value,
			isNegative,
			isFirst: false,
			isLast: false
		};
		if (isNegative) negatives.push(segment);
		else positives.push(segment);
	}
	for (const group of [positives, negatives]) if (group.length > 0) {
		group[0].isFirst = true;
		group[group.length - 1].isLast = true;
	}
	return {
		positives,
		negatives
	};
}
/**
* Per-corner radii `[tl, tr, br, bl]` for one horizontal bar segment. The
* horizontal slice of openui's `getRadiusArray`:
* - grouped: positive rounds its right end `[0, r, r, 0]`, negative its left
*   end `[r, 0, 0, r]` (each bar is independent).
* - stacked: only the OUTERMOST segment of a sign group (`isLast`) rounds its
*   far end; a single-segment stack (`isFirst && isLast`) rounds like a grouped
*   bar; inner segments stay square `[0, 0, 0, 0]`.
*/
function radiusArray(variant, radius, isFirst, isLast, isNegative) {
	if (variant === "grouped") return isNegative ? [
		radius,
		0,
		0,
		radius
	] : [
		0,
		radius,
		radius,
		0
	];
	if (isFirst && isLast) return isNegative ? [
		radius,
		0,
		0,
		radius
	] : [
		0,
		radius,
		radius,
		0
	];
	if (isLast) return isNegative ? [
		radius,
		0,
		0,
		radius
	] : [
		0,
		radius,
		radius,
		0
	];
	return [
		0,
		0,
		0,
		0
	];
}
/**
* Whether a bar is wide enough to carry its internal decorative line: openui
* hides the line once the bar's extent drops below `MIN_LINE_DIMENSION` so it
* doesn't crowd a sliver of a bar.
*/
function showInternalLine(barWidth) {
	return barWidth >= 8;
}
//#endregion
//#region src/components/Charts/utils/heatmapUtils.ts
/**
* The quantize domain for the cell color scale.
*
* - `sequential`: the visible value extent, widened when it collapses —
*   scaleQuantize cannot bucket a zero-width domain, so all-equal data
*   renders every cell as the ramp's first color.
* - `diverging`: symmetric about zero (±max|value|), so the ramp's middle
*   bucket always contains zero no matter how asymmetric the data is — the
*   whole point of a diverging ramp. An all-zero extent widens to ±1.
*/
const computeHeatmapColorDomain = (minValue, maxValue, rampMode) => {
	if (rampMode === "diverging") {
		const magnitude = Math.max(Math.abs(minValue), Math.abs(maxValue));
		return magnitude > 0 ? [-magnitude, magnitude] : [-1, 1];
	}
	return maxValue > minValue ? [minValue, maxValue] : [minValue, minValue + 1];
};
/**
* Show every n-th x label so each shown label gets at least `minLabelPx` of
* band — 100+ streamed columns must not render an ellipsis (plus a tooltip
* wrapper) per column. 1 = every label, the XAxis default.
*/
const computeLabelInterval = (bandwidth, minLabelPx) => {
	if (!Number.isFinite(bandwidth) || bandwidth <= 0) return 1;
	return Math.max(1, Math.ceil(minLabelPx / bandwidth));
};
/**
* Stable React keys for columns whose labels may repeat — LLMs re-emit
* categories routinely, and duplicate keys make React drop/overdraw siblings.
* First occurrence keeps the bare label (streaming appends never re-key
* existing columns); repeats get an occurrence suffix. Same-label columns
* still share one x band (d3 ordinal domains intern duplicates), so the last
* one drawn wins visually — a data pathology rendered deterministically
* rather than corrupting reconciliation.
*/
const buildColumnKeys = (labels) => {
	const seen = /* @__PURE__ */ new Map();
	return labels.map((label) => {
		const occurrence = seen.get(label) ?? 0;
		seen.set(label, occurrence + 1);
		return occurrence === 0 ? label : `${label}\u0000${occurrence}`;
	});
};
//#endregion
//#region src/components/Charts/hooks/cartesian/useHorizontalBarChartOrchestrator.ts
/**
* Small left margin (px) so the value-zero line / leftmost bar isn't flush
* against the container edge. Kept SMALL — smaller than the category label's
* left padding — so the leftmost gridline sits in the label's PADDING, never
* through its text (the bug a bigger inset caused). Edge tick-label clipping is
* handled by aligning the edge labels inward.
*/
const AXIS_PAD = 2;
/**
* Private orchestrator for the HORIZONTAL BarChart — the integration layer that
* turns `BarChartProps` into a render-ready structure for the row renderer
* (`HorizontalBarSeries`) and the shell (`HorizontalBarChartImpl`). Mirrors the
* `ScatterChart`/`FunnelChart` precedent: renders through `ChartShell` WITHOUT
* `CartesianChartLayout`, so it touches none of the shared vertical Line/Area
* machinery.
*
* All orientation math is delegated to the pure `horizontalBarGeometry` module
* (group/content heights, row offsets, snap targets, value domain, stack split,
* corner radii, internal-line threshold); this hook is glue — measurement,
* scales, per-row bar geometry, hover hit-testing, tooltip payload, and the
* vertical snap-scroll state.
*
* @param props         The BarChart props (already on the horizontal path).
* @param containerRef  Attached by the shell to the measured container (feeds
*                      `useChartShell`'s size + emptiness).
* @param scrollBodyRef Attached by the shell to the `overflow-y:auto` scroll
*                      body; read for `scrollTop`/`scrollHeight`/`clientHeight`
*                      to drive the snap-scroll buttons.
*
* Returned shape (consumed by Task 5/6):
* - `isEmpty`, `isPrinting` — from the shell.
* - `legendRef`, `containerStyle` — wire the legend + container.
* - `dataKeys` (visible series), `colors` (parallel to `dataKeys`),
*   `legendItems` (ALL series), `labelHeight` (measured band height).
* - `valueScale` (zero-anchored, `.nice()`), `ticks`.
* - `rows` (one `HorizontalBarRow` per category, data order), `rowOffsets`,
*   `groupHeight` (uniform row height, for the hover crosshair band),
*   `snapPositions`, `contentHeight` (raw), `svgHeight` (drawn, incl. pad),
*   `topPad`, `bodyHeight`, `chartWidth`, `chartHeight`.
* - `hover` { hoveredIndex, hoveredCategory, onMouseMove, onMouseLeave }.
* - `tooltip` { payload, position }.
* - `legend` { hiddenSeries, toggleSeries, isLegendExpanded, setIsLegendExpanded }.
* - `scroll` { canUp, canDown, needsScroll, onScrollUp, onScrollDown, onScroll }.
*/
function useHorizontalBarChartOrchestrator(props, containerRef, scrollBodyRef) {
	const { data: rawData, categoryKey, variant = "grouped", customPalette, barRadius = 4, legend: showLegend = true, height, width, fitLegendInHeight } = props;
	const data = toChartData(rawData);
	const catKey = String(categoryKey);
	const legendRef = useRef(null);
	const context = useCanvasContextForLabelSize(containerRef);
	const { isPrinting, containerWidth, containerHeight, isEmpty, legendHeight, shouldFitLegend, isLegendExpanded, setIsLegendExpanded } = useChartShell({
		data,
		showLegend,
		containerRef,
		legendRef,
		width,
		height,
		fitLegendInHeight
	});
	const allDataKeys = useMemo(() => getDataKeys(data, catKey), [data, catKey]);
	const { hiddenSeries, toggleSeries } = useSeriesVisibility(allDataKeys);
	const dataKeys = useMemo(() => allDataKeys.filter((k) => !hiddenSeries.has(k)), [allDataKeys, hiddenSeries]);
	const ramp = useChartPalette({
		customPalette,
		themePaletteName: "barChartPalette",
		dataLength: allDataKeys.length
	});
	const colorMap = useMemo(() => {
		const map = {};
		allDataKeys.forEach((key, i) => {
			map[key] = ramp[i] ?? "#000000";
		});
		return map;
	}, [allDataKeys, ramp]);
	const colors = useMemo(() => dataKeys.map((key) => colorMap[key] ?? "#000000"), [dataKeys, colorMap]);
	const legendItems = useMemo(() => allDataKeys.map((key) => ({
		key,
		label: key,
		color: colorMap[key] ?? "#000000"
	})), [allDataKeys, colorMap]);
	const labelHeight = useMemo(() => Math.max(Math.ceil(parseLineHeight(context.font)) + 8, 24), [context]);
	const chartHeight = Math.max(0, (containerHeight || (typeof height === "number" ? height : 0) || 296) - (showLegend && shouldFitLegend ? legendHeight : 0));
	const chartWidth = containerWidth || 0;
	const bodyHeight = Math.max(0, chartHeight - 40);
	const rightEdge = Math.max(AXIS_PAD, chartWidth - AXIS_PAD);
	const [domainMin, domainMax] = useMemo(() => valueDomain(data, dataKeys, variant), [
		data,
		dataKeys,
		variant
	]);
	const valueScale = useMemo(() => scaleLinear().domain([domainMin, domainMax]).nice().range([AXIS_PAD, rightEdge]), [
		domainMin,
		domainMax,
		rightEdge
	]);
	const ticks = useMemo(() => layoutNumericXTicks(valueScale, chartWidth, context, true), [
		valueScale,
		chartWidth,
		context
	]);
	const rowCount = data.length;
	const seriesCount = dataKeys.length;
	const groupHeight$1 = useMemo(() => groupHeight(seriesCount, variant, labelHeight), [
		seriesCount,
		variant,
		labelHeight
	]);
	const contentHeight$1 = useMemo(() => contentHeight(rowCount, groupHeight$1), [rowCount, groupHeight$1]);
	const pad = useMemo(() => verticalPadding(contentHeight$1, bodyHeight), [contentHeight$1, bodyHeight]);
	const rowOffsets$1 = useMemo(() => rowOffsets(rowCount, groupHeight$1, pad.top), [
		rowCount,
		groupHeight$1,
		pad.top
	]);
	const snapPositions$1 = useMemo(() => snapPositions(rowCount, groupHeight$1), [rowCount, groupHeight$1]);
	const svgHeight = pad.top + contentHeight$1 + pad.bottom;
	const needsScroll = contentHeight$1 > bodyHeight;
	const rowKeys = useMemo(() => buildColumnKeys(data.map((row) => String(row[catKey]))), [data, catKey]);
	const rows = useMemo(() => {
		const zeroX = valueScale(0);
		return data.map((row, i) => {
			const rowTop = rowOffsets$1[i] ?? 0;
			const barsTop = rowTop + labelHeight;
			const bars = [];
			if (variant === "stacked") {
				const { positives, negatives } = stackSegments(row, dataKeys);
				let cumulative = 0;
				for (const seg of positives) {
					const start = valueScale(cumulative);
					cumulative += seg.value;
					const end = valueScale(cumulative);
					const width = Math.abs(end - start);
					bars.push({
						key: seg.key,
						seriesKey: seg.key,
						x: Math.min(start, end),
						y: barsTop,
						width,
						height: 16,
						color: colorMap[seg.key] ?? "#000000",
						radii: radiusArray("stacked", barRadius, seg.isFirst, seg.isLast, false),
						isNegative: false,
						showLine: showInternalLine(width),
						value: seg.value
					});
				}
				cumulative = 0;
				for (const seg of negatives) {
					const start = valueScale(cumulative);
					cumulative += seg.value;
					const end = valueScale(cumulative);
					const width = Math.abs(end - start);
					bars.push({
						key: seg.key,
						seriesKey: seg.key,
						x: Math.min(start, end),
						y: barsTop,
						width,
						height: 16,
						color: colorMap[seg.key] ?? "#000000",
						radii: radiusArray("stacked", barRadius, seg.isFirst, seg.isLast, true),
						isNegative: true,
						showLine: showInternalLine(width),
						value: seg.value
					});
				}
			} else dataKeys.forEach((key, j) => {
				const value = barValue(row[key]);
				const valueX = valueScale(value);
				const width = Math.abs(valueX - zeroX);
				const isNegative = value < 0;
				bars.push({
					key,
					seriesKey: key,
					x: Math.min(zeroX, valueX),
					y: barsTop + j * 26,
					width,
					height: 16,
					color: colorMap[key] ?? "#000000",
					radii: radiusArray("grouped", barRadius, false, false, isNegative),
					isNegative,
					showLine: showInternalLine(width),
					value
				});
			});
			return {
				key: rowKeys[i] ?? String(row[catKey]),
				category: String(row[catKey]),
				rowTop,
				groupHeight: groupHeight$1,
				bars
			};
		});
	}, [
		data,
		catKey,
		dataKeys,
		variant,
		valueScale,
		rowOffsets$1,
		labelHeight,
		groupHeight$1,
		colorMap,
		barRadius,
		rowKeys
	]);
	const [hoveredIndex, setHoveredIndex] = useState(null);
	const [mousePos, setMousePos] = useState(null);
	const handleMouseMove = useCallback((event) => {
		const [, my] = pointer(event.nativeEvent, event.currentTarget);
		let found = null;
		for (let i = 0; i < rowOffsets$1.length; i++) {
			const top = rowOffsets$1[i] ?? 0;
			if (my >= top && my < top + groupHeight$1) {
				found = i;
				break;
			}
		}
		setHoveredIndex(found);
		setMousePos({
			x: event.clientX,
			y: event.clientY
		});
	}, [rowOffsets$1, groupHeight$1]);
	const handleMouseLeave = useCallback(() => {
		setHoveredIndex(null);
		setMousePos(null);
	}, []);
	const hoveredCategory = hoveredIndex !== null ? rows[hoveredIndex]?.category ?? null : null;
	const tooltipPayload = useMemo(() => {
		if (hoveredIndex === null) return null;
		const row = data[hoveredIndex];
		if (!row) return null;
		const items = dataKeys.map((key) => ({
			name: key,
			value: toChartNumber(row[key]) === null ? MISSING_VALUE_LABEL : barValue(row[key]),
			color: colorMap[key] ?? "#000000"
		}));
		return {
			label: String(row[catKey]),
			items
		};
	}, [
		hoveredIndex,
		data,
		dataKeys,
		colorMap,
		catKey
	]);
	const [canScrollUp, setCanScrollUp] = useState(false);
	const [canScrollDown, setCanScrollDown] = useState(needsScroll);
	useEffect(() => {
		if (!needsScroll) {
			setCanScrollUp(false);
			setCanScrollDown(false);
			return;
		}
		const el = scrollBodyRef.current;
		if (el) {
			setCanScrollUp(el.scrollTop > 0);
			setCanScrollDown(el.scrollTop < el.scrollHeight - el.clientHeight - 1);
		} else setCanScrollDown(true);
	}, [
		needsScroll,
		scrollBodyRef,
		contentHeight$1,
		bodyHeight
	]);
	const onScroll = useCallback(() => {
		const el = scrollBodyRef.current;
		if (!el) return;
		setCanScrollUp(el.scrollTop > 0);
		setCanScrollDown(el.scrollTop < el.scrollHeight - el.clientHeight - 1);
	}, [scrollBodyRef]);
	const onScrollUp = useCallback(() => {
		const el = scrollBodyRef.current;
		if (!el) return;
		const idx = nearestSnap(snapPositions$1, el.scrollTop, "up");
		el.scrollTo({
			top: snapPositions$1[idx] ?? 0,
			behavior: "smooth"
		});
	}, [scrollBodyRef, snapPositions$1]);
	const onScrollDown = useCallback(() => {
		const el = scrollBodyRef.current;
		if (!el) return;
		const idx = nearestSnap(snapPositions$1, el.scrollTop, "down");
		el.scrollTo({
			top: snapPositions$1[idx] ?? 0,
			behavior: "smooth"
		});
	}, [scrollBodyRef, snapPositions$1]);
	return {
		isEmpty,
		isPrinting,
		legendRef,
		containerStyle: useMemo(() => buildContainerStyle({}, width, height), [width, height]),
		dataKeys,
		colors,
		legendItems,
		labelHeight,
		valueScale,
		ticks,
		rows,
		rowOffsets: rowOffsets$1,
		groupHeight: groupHeight$1,
		snapPositions: snapPositions$1,
		contentHeight: contentHeight$1,
		svgHeight,
		topPad: pad.top,
		bodyHeight,
		chartWidth,
		chartHeight,
		hover: {
			hoveredIndex,
			hoveredCategory,
			onMouseMove: handleMouseMove,
			onMouseLeave: handleMouseLeave
		},
		tooltip: {
			payload: tooltipPayload,
			position: mousePos
		},
		legend: {
			hiddenSeries,
			toggleSeries,
			isLegendExpanded,
			setIsLegendExpanded
		},
		scroll: {
			canUp: canScrollUp,
			canDown: canScrollDown,
			needsScroll,
			onScrollUp,
			onScrollDown,
			onScroll
		}
	};
}
//#endregion
//#region src/components/Charts/shared/cartesian/axes/NumericXAxis.tsx
const NumericXAxis = ({ ticks, height, className, tickClassName }) => /* @__PURE__ */ jsx("g", {
	className,
	children: ticks.map(({ value, x, label, anchor }) => /* @__PURE__ */ jsx("text", {
		className: tickClassName,
		x,
		y: height / 2,
		textAnchor: anchor,
		dominantBaseline: "middle",
		children: label
	}, value))
});
//#endregion
//#region src/components/Charts/shared/cartesian/ScrollButtonsVertical/ScrollButtonsVertical.tsx
const ScrollButtonsVertical = React.memo(({ canScrollUp, canScrollDown, onScrollUp, onScrollDown }) => {
	if (!canScrollUp && !canScrollDown) return null;
	return /* @__PURE__ */ jsxs("div", {
		className: `${CHART_CLASS_PREFIX}-chart-vertical-scroll-buttons-container`,
		children: [/* @__PURE__ */ jsx(IconButton, {
			className: clsx(`${CHART_CLASS_PREFIX}-chart-vertical-scroll-button ${CHART_CLASS_PREFIX}-chart-vertical-scroll-button--up`, { [`${CHART_CLASS_PREFIX}-chart-vertical-scroll-button--disabled`]: !canScrollUp }),
			icon: /* @__PURE__ */ jsx(ChevronUp, {}),
			variant: "secondary",
			onClick: onScrollUp,
			size: "extra-small",
			disabled: !canScrollUp,
			"aria-label": "Scroll up"
		}), /* @__PURE__ */ jsx(IconButton, {
			className: clsx(`${CHART_CLASS_PREFIX}-chart-vertical-scroll-button ${CHART_CLASS_PREFIX}-chart-vertical-scroll-button--down`, { [`${CHART_CLASS_PREFIX}-chart-vertical-scroll-button--disabled`]: !canScrollDown }),
			icon: /* @__PURE__ */ jsx(ChevronDown, {}),
			variant: "secondary",
			size: "extra-small",
			onClick: onScrollDown,
			disabled: !canScrollDown,
			"aria-label": "Scroll down"
		})]
	});
});
ScrollButtonsVertical.displayName = "ScrollButtonsVertical";
//#endregion
//#region src/components/Charts/shared/cartesian/VerticalGrid.tsx
const VerticalGrid = ({ ticks, chartHeight, className }) => /* @__PURE__ */ jsx("g", {
	className,
	children: ticks.map(({ value, x }) => /* @__PURE__ */ jsx("line", {
		x1: x,
		x2: x,
		y1: 0,
		y2: chartHeight
	}, value))
});
//#endregion
//#region src/components/Charts/shared/core/ChartShell.tsx
/**
* The persistent-container shell shared by the six non-cartesian charts
* (pie / radial / radar / scatter / heatmap / funnel).
*
* The div is measured by a ResizeObserver and MUST NOT unmount: the empty state
* swaps the div's CONTENT (a "No data" span ↔ the chart), never the div itself.
* Unmounting it on an empty stream frame would leave the observer reporting a
* final 0×0 with the replacement node never re-observed — freezing the chart at
* zero size for the rest of its life. The cartesian charts dodge this with a
* hook-free wrapper guard instead; the two empty-state strategies are
* deliberately separate — do not merge them.
*/
const ChartShell = ({ containerRef, classPrefix, className, style, isEmpty, exportData, children }) => /* @__PURE__ */ jsx(LabelTooltipProvider, { children: /* @__PURE__ */ jsx(MeasureFontScopeContext.Provider, {
	value: typeof containerRef === "object" ? containerRef : null,
	children: /* @__PURE__ */ jsx("div", {
		ref: containerRef,
		className: clsx(`${classPrefix}-container`, isEmpty && `openui-chart-empty`, className),
		style,
		"data-openui-chart": exportData,
		children: isEmpty ? /* @__PURE__ */ jsx("span", {
			className: `${CHART_CLASS_PREFIX}-chart-empty-text`,
			children: "No data available"
		}) : children()
	})
}) });
//#endregion
//#region src/components/Charts/BarChart/parts/HorizontalBarSeries.tsx
/** Per-row entrance stagger (ms), matching the vertical `BarSeries`. */
const ROW_STAGGER_MS = 30;
/** Internal decorative-line color by theme mode — openui's horizontal look:
*  a faint light line on light surfaces, a faint dark line on dark ones. */
const INTERNAL_LINE_LIGHT = "rgba(255, 255, 255, 0.3)";
const INTERNAL_LINE_DARK = "rgba(0, 0, 0, 0.3)";
/**
* Pure SVG painter for the HORIZONTAL BarChart's category rows. Consumes the
* orchestrator's `rows` and paints, per row: a `<foreignObject>` category label
* once above the bar group, then each bar as a rounded `<path>` with an optional
* centered 1px internal `<line>`. Owns NO geometry (the orchestrator +
* `horizontalBarGeometry` do) and NO layout state — it only maps rows → SVG,
* applies the hover dim, and emits the entrance-animation hooks (class +
* `animationDelay`) that the scss animates. Mirrors the vertical `BarSeries`.
*
* Hooks are unconditional (`useTheme` at the top); wrapped in `React.memo` so it
* repaints only when its props change (e.g. hover, scroll size), not on every
* parent render.
*/
const HorizontalBarSeries = React.memo(function HorizontalBarSeries({ rows, labelHeight, chartWidth, hoveredCategory, isAnimationActive, isPrinting, classPrefix }) {
	const { mode } = useTheme();
	const internalLineColor = mode === "dark" ? INTERNAL_LINE_DARK : INTERNAL_LINE_LIGHT;
	const animate = isAnimationActive && !isPrinting;
	return /* @__PURE__ */ jsx("g", {
		className: `${classPrefix}-bars`,
		children: rows.map((row, rowIndex) => {
			const opacity = hoveredCategory === null || row.category === hoveredCategory ? 1 : .4;
			const { className: animatedClass, animationDelay } = entranceProps(animate, `${classPrefix}-bar--animated`, rowIndex * ROW_STAGGER_MS);
			const animatedStyle = animationDelay ? { animationDelay } : void 0;
			return /* @__PURE__ */ jsxs("g", {
				className: `${classPrefix}-row`,
				children: [/* @__PURE__ */ jsx("foreignObject", {
					x: 0,
					y: row.rowTop,
					width: Math.max(0, chartWidth),
					height: labelHeight,
					style: { pointerEvents: "none" },
					xmlns: "http://www.w3.org/1999/xhtml",
					children: /* @__PURE__ */ jsx("div", {
						className: `${classPrefix}-category-label`,
						children: row.category
					})
				}), row.bars.map((bar) => /* @__PURE__ */ jsxs("g", { children: [/* @__PURE__ */ jsx("path", {
					className: clsx(`${classPrefix}-bar`, animatedClass, bar.isNegative && `${classPrefix}-bar--negative`),
					d: roundedBarPath(bar.x, bar.y, bar.width, bar.height, bar.radii),
					fill: bar.color,
					opacity,
					style: animatedStyle
				}), bar.showLine && /* @__PURE__ */ jsx("line", {
					className: clsx(`${classPrefix}-internal-line`, animatedClass, bar.isNegative && `${classPrefix}-bar--negative`),
					x1: bar.x + 6,
					x2: bar.x + bar.width - 6,
					y1: bar.y + bar.height / 2,
					y2: bar.y + bar.height / 2,
					stroke: internalLineColor,
					strokeWidth: 1,
					strokeLinecap: "round",
					opacity,
					style: animatedStyle
				})] }, bar.key))]
			}, row.key);
		})
	});
});
HorizontalBarSeries.displayName = "HorizontalBarSeries";
//#endregion
//#region src/components/Charts/BarChart/parts/HorizontalCrosshair.tsx
/**
* The hovered-ROW highlight for the HORIZONTAL BarChart — the transpose of the
* vertical `Crosshair`. Kept mounted (the parent always renders it with a
* possibly-null `hoveredIndex`), so the spring persists and the band GLIDES
* between rows instead of snapping. The band is full row width
* (`chartWidth`) and one group tall (`groupHeight`), so only its Y springs; it
* jumps in on first show and fades out when nothing's hovered.
*
* Ported from openui's HorizontalBarChart cursor (`fill: var(--openui-highlight)`,
* `stroke: var(--openui-stroke-default)`) — here the fill/stroke live in
* `horizontalBarChart.scss` (`-crosshair`), mirroring the vertical crosshair's
* `-hover-highlight`.
*/
const HorizontalCrosshair = ({ hoveredIndex, rowOffsets, groupHeight, chartWidth }) => {
	const visible = hoveredIndex !== null && hoveredIndex >= 0 && hoveredIndex < rowOffsets.length;
	return /* @__PURE__ */ jsx(FadeFollower, {
		x: 0,
		y: visible ? rowOffsets[hoveredIndex] ?? 0 : 0,
		visible,
		children: /* @__PURE__ */ jsx("rect", {
			className: `${CHART_CLASS_PREFIX}-horizontal-bar-chart-crosshair`,
			x: 0,
			y: 0,
			width: Math.max(0, chartWidth),
			height: groupHeight,
			rx: 4
		})
	});
};
//#endregion
//#region src/components/Charts/BarChart/parts/HorizontalBarChartImpl.tsx
const CLASS_PREFIX$4 = `${CHART_CLASS_PREFIX}-horizontal-bar-chart`;
/**
* The HORIZONTAL BarChart shell — the integration layer that assembles the
* private orchestrator, the row renderer, the shared value axis/grid, the
* vertical snap-scroll, the tooltip, and the legend into a working chart.
* Renders through `ChartShell` (container + `LabelTooltipProvider`) WITHOUT
* `CartesianChartLayout`, mirroring the `ScatterChart`/`FunnelChart` precedent,
* so it touches none of the shared vertical Line/Area machinery.
*
* DOM (a faithful port of openui's `horizontalBarChart.scss` structure,
* re-prefixed `${CHART_CLASS_PREFIX}-horizontal-bar-chart*`):
*
*   ChartShell -container (flex column, its own persistent ref)
*     -container-inner-wrapper (flex row, overflow hidden, height = chartHeight)
*       -container-inner (flex column, flex:1, min-width:0)   ← containerRef
*         -main-container (overflow-y:auto, scrollbar hidden)  ← scrollBodyRef
*           <svg> VerticalGrid + HorizontalBarSeries </svg>    (height = svgHeight)
*         -x-axis-container (fixed, border-top)
*           <svg> NumericXAxis </svg>                          (same valueScale)
*       ScrollButtonsVertical (25px column, gated on overflow)
*     DefaultLegend (below)
*     ChartTooltip (on hover)
*
* SCROLL-GUTTER CONTRACT: the orchestrator's `chartWidth = measured containerRef
* width` with NO subtraction for the 25px scroll-buttons column. So the measured
* `containerRef` is attached to `-container-inner` (flex:1) — which sits to the
* LEFT of `ScrollButtonsVertical` and whose measured width therefore already
* excludes the gutter. Attaching it to the OUTER container would let the bars
* overshoot ~25px under the buttons on overflow. `ChartShell` gets its OWN
* persistent ref (`shellContainerRef`) instead, so the measured node is the
* nested inner body.
*
* EMPTY: the hook-free dispatcher (`BarChart`, Task 7) short-circuits empty data
* BEFORE this impl mounts (as the vertical `BarChart` already does), so `inner`
* always mounts WITH data present and the `ResizeObserver` on it never observes
* an unmounted node. The `isEmpty` guard passed to `ChartShell` is the
* defensive belt-and-suspenders for a direct empty render.
*/
function HorizontalBarChartImpl(props) {
	const { data: rawData, categoryKey, grid = true, legend: showLegend = true, isAnimationActive = false, className, xAxisLabel, yAxisLabel } = props;
	const data = toChartData(rawData);
	const containerRef = useRef(null);
	const scrollBodyRef = useRef(null);
	const shellContainerRef = useRef(null);
	const { isEmpty, isPrinting, legendRef, containerStyle, legendItems, labelHeight, ticks, chartWidth, chartHeight, svgHeight, rows, rowOffsets, groupHeight, hover, tooltip, legend: legendControls, scroll, dataKeys, colors } = useHorizontalBarChartOrchestrator(props, containerRef, scrollBodyRef);
	return /* @__PURE__ */ jsx(ChartShell, {
		containerRef: shellContainerRef,
		classPrefix: CLASS_PREFIX$4,
		className,
		style: containerStyle,
		isEmpty,
		exportData: useExportChartData({
			type: "bar",
			data,
			categoryKey: String(categoryKey),
			dataKeys,
			colors,
			legend: showLegend,
			xAxisLabel,
			yAxisLabel,
			extraOptions: { barDir: "bar" }
		}),
		children: () => /* @__PURE__ */ jsxs(Fragment$1, { children: [
			/* @__PURE__ */ jsxs("div", {
				className: `${CLASS_PREFIX$4}-container-inner-wrapper`,
				style: { height: chartHeight },
				children: [/* @__PURE__ */ jsxs("div", {
					ref: containerRef,
					className: `${CLASS_PREFIX$4}-container-inner`,
					children: [/* @__PURE__ */ jsx("div", {
						ref: scrollBodyRef,
						className: `${CLASS_PREFIX$4}-main-container`,
						onScroll: scroll.onScroll,
						children: /* @__PURE__ */ jsxs("svg", {
							width: "100%",
							height: svgHeight,
							role: "img",
							"aria-label": "Horizontal bar chart",
							onMouseMove: hover.onMouseMove,
							onMouseLeave: hover.onMouseLeave,
							children: [
								grid && /* @__PURE__ */ jsx(VerticalGrid, {
									ticks,
									chartHeight: svgHeight,
									className: `${CLASS_PREFIX$4}-grid-vertical`
								}),
								/* @__PURE__ */ jsx(HorizontalCrosshair, {
									hoveredIndex: hover.hoveredIndex,
									rowOffsets,
									groupHeight,
									chartWidth
								}),
								/* @__PURE__ */ jsx(HorizontalBarSeries, {
									rows,
									labelHeight,
									chartWidth,
									hoveredCategory: hover.hoveredCategory,
									isAnimationActive,
									isPrinting,
									classPrefix: CLASS_PREFIX$4
								})
							]
						})
					}), /* @__PURE__ */ jsx("div", {
						className: `${CLASS_PREFIX$4}-x-axis-container`,
						children: /* @__PURE__ */ jsx("svg", {
							width: "100%",
							height: 40,
							children: /* @__PURE__ */ jsx(NumericXAxis, {
								ticks,
								height: 40,
								className: `${CLASS_PREFIX$4}-x-axis`,
								tickClassName: `${CLASS_PREFIX$4}-x-tick`
							})
						})
					})]
				}), scroll.needsScroll && /* @__PURE__ */ jsx(ScrollButtonsVertical, {
					canScrollUp: scroll.canUp,
					canScrollDown: scroll.canDown,
					onScrollUp: scroll.onScrollUp,
					onScrollDown: scroll.onScrollDown
				})]
			}),
			showLegend && /* @__PURE__ */ jsx(DefaultLegend, {
				ref: legendRef,
				items: legendItems,
				containerWidth: chartWidth,
				isExpanded: legendControls.isLegendExpanded,
				setIsExpanded: legendControls.setIsLegendExpanded,
				onItemClick: legendControls.toggleSeries,
				hiddenSeries: legendControls.hiddenSeries,
				xAxisLabel,
				yAxisLabel
			}),
			tooltip.payload && tooltip.position && /* @__PURE__ */ jsx(ChartTooltip, {
				label: tooltip.payload.label,
				items: tooltip.payload.items,
				viewportPosition: tooltip.position
			})
		] })
	});
}
//#endregion
//#region src/components/Charts/BarChart/BarChart.tsx
/**
* Empty-data guard lives here, in a hook-free dispatcher: the chart impl below
* calls hooks unconditionally, so the "no data" branch must short-circuit
* *before* any hook runs (a count → 0 transition on a mounted chart would
* otherwise break the Rules of Hooks).
*/
function BarChart(props) {
	if (!props.data || props.data.length === 0) return /* @__PURE__ */ jsx("div", {
		className: clsx(`${CHART_CLASS_PREFIX}-bar-chart-container ${CHART_CLASS_PREFIX}-chart-empty`, props.className),
		children: /* @__PURE__ */ jsx("span", {
			className: `${CHART_CLASS_PREFIX}-chart-empty-text`,
			children: "No data available"
		})
	});
	if (props.orientation === "horizontal") return /* @__PURE__ */ jsx(HorizontalBarChartImpl, { ...props });
	return /* @__PURE__ */ jsx(BarChartImpl, { ...props });
}
function BarChartImpl({ data: rawData, categoryKey, customPalette, variant: variantProp, stackGroups, tickVariant: tickVariantProp, barRadius = 4, maxBarWidth, internalLine = true, internalLineColor, internalLineWidth, grid = true, legend: showLegend = true, icons, isAnimationActive = false, showYAxis = true, xAxisLabel, yAxisLabel, className, height, width: fixedWidth, fitLegendInHeight, condensed = false, density, onClick, yTickCount }) {
	const data = toChartData(rawData);
	const animate = useEffectiveAnimation(isAnimationActive);
	const mode = condensed ? "fit" : "scroll";
	const variant = variantProp === "stacked" ? "stacked" : "grouped";
	const isStacked = variant === "stacked";
	const groups = isStacked ? void 0 : stackGroups;
	const orch = useCartesianChartOrchestrator({
		layout: mode,
		data,
		categoryKey,
		themePaletteName: "barChartPalette",
		customPalette,
		showLegend,
		showYAxis,
		height,
		fixedWidth,
		fitLegendInHeight,
		tickVariantProp: tickVariantProp ?? (condensed ? "singleLine" : "multiLine"),
		chartIdPrefix: "d3bc",
		icons,
		onClick,
		density,
		stacked: isStacked,
		stackGroups: groups,
		yTickCount,
		labelShare: 1 - BAND_PADDING_INNER
	});
	const xScale = useXBandScale(data, orch.data.catKey, orch.dimensions.chartAreaWidth);
	const stackedData = useStackedData(data, orch.data.dataKeys, isStacked);
	const yScale = useYScale(data, orch.data.dataKeys, orch.dimensions.chartInnerHeight, isStacked, "sign", groups);
	const findIndex = useCallback((mouseX) => findBandIndex(xScale, mouseX), [xScale]);
	return /* @__PURE__ */ jsx(CartesianChartLayout, {
		orch,
		yScale,
		mouseHandlers: orch.hover.createMouseHandlers(findIndex),
		classPrefix: "bar-chart",
		chartType: "bar",
		exportData: useExportChartData({
			type: "bar",
			data,
			categoryKey: orch.data.catKey,
			dataKeys: orch.data.dataKeys,
			colors: orch.data.colors,
			legend: showLegend,
			xAxisLabel,
			yAxisLabel
		}),
		ariaLabel: "Bar chart",
		showYAxis,
		grid,
		showLegend,
		xAxisLabel,
		yAxisLabel,
		yTickCount,
		className,
		defs: /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsx(ClipDefs, {
			chartId: orch.identity.chartId,
			chartWidth: orch.dimensions.chartAreaWidth,
			chartHeight: orch.dimensions.chartInnerHeight
		}) }),
		series: /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(Crosshair, {
			hoveredIndex: orch.hover.hoveredIndex,
			xScale,
			data,
			categoryKey: orch.data.catKey,
			chartHeight: orch.dimensions.chartInnerHeight
		}), /* @__PURE__ */ jsx(BarSeries, {
			data,
			dataKeys: orch.data.dataKeys,
			xScale,
			yScale,
			variant,
			stackGroups: groups,
			stackedData,
			categoryKey: orch.data.catKey,
			colors: orch.data.colorMap,
			barRadius,
			maxBarWidth,
			internalLine,
			internalLineColor,
			internalLineWidth,
			isAnimationActive: animate
		})] }),
		xAxis: /* @__PURE__ */ jsx(CartesianXAxis, {
			mode,
			scale: xScale,
			classPrefix: `${CHART_CLASS_PREFIX}-bar-chart`,
			tickVariant: orch.dimensions.tickVariant,
			labelHeight: orch.xAxis.xAxisHeight,
			labelWidth: orch.xAxis.labelWidth,
			maxLines: orch.xAxis.maxLines,
			labelInterval: orch.dimensions.labelInterval,
			angle: orch.xAxis.angle,
			chartWidth: orch.dimensions.chartAreaWidth,
			yAxisWidth: orch.dimensions.effectiveYAxisWidth
		})
	});
}
//#endregion
//#region src/components/Charts/BarChart/BarChartCondensed.tsx
/** A vertical `BarChart` that fits its container's width instead of scrolling. */
const BarChartCondensed = (props) => /* @__PURE__ */ jsx(BarChart, {
	...props,
	condensed: true
});
//#endregion
//#region src/components/Charts/BarChart/HorizontalBarChart.tsx
/** A `BarChart` with `orientation="horizontal"`: one labeled row per category. */
const HorizontalBarChart = (props) => /* @__PURE__ */ jsx(BarChart, {
	...props,
	orientation: "horizontal"
});
//#endregion
//#region src/components/Separator/Separator.tsx
const Separator = ({ className, ...props }) => {
	return /* @__PURE__ */ jsx(RadixSeparator.Root, {
		className: clsx("openui-separator", className),
		...props
	});
};
const resolveStackedLegendLayout = (layout, containerWidth, itemCount) => {
	const isShowMore = layout === "showMore" || layout === "auto" && containerWidth !== void 0 && (containerWidth < 450 || itemCount > 6);
	return {
		isShowMore,
		isScrollable: layout === "scrollable" || layout === "auto" && !isShowMore
	};
};
const formatStackedValue = (value, total, format, missing = false) => {
	if (missing) return MISSING_VALUE_LABEL;
	if (format === "number") return `${value}`;
	return `${(total > 0 ? value / total * 100 : 0).toFixed(1)}%`;
};
//#endregion
//#region src/components/Charts/shared/core/StackedLegend/StackedLegendView.tsx
/** Fallback scroll step: a row's height in stackedLegend.scss. */
const ITEM_HEIGHT = 32;
const StackedLegendView = ({ items, format = "percentage", activeKey, hiddenKeys, onItemHover, onItemToggle, layout = "auto", containerWidth, separator = false, showTitle = true, className, style }) => {
	const listRef = useRef(null);
	const [showUpButton, setShowUpButton] = useState(false);
	const [showDownButton, setShowDownButton] = useState(false);
	const [showAll, setShowAll] = useState(false);
	const [isOverflowing, setIsOverflowing] = useState(false);
	const { isShowMore, isScrollable } = resolveStackedLegendLayout(layout, containerWidth, items.length);
	useEffect(() => {
		if (isShowMore) {
			setShowUpButton(false);
			setShowDownButton(false);
			return;
		}
		const el = listRef.current;
		const checkScroll = () => {
			if (!el) return;
			const { scrollTop, scrollHeight, clientHeight } = el;
			setIsOverflowing(scrollHeight > clientHeight);
			setShowUpButton(scrollTop > 0);
			setShowDownButton(scrollTop < scrollHeight - clientHeight - 1);
		};
		checkScroll();
		if (!el) return;
		el.addEventListener("scroll", checkScroll);
		const stopObserving = observeResize(el, checkScroll);
		return () => {
			el.removeEventListener("scroll", checkScroll);
			stopObserving();
		};
	}, [isShowMore, items.length]);
	const scrollBy = (dir) => {
		const list = listRef.current;
		const rowHeight = list?.firstElementChild?.getBoundingClientRect().height || ITEM_HEIGHT;
		list?.scrollBy({
			top: dir * rowHeight,
			behavior: "smooth"
		});
	};
	const total = items.filter((it) => !hiddenKeys?.has(it.key) && !it.missing).reduce((sum, it) => sum + it.value, 0);
	const itemsToDisplay = isShowMore && !showAll ? items.slice(0, 6) : items;
	const showScrollControls = isScrollable && isOverflowing;
	return /* @__PURE__ */ jsxs("div", {
		className: clsx(`${CHART_CLASS_PREFIX}-stacked-legend-container`, className),
		style: {
			width: containerWidth ? `${containerWidth}px` : "100%",
			...style
		},
		children: [
			showScrollControls && /* @__PURE__ */ jsxs("div", {
				className: `openui-stacked-legend-header`,
				children: [showTitle && /* @__PURE__ */ jsxs("div", {
					className: `openui-stacked-legend-header-title`,
					children: [items.length, " labels"]
				}), /* @__PURE__ */ jsxs("div", {
					className: `openui-stacked-legend-header-buttons`,
					children: [/* @__PURE__ */ jsx(IconButton, {
						className: `openui-stacked-legend-scroll-button`,
						onClick: () => scrollBy(-1),
						"aria-label": "Scroll legend up",
						icon: /* @__PURE__ */ jsx(ChevronUp, {}),
						variant: "secondary",
						size: "extra-small",
						disabled: !showUpButton
					}), /* @__PURE__ */ jsx(IconButton, {
						className: `openui-stacked-legend-scroll-button`,
						onClick: () => scrollBy(1),
						"aria-label": "Scroll legend down",
						icon: /* @__PURE__ */ jsx(ChevronDown, {}),
						variant: "secondary",
						size: "extra-small",
						disabled: !showDownButton
					})]
				})]
			}),
			/* @__PURE__ */ jsx("div", {
				ref: listRef,
				className: `${CHART_CLASS_PREFIX}-stacked-legend`,
				children: itemsToDisplay.map((item, index) => {
					const isHidden = hiddenKeys?.has(item.key);
					return /* @__PURE__ */ jsxs(React.Fragment, { children: [/* @__PURE__ */ jsxs("div", {
						className: clsx(`${CHART_CLASS_PREFIX}-stacked-legend__item`, { [`${CHART_CLASS_PREFIX}-stacked-legend__item--active`]: activeKey === item.key }),
						style: {
							opacity: isHidden ? .3 : 1,
							cursor: onItemToggle ? "pointer" : void 0
						},
						onMouseEnter: () => onItemHover?.(item.key),
						onMouseLeave: () => onItemHover?.(null),
						onClick: onItemToggle ? () => onItemToggle(item.key) : void 0,
						children: [/* @__PURE__ */ jsxs("div", {
							className: `${CHART_CLASS_PREFIX}-stacked-legend__item-label`,
							children: [/* @__PURE__ */ jsx("div", {
								className: `${CHART_CLASS_PREFIX}-stacked-legend__item-color-container`,
								children: /* @__PURE__ */ jsx("div", {
									className: `${CHART_CLASS_PREFIX}-stacked-legend__item-color`,
									style: { backgroundColor: item.color }
								})
							}), /* @__PURE__ */ jsx("div", {
								className: `${CHART_CLASS_PREFIX}-stacked-legend__item-label-text`,
								children: item.label
							})]
						}), /* @__PURE__ */ jsx("div", {
							className: `${CHART_CLASS_PREFIX}-stacked-legend__item-value`,
							children: formatStackedValue(item.value, total, format, item.missing)
						})]
					}), index !== itemsToDisplay.length - 1 && separator && /* @__PURE__ */ jsx(Separator, { className: `openui-stacked-legend-separator` })] }, item.key);
				})
			}),
			isShowMore && items.length > 6 && /* @__PURE__ */ jsx(Button, {
				variant: "secondary",
				size: "small",
				onClick: () => setShowAll((v) => !v),
				className: `openui-stacked-legend-show-more-button`,
				children: showAll ? "Show less" : "Show more"
			})
		]
	});
};
//#endregion
//#region src/components/Charts/shared/core/StackedLegend/StackedLegend.tsx
function StackedLegend(props) {
	if (props.items != null) {
		const { legendKey: _ignored, ...viewProps } = props;
		return /* @__PURE__ */ jsx(StackedLegendView, { ...viewProps });
	}
	const { legendKey, items: _items, ...rest } = props;
	return /* @__PURE__ */ jsx(ConnectedStackedLegend, {
		legendKey,
		...rest
	});
}
function ConnectedStackedLegend({ legendKey, ...rest }) {
	const store = useContext(LegendStoreContext);
	const key = useResolvedLegendKey(legendKey);
	const entry = useLegendEntry(key);
	if (!key || !entry) return null;
	return /* @__PURE__ */ jsx(StackedLegendView, {
		...rest,
		items: entry.items,
		activeKey: entry.activeKey,
		hiddenKeys: new Set(entry.hiddenKeys),
		format: rest.format ?? entry.format,
		onItemHover: (k) => store?.getState().setActive(key, k),
		onItemToggle: (k) => store?.getState().toggle(key, k)
	});
}
const CLASS$4 = `${CHART_CLASS_PREFIX}-chart-with-stacked-legend`;
const toCssSize = (value) => typeof value === "number" ? `${value}px` : value;
/**
* A polar chart with its built-in stacked legend — the `legendVariant="stacked"`
* layout of the Pie and Radial charts: chart and legend side by side (half the
* width each) from 400px up, the legend under the chart when narrower. Chart
* and legend share a local legend store, so hovering or toggling a legend row
* drives the chart and the reverse. `width`, `height` and `className` size and
* style the whole layout.
*/
function ChartWithStackedLegend({ children, width, height, className }) {
	const legendKey = useId();
	const ref = useRef(null);
	const { width: layoutWidth } = useContainerSize(ref, width);
	const isRow = layoutWidth >= 400;
	return /* @__PURE__ */ jsx(LegendStoreProvider, {
		legendKey,
		children: /* @__PURE__ */ jsxs("div", {
			ref,
			className: clsx(CLASS$4, isRow ? `${CLASS$4}--row` : `${CLASS$4}--column`, className),
			style: {
				width: toCssSize(width),
				height: toCssSize(height)
			},
			children: [/* @__PURE__ */ jsx("div", {
				className: `${CLASS$4}__chart`,
				children
			}), /* @__PURE__ */ jsx("div", {
				className: `${CLASS$4}__legend`,
				children: /* @__PURE__ */ jsx(StackedLegend, {
					format: "percentage",
					containerWidth: isRow ? void 0 : layoutWidth
				})
			})]
		})
	});
}
//#endregion
//#region src/components/Charts/hooks/core/useIndexedClickHandler.ts
/**
* The click handler shared by the single-element painters (pie / radial /
* funnel): map a clicked element's index back to its data item and forward it.
* No-ops when `onClick` is absent. (The heatmap's handler is 3-arg —
* row/column/key — and stays bespoke.)
*/
function useIndexedClickHandler(items, onClick) {
	return useCallback((index) => onClick?.(items[index], index), [onClick, items]);
}
//#endregion
//#region src/components/Charts/PieChart/parts/PieSlices.tsx
const PIE_HOVER_OFFSET = 8;
const TRACK_CLASS = `${CHART_CLASS_PREFIX}-pie-chart-track`;
function sliceOffset(startAngle, endAngle, distance) {
	if (endAngle - startAngle >= 2 * Math.PI - 1e-9) return {
		x: 0,
		y: 0
	};
	const mid = (startAngle + endAngle) / 2;
	return {
		x: Math.sin(mid) * distance,
		y: -Math.cos(mid) * distance
	};
}
function PieSlices({ arcs, arcGenerator, trackArcGenerator, hitArcGenerator, slices, hoveredIndex, entrance, staticRender, data, onMouseMove, onMouseLeave, onClick }) {
	const handleClick = useIndexedClickHandler(data, onClick);
	return /* @__PURE__ */ jsx("g", { children: arcs.map((arc, i) => {
		const slice = slices[i];
		if (!slice) return null;
		const pathD = arcGenerator(arc);
		if (!pathD) return null;
		const trackD = trackArcGenerator?.(arc) ?? void 0;
		if (staticRender) {
			const staticProps = {
				style: {
					...getSliceStyle(i, hoveredIndex),
					cursor: onClick ? "pointer" : void 0,
					transition: POLAR_HOVER_TRANSITION
				},
				onMouseMove: (e) => onMouseMove(e, i),
				onMouseLeave,
				onClick: () => handleClick(i)
			};
			return /* @__PURE__ */ jsxs(React.Fragment, { children: [trackD && /* @__PURE__ */ jsx("path", {
				d: trackD,
				className: TRACK_CLASS,
				...staticProps
			}), /* @__PURE__ */ jsx("path", {
				d: pathD,
				fill: slice.color,
				...staticProps
			})] }, slice.label);
		}
		return /* @__PURE__ */ jsx(Slice$1, {
			pathD,
			trackD,
			hitD: hitArcGenerator?.(arc) ?? pathD,
			color: slice.color,
			sliceStyle: getSliceStyle(i, hoveredIndex),
			hovered: hoveredIndex === i,
			offset: sliceOffset(arc.startAngle, arc.endAngle, PIE_HOVER_OFFSET),
			entrance,
			animationDelay: i * 50,
			clickable: !!onClick,
			onMouseMove: (e) => onMouseMove(e, i),
			onMouseLeave,
			onClick: () => handleClick(i)
		}, slice.label);
	}) });
}
/**
* One animated pie wedge. The hovered wedge GLIDES outward along its radial bisector via
* its own spring; every other wedge always springs back to home, so a legend toggle that
* shifts the positional `hovered` can never leave a wedge stuck popped-out. An invisible
* hitbox holds the base geometry under the cursor while the visible wedge moves; the
* spring's `translate` lives on a wrapper <g> so it composes with — rather than fights —
* the CSS entrance `scale` keyframe (which uses `forwards` and would otherwise override
* an inline transform on the same element). Mounted whenever not printing — the spring
* is hover feedback, independent of isAnimationActive; `entrance` only gates the
* keyframe class. The print path is a plain <path> in PieSlices (no spring).
*/
function Slice$1({ pathD, trackD, hitD, color, sliceStyle, hovered, offset, entrance, animationDelay, clickable, onMouseMove, onMouseLeave, onClick }) {
	const follow = useTranslate(springPresets.popOut);
	useIsomorphicLayoutEffect(() => {
		follow.to(hovered ? offset.x : 0, hovered ? offset.y : 0);
	}, [
		hovered,
		offset.x,
		offset.y
	]);
	const baseStyle = {
		...sliceStyle,
		transition: POLAR_HOVER_TRANSITION
	};
	const { className: entranceClass, animationDelay: entranceDelay } = entranceProps(entrance, `${CHART_CLASS_PREFIX}-pie-chart-slice--animated`, animationDelay);
	return /* @__PURE__ */ jsxs("g", { children: [/* @__PURE__ */ jsx("path", {
		d: hitD,
		fill: "transparent",
		style: {
			pointerEvents: "all",
			cursor: clickable ? "pointer" : void 0
		},
		onMouseMove,
		onMouseLeave,
		onClick
	}), /* @__PURE__ */ jsxs("g", {
		ref: follow.bind,
		style: { pointerEvents: "none" },
		children: [trackD && /* @__PURE__ */ jsx("path", {
			d: trackD,
			className: clsx(TRACK_CLASS, entranceClass),
			style: {
				...baseStyle,
				animationDelay: entranceDelay
			}
		}), /* @__PURE__ */ jsx("path", {
			d: pathD,
			fill: color,
			className: entranceClass || void 0,
			style: {
				...baseStyle,
				animationDelay: entranceDelay
			}
		})]
	})] });
}
//#endregion
//#region src/components/Charts/PieChart/PieChart.tsx
/** Where the colored band starts, as a share of the radius (the outer tenth). */
const DONUT_BAND_INNER = .9;
/** The center hole's radius, as a share of the band's inner radius. */
const DONUT_HOLE = .28;
/** Degrees between donut slices; `paddingAngle` sets the pie's only. */
const DONUT_PADDING_ANGLE = .5;
/**
* `legendVariant="stacked"` (the default) lays the chart out with its built-in stacked legend. The inline legend is
* used for `"default"`, and none when the chart publishes to an external
* legend (`legendKey`, or a surrounding `LegendStoreProvider`'s key).
*/
function PieChart(props) {
	const { legend = true, legendVariant = "stacked", legendKey, width, height, className } = props;
	const externalLegendKey = useResolvedLegendKey(legendKey);
	if (legend && legendVariant === "stacked" && externalLegendKey === void 0) return /* @__PURE__ */ jsx(ChartWithStackedLegend, {
		width,
		height,
		className,
		children: /* @__PURE__ */ jsx(PieChartImpl, {
			...props,
			width: void 0,
			height: void 0,
			className: void 0
		})
	});
	return /* @__PURE__ */ jsx(PieChartImpl, { ...props });
}
function PieChartImpl(props) {
	const { data: rawData, categoryKey, dataKey, customPalette, variant = "pie", appearance = "circular", format = "number", legend: showLegend = true, isAnimationActive = false, cornerRadius = 0, paddingAngle = 0, maxChartSize = 500, minChartSize = 150, height, width, fitLegendInHeight, className, onClick, legendKey } = props;
	const data = toChartData(rawData);
	const isSemiCircular = appearance === "semiCircular";
	const orch = useCategoricalChartOrchestrator({
		data,
		categoryKey,
		dataKey,
		themePaletteName: "pieChartPalette",
		customPalette,
		format,
		showLegend,
		isSemiCircular,
		maxChartSize,
		minChartSize,
		height,
		width,
		fitLegendInHeight,
		legendKey
	});
	const animate = useEffectiveAnimation(isAnimationActive);
	const isDonut = variant === "donut";
	const padAngle = isDonut ? DONUT_PADDING_ANGLE : paddingAngle;
	const outerRadius = orch.dimensions.chartSize * .45;
	const innerRadius = isDonut ? outerRadius * DONUT_BAND_INNER : 0;
	const holeRadius = innerRadius * DONUT_HOLE;
	const startAngle = isSemiCircular ? -Math.PI / 2 : 0;
	const endAngle = isSemiCircular ? Math.PI / 2 : 2 * Math.PI;
	const pieGenerator = useMemo(() => pie().value((d) => d.value).sort(null).startAngle(startAngle).endAngle(endAngle).padAngle(padAngle * Math.PI / 180), [
		startAngle,
		endAngle,
		padAngle
	]);
	const arcGenerator = useMemo(() => {
		const generator = arc().innerRadius(innerRadius).outerRadius(outerRadius).cornerRadius(cornerRadius);
		return isDonut ? generator.padRadius(outerRadius) : generator;
	}, [
		isDonut,
		innerRadius,
		outerRadius,
		cornerRadius
	]);
	const donutArcs = useMemo(() => {
		if (!isDonut) return void 0;
		const donutArc = (inner, outer) => arc().innerRadius(inner).outerRadius(outer).padRadius(outerRadius);
		return {
			track: donutArc(holeRadius, innerRadius).cornerRadius(cornerRadius),
			hit: donutArc(holeRadius, outerRadius)
		};
	}, [
		isDonut,
		holeRadius,
		innerRadius,
		outerRadius,
		cornerRadius
	]);
	const arcs = useMemo(() => pieGenerator(orch.data.visibleSlices), [pieGenerator, orch.data.visibleSlices]);
	const exportData = useExportChartData({
		type: "pie",
		data: orch.data.sortedData,
		categoryKey: orch.data.catKey,
		dataKeys: [orch.data.valKey],
		colors: orch.data.slices.map((s) => s.color),
		legend: showLegend
	});
	return /* @__PURE__ */ jsx(ChartShell, {
		containerRef: orch.refs.containerRef,
		classPrefix: `${CHART_CLASS_PREFIX}-pie-chart`,
		className,
		style: orch.style.containerStyle,
		isEmpty: orch.isEmpty,
		exportData,
		children: () => /* @__PURE__ */ jsxs(Fragment$1, { children: [
			/* @__PURE__ */ jsx("div", {
				className: `${CHART_CLASS_PREFIX}-pie-chart-svg-wrapper`,
				children: /* @__PURE__ */ jsx("svg", {
					width: orch.dimensions.svgWidth,
					height: orch.dimensions.svgHeight,
					viewBox: `0 0 ${orch.dimensions.svgWidth} ${orch.dimensions.svgHeight}`,
					role: "img",
					"aria-label": "Pie chart",
					children: /* @__PURE__ */ jsx("g", {
						transform: `translate(${orch.dimensions.centerX}, ${orch.dimensions.centerY})`,
						children: /* @__PURE__ */ jsx(PieSlices, {
							arcs,
							arcGenerator,
							trackArcGenerator: donutArcs?.track,
							hitArcGenerator: donutArcs?.hit,
							slices: orch.data.visibleSlices,
							hoveredIndex: orch.hover.hoveredIndex,
							entrance: animate,
							staticRender: orch.isPrinting,
							data: orch.data.visibleRows,
							onMouseMove: orch.hover.handleMouseMove,
							onMouseLeave: orch.hover.handleMouseLeave,
							onClick
						})
					})
				})
			}),
			showLegend && !orch.usesRemoteLegend && /* @__PURE__ */ jsx(DefaultLegend, {
				ref: orch.refs.legendRef,
				items: orch.data.legendItems,
				containerWidth: orch.dimensions.containerWidth,
				isExpanded: orch.legend.isLegendExpanded,
				setIsExpanded: orch.legend.setIsLegendExpanded,
				onItemClick: orch.data.toggleSlice,
				hiddenSeries: orch.data.hiddenSlices
			}),
			orch.tooltip.tooltipPayload && orch.hover.mousePos && /* @__PURE__ */ jsx(ChartTooltip, {
				label: orch.tooltip.tooltipPayload.label,
				items: orch.tooltip.tooltipPayload.items,
				viewportPosition: orch.hover.mousePos
			})
		] })
	});
}
//#endregion
//#region src/components/Charts/RadialChart/parts/RadialBars.tsx
function RadialBars({ slices, maxValue, maxRadius, minRadius, startAngle, endAngle, cornerRadius, barGap, hoveredIndex, animate, data, onMouseMove, onMouseLeave, onClick }) {
	const handleClick = useIndexedClickHandler(data, onClick);
	const totalSweep = endAngle - startAngle;
	const barThickness = (maxRadius - minRadius) / slices.length;
	return /* @__PURE__ */ jsx("g", { children: useMemo(() => slices.map((slice, i) => {
		const barInner = minRadius + i * barThickness + barGap;
		const barOuter = minRadius + (i + 1) * barThickness;
		const sweepAngle = maxValue > 0 ? slice.value / maxValue * totalSweep : 0;
		return {
			path: arc().innerRadius(barInner).outerRadius(barOuter).startAngle(startAngle).endAngle(startAngle + sweepAngle).cornerRadius(cornerRadius)(null),
			color: slice.color,
			label: slice.label
		};
	}), [
		slices,
		maxValue,
		minRadius,
		startAngle,
		totalSweep,
		cornerRadius,
		barGap,
		barThickness
	]).map((bar, i) => {
		const { className, animationDelay } = entranceProps(animate, `${CHART_CLASS_PREFIX}-radial-chart-bar--animated`, i * 60);
		return /* @__PURE__ */ jsx("path", {
			d: bar.path,
			fill: bar.color,
			className: className || void 0,
			style: {
				...getSliceStyle(i, hoveredIndex),
				cursor: onClick ? "pointer" : void 0,
				animationDelay,
				transition: POLAR_HOVER_TRANSITION
			},
			onMouseMove: (e) => onMouseMove(e, i),
			onMouseLeave,
			onClick: () => handleClick(i)
		}, bar.label);
	}) });
}
//#endregion
//#region src/components/Charts/RadialChart/parts/RadialGrid.tsx
function RadialGrid({ maxRadius, minRadius, gridLevels = 5, startAngle, endAngle }) {
	const isSemiCircular = endAngle - startAngle < 2 * Math.PI;
	return /* @__PURE__ */ jsx("g", {
		className: `${CHART_CLASS_PREFIX}-radial-chart-grid`,
		children: Array.from({ length: gridLevels }, (_, i) => {
			const fraction = (i + 1) / gridLevels;
			const r = minRadius + (maxRadius - minRadius) * fraction;
			if (isSemiCircular) {
				const x1 = r * Math.cos(startAngle - Math.PI / 2);
				const y1 = r * Math.sin(startAngle - Math.PI / 2);
				const x2 = r * Math.cos(endAngle - Math.PI / 2);
				const y2 = r * Math.sin(endAngle - Math.PI / 2);
				return /* @__PURE__ */ jsx("path", {
					d: `M ${x1} ${y1} A ${r} ${r} 0 ${endAngle - startAngle > Math.PI ? 1 : 0} 1 ${x2} ${y2}`,
					fill: "none",
					className: `${CHART_CLASS_PREFIX}-radial-chart-grid-circle`
				}, i);
			}
			return /* @__PURE__ */ jsx("circle", {
				cx: 0,
				cy: 0,
				r,
				fill: "none",
				className: `${CHART_CLASS_PREFIX}-radial-chart-grid-circle`
			}, i);
		})
	});
}
//#endregion
//#region src/components/Charts/RadialChart/RadialChart.tsx
const BAR_GAP = 2;
/**
* `legendVariant="stacked"` (the default) lays the chart out with its built-in stacked legend. The inline legend is
* used for `"default"`, and none when the chart publishes to an external
* legend (`legendKey`, or a surrounding `LegendStoreProvider`'s key).
*/
function RadialChart(props) {
	const { legend = true, legendVariant = "stacked", legendKey, width, height, className } = props;
	const externalLegendKey = useResolvedLegendKey(legendKey);
	if (legend && legendVariant === "stacked" && externalLegendKey === void 0) return /* @__PURE__ */ jsx(ChartWithStackedLegend, {
		width,
		height,
		className,
		children: /* @__PURE__ */ jsx(RadialChartImpl, {
			...props,
			width: void 0,
			height: void 0,
			className: void 0
		})
	});
	return /* @__PURE__ */ jsx(RadialChartImpl, { ...props });
}
function RadialChartImpl(props) {
	const { data: rawData, categoryKey, dataKey, customPalette, variant = "circular", format = "number", legend: showLegend = true, grid: showGrid = false, isAnimationActive = false, cornerRadius = 10, maxChartSize = 500, minChartSize = 150, height, width, fitLegendInHeight, className, onClick, legendKey } = props;
	const data = toChartData(rawData);
	const isSemiCircular = variant === "semiCircular";
	const orch = useCategoricalChartOrchestrator({
		data,
		categoryKey,
		dataKey,
		themePaletteName: "radialChartPalette",
		customPalette,
		format,
		showLegend,
		isSemiCircular,
		maxChartSize,
		minChartSize,
		height,
		width,
		fitLegendInHeight,
		legendKey
	});
	const animate = useEffectiveAnimation(isAnimationActive);
	const maxRadius = orch.dimensions.chartSize * .45;
	const minRadius = maxRadius * .25;
	const startAngle = isSemiCircular ? -Math.PI / 2 : 0;
	const endAngle = isSemiCircular ? Math.PI / 2 : 2 * Math.PI;
	const maxValue = useMemo(() => Math.max(...orch.data.visibleSlices.map((s) => s.value), 0), [orch.data.visibleSlices]);
	const exportData = useExportChartData({
		type: "pie",
		data: orch.data.sortedData,
		categoryKey: orch.data.catKey,
		dataKeys: [orch.data.valKey],
		colors: orch.data.slices.map((s) => s.color),
		legend: showLegend
	});
	return /* @__PURE__ */ jsx(ChartShell, {
		containerRef: orch.refs.containerRef,
		classPrefix: `${CHART_CLASS_PREFIX}-radial-chart`,
		className,
		style: orch.style.containerStyle,
		isEmpty: orch.isEmpty,
		exportData,
		children: () => /* @__PURE__ */ jsxs(Fragment$1, { children: [
			/* @__PURE__ */ jsx("div", {
				className: `${CHART_CLASS_PREFIX}-radial-chart-svg-wrapper`,
				children: /* @__PURE__ */ jsx("svg", {
					width: orch.dimensions.svgWidth,
					height: orch.dimensions.svgHeight,
					viewBox: `0 0 ${orch.dimensions.svgWidth} ${orch.dimensions.svgHeight}`,
					role: "img",
					"aria-label": "Radial chart",
					children: /* @__PURE__ */ jsxs("g", {
						transform: `translate(${orch.dimensions.centerX}, ${orch.dimensions.centerY})`,
						children: [showGrid && /* @__PURE__ */ jsx(RadialGrid, {
							maxRadius,
							minRadius,
							startAngle,
							endAngle
						}), /* @__PURE__ */ jsx(RadialBars, {
							slices: orch.data.visibleSlices,
							maxValue,
							maxRadius,
							minRadius,
							startAngle,
							endAngle,
							cornerRadius,
							barGap: BAR_GAP,
							hoveredIndex: orch.hover.hoveredIndex,
							animate,
							data: orch.data.visibleRows,
							onMouseMove: orch.hover.handleMouseMove,
							onMouseLeave: orch.hover.handleMouseLeave,
							onClick
						})]
					})
				})
			}),
			showLegend && !orch.usesRemoteLegend && /* @__PURE__ */ jsx(DefaultLegend, {
				ref: orch.refs.legendRef,
				items: orch.data.legendItems,
				containerWidth: orch.dimensions.containerWidth,
				isExpanded: orch.legend.isLegendExpanded,
				setIsExpanded: orch.legend.setIsLegendExpanded,
				onItemClick: orch.data.toggleSlice,
				hiddenSeries: orch.data.hiddenSlices
			}),
			orch.tooltip.tooltipPayload && orch.hover.mousePos && /* @__PURE__ */ jsx(ChartTooltip, {
				label: orch.tooltip.tooltipPayload.label,
				items: orch.tooltip.tooltipPayload.items,
				viewportPosition: orch.hover.mousePos
			})
		] })
	});
}
//#endregion
//#region src/components/Charts/utils/radarLabelLayout.ts
/**
* Pure layout math for radar axis labels.
*
* Labels render as native SVG text inside the radar's square svg, but the svg
* has `overflow: visible` (radarChart.scss) and each label's truncation budget
* is computed against the CONTAINER width — the horizontal slack between the
* square chart and the container edges is paintable label room. The svg is
* flex-centered in the container (chartBase.scss `centered-container` /
* `centered-svg-wrapper` mixins — a TS↔SCSS contract: if that centering ever
* changes, `svgLeft` below must change with it), so the offset is closed-form:
* no getBoundingClientRect, no portals.
*
* Vertical room is NOT borrowed from the container (the legend sits directly
* below in a non-clipping column): `radarLabelPadding` adapts so a one-line
* top/bottom label always fits inside the svg, and axes near vertical
* (|sin| ≥ 0.7) are capped to one line.
*/
/** Budget inset from the container edges (absorbs measureText letter-spacing slop). */
const EDGE_MARGIN = 4;
const MAX_LABEL_PADDING = 16;
const MIN_LABEL_PADDING = 6;
/**
* Gap between the outer ring and the label anchor. 16px when the svg has
* vertical room to spare; shrinks (floor 6) so `maxRadius + padding +
* lineHeight <= chartSize/2` keeps one-line top/bottom labels inside the svg.
*/
function radarLabelPadding(chartSize, lineHeight) {
	return Math.min(MAX_LABEL_PADDING, Math.max(MIN_LABEL_PADDING, .15 * chartSize - lineHeight));
}
function radarLabelLayout(index, numAxes, geom) {
	const { chartSize, maxRadius, lineHeight } = geom;
	const containerWidth = Math.max(geom.containerWidth, chartSize);
	const angle = radarAxisAngle(index, numAxes);
	const cos = Math.cos(angle);
	const sin = Math.sin(angle);
	const r = maxRadius + radarLabelPadding(chartSize, lineHeight);
	const x = r * cos;
	const y = r * sin;
	const hAlign = radarLabelAnchor(angle);
	let vAlign = "middle";
	if (sin < -.3) vAlign = "bottom";
	else if (sin > .3) vAlign = "top";
	const maxLines = Math.abs(sin) >= .7 ? 1 : 2;
	const anchorX = (containerWidth - chartSize) / 2 + chartSize / 2 + x;
	let maxWidth;
	if (hAlign === "start") maxWidth = containerWidth - anchorX - EDGE_MARGIN;
	else if (hAlign === "end") maxWidth = anchorX - EDGE_MARGIN;
	else maxWidth = 2 * (Math.min(anchorX, containerWidth - anchorX) - EDGE_MARGIN);
	return {
		x,
		y,
		hAlign,
		vAlign,
		maxWidth: Math.max(0, maxWidth),
		maxLines
	};
}
//#endregion
//#region src/components/Charts/RadarChart/parts/RadarAxisLabels.tsx
const BASELINE = {
	top: "hanging",
	middle: "middle",
	bottom: "auto"
};
const stop = (e) => e.stopPropagation();
/**
* Category labels as native SVG text (multi-line via tspans, measured-trim
* ellipsis — the XAxis pattern). Budgets come from radarLabelLayout and are
* container-relative: the svg has overflow:visible (radarChart.scss), so
* labels legitimately paint outside the square chart, bounded by the
* container edges. Pre-hydration the measuring ctx is a zero-width stub, so
* everything "fits": full labels render server-side and one post-hydration
* re-render applies real truncation.
*/
function RadarAxisLabels({ data, catKey, numAxes, maxRadius, chartSize, containerWidth }) {
	const ctx = useCanvasContextForLabelSize();
	const lineHeight = parseLineHeight(ctx.font);
	return /* @__PURE__ */ jsx("g", {
		className: `${CHART_CLASS_PREFIX}-radar-chart-axis-labels`,
		children: data.map((row, i) => {
			const label = String(row[catKey]);
			const layout = radarLabelLayout(i, numAxes, {
				chartSize,
				maxRadius,
				containerWidth,
				lineHeight
			});
			if (layout.maxWidth < 12) return null;
			const lines = layout.maxLines === 1 ? [truncateToWidth(ctx, label, layout.maxWidth)] : wrapLabelLines(ctx, label, layout.maxWidth, layout.maxLines);
			const truncated = lines.some((line) => line.endsWith("…"));
			const firstDy = layout.vAlign === "top" ? 0 : layout.vAlign === "bottom" ? -(lines.length - 1) * lineHeight : -(lines.length - 1) / 2 * lineHeight;
			const text = /* @__PURE__ */ jsx("text", {
				x: layout.x,
				y: layout.y,
				textAnchor: layout.hAlign,
				dominantBaseline: BASELINE[layout.vAlign],
				className: `${CHART_CLASS_PREFIX}-radar-chart-axis-label`,
				"aria-label": truncated ? label : void 0,
				children: lines.map((line, li) => /* @__PURE__ */ jsx("tspan", {
					x: layout.x,
					dy: li === 0 ? firstDy : lineHeight,
					children: line
				}, li))
			});
			if (!truncated) return /* @__PURE__ */ jsx("g", { children: text }, `${label}-${i}`);
			const blockWidth = Math.max(...lines.map((line) => ctx.measureText(line).width));
			const blockHeight = lines.length * lineHeight;
			return /* @__PURE__ */ jsx(LabelTooltip, {
				content: label,
				disabled: false,
				children: /* @__PURE__ */ jsxs("g", {
					onMouseMove: stop,
					onTouchMove: stop,
					children: [/* @__PURE__ */ jsx("rect", {
						x: layout.hAlign === "start" ? layout.x : layout.hAlign === "end" ? layout.x - blockWidth : layout.x - blockWidth / 2,
						y: layout.vAlign === "top" ? layout.y : layout.vAlign === "bottom" ? layout.y - blockHeight : layout.y - blockHeight / 2,
						width: blockWidth,
						height: blockHeight,
						fill: "transparent"
					}), text]
				})
			}, `${label}-${i}`);
		})
	});
}
//#endregion
//#region src/components/Charts/RadarChart/parts/RadarGrid.tsx
function buildPolygonPoints(radius, numAxes) {
	return Array.from({ length: numAxes }, (_, i) => {
		const angle = radarAxisAngle(i, numAxes);
		return `${radius * Math.cos(angle)},${radius * Math.sin(angle)}`;
	}).join(" ");
}
function RadarGrid({ maxRadius, gridLevels, gridShape, numAxes }) {
	const levels = Array.from({ length: gridLevels }, (_, i) => (i + 1) / gridLevels * maxRadius);
	return /* @__PURE__ */ jsxs("g", {
		className: `${CHART_CLASS_PREFIX}-radar-chart-grid`,
		children: [levels.map((r) => gridShape === "circle" ? /* @__PURE__ */ jsx("circle", {
			cx: 0,
			cy: 0,
			r,
			className: `${CHART_CLASS_PREFIX}-radar-chart-grid-ring`,
			fill: "none"
		}, r) : /* @__PURE__ */ jsx("polygon", {
			points: buildPolygonPoints(r, numAxes),
			className: `${CHART_CLASS_PREFIX}-radar-chart-grid-ring`,
			fill: "none"
		}, r)), Array.from({ length: numAxes }, (_, i) => {
			const angle = radarAxisAngle(i, numAxes);
			return /* @__PURE__ */ jsx("line", {
				x1: 0,
				y1: 0,
				x2: maxRadius * Math.cos(angle),
				y2: maxRadius * Math.sin(angle),
				className: `${CHART_CLASS_PREFIX}-radar-chart-grid-spoke`
			}, i);
		})]
	});
}
//#endregion
//#region src/components/Charts/RadarChart/parts/RadarSeries.tsx
/** One vertex per axis; `null` where the value is missing (no point there). */
function computeVertices(data, key, numAxes, radialScale) {
	return data.map((row, i) => {
		const value = toChartNumber(row[key]);
		if (value === null) return null;
		const angle = radarAxisAngle(i, numAxes);
		const r = radialScale(value);
		return {
			x: r * Math.cos(angle),
			y: r * Math.sin(angle)
		};
	});
}
const toPoints = (vs) => vs.map((v) => `${v.x},${v.y}`).join(" ");
function RadarSeries({ data, dataKeys, catKey: _catKey, radialScale, numAxes, colorMap, fillOpacity, showDots, dotRadius, hoveredIndex, animate }) {
	const series = dataKeys.map((key) => ({
		key,
		color: colorMap[key] ?? "#000",
		vertices: computeVertices(data, key, numAxes, radialScale)
	}));
	return /* @__PURE__ */ jsxs("g", {
		className: `${CHART_CLASS_PREFIX}-radar-chart-series`,
		children: [series.map(({ key, color, vertices }, seriesIdx) => {
			const runs = radarPresentRuns(vertices.map((v) => v !== null));
			const runVertices = (runs ?? []).map((run) => run.map((i) => vertices[i]));
			const points = runs === null ? toPoints(vertices) : "";
			const { className: animationClass, animationDelay } = entranceProps(animate, `${CHART_CLASS_PREFIX}-radar-chart-polygon--animated`, seriesIdx * 80);
			return /* @__PURE__ */ jsxs("g", { children: [runs === null ? /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx("polygon", {
				points,
				fill: color,
				fillOpacity,
				className: `${CHART_CLASS_PREFIX}-radar-chart-polygon-area ${animationClass}`,
				style: { animationDelay }
			}), /* @__PURE__ */ jsx("polygon", {
				points,
				className: `${CHART_CLASS_PREFIX}-radar-chart-polygon-stroke ${animationClass}`,
				stroke: color,
				style: { animationDelay }
			})] }) : runVertices.map((run, r) => run.length === 1 ? showDots ? null : /* @__PURE__ */ jsx("circle", {
				cx: run[0].x,
				cy: run[0].y,
				r: dotRadius,
				fill: color,
				className: `${CHART_CLASS_PREFIX}-radar-chart-dot`
			}, r) : /* @__PURE__ */ jsxs("g", { children: [/* @__PURE__ */ jsx("polygon", {
				points: toPoints([{
					x: 0,
					y: 0
				}, ...run]),
				fill: color,
				fillOpacity,
				className: `${CHART_CLASS_PREFIX}-radar-chart-polygon-area ${animationClass}`,
				style: { animationDelay }
			}), /* @__PURE__ */ jsx("polyline", {
				points: toPoints(run),
				className: `${CHART_CLASS_PREFIX}-radar-chart-polygon-stroke ${animationClass}`,
				stroke: color,
				style: { animationDelay }
			})] }, r)), showDots && vertices.map((v, i) => {
				if (!v) return null;
				const isHoveredAxis = hoveredIndex === i;
				const r = isHoveredAxis ? dotRadius * 1.5 : dotRadius;
				const opacity = hoveredIndex !== null && !isHoveredAxis ? .3 : 1;
				return /* @__PURE__ */ jsx("circle", {
					cx: v.x,
					cy: v.y,
					r,
					fill: color,
					className: `openui-radar-chart-dot`,
					style: { opacity }
				}, i);
			})] }, key);
		}), !showDots && /* @__PURE__ */ jsx("g", {
			className: `openui-radar-chart-active-dots`,
			children: series.map(({ key, color, vertices }) => {
				const v = hoveredIndex !== null ? vertices[hoveredIndex] : void 0;
				return /* @__PURE__ */ jsxs(FadeFollower, {
					x: v?.x ?? 0,
					y: v?.y ?? 0,
					visible: !!v,
					children: [/* @__PURE__ */ jsx("circle", {
						r: 4,
						className: `openui-radar-chart-active-dot-outer`
					}), /* @__PURE__ */ jsx("circle", {
						r: 2,
						fill: color,
						className: `openui-radar-chart-active-dot-inner`
					})]
				}, key);
			})
		})]
	});
}
//#endregion
//#region src/components/Charts/RadarChart/RadarChart.tsx
function RadarChart(props) {
	const { data: rawData, categoryKey, customPalette, gridShape = "polygon", gridLevels = 5, grid: showGrid = true, legend: showLegend = true, icons, isAnimationActive = false, variant = "line", areaOpacity = .2, showDots = false, dotRadius = 4, fillOpacity, maxChartSize = 500, minChartSize = 150, height, width, fitLegendInHeight, className, onClick } = props;
	const data = toChartData(rawData);
	const orch = useRadarChartOrchestrator({
		data,
		categoryKey,
		themePaletteName: "radarChartPalette",
		customPalette,
		icons,
		showLegend,
		maxChartSize,
		minChartSize,
		height,
		width,
		fitLegendInHeight,
		onClick
	});
	const animate = useEffectiveAnimation(isAnimationActive);
	const numAxes = data.length;
	const findIndex = useCallback((mouseX, mouseY) => {
		if (numAxes === 0) return -1;
		let angle = Math.atan2(mouseY, mouseX) + Math.PI / 2;
		if (angle < 0) angle += 2 * Math.PI;
		return Math.round(angle / (2 * Math.PI / numAxes)) % numAxes;
	}, [numAxes]);
	const { createMouseHandlers } = orch.hover;
	const mouseHandlers = useMemo(() => createMouseHandlers(findIndex), [createMouseHandlers, findIndex]);
	return /* @__PURE__ */ jsx(ChartShell, {
		containerRef: orch.refs.containerRef,
		classPrefix: `${CHART_CLASS_PREFIX}-radar-chart`,
		className,
		style: orch.style.containerStyle,
		isEmpty: orch.isEmpty,
		children: () => /* @__PURE__ */ jsxs(Fragment$1, { children: [
			/* @__PURE__ */ jsx("div", {
				className: `${CHART_CLASS_PREFIX}-radar-chart-svg-wrapper`,
				children: /* @__PURE__ */ jsx("svg", {
					width: orch.dimensions.svgWidth,
					height: orch.dimensions.svgHeight,
					viewBox: `0 0 ${orch.dimensions.svgWidth} ${orch.dimensions.svgHeight}`,
					role: "img",
					"aria-label": "Radar chart",
					children: /* @__PURE__ */ jsxs("g", {
						transform: `translate(${orch.dimensions.centerX}, ${orch.dimensions.centerY})`,
						onMouseMove: mouseHandlers.handleMouseMove,
						onMouseLeave: mouseHandlers.handleMouseLeave,
						onTouchMove: mouseHandlers.handleTouchMove,
						onTouchEnd: mouseHandlers.handleTouchEnd,
						onClick: mouseHandlers.handleClick,
						children: [
							showGrid && /* @__PURE__ */ jsx(RadarGrid, {
								maxRadius: orch.dimensions.maxRadius,
								gridLevels,
								gridShape,
								numAxes
							}),
							/* @__PURE__ */ jsx(RadarSeries, {
								data,
								dataKeys: orch.data.dataKeys,
								catKey: orch.data.catKey,
								radialScale: orch.dimensions.radialScale,
								numAxes,
								colorMap: orch.data.colorMap,
								fillOpacity: fillOpacity ?? (variant === "area" ? areaOpacity : 0),
								showDots,
								dotRadius,
								hoveredIndex: orch.hover.hoveredIndex,
								animate
							}),
							/* @__PURE__ */ jsx(RadarAxisLabels, {
								data,
								catKey: orch.data.catKey,
								numAxes,
								maxRadius: orch.dimensions.maxRadius,
								chartSize: orch.dimensions.chartSize,
								containerWidth: orch.dimensions.containerWidth
							})
						]
					})
				})
			}),
			showLegend && /* @__PURE__ */ jsx(DefaultLegend, {
				ref: orch.refs.legendRef,
				items: orch.legend.legendItems,
				containerWidth: orch.dimensions.containerWidth,
				isExpanded: orch.legend.isLegendExpanded,
				setIsExpanded: orch.legend.setIsLegendExpanded,
				onItemClick: orch.legend.toggleSeries,
				hiddenSeries: orch.legend.hiddenSeries
			}),
			orch.tooltip.tooltipPayload && orch.hover.mousePos && /* @__PURE__ */ jsx(ChartTooltip, {
				label: orch.tooltip.tooltipPayload.label,
				items: orch.tooltip.tooltipPayload.items,
				viewportPosition: orch.hover.mousePos
			})
		] })
	});
}
//#endregion
//#region src/components/Charts/ScatterChart/parts/ScatterDots.tsx
const ScatterDots = ({ datasets, xScale, yScale, colorMap, dotRadius, hoveredPoint, animate }) => {
	return /* @__PURE__ */ jsx("g", {
		className: `${CHART_CLASS_PREFIX}-scatter-chart-dots`,
		children: datasets.map(({ dataset: ds, originalIndex }) => {
			const color = colorMap[ds.name] ?? "#000";
			const isHoveredDataset = hoveredPoint?.datasetName === ds.name;
			const hasHover = hoveredPoint !== null;
			return /* @__PURE__ */ jsx("g", { children: ds.data.map((pt, ptIdx) => {
				const r = isHoveredDataset && hoveredPoint?.pointIndex === ptIdx ? dotRadius * 1.5 : dotRadius;
				const dim = hasHover && !isHoveredDataset ? .3 : 1;
				const { className, animationDelay } = entranceProps(animate, `${CHART_CLASS_PREFIX}-scatter-chart-dot--animated`, originalIndex * 80);
				return /* @__PURE__ */ jsx("circle", {
					cx: xScale(pt.x),
					cy: yScale(pt.y),
					r,
					fill: color,
					className: `${CHART_CLASS_PREFIX}-scatter-chart-dot ${className}`,
					style: {
						fillOpacity: dim,
						strokeOpacity: dim,
						animationDelay
					}
				}, ptIdx);
			}) }, ds.name);
		})
	});
};
//#endregion
//#region src/components/Charts/ScatterChart/utils/scatterChartUtils.ts
/** Points with both x and y as numbers; the rest are left out. */
function toPlottableScatterData(data, xKey, yKey) {
	const pointIndexes = [];
	return {
		data: data.map((dataset) => {
			const indexes = [];
			const points = [];
			dataset.data.forEach((point, index) => {
				const x = toChartNumber(point[xKey]);
				const y = toChartNumber(point[yKey]);
				if (x === null || y === null) return;
				indexes.push(index);
				points.push(point.x === x && point.y === y ? point : {
					...point,
					x,
					y
				});
			});
			pointIndexes.push(indexes);
			return {
				...dataset,
				data: points
			};
		}),
		pointIndexes
	};
}
/**
* Extracts dataset names from scatter chart data
* @param data - The scatter chart data (array of datasets)
* @returns Array of dataset names
*/
const getScatterDatasets = (data) => {
	if (!data || !Array.isArray(data)) return [];
	return data.map((dataset) => dataset.name);
};
/**
* Flattens scatter datasets into one list of points
* @param data - The scatter chart data (array of datasets)
* @param datasets - Array of dataset names to include
* @param colors - Array of colors for datasets
* @returns Flattened array of all points with color and dataset info
*/
const transformScatterData = (data, datasets, colors) => {
	if (!data || !Array.isArray(data) || data.length === 0) return [];
	const datasetColors = {};
	datasets.forEach((ds, i) => {
		datasetColors[ds] = colors[i] ?? "transparent";
	});
	const transformedPoints = [];
	data.forEach((dataset) => {
		const color = datasetColors[dataset.name] || "transparent";
		dataset.data.forEach((point) => {
			transformedPoints.push({
				...point,
				x: Number(point.x),
				y: Number(point.y),
				z: point["z"] ? Number(point["z"]) : void 0,
				color,
				dataset: dataset.name
			});
		});
	});
	return transformedPoints;
};
/**
* Calculates the domain for scatter chart axes
* @param data - The scatter chart data (array of datasets)
* @param axis - Which axis ('x' or 'y')
* @returns Domain array [min, max] with padding
*/
const calculateScatterDomain = (data, axis) => {
	if (!data || !Array.isArray(data) || !data.length) return [0, 100];
	const values = data.flatMap((dataset) => dataset.data).map((point) => Number(point[axis])).filter((val) => !isNaN(val));
	if (!values.length) return [0, 100];
	const min = Math.min(...values);
	const max = Math.max(...values);
	const padding = (max - min) * .1;
	return [Math.max(0, min - padding), max + padding];
};
/**
* Formats scatter chart data for tooltip display
* @param dataKey - The data key being displayed
* @param value - The value to format
* @param unit - Optional unit to append
* @returns Formatted string
*/
const formatScatterTooltipValue = (value, unit) => {
	const formattedValue = typeof value === "number" ? value.toLocaleString() : value;
	return unit ? `${formattedValue} ${unit}` : formattedValue;
};
//#endregion
//#region src/components/Charts/ScatterChart/ScatterChart.tsx
function ScatterChart(props) {
	const { data: rawData, xAxisDataKey = "x", yAxisDataKey = "y", customPalette, grid: showGrid = true, verticalGrid: showVerticalGrid = true, legend: showLegend = true, showYAxis = true, xAxisLabel, yAxisLabel, isAnimationActive = false, dotRadius = 4, className, height, width, fitLegendInHeight, onClick } = props;
	const data = toChartData(rawData);
	const points = useMemo(() => toPlottableScatterData(data, xAxisDataKey, yAxisDataKey), [
		data,
		xAxisDataKey,
		yAxisDataKey
	]);
	const handlePointClick = useMemo(() => onClick && ((point, datasetName, datasetIndex, pointIndex) => onClick(point, datasetName, datasetIndex, points.pointIndexes[datasetIndex]?.[pointIndex] ?? pointIndex)), [onClick, points]);
	const orch = useScatterChartOrchestrator({
		data: points.data,
		themePaletteName: "defaultChartPalette",
		customPalette,
		showLegend,
		showYAxis,
		height,
		width,
		fitLegendInHeight,
		xAxisLabel: typeof xAxisLabel === "string" ? xAxisLabel : void 0,
		yAxisLabel: typeof yAxisLabel === "string" ? yAxisLabel : void 0,
		onClick: handlePointClick
	});
	const animate = useEffectiveAnimation(isAnimationActive);
	const { dimensions: { effectiveYAxisWidth, chartAreaWidth, chartInnerHeight, totalSvgWidth, totalSvgHeight, xAxisHeight, CHART_MARGIN_TOP: marginTop }, scales: { xScale, yScale } } = orch;
	return /* @__PURE__ */ jsx(ChartShell, {
		containerRef: orch.refs.containerRef,
		classPrefix: `${CHART_CLASS_PREFIX}-scatter-chart`,
		className,
		style: orch.style.containerStyle,
		isEmpty: orch.isEmpty,
		children: () => /* @__PURE__ */ jsxs(Fragment$1, { children: [
			/* @__PURE__ */ jsxs("svg", {
				width: totalSvgWidth,
				height: totalSvgHeight,
				style: { overflow: "visible" },
				role: "img",
				"aria-label": "Scatter chart",
				children: [
					showYAxis && /* @__PURE__ */ jsx("g", {
						transform: `translate(0, ${marginTop})`,
						children: /* @__PURE__ */ jsx(YAxis, {
							scale: yScale,
							width: effectiveYAxisWidth,
							chartHeight: chartInnerHeight,
							className: `openui-scatter-chart-y-axis`,
							tickClassName: `openui-scatter-chart-y-tick`
						})
					}),
					/* @__PURE__ */ jsxs("g", {
						transform: `translate(${effectiveYAxisWidth}, ${marginTop})`,
						onMouseMove: orch.hover.handleMouseMove,
						onMouseLeave: orch.hover.handleMouseLeave,
						onTouchMove: orch.hover.handleTouchMove,
						onTouchEnd: orch.hover.handleTouchEnd,
						onClick: orch.hover.handleClick,
						children: [
							/* @__PURE__ */ jsx("rect", {
								width: chartAreaWidth,
								height: chartInnerHeight,
								fill: "transparent"
							}),
							showGrid && /* @__PURE__ */ jsx(Grid, {
								yScale,
								chartWidth: chartAreaWidth,
								chartHeight: chartInnerHeight,
								className: `openui-scatter-chart-grid`
							}),
							showVerticalGrid && /* @__PURE__ */ jsx(VerticalGrid, {
								ticks: orch.xTicks,
								chartHeight: chartInnerHeight,
								className: `openui-scatter-chart-grid-vertical`
							}),
							/* @__PURE__ */ jsx(ScatterDots, {
								datasets: orch.data.visibleDatasets,
								xScale,
								yScale,
								colorMap: orch.data.colorMap,
								dotRadius,
								hoveredPoint: orch.hover.hoveredPoint,
								animate
							})
						]
					}),
					/* @__PURE__ */ jsx("g", {
						transform: `translate(${effectiveYAxisWidth}, ${chartInnerHeight + marginTop})`,
						children: /* @__PURE__ */ jsx(NumericXAxis, {
							ticks: orch.xTicks,
							height: xAxisHeight,
							className: `${CHART_CLASS_PREFIX}-scatter-chart-x-axis`,
							tickClassName: `${CHART_CLASS_PREFIX}-scatter-chart-x-tick`
						})
					})
				]
			}),
			showLegend && /* @__PURE__ */ jsx(DefaultLegend, {
				ref: orch.refs.legendRef,
				items: orch.legend.legendItems,
				containerWidth: orch.dimensions.containerWidth,
				isExpanded: orch.legend.isLegendExpanded,
				setIsExpanded: orch.legend.setIsLegendExpanded,
				onItemClick: orch.legend.toggleSeries,
				hiddenSeries: orch.legend.hiddenSeries,
				xAxisLabel,
				yAxisLabel
			}),
			orch.tooltip.tooltipPayload && orch.hover.mousePos && /* @__PURE__ */ jsx(ChartTooltip, {
				label: orch.tooltip.tooltipPayload.label,
				items: orch.tooltip.tooltipPayload.items,
				viewportPosition: orch.hover.mousePos
			})
		] })
	});
}
//#endregion
//#region src/components/Charts/hooks/cartesian/useHeatmapChartOrchestrator.ts
const MIN_Y_AXIS_WIDTH = 20;
const MAX_Y_AXIS_WIDTH = 200;
const Y_AXIS_PADDING = 10;
const MIN_X_LABEL_PX = 28;
const MAX_X_LABEL_PX = 64;
const X_LABEL_GAP = 8;
/**
* A cell's numeric value, or null for "no value". Empty/whitespace-only
* strings are treated as missing — `Number('')` is 0, which would otherwise
* paint blank cells as value-0 AND drag the quantize domain's min to 0,
* recoloring every other cell. Single source of truth for the extent scan,
* the cell renderer, and the legend row means — they must agree or the color
* domain and the painted cells drift apart.
*/
const heatmapCellValue = (raw) => {
	if (raw == null || typeof raw === "string" && raw.trim() === "") return null;
	const value = Number(raw);
	return Number.isFinite(value) ? value : null;
};
/** Tooltip context rows show means at one decimal — enough to compare by. */
const roundMean = (mean) => Math.round(mean * 10) / 10;
/**
* Orchestrator for the heatmap: a band×band grid where the VALUE axis is
* color. Follows useScatterChartOrchestrator's standalone fit-only shape, with
* three deliberate differences: the y axis is categorical (row labels measured
* as text, not numeric ticks), the palette is consumed as an ORDERED ramp via
* resolvePalette (never getDistributedColors — a heatmap wants the gradient,
* not center-out series picks), and hover is per-cell (the chart's cells own
* their mouse handlers; there is no plot-level hit search). Per-cell hover is
* the pie/radial regime and, like those charts, is mouse-only for now — touch
* support belongs to a unified pass over the per-element-handler charts, not
* a heatmap one-off.
*/
function useHeatmapChartOrchestrator({ data, categoryKey, themePaletteName, customPalette, rampMode, showLegend, showColorScale, showYAxis, height, width, fitLegendInHeight }) {
	const containerRef = useRef(null);
	const legendRef = useRef(null);
	const colorScaleRef = useRef(null);
	const { hovered: hoveredCell, mousePos, handleMouseMove: handleCellMouseMove, handleMouseLeave } = usePerElementHover();
	const { isPrinting, containerWidth, containerHeight, isEmpty, legendHeight, shouldFitLegend, isLegendExpanded, setIsLegendExpanded } = useChartShell({
		data,
		showLegend,
		containerRef,
		legendRef,
		width,
		height,
		fitLegendInHeight,
		isEmptyOverride: !data || data.length === 0 || getDataKeys(data, String(categoryKey)).length === 0
	});
	const colorScaleHeight = useLegendHeight(colorScaleRef, showColorScale && !isEmpty);
	const context = useCanvasContextForLabelSize(containerRef);
	const { theme, mode } = useTheme();
	const catKey = String(categoryKey);
	const columns = useMemo(() => data.map((row) => String(row[catKey])), [data, catKey]);
	const rowKeys = useMemo(() => getDataKeys(data, catKey), [data, catKey]);
	const { hiddenSeries: hiddenRows, toggleSeries: toggleRow } = useSeriesVisibility(rowKeys);
	const visibleRowKeys = useMemo(() => rowKeys.filter((key) => !hiddenRows.has(key)), [rowKeys, hiddenRows]);
	const ramp = useMemo(() => {
		if (rampMode === "diverging" && !customPalette) return mode === "dark" ? DIVERGING_DEFAULT_DARK : DIVERGING_DEFAULT_LIGHT;
		return customPalette ? resolvePalette(theme, themePaletteName, customPalette) : orientRampToSurface(resolvePalette(theme, themePaletteName), mode);
	}, [
		rampMode,
		customPalette,
		mode,
		theme,
		themePaletteName
	]);
	const [minValue, maxValue] = useMemo(() => {
		let min = Infinity;
		let max = -Infinity;
		for (const row of data) for (const key of visibleRowKeys) {
			const value = heatmapCellValue(row[key]);
			if (value !== null) {
				min = Math.min(min, value);
				max = Math.max(max, value);
			}
		}
		if (!Number.isFinite(min)) return [0, 1];
		return [min, max];
	}, [data, visibleRowKeys]);
	const colorScale = useMemo(() => {
		const [domainMin, domainMax] = computeHeatmapColorDomain(minValue, maxValue, rampMode);
		return scaleQuantize().domain([domainMin, domainMax]).range(ramp);
	}, [
		minValue,
		maxValue,
		rampMode,
		ramp
	]);
	const colorScaleBuckets = useMemo(() => {
		const [domainMin, domainMax] = colorScale.domain();
		const thresholds = colorScale.thresholds();
		return ramp.map((color, index) => ({
			color,
			lo: index === 0 ? domainMin : thresholds[index - 1],
			hi: index === ramp.length - 1 ? domainMax : thresholds[index]
		}));
	}, [ramp, colorScale]);
	const yAxisWidth = useMemo(() => {
		if (!showYAxis) return 0;
		let max = 0;
		for (const key of rowKeys) max = Math.max(max, context.measureText(key).width);
		return Math.max(MIN_Y_AXIS_WIDTH, Math.min(MAX_Y_AXIS_WIDTH, Math.ceil(max) + Y_AXIS_PADDING));
	}, [
		showYAxis,
		rowKeys,
		context
	]);
	const xAxisHeight = useXAxisHeight(data, catKey, "singleLine");
	const totalHeight = containerHeight || (typeof height === "number" ? height : 0) || 296;
	const legendDeduction = showLegend && shouldFitLegend ? legendHeight : 0;
	const colorScaleDeduction = showColorScale && shouldFitLegend ? colorScaleHeight : 0;
	const chartInnerHeight = totalHeight - 10 - xAxisHeight - legendDeduction - colorScaleDeduction;
	const chartAreaWidth = Math.max(0, (containerWidth || 0) - yAxisWidth);
	const totalSvgWidth = containerWidth || 0;
	const totalSvgHeight = 10 + Math.max(0, chartInnerHeight) + xAxisHeight;
	const xScale = useMemo(() => scaleBand().domain(columns).range([0, chartAreaWidth]), [columns, chartAreaWidth]);
	const columnKeys = useMemo(() => buildColumnKeys(columns), [columns]);
	const widestColumnLabel = useMemo(() => columns.reduce((max, label) => Math.max(max, context.measureText(label).width), 0), [columns, context]);
	const labelInterval = computeLabelInterval(xScale.step(), Math.min(MAX_X_LABEL_PX, Math.max(MIN_X_LABEL_PX, widestColumnLabel)) + X_LABEL_GAP);
	const yScale = useMemo(() => scaleBand().domain(visibleRowKeys).range([0, Math.max(0, chartInnerHeight)]), [visibleRowKeys, chartInnerHeight]);
	const rowMeans = useMemo(() => {
		const means = /* @__PURE__ */ new Map();
		for (const key of rowKeys) {
			let sum = 0;
			let count = 0;
			for (const row of data) {
				const value = heatmapCellValue(row[key]);
				if (value !== null) {
					sum += value;
					count++;
				}
			}
			if (count > 0) means.set(key, sum / count);
		}
		return means;
	}, [rowKeys, data]);
	const columnMeans = useMemo(() => data.map((row) => {
		let sum = 0;
		let count = 0;
		for (const key of visibleRowKeys) {
			const value = heatmapCellValue(row[key]);
			if (value !== null) {
				sum += value;
				count++;
			}
		}
		return count > 0 ? sum / count : null;
	}), [data, visibleRowKeys]);
	const tooltipPayload = useMemo(() => {
		if (!hoveredCell) return null;
		const { rowKey, columnIndex, columnLabel, value } = hoveredCell;
		if (value === null) return {
			label: columnLabel,
			items: [{
				name: rowKey,
				value: "No value",
				color: "transparent"
			}]
		};
		const items = [{
			name: rowKey,
			value,
			color: colorScale(value)
		}];
		const rowMean = rowMeans.get(rowKey);
		if (data.length > 1 && rowMean !== void 0) items.push({
			name: "Row avg",
			value: roundMean(rowMean),
			color: colorScale(rowMean)
		});
		const columnMean = columnMeans[columnIndex];
		if (visibleRowKeys.length > 1 && columnMean != null) items.push({
			name: "Column avg",
			value: roundMean(columnMean),
			color: colorScale(columnMean)
		});
		return {
			label: columnLabel,
			items
		};
	}, [
		hoveredCell,
		colorScale,
		rowMeans,
		columnMeans,
		data,
		visibleRowKeys
	]);
	const legendItems = useMemo(() => rowKeys.map((key) => {
		const mean = rowMeans.get(key);
		const midColor = ramp[Math.floor(ramp.length / 2)] ?? "#000000";
		return {
			key,
			label: key,
			color: mean !== void 0 ? colorScale(mean) : midColor
		};
	}), [
		rowKeys,
		rowMeans,
		colorScale,
		ramp
	]);
	const containerStyle = useMemo(() => buildContainerStyle({}, width, height), [width, height]);
	return {
		refs: {
			containerRef,
			legendRef,
			colorScaleRef
		},
		isPrinting,
		isEmpty,
		data: {
			catKey,
			columns,
			columnKeys,
			rowKeys,
			visibleRowKeys,
			hiddenRows,
			toggleRow
		},
		dimensions: {
			containerWidth,
			effectiveYAxisWidth: yAxisWidth,
			chartAreaWidth,
			chartInnerHeight: Math.max(0, chartInnerHeight),
			totalSvgWidth,
			totalSvgHeight,
			xAxisHeight,
			labelInterval,
			CHART_MARGIN_TOP: 10
		},
		scales: {
			xScale,
			yScale,
			colorScale
		},
		colorScaleLegend: {
			buckets: colorScaleBuckets,
			domainMin: colorScale.domain()[0],
			domainMax: colorScale.domain()[1]
		},
		hover: {
			hoveredCell,
			mousePos,
			handleCellMouseMove,
			handleMouseLeave
		},
		legend: {
			legendItems,
			isLegendExpanded,
			setIsLegendExpanded
		},
		tooltip: { tooltipPayload },
		style: { containerStyle }
	};
}
//#endregion
//#region src/components/Charts/HeatmapChart/parts/HeatmapCells.tsx
const STAGGER_MS = 15;
const STAGGER_CAP_MS = 300;
const LABEL_PAD_X = 6;
const LABEL_PAD_Y = 2;
const LABEL_ON_LIGHT = "rgba(20, 24, 28, 0.85)";
const LABEL_ON_DARK = "rgba(255, 255, 255, 0.92)";
/**
* The cell grid. One <rect> per (column, visible row); fill = the quantized
* value color; non-numeric/missing values get the muted --empty modifier
* (dimmed via fill-opacity, NOT opacity — the entrance keyframe's forwards
* fill holds opacity and would override an opacity dim forever). Hover
* highlight is pure CSS (:hover stroke); these handlers only feed the
* tooltip/click state.
*
* Cell labels (opt-in) are hydration-gated: the canvas measurer is an SSR
* stub returning zero widths, which would pass every fit check and hydrate
* labels the server never rendered. Each label auto-hides when its formatted
* value doesn't fit its cell, and picks dark/light text against its own
* bucket color — that auto-degradation is what makes the boolean safe to
* enable blindly (an LLM will).
*/
function HeatmapCells({ data, catKey, columnKeys, visibleRowKeys, xScale, yScale, colorScale, cellGap, cellRadius, showCellLabels, animate, onCellMouseMove, onCellMouseLeave, onClick }) {
	const hydrated = useHydrated$1();
	const context = useCanvasContextForLabelSize();
	const handleClick = useCallback((row, columnIndex, rowKey) => {
		onClick?.(row, columnIndex, rowKey);
	}, [onClick]);
	const gapX = Math.min(cellGap, xScale.bandwidth() / 2);
	const gapY = Math.min(cellGap, yScale.bandwidth() / 2);
	const cellWidth = Math.max(0, xScale.bandwidth() - gapX);
	const cellHeight = Math.max(0, yScale.bandwidth() - gapY);
	const labelsActive = showCellLabels && hydrated;
	const labelLineHeight = labelsActive ? parseLineHeight(context.font) : 0;
	const renderCellLabel = (value, x, y, animationDelay) => {
		const text = numberTickFormatter(value);
		if (context.measureText(text).width > cellWidth - LABEL_PAD_X || labelLineHeight > cellHeight - LABEL_PAD_Y) return null;
		const luminance = getColorLuminance(colorScale(value));
		const fill = luminance !== null && luminance > .179 ? LABEL_ON_LIGHT : LABEL_ON_DARK;
		return /* @__PURE__ */ jsx("text", {
			x: x + cellWidth / 2,
			y: y + cellHeight / 2,
			textAnchor: "middle",
			dominantBaseline: "central",
			className: `${CHART_CLASS_PREFIX}-heatmap-chart-cell-label${animate ? ` ${CHART_CLASS_PREFIX}-heatmap-chart-cell-label--animated` : ""}`,
			style: {
				fill,
				animationDelay
			},
			children: text
		});
	};
	return /* @__PURE__ */ jsx("g", { children: data.map((row, columnIndex) => {
		const columnLabel = String(row[catKey]);
		const x = (xScale(columnLabel) ?? 0) + gapX / 2;
		const { className: cellAnimatedClass, animationDelay } = entranceProps(animate, `${CHART_CLASS_PREFIX}-heatmap-chart-cell--animated`, Math.min(columnIndex * STAGGER_MS, STAGGER_CAP_MS));
		return /* @__PURE__ */ jsx("g", { children: visibleRowKeys.map((rowKey) => {
			const y = (yScale(rowKey) ?? 0) + gapY / 2;
			const value = heatmapCellValue(row[rowKey]);
			const modifiers = [value === null ? `${CHART_CLASS_PREFIX}-heatmap-chart-cell--empty` : "", cellAnimatedClass].filter(Boolean).join(" ");
			return /* @__PURE__ */ jsxs(React.Fragment, { children: [/* @__PURE__ */ jsx("rect", {
				className: `${CHART_CLASS_PREFIX}-heatmap-chart-cell ${modifiers}`.trim(),
				x,
				y,
				width: cellWidth,
				height: cellHeight,
				rx: cellRadius,
				fill: value === null ? void 0 : colorScale(value),
				style: {
					animationDelay,
					cursor: onClick ? "pointer" : void 0
				},
				onMouseMove: (event) => onCellMouseMove(event, {
					rowKey,
					columnIndex,
					columnLabel,
					value
				}),
				onMouseLeave: onCellMouseLeave,
				onClick: () => handleClick(row, columnIndex, rowKey)
			}), labelsActive && value !== null && renderCellLabel(value, x, y, animationDelay)] }, rowKey);
		}) }, columnKeys[columnIndex] ?? columnIndex);
	}) });
}
//#endregion
//#region src/components/Charts/HeatmapChart/parts/HeatmapColorScale.tsx
/**
* The value→color key: a non-interactive bucket strip with the domain's
* endpoints labeled. Each swatch is one quantize bucket and carries its exact
* value range as a native title — honest by construction (the buckets come
* from invertExtent, never re-derived). HTML below the svg (like the row
* legend) so it survives print and needs no plot space; the orchestrator
* measures its height and deducts it from the grid in fit mode.
*
* This exists because the tooltip is the only other value readout and it's
* mouse-only: on touch and in print/PDF a heatmap without this strip cannot
* be decoded at all.
*/
const HeatmapColorScale = React.forwardRef(({ buckets, domainMin, domainMax, diverging, classPrefix }, ref) => /* @__PURE__ */ jsxs("div", {
	ref,
	className: `${classPrefix}-color-scale`,
	children: [
		/* @__PURE__ */ jsx("span", {
			className: `${classPrefix}-color-scale-label`,
			children: numberTickFormatter(domainMin)
		}),
		/* @__PURE__ */ jsx("div", {
			className: `${classPrefix}-color-scale-ramp${diverging ? ` ${classPrefix}-color-scale-ramp--diverging` : ""}`,
			children: buckets.map((bucket, index) => /* @__PURE__ */ jsx("span", {
				className: `${classPrefix}-color-scale-bucket`,
				style: { backgroundColor: bucket.color },
				title: `${numberTickFormatter(bucket.lo)} – ${numberTickFormatter(bucket.hi)}`
			}, index))
		}),
		/* @__PURE__ */ jsx("span", {
			className: `${classPrefix}-color-scale-label`,
			children: numberTickFormatter(domainMax)
		})
	]
}));
HeatmapColorScale.displayName = "HeatmapColorScale";
//#endregion
//#region src/components/Charts/HeatmapChart/parts/HeatmapYAxis.tsx
const TEXT_INSET = 8;
const LABEL_PADDING = 10;
/**
* Categorical row labels for the heatmap. The shared YAxis is linear-only
* (`scale.ticks()`), so this hand-rolls its geometry: right-aligned text
* centered in each band, truncated to the reserved width with a LabelTooltip
* on truncation (the XAxis pattern). Needs a LabelTooltipProvider ancestor.
*/
function HeatmapYAxis({ scale, width, classPrefix }) {
	const context = useCanvasContextForLabelSize();
	const maxTextWidth = Math.max(0, width - LABEL_PADDING);
	return /* @__PURE__ */ jsx("g", {
		className: `${classPrefix}-y-axis`,
		children: scale.domain().map((rowKey) => {
			const label = truncateToWidth(context, rowKey, maxTextWidth);
			const truncated = label !== rowKey;
			const bandY = scale(rowKey) ?? 0;
			const centerY = bandY + scale.bandwidth() / 2;
			return /* @__PURE__ */ jsx(LabelTooltip, {
				content: rowKey,
				disabled: !truncated,
				children: /* @__PURE__ */ jsxs("g", { children: [truncated && /* @__PURE__ */ jsx("rect", {
					x: 0,
					y: bandY,
					width,
					height: scale.bandwidth(),
					fill: "transparent"
				}), /* @__PURE__ */ jsx("text", {
					x: width - TEXT_INSET,
					y: centerY,
					textAnchor: "end",
					dominantBaseline: "middle",
					className: `${classPrefix}-y-tick`,
					children: label
				})] })
			}, rowKey);
		})
	});
}
//#endregion
//#region src/components/Charts/HeatmapChart/HeatmapChart.tsx
const CLASS_PREFIX$3 = `${CHART_CLASS_PREFIX}-heatmap-chart`;
function HeatmapChart(props) {
	const { data: rawData, categoryKey, customPalette, rampMode = "sequential", legend: showLegend = true, showColorScale = true, showCellLabels = false, showYAxis = true, isAnimationActive = false, cellGap = 2, cellRadius = 2, height, width, fitLegendInHeight, className, onClick } = props;
	const data = toChartData(rawData);
	const orch = useHeatmapChartOrchestrator({
		data,
		categoryKey,
		themePaletteName: "defaultChartPalette",
		customPalette,
		rampMode,
		showLegend,
		showColorScale,
		showYAxis,
		height,
		width,
		fitLegendInHeight
	});
	const animate = useEffectiveAnimation(isAnimationActive);
	const { dimensions: { effectiveYAxisWidth, chartAreaWidth, chartInnerHeight, totalSvgWidth, totalSvgHeight, xAxisHeight, CHART_MARGIN_TOP: marginTop }, scales: { xScale, yScale, colorScale } } = orch;
	return /* @__PURE__ */ jsx(ChartShell, {
		containerRef: orch.refs.containerRef,
		classPrefix: CLASS_PREFIX$3,
		className,
		style: orch.style.containerStyle,
		isEmpty: orch.isEmpty,
		children: () => /* @__PURE__ */ jsxs(Fragment$1, { children: [
			/* @__PURE__ */ jsxs("svg", {
				width: totalSvgWidth,
				height: totalSvgHeight,
				style: { overflow: "visible" },
				role: "img",
				"aria-label": "Heatmap chart",
				children: [
					showYAxis && /* @__PURE__ */ jsx("g", {
						transform: `translate(0, ${marginTop})`,
						children: /* @__PURE__ */ jsx(HeatmapYAxis, {
							scale: yScale,
							width: effectiveYAxisWidth,
							classPrefix: CLASS_PREFIX$3
						})
					}),
					/* @__PURE__ */ jsxs("g", {
						transform: `translate(${effectiveYAxisWidth}, ${marginTop})`,
						onMouseLeave: orch.hover.handleMouseLeave,
						children: [/* @__PURE__ */ jsx("rect", {
							width: chartAreaWidth,
							height: chartInnerHeight,
							fill: "transparent"
						}), /* @__PURE__ */ jsx(HeatmapCells, {
							data,
							catKey: orch.data.catKey,
							columnKeys: orch.data.columnKeys,
							visibleRowKeys: orch.data.visibleRowKeys,
							xScale,
							yScale,
							colorScale,
							cellGap,
							cellRadius,
							showCellLabels,
							animate,
							onCellMouseMove: orch.hover.handleCellMouseMove,
							onCellMouseLeave: orch.hover.handleMouseLeave,
							onClick
						})]
					}),
					/* @__PURE__ */ jsx("g", {
						transform: `translate(${effectiveYAxisWidth}, ${chartInnerHeight + marginTop})`,
						children: /* @__PURE__ */ jsx(XAxis, {
							scale: xScale,
							tickVariant: "singleLine",
							labelHeight: xAxisHeight,
							labelInterval: orch.dimensions.labelInterval,
							classPrefix: CLASS_PREFIX$3
						})
					})
				]
			}),
			showColorScale && /* @__PURE__ */ jsx(HeatmapColorScale, {
				ref: orch.refs.colorScaleRef,
				buckets: orch.colorScaleLegend.buckets,
				domainMin: orch.colorScaleLegend.domainMin,
				domainMax: orch.colorScaleLegend.domainMax,
				diverging: rampMode === "diverging",
				classPrefix: CLASS_PREFIX$3
			}),
			showLegend && /* @__PURE__ */ jsx(DefaultLegend, {
				ref: orch.refs.legendRef,
				items: orch.legend.legendItems,
				containerWidth: orch.dimensions.containerWidth,
				isExpanded: orch.legend.isLegendExpanded,
				setIsExpanded: orch.legend.setIsLegendExpanded,
				onItemClick: orch.data.toggleRow,
				hiddenSeries: orch.data.hiddenRows
			}),
			orch.tooltip.tooltipPayload && orch.hover.mousePos && /* @__PURE__ */ jsx(ChartTooltip, {
				label: orch.tooltip.tooltipPayload.label,
				items: orch.tooltip.tooltipPayload.items,
				viewportPosition: orch.hover.mousePos
			})
		] })
	});
}
//#endregion
//#region src/components/Charts/FunnelChart/parts/funnelGeometry.ts
const HALF_EXTENT = .44;
const BEZIER_CONTROL = .55;
/**
* One ring's SVG path for a HORIZONTAL funnel cell (local coords, origin at the
* cell's top-left; the cell tapers from `normStart` on the left edge to
* `normEnd` on the right). `layerScale` shrinks the ring toward the core.
*/
function hSegmentPath(normStart, normEnd, segW, H, layerScale, straight = false) {
	const my = H / 2;
	const h0 = normStart * H * HALF_EXTENT * layerScale;
	const h1 = normEnd * H * HALF_EXTENT * layerScale;
	if (straight) return `M 0 ${my - h0} L ${segW} ${my - h1} L ${segW} ${my + h1} L 0 ${my + h0} Z`;
	const cx = segW * BEZIER_CONTROL;
	return `${`M 0 ${my - h0} C ${cx} ${my - h0}, ${segW - cx} ${my - h1}, ${segW} ${my - h1}`} ${`L ${segW} ${my + h1} C ${segW - cx} ${my + h1}, ${cx} ${my + h0}, 0 ${my + h0}`} Z`;
}
/**
* One ring's SVG path for a VERTICAL funnel cell (local coords, origin at the
* cell's top-left; the cell tapers from `normStart` on the top edge to
* `normEnd` on the bottom).
*/
function vSegmentPath(normStart, normEnd, segH, W, layerScale, straight = false) {
	const mx = W / 2;
	const w0 = normStart * W * HALF_EXTENT * layerScale;
	const w1 = normEnd * W * HALF_EXTENT * layerScale;
	if (straight) return `M ${mx - w0} 0 L ${mx - w1} ${segH} L ${mx + w1} ${segH} L ${mx + w0} 0 Z`;
	const cy = segH * BEZIER_CONTROL;
	return `${`M ${mx - w0} 0 C ${mx - w0} ${cy}, ${mx - w1} ${segH - cy}, ${mx - w1} ${segH}`} ${`L ${mx + w1} ${segH} C ${mx + w1} ${segH - cy}, ${mx + w0} ${cy}, ${mx + w0} 0`} Z`;
}
/**
* The halo ramp: `layers` concentric rings, OUTERMOST FIRST (so the solid core
* paints last — SVG render order is z-order). Outer rings are larger and
* fainter; the innermost (last) ring is the solid core. A single ring
* (`layers === 1`) is fully opaque — the raw ramp would otherwise leave a lone
* core at 0.18, near-invisible.
*/
function funnelHaloRamp(layers) {
	const L = Math.max(1, Math.round(layers));
	return Array.from({ length: L }, (_, l) => ({
		layerScale: 1 - l / L * .35,
		ringOpacity: L === 1 ? 1 : .18 + l / (L - 1) * .65
	}));
}
/**
* Funnel percentage: relative to the FIRST stage (stage 0 = 100% = retention),
* NOT share-of-total. `reference` is the first stage's value. Can exceed 100%
* or go negative for non-monotonic data — that is informative, not a bug.
*/
function funnelPercentage(value, reference) {
	if (!Number.isFinite(reference) || reference === 0) return 0;
	return value / reference * 100;
}
/** A funnel percentage for display: whole numbers, and "<1%" for a stage that
* isn't empty but rounds to zero. */
function formatFunnelPercentage(pct) {
	if (pct > 0 && pct < .5) return "<1%";
	return `${Math.round(pct)}%`;
}
/** Stage widths; a stage with no data takes the width between its neighbours. */
function funnelNorms(values, geomMax) {
	const norms = values.map((v) => v === null ? null : Math.max(0, v) / geomMax);
	return norms.map((n, i) => {
		if (n !== null) return n;
		let prev = i - 1;
		while (prev >= 0 && norms[prev] === null) prev--;
		let next = i + 1;
		while (next < norms.length && norms[next] === null) next++;
		const a = prev >= 0 ? norms[prev] : null;
		const b = next < norms.length ? norms[next] : null;
		if (a !== null && b !== null) return a + (b - a) * (i - prev) / (next - prev);
		return a ?? b ?? 0;
	});
}
//#endregion
//#region src/components/Charts/hooks/cartesian/useFunnelChartOrchestrator.ts
const LABEL_GAP$1 = 6;
const MAX_LABEL_COL_RATIO = .34;
const MAX_LABEL_COL_FLOOR = 64;
/** A stage's numeric value, or null when it's missing (no data). */
const funnelStageValue = (raw) => toChartNumber(raw);
/**
* Orchestrator for the funnel: a single-series chart of stacked tapering
* stages. Standalone fit-only layout (heatmap/scatter precedent) — no axes, so
* the plot is simply the container minus the legend. The palette is consumed
* as an ORDERED ramp via resolvePalette (one hue per stage, by INPUT order —
* never getDistributedColors, which value-sorts + center-out picks). Stage
* colors are keyed to the ORIGINAL data index so toggling a stage in the
* legend never recolors the others. Hover is per-stage (the painter owns the
* mouse handlers; mouse-only, like pie/heatmap).
*/
function useFunnelChartOrchestrator({ data, categoryKey, dataKey, themePaletteName, customPalette, orientation, gap, showLabels, showLegend, height, width, fitLegendInHeight }) {
	const containerRef = useRef(null);
	const legendRef = useRef(null);
	const { hovered: hoveredIndex, mousePos, handleMouseMove, handleMouseLeave } = usePerElementHover();
	const { isPrinting, containerWidth, containerHeight, isEmpty, legendHeight, shouldFitLegend, isLegendExpanded, setIsLegendExpanded } = useChartShell({
		data,
		showLegend,
		containerRef,
		legendRef,
		width,
		height,
		fitLegendInHeight
	});
	const context = useCanvasContextForLabelSize(containerRef);
	const { theme } = useTheme();
	const catKey = String(categoryKey);
	const valKey = String(dataKey);
	const ramp = useMemo(() => resolvePalette(theme, themePaletteName, customPalette), [
		theme,
		themePaletteName,
		customPalette
	]);
	const allStages = useMemo(() => data.map((row, i) => ({
		label: String(row[catKey]),
		value: funnelStageValue(row[valKey]),
		color: ramp[i % ramp.length] ?? "#000000"
	})), [
		data,
		catKey,
		valKey,
		ramp
	]);
	const { hiddenSeries: hiddenStages, toggleSeries: toggleStage } = useSeriesVisibility(useMemo(() => allStages.map((s) => s.label), [allStages]));
	const { visibleStages, visibleRows } = useMemo(() => {
		const rows = [];
		const kept = allStages.filter((s, i) => {
			if (hiddenStages.has(s.label)) return false;
			rows.push(data[i]);
			return true;
		});
		const geomMax = Math.max(1, ...kept.map((s) => Math.max(0, s.value ?? 0)));
		const pctRef = kept.find((s) => s.value !== null)?.value || geomMax;
		const norms = funnelNorms(kept.map((s) => s.value), geomMax);
		const renderKeys = buildColumnKeys(kept.map((s) => s.label));
		return {
			visibleStages: kept.map((s, i) => {
				const nextIdx = Math.min(i + 1, kept.length - 1);
				return {
					key: renderKeys[i],
					label: s.label,
					value: s.value ?? 0,
					color: s.color,
					norm: norms[i],
					normEnd: norms[nextIdx],
					pct: s.value === null ? 0 : funnelPercentage(s.value, pctRef),
					missing: s.value === null
				};
			}),
			visibleRows: rows
		};
	}, [
		allStages,
		hiddenStages,
		data
	]);
	const tooltipPayload = useMemo(() => {
		if (hoveredIndex === null) return null;
		const stage = visibleStages[hoveredIndex];
		if (!stage) return null;
		const items = [{
			name: "Value",
			value: stage.missing ? MISSING_VALUE_LABEL : stage.value,
			color: stage.color
		}, {
			name: "Of first stage",
			value: stage.missing ? "—" : formatFunnelPercentage(stage.pct),
			color: stage.color
		}];
		return {
			label: stage.label,
			items
		};
	}, [hoveredIndex, visibleStages]);
	const legendItems = useMemo(() => allStages.map((s) => ({
		key: s.label,
		label: s.label,
		color: s.color
	})), [allStages]);
	const totalHeight = containerHeight || (typeof height === "number" ? height : 0) || 296;
	const legendDeduction = showLegend && shouldFitLegend ? legendHeight : 0;
	const W = containerWidth || 0;
	const H = Math.max(0, totalHeight - legendDeduction);
	const horizontal = orientation === "horizontal";
	const maxLabelWidth = useMaxLabelWidth(data, catKey);
	const visibleCount = Math.max(1, visibleStages.length);
	const perStageWidth = horizontal && W > 0 ? Math.max(0, (W - gap * (visibleCount - 1)) / visibleCount) : 0;
	const { angle: labelAngle, height: angledHeight } = useAutoAngleCalculation(maxLabelWidth, showLabels && horizontal && maxLabelWidth > perStageWidth, perStageWidth);
	const singleLineLabelHeight = Math.ceil(parseLineHeight(context.font));
	const maxLabelBandHeight = Math.max(singleLineLabelHeight + LABEL_GAP$1, Math.floor(H * MAX_X_AXIS_HEIGHT_SHARE));
	const labelBandHeight = !showLabels || !horizontal ? 0 : Math.min(maxLabelBandHeight, (labelAngle !== 0 ? Math.max(angledHeight, singleLineLabelHeight) : singleLineLabelHeight) + LABEL_GAP$1);
	const angleRad = Math.abs(labelAngle) * Math.PI / 180;
	const angledLabelMaxWidth = labelAngle === 0 ? Infinity : Math.max(0, (labelBandHeight - LABEL_GAP$1 - singleLineLabelHeight * Math.cos(angleRad)) / Math.sin(angleRad));
	const labelColWidth = !showLabels || horizontal ? 0 : Math.min(Math.ceil(maxLabelWidth) + LABEL_GAP$1 * 2, Math.max(MAX_LABEL_COL_FLOOR, Math.round(W * MAX_LABEL_COL_RATIO)));
	const ringW = horizontal ? W : Math.max(0, W - labelColWidth);
	const ringH = horizontal ? Math.max(0, H - labelBandHeight) : H;
	const containerStyle = useMemo(() => buildContainerStyle({}, width, height), [width, height]);
	return {
		refs: {
			containerRef,
			legendRef
		},
		isPrinting,
		isEmpty,
		data: {
			visibleStages,
			visibleRows,
			hiddenStages,
			toggleStage,
			legendItems
		},
		dimensions: {
			containerWidth,
			W,
			H,
			ringW,
			ringH,
			labelBandHeight,
			labelColWidth,
			labelAngle,
			angledLabelMaxWidth
		},
		hover: {
			hoveredIndex,
			mousePos,
			handleMouseMove,
			handleMouseLeave
		},
		legend: {
			isLegendExpanded,
			setIsLegendExpanded
		},
		tooltip: { tooltipPayload },
		style: { containerStyle }
	};
}
//#endregion
//#region src/components/Charts/FunnelChart/parts/FunnelStages.tsx
const CLASS$3 = `${CHART_CLASS_PREFIX}-funnel-chart`;
const MISSING_STAGE_FADE = .35;
const DIM = .4;
const MIN_TEXT_CELL = 44;
const LABEL_GAP = 6;
const PILL_CHAR_PX = 8;
/**
* The funnel painter. Each stage is a `<g transform>` (positioning) wrapping an
* inner `<g>` of N concentric halo rings drawn OUTERMOST-FIRST (SVG order is
* z-order → the solid core paints last). The halo is built from `fill-opacity`
* per ring — NEVER `opacity` (the entrance keyframe's forwards fill holds
* `opacity:1` and would defeat an opacity dim). Stage labels live in a reserved
* axis band (bottom for horizontal, right column for vertical) and reuse the
* library's label machinery: angled when a horizontal label can't fit its cell
* (`useAutoAngleCalculation` in the orchestrator), multi-line wrapped when a
* vertical label is too long. Value/percentage stay in-cell. A transparent
* full-cell hitbox owns the pointer.
*/
function FunnelStages({ stages, rows, orientation, edges, layers, W, H, ringW, ringH, labelColWidth, labelAngle, angledLabelMaxWidth, gap, showLabels, showValues, showPercentage, animate, staticRender, hoveredIndex, onMouseMove, onMouseLeave, onClick }) {
	const ctx = useCanvasContextForLabelSize();
	const handleClick = useIndexedClickHandler(rows, onClick);
	const horiz = orientation === "horizontal";
	const straight = edges === "straight";
	const n = stages.length;
	const totalGap = gap * Math.max(0, n - 1);
	const mainSize = n > 0 ? Math.max(0, (horiz ? W - totalGap : H - totalGap) / n) : 0;
	const crossSize = horiz ? ringH : ringW;
	const rings = funnelHaloRamp(layers);
	const showInCell = mainSize >= MIN_TEXT_CELL && crossSize > 0;
	const lineHeight = parseLineHeight(ctx.font);
	const isAngled = horiz && labelAngle !== 0;
	return /* @__PURE__ */ jsx("g", { children: stages.map((stage, i) => {
		const offset = (mainSize + gap) * i;
		const transform = horiz ? `translate(${offset}, 0)` : `translate(0, ${offset})`;
		const isHovered = hoveredIndex === i;
		const dimFactor = hoveredIndex !== null && !isHovered ? DIM : 1;
		const ringPaths = rings.map((r) => horiz ? hSegmentPath(stage.norm, stage.normEnd, mainSize, crossSize, r.layerScale, straight) : vSegmentPath(stage.norm, stage.normEnd, mainSize, crossSize, r.layerScale, straight));
		const valueX = horiz ? mainSize / 2 : 8;
		const valueY = horiz ? 14 : mainSize / 2;
		const pctX = horiz ? mainSize / 2 : crossSize / 2;
		const pctY = horiz ? crossSize / 2 : mainSize / 2;
		const pctText = stage.missing ? "—" : formatFunnelPercentage(stage.pct);
		const pillW = pctText.length * PILL_CHAR_PX + 16;
		const pctShown = showPercentage && (horiz ? mainSize : crossSize) >= pillW + 4;
		const valueShown = showValues && (!horiz || !pctShown || pctY - 10 >= valueY + lineHeight + 2);
		const labelX = horiz ? mainSize / 2 : crossSize + LABEL_GAP;
		const labelY = horiz ? crossSize + LABEL_GAP : mainSize / 2;
		const labelLines = showLabels && !horiz ? wrapLabelLines(ctx, stage.label, Math.max(0, labelColWidth - LABEL_GAP * 2), 3) : null;
		const angledReach = (offset + labelX) / Math.cos(labelAngle * Math.PI / 180);
		const horizLabel = showLabels && horiz ? isAngled ? truncateToWidth(ctx, stage.label, Math.min(angledLabelMaxWidth, angledReach)) : truncateToWidth(ctx, stage.label, mainSize) : null;
		const { className: stageAnimatedClass, animationDelay } = entranceProps(animate, `${CLASS$3}-stage--animated`, i * 60);
		return /* @__PURE__ */ jsxs("g", {
			transform,
			children: [
				/* @__PURE__ */ jsx("g", {
					className: `${CLASS$3}-stage${stageAnimatedClass ? ` ${stageAnimatedClass}` : ""}`,
					style: {
						animationDelay,
						filter: isHovered ? "brightness(1.08)" : void 0,
						pointerEvents: "none"
					},
					children: ringPaths.map((d, ri) => staticRender ? /* @__PURE__ */ jsx("path", {
						className: `${CLASS$3}-ring`,
						d,
						fill: stage.color,
						fillOpacity: rings[ri].ringOpacity * dimFactor * (stage.missing ? MISSING_STAGE_FADE : 1)
					}, ri) : /* @__PURE__ */ jsx(FunnelRing, {
						d,
						color: stage.color,
						fillOpacity: rings[ri].ringOpacity * dimFactor * (stage.missing ? MISSING_STAGE_FADE : 1),
						hovered: isHovered,
						ringIndex: ri,
						totalRings: rings.length,
						horizontal: horiz
					}, ri))
				}),
				showInCell && /* @__PURE__ */ jsxs("g", {
					className: `${CLASS$3}-readouts`,
					style: {
						pointerEvents: "none",
						opacity: dimFactor === DIM ? .55 : 1
					},
					children: [valueShown && /* @__PURE__ */ jsx("text", {
						className: `${CLASS$3}-value`,
						x: valueX,
						y: valueY,
						textAnchor: horiz ? "middle" : "start",
						dominantBaseline: horiz ? "hanging" : "central",
						children: stage.missing ? "No data" : numberTickFormatter(stage.value)
					}), pctShown && /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx("rect", {
						className: `${CLASS$3}-pct-pill`,
						x: pctX - pillW / 2,
						y: pctY - 10,
						width: pillW,
						height: 20,
						rx: 10
					}), /* @__PURE__ */ jsx("text", {
						className: `${CLASS$3}-pct`,
						x: pctX,
						y: pctY,
						textAnchor: "middle",
						dominantBaseline: "central",
						children: pctText
					})] })]
				}),
				showLabels && /* @__PURE__ */ jsx("g", {
					className: `${CLASS$3}-labels`,
					style: {
						pointerEvents: "none",
						opacity: dimFactor === DIM ? .55 : 1
					},
					children: horiz ? /* @__PURE__ */ jsx("text", {
						className: `${CLASS$3}-label`,
						x: labelX,
						y: labelY,
						textAnchor: isAngled ? "end" : "middle",
						dominantBaseline: "hanging",
						transform: isAngled ? `rotate(${labelAngle}, ${labelX}, ${labelY})` : void 0,
						children: horizLabel
					}) : /* @__PURE__ */ jsx("text", {
						className: `${CLASS$3}-label`,
						x: labelX,
						y: labelY - (labelLines.length - 1) * lineHeight / 2,
						textAnchor: "start",
						dominantBaseline: "central",
						children: labelLines.map((line, li) => /* @__PURE__ */ jsx("tspan", {
							x: labelX,
							dy: li === 0 ? 0 : lineHeight,
							children: line
						}, li))
					})
				}),
				!staticRender && /* @__PURE__ */ jsx("rect", {
					x: 0,
					y: 0,
					width: horiz ? mainSize : W,
					height: horiz ? H : mainSize,
					fill: "transparent",
					style: {
						pointerEvents: "all",
						cursor: onClick ? "pointer" : void 0
					},
					onMouseMove: (e) => onMouseMove(e, i),
					onMouseLeave,
					onClick: () => handleClick(i)
				})
			]
		}, stage.key);
	}) });
}
/**
* One halo ring with bklit's hover bloom, driven by the vanilla spring instead
* of motion. The inner rings scale up more (up to +12%) and SOFTER (lower
* stiffness), the outer halo barely moves — so the solid core swells outward
* through the halo on hover; a lone ring (layers=1) blooms as the core.
*
* The spring drives a CSS variable (the scale MAGNITUDE) off the render path;
* the AXIS lives in CSS, picked by the orientation class (--bloom-y scales
* height, --bloom-x scales width). Keeping the axis in CSS — rather than
* baking scaleX/scaleY into the written string — means an orientation flip
* (which React applies via the class) can never strand a stale axis on an
* at-rest ring. The origin is the ring's own centre (transform-box: fill-box).
* Rest IS home (scale 1), so there's no seeded jump — the first hover is the
* bloom. Mounted only off the print path (FunnelStages branches on static).
*/
function FunnelRing({ d, color, fillOpacity, hovered, ringIndex, totalRings, horizontal }) {
	const ref = useRef(null);
	const extraScale = totalRings <= 1 ? 1.12 : 1 + ringIndex / (totalRings - 1) * .12;
	const spring = useSpring(useMemo(() => ({
		stiffness: Math.max(80, 300 - ringIndex * 60),
		damping: Math.max(6, 24 - ringIndex * 3)
	}), [ringIndex]), (s) => {
		ref.current?.style.setProperty("--funnel-ring-scale", String(s));
	}, 1);
	useIsomorphicLayoutEffect(() => {
		spring.set(hovered ? extraScale : 1);
	}, [hovered, extraScale]);
	return /* @__PURE__ */ jsx("path", {
		ref,
		className: `${CLASS$3}-ring ${CLASS$3}-ring--springy ${horizontal ? `${CLASS$3}-ring--bloom-y` : `${CLASS$3}-ring--bloom-x`}`,
		d,
		fill: color,
		fillOpacity
	});
}
//#endregion
//#region src/components/Charts/FunnelChart/FunnelChart.tsx
const CLASS_PREFIX$2 = `${CHART_CLASS_PREFIX}-funnel-chart`;
const STAGE_GAP = 4;
function FunnelChart(props) {
	const { data: rawData, categoryKey, dataKey, orientation = "horizontal", edges = "curved", layers = 3, customPalette, showLabels = true, showValues = true, showPercentage = true, legend: showLegend = true, isAnimationActive = false, height, width, fitLegendInHeight, className, onClick } = props;
	const orch = useFunnelChartOrchestrator({
		data: toChartData(rawData),
		categoryKey,
		dataKey,
		themePaletteName: "defaultChartPalette",
		customPalette,
		orientation,
		gap: STAGE_GAP,
		showLabels,
		showLegend,
		height,
		width,
		fitLegendInHeight
	});
	const animate = useEffectiveAnimation(isAnimationActive);
	const { dimensions: { W, H, ringW, ringH, labelColWidth, labelAngle, angledLabelMaxWidth } } = orch;
	return /* @__PURE__ */ jsx(ChartShell, {
		containerRef: orch.refs.containerRef,
		classPrefix: CLASS_PREFIX$2,
		className,
		style: orch.style.containerStyle,
		isEmpty: orch.isEmpty,
		children: () => /* @__PURE__ */ jsxs(Fragment$1, { children: [
			/* @__PURE__ */ jsx("svg", {
				width: W,
				height: H,
				viewBox: `0 0 ${W} ${H}`,
				style: { overflow: "visible" },
				role: "img",
				"aria-label": "Funnel chart",
				children: W > 0 && H > 0 && /* @__PURE__ */ jsx(FunnelStages, {
					stages: orch.data.visibleStages,
					rows: orch.data.visibleRows,
					orientation,
					edges,
					layers,
					W,
					H,
					ringW,
					ringH,
					labelColWidth,
					labelAngle,
					angledLabelMaxWidth,
					gap: STAGE_GAP,
					showLabels,
					showValues,
					showPercentage,
					animate,
					staticRender: orch.isPrinting,
					hoveredIndex: orch.hover.hoveredIndex,
					onMouseMove: orch.hover.handleMouseMove,
					onMouseLeave: orch.hover.handleMouseLeave,
					onClick
				})
			}),
			showLegend && /* @__PURE__ */ jsx(DefaultLegend, {
				ref: orch.refs.legendRef,
				items: orch.data.legendItems,
				containerWidth: orch.dimensions.containerWidth,
				isExpanded: orch.legend.isLegendExpanded,
				setIsExpanded: orch.legend.setIsLegendExpanded,
				onItemClick: orch.data.toggleStage,
				hiddenSeries: orch.data.hiddenStages
			}),
			orch.tooltip.tooltipPayload && orch.hover.mousePos && /* @__PURE__ */ jsx(ChartTooltip, {
				label: orch.tooltip.tooltipPayload.label,
				items: orch.tooltip.tooltipPayload.items,
				viewportPosition: orch.hover.mousePos
			})
		] })
	});
}
//#endregion
//#region src/components/Charts/SegmentedBar/parts/segmentedBarGeometry.ts
/**
* A segment's numeric value. Non-numeric / NaN / negative collapses to 0 — a
* negative share has no geometry, and a NaN would poison the total. Adapts
* funnelStageValue (useFunnelChartOrchestrator.ts:31), tightened to also clamp
* negatives (the funnel allows them; the segmented bar does not).
*/
function segmentValue(raw) {
	const value = Number(raw);
	return Number.isFinite(value) ? Math.max(0, value) : 0;
}
/**
* Share of the TOTAL: value / Σ, clamped to [0, 1]. Divide-by-zero guard:
* total <= 0 → 0, so an all-zero (or empty) set renders zero-width segments,
* never NaN / Infinity. The div-based bar multiplies this by 100 for its
* `width: %` — the same width that encodes the segment's share.
*/
function segmentShare(value, total) {
	if (!(total > 0)) return 0;
	return Math.max(0, value) / total;
}
//#endregion
//#region src/components/Charts/SegmentedBar/SegmentedBar.tsx
const CLASS_PREFIX$1 = `${CHART_CLASS_PREFIX}-segmented-bar`;
/**
* A thin div-based stacked progress bar — a faithful visual port of react-ui's
* `SingleStackedBar`. One horizontal track split into segments sized by SHARE
* OF TOTAL (value / Σ), the compact `DefaultLegend` by default. Hovering a segment (or a
* legend row) highlights it, dims the rest, and shows a value/percentage
* tooltip. Adapted to viz conventions: no named-palette `theme` prop (colors
* come from the react-ui `ThemeProvider` via `resolvePalette`), no in-track
* labels, no legend visibility toggle (openui only hover-highlights).
*/
function SegmentedBar({ data, categoryKey, dataKey, customPalette, legend = true, legendVariant = "default", isAnimationActive = false, className, style }) {
	const containerRef = useRef(null);
	const legendRef = useRef(null);
	const [activeIndex, setActiveIndex] = useState(null);
	const [hoveredKey, setHoveredKey] = useState(null);
	const [tooltipPosition, setTooltipPosition] = useState(null);
	const [isLegendExpanded, setIsLegendExpanded] = useState(false);
	const { isPrinting, isEmpty, containerWidth } = useChartShell({
		data,
		showLegend: legend,
		containerRef,
		legendRef
	});
	const animate = isAnimationActive && !isPrinting;
	const { theme } = useTheme();
	const ramp = useMemo(() => resolvePalette(theme, "barChartPalette", customPalette), [theme, customPalette]);
	const segments = useMemo(() => {
		if (!data || data.length === 0) return [];
		const catKey = String(categoryKey);
		const valKey = String(dataKey);
		const values = data.map((row) => segmentValue(row[valKey]));
		const total = values.reduce((sum, v) => sum + v, 0);
		return data.map((row, index) => {
			const share = segmentShare(values[index] ?? 0, total);
			return {
				key: `${String(row[catKey])}-${index}`,
				label: String(row[catKey]),
				value: values[index] ?? 0,
				share,
				percentage: share * 100,
				color: ramp[index % ramp.length] ?? "#000000",
				missing: toChartNumber(row[valKey]) === null
			};
		});
	}, [
		data,
		categoryKey,
		dataKey,
		ramp
	]);
	const stackedLegendItems = useMemo(() => segments.map((s) => ({
		key: s.key,
		label: s.label,
		color: s.color,
		value: s.value,
		...s.missing ? { missing: true } : {}
	})), [segments]);
	const legendItems = useMemo(() => segments.map((s) => ({
		key: s.key,
		label: s.label,
		color: s.color,
		percentage: s.percentage,
		...s.missing ? { missing: true } : {}
	})), [segments]);
	const positionTooltipOver = useCallback((index) => {
		const segmentEl = containerRef.current?.querySelector(`.${CLASS_PREFIX$1}-segment[data-index="${index}"]`);
		if (!segmentEl) return;
		const rect = segmentEl.getBoundingClientRect();
		setTooltipPosition({
			x: rect.left + rect.width / 2,
			y: rect.top
		});
	}, []);
	const handleSegmentEnter = useCallback((index, e) => {
		const segment = segments[index];
		if (!segment) return;
		setActiveIndex(index);
		setHoveredKey(segment.key);
		const rect = e.currentTarget.getBoundingClientRect();
		setTooltipPosition({
			x: rect.left + rect.width / 2,
			y: rect.top
		});
	}, [segments]);
	const clearHover = useCallback(() => {
		setActiveIndex(null);
		setHoveredKey(null);
		setTooltipPosition(null);
	}, []);
	const handleLegendHover = useCallback((key) => {
		if (key === null) {
			clearHover();
			return;
		}
		const index = segments.findIndex((s) => s.key === key);
		if (index < 0) return;
		setActiveIndex(index);
		setHoveredKey(key);
		positionTooltipOver(index);
	}, [
		segments,
		clearHover,
		positionTooltipOver
	]);
	const activeSegment = activeIndex !== null ? segments[activeIndex] : void 0;
	return /* @__PURE__ */ jsx(ChartShell, {
		containerRef,
		classPrefix: CLASS_PREFIX$1,
		className: clsx(className, { [`${CLASS_PREFIX$1}-container--gap`]: legend && legendVariant === "default" }),
		style: style ?? {},
		isEmpty,
		children: () => /* @__PURE__ */ jsxs(Fragment$1, { children: [
			/* @__PURE__ */ jsx("div", {
				className: CLASS_PREFIX$1,
				role: "img",
				"aria-label": "Segmented bar",
				children: segments.map((segment, index) => {
					if (segment.missing) return null;
					const isActive = activeIndex === null || activeIndex === index;
					return /* @__PURE__ */ jsx("div", {
						"data-index": index,
						className: clsx(`${CLASS_PREFIX$1}-segment`, { [`${CLASS_PREFIX$1}-segment--animated`]: animate }),
						style: {
							width: `${segment.percentage}%`,
							backgroundColor: segment.color,
							opacity: isActive ? 1 : .5
						},
						onMouseEnter: (e) => handleSegmentEnter(index, e),
						onMouseLeave: clearHover,
						children: /* @__PURE__ */ jsx("div", { className: `${CLASS_PREFIX$1}-segment-line` })
					}, segment.key);
				})
			}),
			activeSegment && tooltipPosition && /* @__PURE__ */ jsx(ChartTooltip, {
				label: activeSegment.label,
				items: [{
					name: "Value",
					value: activeSegment.missing ? "No data" : numberTickFormatter(activeSegment.value),
					color: activeSegment.color
				}, {
					name: "Percentage",
					value: activeSegment.missing ? "—" : `${activeSegment.percentage.toFixed(1)}%`,
					color: activeSegment.color
				}],
				viewportPosition: tooltipPosition,
				placement: "top"
			}),
			legend && legendVariant === "default" && /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(Separator, {}), /* @__PURE__ */ jsx(DefaultLegend, {
				ref: legendRef,
				items: legendItems,
				isExpanded: isLegendExpanded,
				setIsExpanded: setIsLegendExpanded,
				containerWidth,
				style: { paddingTop: 0 }
			})] }),
			legend && legendVariant === "stacked" && /* @__PURE__ */ jsx("div", {
				ref: legendRef,
				children: /* @__PURE__ */ jsx(StackedLegend, {
					items: stackedLegendItems,
					activeKey: hoveredKey,
					onItemHover: handleLegendHover,
					layout: "showMore",
					separator: true,
					showTitle: false,
					containerWidth,
					className: `${CLASS_PREFIX$1}-stacked-legend`
				})
			})
		] })
	});
}
//#endregion
//#region src/components/Charts/SegmentedBar/SingleStackedBar.tsx
/** `SegmentedBar` under its earlier name. */
const SingleStackedBar = SegmentedBar;
//#endregion
//#region src/components/Charts/CalendarHeatmap/parts/calendarMath.ts
const MS_PER_DAY = 1440 * 60 * 1e3;
const DAYS_PER_WEEK = 7;
/** Calendar-quarter start months (Jan, Apr, Jul, Oct). */
const QUARTER_START_MONTHS = [
	0,
	3,
	6,
	9
];
/** Short month names, e.g. `Jan` — bklit month-label parity. */
const MONTH_LABEL_FMT = new Intl.DateTimeFormat("en-US", { month: "short" });
/** Long month name, e.g. `January` — tooltip header parity. */
const TOOLTIP_MONTH_FMT = new Intl.DateTimeFormat("en-US", { month: "long" });
/** Long weekday name, e.g. `Tuesday` — tooltip header parity. */
const TOOLTIP_WEEKDAY_FMT = new Intl.DateTimeFormat("en-US", { weekday: "long" });
/** Normalize a Date or date-only string to LOCAL midnight (see module header). */
function toLocalDate(value) {
	if (typeof value === "string") {
		const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
		if (match) return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
		const parsed = new Date(value);
		parsed.setHours(0, 0, 0, 0);
		return parsed;
	}
	const clone = new Date(value);
	clone.setHours(0, 0, 0, 0);
	return clone;
}
/** Local midnight for the current day. */
function localToday() {
	const today = /* @__PURE__ */ new Date();
	today.setHours(0, 0, 0, 0);
	return today;
}
/** The `weekStartDay`-aligned start of `date`'s week (at or before it). */
function startOfWeek(date, weekStartDay) {
	const aligned = new Date(date);
	aligned.setHours(0, 0, 0, 0);
	const offset = (aligned.getDay() - weekStartDay + DAYS_PER_WEEK) % DAYS_PER_WEEK;
	aligned.setDate(aligned.getDate() - offset);
	return aligned;
}
/** `date` shifted by `days`, re-floored to local midnight (DST-safe). */
function addDays(date, days) {
	const shifted = new Date(date);
	shifted.setDate(shifted.getDate() + days);
	shifted.setHours(0, 0, 0, 0);
	return shifted;
}
/** Whole calendar days between two local-midnight dates (rounded for DST). */
function daysBetween(from, to) {
	return Math.round((to.getTime() - from.getTime()) / MS_PER_DAY);
}
/** Column index of the week containing `date`, relative to an aligned `start`. */
function columnOf(date, start) {
	return Math.floor(daysBetween(start, date) / DAYS_PER_WEEK);
}
/** Inclusive count of week columns spanning [`start`, `end`]. */
function weekCount(start, end, weekStartDay) {
	const endWeek = startOfWeek(end, weekStartDay);
	return Math.round(daysBetween(start, endWeek) / DAYS_PER_WEEK) + 1;
}
/**
* First-of-month for the calendar-month window `months` back from `today`
* (bklit `getHeatmapCalendarRangeStart`). The 6-month window keeps bklit's quirk
* of offsetting by `months` (spanning ~7 calendar months) rather than `months-1`.
*/
function calendarRangeStart(today, months) {
	const monthOffset = months === 6 ? 6 : months - 1;
	return new Date(today.getFullYear(), today.getMonth() - monthOffset, 1);
}
/** Local-midnight min/max of a date list (assumes non-empty). */
function dateExtent(dates) {
	let min = dates[0];
	let max = dates[0];
	for (const date of dates) {
		if (date.getTime() < min.getTime()) min = date;
		if (date.getTime() > max.getTime()) max = date;
	}
	return {
		min,
		max
	};
}
/**
* Resolves the grid's aligned start column and end day for a range.
*
* - `'6m'` / `'12m'`: a calendar-month window ending on *today* (GitHub window
*   inference); the datapoints don't move the window.
* - `[start, end]` tuple: an explicit window; the start is week-aligned.
* - `undefined`: the data's own [min, max] extent; the start is week-aligned.
*
* `start` is always aligned to `weekStartDay` (it opens column 0); `end` is the
* last in-window day and is left un-aligned.
*/
function resolveWeekRange(dates, range, weekStartDay) {
	if (Array.isArray(range)) {
		const a = toLocalDate(range[0]);
		const b = toLocalDate(range[1]);
		const [low, high] = a.getTime() <= b.getTime() ? [a, b] : [b, a];
		return {
			start: startOfWeek(low, weekStartDay),
			end: high
		};
	}
	if (range === "6m" || range === "12m") {
		const today = localToday();
		return {
			start: startOfWeek(calendarRangeStart(today, range === "6m" ? 6 : 12), weekStartDay),
			end: today
		};
	}
	const normalized = dates.map(toLocalDate);
	if (normalized.length === 0) {
		const today = localToday();
		return {
			start: startOfWeek(today, weekStartDay),
			end: today
		};
	}
	const { min, max } = dateExtent(normalized);
	return {
		start: startOfWeek(min, weekStartDay),
		end: max
	};
}
/**
* The display window used for ghost detection — days outside it are decorative
* ghosts (padding), not real inactive days (bklit `resolveHeatmapDisplayRange`).
* `'6m'`/`'12m'` clamp to [rangeStart, today]; a tuple clamps to its bounds; the
* data-extent case clamps to [min, max].
*/
function resolveDisplayWindow(range, dates, end) {
	if (Array.isArray(range)) {
		const a = toLocalDate(range[0]);
		const b = toLocalDate(range[1]);
		return a.getTime() <= b.getTime() ? {
			start: a,
			end: b
		} : {
			start: b,
			end: a
		};
	}
	if (range === "6m" || range === "12m") return {
		start: calendarRangeStart(end, range === "6m" ? 6 : 12),
		end
	};
	if (dates.length === 0) return {
		start: null,
		end: null
	};
	const { min, max } = dateExtent(dates);
	return {
		start: min,
		end: max
	};
}
/** Whether `date` falls outside the display window (a ghost/padding day). */
function isGhost(date, displayWindow) {
	const time = date.getTime();
	if (displayWindow.end && time > displayWindow.end.getTime()) return true;
	if (displayWindow.start && time < displayWindow.start.getTime()) return true;
	return false;
}
/**
* Builds the full week-column grid for a contribution calendar.
*
* Columns run left→right (one per week); rows run top→bottom (one per weekday,
* rotated so row 0 is `weekStartDay`). Duplicate input dates SUM onto one cell;
* days with no datapoint get value 0. Days outside the display window are
* ghosts: omitted entirely when `hideGhostCells` is true, otherwise emitted with
* `ghost: true` and value 0. `weeks` counts columns either way.
*/
function buildCalendarGrid(data, opts) {
	const { weekStartDay, hideGhostCells } = opts;
	const normalizedDates = data.map((point) => toLocalDate(point.date));
	const { start, end } = resolveWeekRange(normalizedDates, opts.range, weekStartDay);
	const weeks = weekCount(start, end, weekStartDay);
	const valueByDay = /* @__PURE__ */ new Map();
	const missingDays = /* @__PURE__ */ new Set();
	for (const point of data) {
		const key = toLocalDate(point.date).getTime();
		const value = toChartNumber(point.value);
		if (value === null) {
			if (!valueByDay.has(key)) missingDays.add(key);
			continue;
		}
		missingDays.delete(key);
		valueByDay.set(key, (valueByDay.get(key) ?? 0) + value);
	}
	const displayWindow = resolveDisplayWindow(opts.range, normalizedDates, end);
	const cells = [];
	for (let col = 0; col < weeks; col++) for (let row = 0; row < DAYS_PER_WEEK; row++) {
		const date = addDays(start, col * DAYS_PER_WEEK + row);
		const ghost = isGhost(date, displayWindow);
		if (ghost && hideGhostCells) continue;
		cells.push({
			col,
			row,
			date,
			value: valueByDay.get(date.getTime()) ?? 0,
			ghost,
			...missingDays.has(date.getTime()) ? { missing: true } : {}
		});
	}
	return {
		cells,
		weeks,
		start,
		end
	};
}
/**
* Columns (excluding column 0) that open a new calendar quarter — the column
* containing a Jan/Apr/Jul/Oct 1 within the grid's [start, end] window. Used to
* draw quarter separators and anchor quarter labels.
*/
function quarterBoundaryColumns(grid) {
	const columns = /* @__PURE__ */ new Set();
	const startTime = grid.start.getTime();
	const endTime = grid.end.getTime();
	for (let year = grid.start.getFullYear(); year <= grid.end.getFullYear(); year++) for (const month of QUARTER_START_MONTHS) {
		const quarterStart = new Date(year, month, 1);
		const time = quarterStart.getTime();
		if (time <= startTime || time > endTime) continue;
		const col = columnOf(quarterStart, grid.start);
		if (col > 0 && col < grid.weeks) columns.add(col);
	}
	return [...columns].sort((a, b) => a - b);
}
/**
* One short-month label per month, anchored to the column containing that
* month's 1st (bklit month-anchor parity). Months whose 1st falls outside the
* grid's [start, end] window are skipped; duplicate columns are deduped.
*/
function monthLabelColumns(grid) {
	const startTime = grid.start.getTime();
	const endTime = grid.end.getTime();
	const seenColumns = /* @__PURE__ */ new Set();
	const labels = [];
	for (let year = grid.start.getFullYear(); year <= grid.end.getFullYear(); year++) for (let month = 0; month < 12; month++) {
		const first = new Date(year, month, 1);
		const time = first.getTime();
		if (time < startTime || time > endTime) continue;
		const col = columnOf(first, grid.start);
		if (col < 0 || col >= grid.weeks || seenColumns.has(col)) continue;
		seenColumns.add(col);
		labels.push({
			col,
			label: MONTH_LABEL_FMT.format(first)
		});
	}
	return labels.sort((a, b) => a.col - b.col);
}
/**
* The English ordinal for a day-of-month: `1st`, `2nd`, `3rd`, `4th`… with the
* teens (`11th`, `12th`, `13th`) always taking `th` (ported from bklit
* `formatHeatmapOrdinalDay`).
*/
function ordinalDay(day) {
	if (day >= 11 && day <= 13) return `${day}th`;
	switch (day % 10) {
		case 1: return `${day}st`;
		case 2: return `${day}nd`;
		case 3: return `${day}rd`;
		default: return `${day}th`;
	}
}
/**
* The calendar tooltip's header line for a day, e.g.
* `"January 20th 2026 · Tuesday"` — long month, ordinal day, year, then the
* long weekday (bklit renders these as two lines; the shared portal tooltip has
* a single header slot, so they join with a middot).
*/
function formatCalendarTooltipDate(date) {
	const month = TOOLTIP_MONTH_FMT.format(date);
	const day = ordinalDay(date.getDate());
	const weekday = TOOLTIP_WEEKDAY_FMT.format(date);
	return `${month} ${day} ${date.getFullYear()} · ${weekday}`;
}
//#endregion
//#region src/components/Charts/CalendarHeatmap/parts/levelScale.ts
/**
* Maps a contribution value to a legend level 0..4.
*
* `thresholds` is the ascending [t1,t2,t3,t4] cutoff for levels 1..4: a value
* `v` yields the largest `i` with `v >= t[i]`, or 0 if `v < t1`. Defaults to
* `[1,2,3,4]` — the GitHub scale where each of the first four counts is its own
* level and 4+ saturates.
*/
function contributionLevel(value, thresholds = [
	1,
	2,
	3,
	4
]) {
	if (value >= thresholds[3]) return 4;
	if (value >= thresholds[2]) return 3;
	if (value >= thresholds[1]) return 2;
	if (value >= thresholds[0]) return 1;
	return 0;
}
//#endregion
//#region src/components/Charts/CalendarHeatmap/parts/separatorLayout.ts
/**
* Column indices where a vertical separator is drawn.
*
* `'quarter'` delegates to the grid's calendar-quarter boundaries. `{ every: N }`
* places a separator before every Nth column (`N, 2N, …`), never at column 0 and
* never at/after the last column; a non-positive `N` or one that meets/exceeds
* the grid width yields none.
*/
function separatorColumns(grid, cfg) {
	if (cfg.groupBy === "quarter") return quarterBoundaryColumns(grid);
	const { every } = cfg.groupBy;
	if (every <= 0 || grid.weeks <= every) return [];
	const columns = [];
	for (let col = every; col < grid.weeks; col += every) columns.push(col);
	return columns;
}
/**
* Per-column extra x-offset (px). Each column is shifted right by `spacing` for
* every separator at or before it, so the gutters accumulate left→right.
* Returns one offset per column, length `weeks`.
*/
function columnXOffsets(weeks, separatorCols, spacing) {
	const sorted = [...separatorCols].sort((a, b) => a - b);
	const offsets = [];
	for (let col = 0; col < weeks; col++) {
		let crossed = 0;
		for (const separator of sorted) if (separator <= col) crossed++;
		else break;
		offsets.push(crossed * spacing);
	}
	return offsets;
}
/**
* Quarter labels for a `'quarter'`-grouped grid. The leading group opens at
* column 0; each boundary column opens the next group. Because every in-window
* quarter start is a boundary, the groups are consecutive quarters — so labels
* advance one quarter per group from the leading group's quarter (the quarter
* containing the last day of column 0), rolling the year on the Q4→Q1 wrap.
*/
function quarterLabels(grid, boundaryCols) {
	const col0End = new Date(grid.start);
	col0End.setDate(col0End.getDate() + 6);
	const firstQuarter = Math.floor(col0End.getMonth() / 3) + 1;
	const firstYear = col0End.getFullYear();
	return [0, ...boundaryCols].map((col, index) => {
		const quarterOrdinal = firstQuarter - 1 + index;
		return {
			col,
			quarter: quarterOrdinal % 4 + 1,
			year: firstYear + Math.floor(quarterOrdinal / 4)
		};
	});
}
/**
* Resolves a {@link SeparatorConfig} against the grid into the drawing inputs:
* the separator columns, the per-column gutter offsets, the resolved spacing,
* and (quarter mode + `showLabels` only) the quarter labels. `spacing` defaults
* to 0, matching a hairline separator that does not shift the grid.
*/
function resolveCalendarSeparators(grid, cfg) {
	const spacing = cfg.spacing ?? 0;
	const columns = separatorColumns(grid, cfg);
	return {
		columns,
		offsets: columnXOffsets(grid.weeks, columns, spacing),
		spacing,
		labels: cfg.showLabels && cfg.groupBy === "quarter" ? quarterLabels(grid, columns) : []
	};
}
//#endregion
//#region src/components/Charts/utils/rampUtils.ts
/**
* Evenly-spaced stops sampled from an ordered ramp, endpoints always included.
*
* Collapses a palette of any length to exactly `count` colors: stop `i` maps to
* ramp position `i / (count - 1)`, rounded to the nearest source index. Stop 0
* is always `colors[0]` and the last stop always `colors[last]`, so the sampled
* scale keeps the ramp's low→high ordering (the same convention HeatmapChart's
* quantize ramp uses). A single-color ramp repeats that color; an empty ramp
* yields an empty array (callers resolve a non-empty ramp via `resolvePalette`
* first).
*/
function sampleRampStops(colors, count) {
	if (count <= 0 || colors.length === 0) return [];
	if (colors.length === 1) return Array.from({ length: count }, () => colors[0]);
	if (count === 1) return [colors[0]];
	const lastSource = colors.length - 1;
	const lastStop = count - 1;
	return Array.from({ length: count }, (_, i) => {
		return colors[Math.round(i / lastStop * lastSource)];
	});
}
//#endregion
//#region src/components/Charts/hooks/cartesian/useCalendarHeatmapOrchestrator.ts
const LEVEL_COUNT = 5;
const MIN_CELL = 2;
const ROW_COUNT = 7;
const WEEKDAY_LABEL_GAP = 6;
const WEEKDAY_GUTTER_MIN = 24;
const MONTH_LABEL_BOTTOM_GAP = 4;
const GUTTER_RIGHT = 0;
const WEEKDAY_REFERENCE_SUNDAY = new Date(1970, 0, 4);
const WEEKDAY_SHORT_FMT = new Intl.DateTimeFormat("en-US", { weekday: "short" });
const WEEKDAY_INITIAL_FMT = new Intl.DateTimeFormat("en-US", { weekday: "narrow" });
/** The weekday name for grid row `row` under `weekStartDay`. */
function weekdayLabel(weekStartDay, row, format) {
	const date = new Date(WEEKDAY_REFERENCE_SUNDAY);
	date.setDate(date.getDate() + (weekStartDay + row) % ROW_COUNT);
	return (format === "initial" ? WEEKDAY_INITIAL_FMT : WEEKDAY_SHORT_FMT).format(date);
}
/** The rows that get a left-hand weekday label, with their formatted text. */
function buildWeekdayTicks(weekStartDay, filter, format) {
	const ticks = [];
	for (let row = 0; row < ROW_COUNT; row++) {
		if (filter === "odd" && row % 2 === 0) continue;
		if (filter === "even" && row % 2 === 1) continue;
		ticks.push({
			row,
			label: weekdayLabel(weekStartDay, row, format)
		});
	}
	return ticks;
}
/** Normalize the sparse `levelStyles` prop to a fixed length-5 array. */
function normalizeLevelStyles(levelStyles) {
	return Array.from({ length: LEVEL_COUNT }, (_, level) => levelStyles?.[level] ?? null);
}
/**
* Orchestrator for the CalendarHeatmap: a 7-row week-column grid where the VALUE
* axis is a discrete 0..4 contribution level (GitHub-contributions style).
* Follows the funnel/heatmap standalone fit-only shape — the calendar-grid math
* comes from the pure `parts/` modules, the level ramp is five stops sampled
* from `resolvePalette` (the low→high ordering HeatmapChart's quantize ramp
* uses), and hover is per-cell (each cell owns its mouse handlers; mouse-only,
* like heatmap/funnel).
*/
function useCalendarHeatmapOrchestrator({ data, themePaletteName, customPalette, levelColors: levelColorsProp, levelStyles: levelStylesProp, thresholds, range, layout, binSize, gap, weekStartDay, hideGhostCells, weekdayTickFilter, weekdayLabelFormat, showMonthLabels, columnSeparators, showLegend, valueLabel, formatTooltipLabel, width, height }) {
	const containerRef = useRef(null);
	const legendRef = useRef(null);
	const { hovered: hoveredCell, mousePos, handleMouseMove: handleCellMouseMove, handleMouseLeave } = usePerElementHover();
	const [hoveredLevel, setHoveredLevel] = useState(null);
	const { isPrinting, containerWidth, containerHeight, isEmpty, legendHeight } = useChartShell({
		data,
		showLegend,
		containerRef,
		legendRef,
		width,
		height
	});
	const context = useCanvasContextForLabelSize();
	const { theme, mode } = useTheme();
	const levelStyles = useMemo(() => normalizeLevelStyles(levelStylesProp), [levelStylesProp]);
	const levelColors = useMemo(() => {
		const ramp = customPalette ? resolvePalette(theme, themePaletteName, customPalette) : orientRampToSurface(resolvePalette(theme, themePaletteName), mode);
		return (levelColorsProp ? [...levelColorsProp] : sampleRampStops(ramp, LEVEL_COUNT)).map((color, level) => levelStyles[level]?.color ?? color);
	}, [
		levelColorsProp,
		theme,
		mode,
		themePaletteName,
		customPalette,
		levelStyles
	]);
	const grid = useMemo(() => buildCalendarGrid(data, {
		range,
		weekStartDay,
		hideGhostCells
	}), [
		data,
		range,
		weekStartDay,
		hideGhostCells
	]);
	const cells = useMemo(() => grid.cells.map((cell) => ({
		...cell,
		level: contributionLevel(cell.value, thresholds)
	})), [grid, thresholds]);
	const monthLabels = useMemo(() => showMonthLabels ? monthLabelColumns(grid) : [], [showMonthLabels, grid]);
	const weekdayTicks = useMemo(() => buildWeekdayTicks(weekStartDay, weekdayTickFilter, weekdayLabelFormat), [
		weekStartDay,
		weekdayTickFilter,
		weekdayLabelFormat
	]);
	const separators = useMemo(() => columnSeparators ? resolveCalendarSeparators(grid, columnSeparators) : {
		columns: [],
		offsets: [],
		spacing: 0,
		labels: []
	}, [columnSeparators, grid]);
	const totalGutter = separators.columns.length * separators.spacing;
	const gutterLeft = useMemo(() => {
		let max = 0;
		for (const tick of weekdayTicks) max = Math.max(max, context.measureText(tick.label).width);
		return Math.max(WEEKDAY_GUTTER_MIN, Math.ceil(max) + WEEKDAY_LABEL_GAP * 2);
	}, [weekdayTicks, context]);
	const labelRowHeight = Math.ceil(parseLineHeight(context.font)) + MONTH_LABEL_BOTTOM_GAP;
	const gutterTop = (separators.labels.length > 0 ? labelRowHeight : 0) + (showMonthLabels ? labelRowHeight : 0);
	const weeks = grid.weeks;
	const innerWidth = Math.max(0, (containerWidth || 0) - gutterLeft - GUTTER_RIGHT - totalGutter);
	const totalHeight = containerHeight || (typeof height === "number" ? height : 0) || 296;
	let pitchX;
	let pitchY;
	if (binSize && binSize > 0) {
		pitchX = binSize;
		pitchY = binSize;
	} else if (layout === "fill") {
		const availableHeight = Math.max(0, totalHeight - gutterTop - legendHeight);
		pitchX = innerWidth / weeks;
		pitchY = availableHeight / ROW_COUNT;
	} else {
		const cell = innerWidth / weeks;
		pitchX = cell;
		pitchY = cell;
	}
	pitchX = Math.max(pitchX, gap + MIN_CELL);
	pitchY = Math.max(pitchY, gap + MIN_CELL);
	const cellW = pitchX - gap;
	const cellH = pitchY - gap;
	const plotWidth = weeks * pitchX + totalGutter;
	const plotHeight = ROW_COUNT * pitchY;
	const svgWidth = gutterLeft + plotWidth + GUTTER_RIGHT;
	const svgHeight = gutterTop + plotHeight;
	const tooltipPayload = useMemo(() => {
		if (!hoveredCell) return null;
		return {
			label: formatCalendarTooltipDate(hoveredCell.date),
			items: [{
				name: valueLabel,
				value: hoveredCell.missing ? MISSING_VALUE_LABEL : formatTooltipLabel ? formatTooltipLabel(hoveredCell.value, hoveredCell.date) : hoveredCell.value,
				color: levelColors[hoveredCell.level] ?? levelColors[0] ?? "#000000"
			}]
		};
	}, [
		hoveredCell,
		levelColors,
		valueLabel,
		formatTooltipLabel
	]);
	const highlightedLevel = hoveredLevel ?? hoveredCell?.level ?? null;
	const containerStyle = useMemo(() => {
		const vars = {};
		for (let level = 0; level < LEVEL_COUNT; level++) vars[`--${CHART_CLASS_PREFIX}-calendar-heatmap-level-${level}`] = levelColors[level] ?? "#000000";
		return {
			...buildContainerStyle({}, width, height),
			...vars
		};
	}, [
		levelColors,
		width,
		height
	]);
	return {
		refs: {
			containerRef,
			legendRef
		},
		isPrinting,
		isEmpty,
		cells,
		levelColors,
		levelStyles,
		monthLabels,
		weekdayTicks,
		separators,
		dimensions: {
			containerWidth,
			svgWidth,
			svgHeight,
			gutterLeft,
			gutterTop,
			pitchX,
			pitchY,
			cellW,
			cellH,
			gap,
			plotHeight,
			monthLabelY: gutterTop - MONTH_LABEL_BOTTOM_GAP,
			weekdayLabelX: gutterLeft - WEEKDAY_LABEL_GAP
		},
		hover: {
			hoveredCell,
			mousePos,
			handleCellMouseMove,
			handleMouseLeave,
			hoveredLevel,
			highlightedLevel,
			setHoveredLevel
		},
		tooltip: { tooltipPayload },
		style: { containerStyle }
	};
}
//#endregion
//#region src/components/Charts/CalendarHeatmap/parts/staggerSeed.ts
const LCG_MULTIPLIER = 1664525;
const LCG_INCREMENT = 1013904223;
const UINT32 = 2 ** 32;
/** Default share of the entrance window spent on staggered per-cell delays. */
const DEFAULT_STAGGER_SPREAD = .6;
/** Combines grid coordinates into a seed (bklit `heatmapCellSeed` parity). */
function cellSeed(col, row) {
	return col * 1009 + row * 9176;
}
/** One LCG step, kept in the unsigned 32-bit range. */
function lcgNext(state) {
	return (state * LCG_MULTIPLIER + LCG_INCREMENT) % UINT32;
}
/**
* Deterministic pseudo-random ratio in `[0, 1)` for the cell at (`col`, `row`).
* Same inputs always yield the same ratio; distinct cells spread across the
* range so the entrance fade-in reads as an organic scatter, not a sweep.
*/
function cellStaggerRatio(col, row) {
	return lcgNext(cellSeed(col, row)) / UINT32;
}
/**
* Per-cell entrance delay in milliseconds: `ratio * durationMs * spread`, so
* every cell begins fading within `durationMs * spread` of the animation start.
* `spread` (0..1, default 0.6) is the fraction of the window used for the
* scatter — smaller values tighten the cells toward a simultaneous reveal.
*/
function cellStaggerDelayMs(col, row, durationMs, spread = DEFAULT_STAGGER_SPREAD) {
	return cellStaggerRatio(col, row) * durationMs * spread;
}
//#endregion
//#region src/components/Charts/CalendarHeatmap/parts/CalendarCells.tsx
const CELL_RADIUS = 2;
/** Per-row opacity multiplier: a flat number, an indexed array, or 1. */
function resolveRowOpacity(row, rowOpacity) {
	if (rowOpacity === void 0) return 1;
	if (Array.isArray(rowOpacity)) return rowOpacity[row] ?? 1;
	return rowOpacity;
}
/**
* The cell grid: one `<rect>` per non-ghost calendar day. Fill comes from the
* per-level `levelFills` entry — a level CSS var
* (`--<prefix>-calendar-heatmap-level-N`) or a `url(#pattern)` when that level
* sets one — so a level can be restyled without re-rendering; the entrance is an
* opacity fade with a deterministic per-cell delay. Each cell x also picks up
* its column's separator-gutter offset. Hover highlight is pure CSS (`:hover`
* stroke) — these handlers only feed the tooltip/click state. `rowOpacity` dims
* via fill-opacity, NOT opacity, so it never fights the entrance keyframe's
* forwards `opacity`.
*/
function CalendarCells({ cells, classPrefix, pitchX, pitchY, cellW, cellH, gap, levelFills, xOffsets, rowOpacity, animate, animationDuration, onCellMouseMove, onCellMouseLeave, onClick }) {
	const handleClick = useCallback((cell) => {
		onClick?.(cell.date, cell.missing ? null : cell.value);
	}, [onClick]);
	return /* @__PURE__ */ jsx("g", { children: cells.map((cell) => {
		const { className: animatedClass, animationDelay } = entranceProps(animate, `${classPrefix}-cell--animated`, cellStaggerDelayMs(cell.col, cell.row, animationDuration));
		const modifiers = [
			animatedClass,
			`${classPrefix}-cell--level-${cell.level}`,
			cell.ghost ? `${classPrefix}-cell--ghost` : "",
			cell.missing ? `${classPrefix}-cell--missing` : ""
		].filter(Boolean).join(" ");
		const opacity = resolveRowOpacity(cell.row, rowOpacity);
		return /* @__PURE__ */ jsx("rect", {
			className: `${classPrefix}-cell${modifiers ? ` ${modifiers}` : ""}`,
			x: cell.col * pitchX + gap / 2 + (xOffsets[cell.col] ?? 0),
			y: cell.row * pitchY + gap / 2,
			width: cellW,
			height: cellH,
			rx: CELL_RADIUS,
			fillOpacity: opacity !== 1 ? opacity : void 0,
			style: {
				fill: cell.missing ? void 0 : levelFills[cell.level],
				animationDelay,
				cursor: onClick ? "pointer" : void 0
			},
			onMouseMove: (event) => onCellMouseMove(event, cell),
			onMouseLeave: onCellMouseLeave,
			onClick: () => handleClick(cell)
		}, `${cell.col}-${cell.row}`);
	}) });
}
//#endregion
//#region src/components/Charts/CalendarHeatmap/parts/CalendarPatternDefs.tsx
/** Default pattern stroke — a theme-adaptive contrast token over the tile. */
const DEFAULT_PATTERN_STROKE = "var(--openui-foreground)";
/** The SVG `<pattern>` id for a level, namespaced by the chart's `useId` base. */
function calendarPatternId(baseId, level) {
	return `${baseId}-pattern-level-${level}`;
}
function diagonalPath(w, h) {
	return `M 0,${h} l ${w},${-h} M ${-w / 4},${h / 4} l ${w / 2},${-h / 2} M ${3 / 4 * w},${5 / 4 * h} l ${w / 2},${-h / 2}`;
}
function diagonalRtlPath(w, h) {
	return `M 0,0 l ${w},${h} M ${-w / 4},${3 / 4 * h} l ${w / 2},${h / 2} M ${3 / 4 * w},${-h / 4} l ${w / 2},${h / 2}`;
}
/** Tile geometry per preset, mirroring bklit `patternPresetTileSize` (cross ×1.33). */
function patternTile(pattern) {
	switch (pattern) {
		case "diagonal": return {
			width: 6,
			height: 6,
			strokeWidth: 1,
			paths: [diagonalPath(6, 6)]
		};
		case "horizontal": return {
			width: 6,
			height: 6,
			strokeWidth: 1,
			paths: [`M 0,3 l 6,0`]
		};
		case "vertical": return {
			width: 6,
			height: 6,
			strokeWidth: 1,
			paths: [`M 3,0 l 0,6`]
		};
		case "cross": {
			const w = 8 * 1.33;
			const h = 8 * 1.33;
			return {
				width: w,
				height: h,
				strokeWidth: 1.33,
				paths: [diagonalPath(w, h), diagonalRtlPath(w, h)]
			};
		}
		case "dots": return {
			width: 10,
			height: 10,
			strokeWidth: 0,
			dotRadius: 1.5
		};
	}
}
/** A single `<pattern>`: the level color as a background tile + the overlay. */
function CalendarPattern({ id, pattern, tileBackground, stroke }) {
	const tile = patternTile(pattern);
	return /* @__PURE__ */ jsxs("pattern", {
		id,
		width: tile.width,
		height: tile.height,
		patternUnits: "userSpaceOnUse",
		children: [/* @__PURE__ */ jsx("rect", {
			width: tile.width,
			height: tile.height,
			fill: tileBackground
		}), tile.dotRadius != null ? /* @__PURE__ */ jsx("circle", {
			cx: tile.width / 2,
			cy: tile.height / 2,
			r: tile.dotRadius,
			fill: stroke
		}) : tile.paths?.map((d, index) => /* @__PURE__ */ jsx("path", {
			d,
			stroke,
			strokeWidth: tile.strokeWidth,
			strokeLinecap: "square",
			fill: "transparent",
			shapeRendering: "auto"
		}, index))]
	});
}
/**
* The `<defs>` of tile patterns for any level whose `levelStyle` sets a
* `pattern`. Each pattern paints the level's color as the tile background and
* overlays the hatch/dots in `patternColor` (defaulting to the theme foreground)
* — bklit's overlay-on-color look. Cells and legend swatches reference these by
* `url(#…)` via {@link calendarPatternId}. Renders nothing when no level
* carries a pattern.
*/
function CalendarPatternDefs({ baseId, levelStyles, levelColors }) {
	const patterns = levelStyles.flatMap((style, level) => {
		const pattern = style?.pattern;
		if (!pattern) return [];
		return [/* @__PURE__ */ jsx(CalendarPattern, {
			id: calendarPatternId(baseId, level),
			pattern,
			tileBackground: levelColors[level] ?? "#000000",
			stroke: style?.patternColor?.trim() || DEFAULT_PATTERN_STROKE
		}, level)];
	});
	if (patterns.length === 0) return null;
	return /* @__PURE__ */ jsx("defs", { children: patterns });
}
//#endregion
//#region src/components/Charts/CalendarHeatmap/parts/CalendarLegend.tsx
/** Opacity of inactive swatches while a level is highlighted (bklit parity). */
const INACTIVE_OPACITY = .3;
const SWATCH_SIZE = 12;
const SWATCH_RADIUS = 2;
const LEVELS = [
	0,
	1,
	2,
	3,
	4
];
/** One legend square — a colored tile, or a patterned tile via the shared defs. */
function LegendSwatch({ level, color, pattern, patternBaseId, classPrefix }) {
	if (pattern) return /* @__PURE__ */ jsx("svg", {
		className: `${classPrefix}-legend-swatch`,
		width: SWATCH_SIZE,
		height: SWATCH_SIZE,
		"aria-hidden": "true",
		children: /* @__PURE__ */ jsx("rect", {
			width: SWATCH_SIZE,
			height: SWATCH_SIZE,
			rx: SWATCH_RADIUS,
			fill: `url(#${calendarPatternId(patternBaseId, level)})`
		})
	});
	return /* @__PURE__ */ jsx("span", {
		className: `${classPrefix}-legend-swatch`,
		style: { backgroundColor: color },
		"aria-hidden": "true"
	});
}
/**
* The Less→More scale legend. `swatches` renders five discrete tiles (patterned
* when a level sets one); `gradient` renders a continuous color bar with
* invisible per-level hit segments. Both bracket with the Less/More labels and
* are bidirectionally linked to the grid: hovering a level dims the non-matching
* cells and highlights that swatch, and (via `highlightedLevel`) a hovered cell
* highlights its swatch here. Forwards its ref so the shell can reserve height.
*/
const CalendarLegend = forwardRef(function CalendarLegend({ variant, levelColors, levelStyles, patternBaseId, labels, highlightedLevel, onLevelEnter, onLevelLeave, classPrefix }, ref) {
	const isDimming = highlightedLevel !== null;
	const swatchOpacity = (level) => isDimming && highlightedLevel !== level ? INACTIVE_OPACITY : 1;
	const gradientStops = levelColors.map((color, index) => `${color} ${index / (LEVELS.length - 1) * 100}%`).join(", ");
	return /* @__PURE__ */ jsxs("div", {
		ref,
		className: `${classPrefix}-legend`,
		children: [
			/* @__PURE__ */ jsx("span", {
				className: `${classPrefix}-legend-label`,
				children: labels.less
			}),
			variant === "gradient" ? /* @__PURE__ */ jsx("div", {
				className: `${classPrefix}-legend-gradient`,
				style: { background: `linear-gradient(to right, ${gradientStops})` },
				children: LEVELS.map((level) => /* @__PURE__ */ jsx("span", {
					className: `${classPrefix}-legend-gradient-hit`,
					style: {
						left: `${level / LEVELS.length * 100}%`,
						width: `${1 / LEVELS.length * 100}%`
					},
					onPointerEnter: () => onLevelEnter(level),
					onPointerLeave: onLevelLeave
				}, level))
			}) : /* @__PURE__ */ jsx("div", {
				className: `${classPrefix}-legend-swatches`,
				children: LEVELS.map((level) => /* @__PURE__ */ jsx("span", {
					className: `${classPrefix}-legend-swatch-slot`,
					style: { opacity: swatchOpacity(level) },
					onPointerEnter: () => onLevelEnter(level),
					onPointerLeave: onLevelLeave,
					children: /* @__PURE__ */ jsx(LegendSwatch, {
						level,
						color: levelColors[level] ?? "#000000",
						pattern: Boolean(levelStyles[level]?.pattern),
						patternBaseId,
						classPrefix
					})
				}, level))
			}),
			/* @__PURE__ */ jsx("span", {
				className: `${classPrefix}-legend-label`,
				children: labels.more
			})
		]
	});
});
//#endregion
//#region src/components/Charts/CalendarHeatmap/parts/CalendarSeparators.tsx
/**
* The vertical column separators, drawn inside the plot group (already
* translated to the grid origin). A rule at column `c` sits in the gutter its
* offset opened — centered when `spacing > 0`, otherwise in the cell gap
* (bklit `getHeatmapSeparatorX` parity). Color/dash come from props; the base
* stroke token lives in CSS so an unstyled rule still reads in both themes.
*/
function CalendarSeparators({ columns, offsets, pitchX, spacing, gap, plotHeight, stroke, dashed, classPrefix }) {
	return /* @__PURE__ */ jsx("g", { children: columns.map((col) => {
		const x = col * pitchX + (offsets[col] ?? 0) - (spacing > 0 ? spacing / 2 : gap / 2);
		return /* @__PURE__ */ jsx("line", {
			className: `${classPrefix}-separator`,
			x1: x,
			x2: x,
			y1: 0,
			y2: plotHeight,
			style: stroke ? { stroke } : void 0,
			strokeDasharray: dashed ? "4,4" : void 0
		}, col);
	}) });
}
/**
* The quarter labels for `groupBy: 'quarter'`, rendered as HTML positioned over
* the plot (absolute, relative to the plot wrapper which shares the SVG's left
* origin). Each label left-anchors to its group's opening column, matching the
* separator rule below it.
*/
function CalendarSeparatorLabels({ labels, offsets, pitchX, gutterLeft, format, classPrefix }) {
	return /* @__PURE__ */ jsx(Fragment$1, { children: labels.map(({ col, quarter, year }) => /* @__PURE__ */ jsx("span", {
		className: `${classPrefix}-quarter-label`,
		style: {
			position: "absolute",
			top: 0,
			left: gutterLeft + col * pitchX + (offsets[col] ?? 0)
		},
		children: format(quarter, year)
	}, col)) });
}
//#endregion
//#region src/components/Charts/CalendarHeatmap/parts/MonthAxis.tsx
/**
* The top month axis: an SVG `<text>` per month, left-anchored to the column
* that contains that month's 1st. Rendered inside a group already translated to
* the grid's left edge, so `col * pitchX` (plus its separator-gutter offset)
* lines each label up with its column.
*/
function MonthAxis({ labels, pitchX, xOffsets, y, classPrefix }) {
	return /* @__PURE__ */ jsx("g", { children: labels.map(({ col, label }) => /* @__PURE__ */ jsx("text", {
		x: col * pitchX + (xOffsets[col] ?? 0),
		y,
		className: `${classPrefix}-month-label`,
		children: label
	}, col)) });
}
//#endregion
//#region src/components/Charts/CalendarHeatmap/parts/useDelayedHover.ts
/**
* Show/hide-delayed passthrough for a hover payload, ported from bklit's
* `useDelayedTooltipData`. Returns `active` verbatim once shown, but debounces
* the transitions: the first appearance waits `show` ms, and after the pointer
* leaves (`active` → `null`) the last payload lingers for `hide` ms so a quick
* hop between adjacent cells doesn't flicker the tooltip.
*
* While already visible, position/value changes pass through immediately (only
* the show and hide edges are delayed). Not a pure module — timers + effect
* cleanup — so it carries no vitest (the bench smoke test drives the DOM).
*/
function useDelayedHover(active, delay) {
	const show = delay?.show ?? 0;
	const hide = delay?.hide ?? 120;
	const [display, setDisplay] = useState(null);
	const isShowingRef = useRef(false);
	const showTimerRef = useRef(void 0);
	const hideTimerRef = useRef(void 0);
	useEffect(() => {
		if (showTimerRef.current) {
			clearTimeout(showTimerRef.current);
			showTimerRef.current = void 0;
		}
		if (hideTimerRef.current) {
			clearTimeout(hideTimerRef.current);
			hideTimerRef.current = void 0;
		}
		if (active) {
			if (isShowingRef.current || show === 0) {
				isShowingRef.current = true;
				setDisplay(active);
				return;
			}
			showTimerRef.current = setTimeout(() => {
				isShowingRef.current = true;
				setDisplay(active);
			}, show);
			return;
		}
		if (hide === 0) {
			isShowingRef.current = false;
			setDisplay(null);
			return;
		}
		hideTimerRef.current = setTimeout(() => {
			isShowingRef.current = false;
			setDisplay(null);
		}, hide);
	}, [
		active,
		show,
		hide
	]);
	useEffect(() => () => {
		if (showTimerRef.current) clearTimeout(showTimerRef.current);
		if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
	}, []);
	return display;
}
//#endregion
//#region src/components/Charts/CalendarHeatmap/parts/WeekdayAxis.tsx
/**
* The left weekday axis: an end-anchored SVG `<text>` per labeled row, centered
* on the row band. Rendered inside a group already translated down past the top
* month gutter, so `row * pitchY` lines each label up with its cell row.
*/
function WeekdayAxis({ ticks, pitchY, x, classPrefix }) {
	return /* @__PURE__ */ jsx("g", { children: ticks.map(({ row, label }) => /* @__PURE__ */ jsx("text", {
		x,
		y: row * pitchY + pitchY / 2,
		textAnchor: "end",
		dominantBaseline: "central",
		className: `${classPrefix}-weekday-label`,
		children: label
	}, row)) });
}
//#endregion
//#region src/components/Charts/CalendarHeatmap/CalendarHeatmap.tsx
const CLASS_PREFIX = `${CHART_CLASS_PREFIX}-calendar-heatmap`;
/** `` (q, year) => `Q1 2026` `` — the default quarter-label formatter. */
const defaultQuarterLabel = (quarter, year) => `Q${quarter} ${year}`;
function CalendarHeatmap(props) {
	const { data, range, thresholds, levelColors, levelStyles, layout = "fluid", binSize, gap = 3, weekStartDay = 0, hideGhostCells = true, weekdayTickFilter = "odd", weekdayLabelFormat = "full", showMonthLabels = true, columnSeparators, legendVariant = "swatches", legendLabels, valueLabel = "Contributions", formatTooltipLabel, tooltipDelay, rowOpacity, isAnimationActive = false, animationDuration = 1600, width, height, customPalette, onClick, className } = props;
	const showLegend = legendVariant !== "none";
	const orch = useCalendarHeatmapOrchestrator({
		data: data ?? [],
		themePaletteName: "defaultChartPalette",
		customPalette,
		levelColors,
		levelStyles,
		thresholds,
		range,
		layout,
		binSize,
		gap,
		weekStartDay,
		hideGhostCells,
		weekdayTickFilter,
		weekdayLabelFormat,
		showMonthLabels,
		columnSeparators,
		showLegend,
		valueLabel,
		formatTooltipLabel,
		width,
		height
	});
	const animate = useEffectiveAnimation(isAnimationActive);
	const patternBaseId = useId().replace(/:/g, "");
	const { separators, dimensions: { svgWidth, svgHeight, gutterLeft, gutterTop, pitchX, pitchY, cellW, cellH, plotHeight, monthLabelY, weekdayLabelX } } = orch;
	const levelFills = useMemo(() => orch.levelStyles.map((style, level) => style?.pattern ? `url(#${calendarPatternId(patternBaseId, level)})` : `var(--${CLASS_PREFIX}-level-${level})`), [orch.levelStyles, patternBaseId]);
	const handleLevelEnter = (level) => {
		orch.hover.setHoveredLevel(level);
		orch.hover.handleMouseLeave();
	};
	const handleLevelLeave = () => orch.hover.setHoveredLevel(null);
	const shownTooltip = useDelayedHover(useMemo(() => orch.tooltip.tooltipPayload && orch.hover.mousePos ? {
		...orch.tooltip.tooltipPayload,
		viewportPosition: orch.hover.mousePos
	} : null, [orch.tooltip.tooltipPayload, orch.hover.mousePos]), tooltipDelay);
	const labelFormat = columnSeparators?.labelFormat ?? defaultQuarterLabel;
	return /* @__PURE__ */ jsx(ChartShell, {
		containerRef: orch.refs.containerRef,
		classPrefix: CLASS_PREFIX,
		className,
		style: orch.style.containerStyle,
		isEmpty: orch.isEmpty,
		children: () => /* @__PURE__ */ jsxs(Fragment$1, { children: [
			/* @__PURE__ */ jsxs("div", {
				className: `${CLASS_PREFIX}-plot`,
				style: {
					position: "relative",
					width: svgWidth
				},
				children: [/* @__PURE__ */ jsxs("svg", {
					width: svgWidth,
					height: svgHeight,
					style: { overflow: "visible" },
					role: "img",
					"aria-label": "Calendar heatmap chart",
					children: [
						/* @__PURE__ */ jsx(CalendarPatternDefs, {
							baseId: patternBaseId,
							levelStyles: orch.levelStyles,
							levelColors: orch.levelColors
						}),
						showMonthLabels && /* @__PURE__ */ jsx("g", {
							transform: `translate(${gutterLeft}, 0)`,
							children: /* @__PURE__ */ jsx(MonthAxis, {
								labels: orch.monthLabels,
								pitchX,
								xOffsets: separators.offsets,
								y: monthLabelY,
								classPrefix: CLASS_PREFIX
							})
						}),
						/* @__PURE__ */ jsx("g", {
							transform: `translate(0, ${gutterTop})`,
							children: /* @__PURE__ */ jsx(WeekdayAxis, {
								ticks: orch.weekdayTicks,
								pitchY,
								x: weekdayLabelX,
								classPrefix: CLASS_PREFIX
							})
						}),
						/* @__PURE__ */ jsxs("g", {
							transform: `translate(${gutterLeft}, ${gutterTop})`,
							onMouseLeave: orch.hover.handleMouseLeave,
							[`data-${CHART_CLASS_PREFIX}-highlight-level`]: orch.hover.hoveredLevel ?? void 0,
							children: [/* @__PURE__ */ jsx(CalendarCells, {
								cells: orch.cells,
								classPrefix: CLASS_PREFIX,
								pitchX,
								pitchY,
								cellW,
								cellH,
								gap,
								levelFills,
								xOffsets: separators.offsets,
								rowOpacity,
								animate,
								animationDuration,
								onCellMouseMove: orch.hover.handleCellMouseMove,
								onCellMouseLeave: orch.hover.handleMouseLeave,
								onClick
							}), /* @__PURE__ */ jsx(CalendarSeparators, {
								columns: separators.columns,
								offsets: separators.offsets,
								pitchX,
								spacing: separators.spacing,
								gap,
								plotHeight,
								stroke: columnSeparators?.stroke,
								dashed: columnSeparators?.dashed,
								classPrefix: CLASS_PREFIX
							})]
						})
					]
				}), /* @__PURE__ */ jsx(CalendarSeparatorLabels, {
					labels: separators.labels,
					offsets: separators.offsets,
					pitchX,
					gutterLeft,
					format: labelFormat,
					classPrefix: CLASS_PREFIX
				})]
			}),
			showLegend && /* @__PURE__ */ jsx(CalendarLegend, {
				ref: orch.refs.legendRef,
				variant: legendVariant === "gradient" ? "gradient" : "swatches",
				levelColors: orch.levelColors,
				levelStyles: orch.levelStyles,
				patternBaseId,
				labels: {
					less: legendLabels?.less ?? "Less",
					more: legendLabels?.more ?? "More"
				},
				highlightedLevel: orch.hover.highlightedLevel,
				onLevelEnter: handleLevelEnter,
				onLevelLeave: handleLevelLeave,
				classPrefix: CLASS_PREFIX
			}),
			shownTooltip && /* @__PURE__ */ jsx(ChartTooltip, {
				label: shownTooltip.label,
				items: shownTooltip.items,
				viewportPosition: shownTooltip.viewportPosition
			})
		] })
	});
}
//#endregion
//#region src/components/Charts/shared/mini/MiniChartFrame.tsx
/** Smallest frame side, in px; matches `min-width` / `min-height` in miniChart.scss. */
const MIN_MINI_SIZE = 100;
/**
* The square frame every mini chart draws in: `size` sets width and height (default "100%"), kept square and at
* least 100px each way. Measures itself and hands the svg size to `children`.
*/
function MiniChartFrame({ chart, size = "100%", className, onClick, children }) {
	const ref = useRef(null);
	const side = typeof size === "number" ? Math.max(size, MIN_MINI_SIZE) : size;
	const { width, height } = useContainerSize(ref, side, side);
	return /* @__PURE__ */ jsx("div", {
		ref,
		className: clsx(`${CHART_CLASS_PREFIX}-mini-chart`, `${CHART_CLASS_PREFIX}-mini-${chart}-chart-container`, onClick && `openui-mini-chart--clickable`, className),
		style: {
			width: side,
			height: side
		},
		onClick,
		children: width > 0 && height > 0 && /* @__PURE__ */ jsx("svg", {
			width,
			height,
			viewBox: `0 0 ${width} ${height}`,
			role: "img",
			"aria-label": `Mini ${chart} chart`,
			children: children(width, height)
		})
	});
}
//#endregion
//#region src/components/Charts/shared/mini/miniChartUtils.ts
/** Numbers or `{ value, label? }` objects → `{ value, label }`, labels defaulting to "Item N". */
const toMiniChartPoints = (data) => data.map((item, index) => item !== null && typeof item === "object" ? {
	value: toChartNumber(item.value),
	label: item.label || `Item ${index + 1}`
} : {
	value: toChartNumber(item),
	label: `Item ${index + 1}`
});
/** Indexes of points with no value on either side: they need a dot to be seen. */
const miniLonePoints = (points) => points.flatMap((p, i) => p.value !== null && points[i - 1]?.value == null && points[i + 1]?.value == null ? [i] : []);
/**
* The most recent area/line points that fit `width`: n points span
* (n - 1) gaps of MINI_POINT_SPACING. Everything when unmeasured (width 0).
*/
const recentPointsThatFit = (data, width) => {
	if (width <= 0 || data.length === 0) return [...data];
	const maxItems = Math.floor((width + 20) / 20);
	return maxItems >= data.length ? [...data] : data.slice(-maxItems);
};
/** Horizontal room the bar chart keeps free: its 4px side padding, both sides. */
const MINI_BAR_HORIZONTAL_PADDING = 8;
/** The most recent bars that fit `width` (8px bar + 10px gap each). */
const recentBarsThatFit = (data, width) => {
	if (width <= 0 || data.length === 0) return [...data];
	const maxItems = Math.floor((width - MINI_BAR_HORIZONTAL_PADDING) / 18);
	return maxItems >= data.length ? [...data] : data.slice(-Math.max(0, maxItems));
};
/** Empty room left of the bars: they sit right-aligned when they don't fill the width. */
const miniBarsLeftPadding = (count, width) => Math.max(0, width - MINI_BAR_HORIZONTAL_PADDING - count * 18);
const clean = (n) => Number(n.toPrecision(12));
const digitCount = (v) => v === 0 ? 1 : Math.floor(Math.log10(Math.abs(v))) + 1;
const niceStep = (roughStep, correction) => {
	if (roughStep <= 0) return 0;
	const digits = digitCount(roughStep);
	const unit = 10 ** digits;
	const ratioScale = digits !== 1 ? .05 : .1;
	return clean((Math.ceil(clean(roughStep / unit / ratioScale)) + correction) * ratioScale * unit);
};
/** The [min, max] range Recharts' default 5-tick value axis spans for this data range. */
const rechartsNiceDomain = (min, max, tickCount = 5, correction = 0) => {
	if (min === max) {
		const middle = min === 0 ? Math.floor((tickCount - 1) / 2) : Math.floor(min);
		const middleIndex = Math.floor((tickCount - 1) / 2);
		return [middle - middleIndex, middle + (tickCount - 1 - middleIndex)];
	}
	const step = niceStep((max - min) / (tickCount - 1), correction);
	if (step === 0) return [min, max];
	const middle = min <= 0 && max >= 0 ? 0 : clean((min + max) / 2 - (min + max) / 2 % step);
	let below = Math.ceil(clean((middle - min) / step));
	let up = Math.ceil(clean((max - middle) / step));
	const count = below + up + 1;
	if (count > tickCount) return rechartsNiceDomain(min, max, tickCount, correction + 1);
	if (count < tickCount) if (max > 0) up += tickCount - count;
	else below += tickCount - count;
	return [clean(middle - below * step), clean(middle + up * step)];
};
/** Value domain, always anchored through zero. */
const miniValueDomain = (values) => {
	let min = 0;
	let max = 0;
	for (const v of values) {
		if (v === null || !Number.isFinite(v)) continue;
		if (v < min) min = v;
		if (v > max) max = v;
	}
	return [min, max];
};
/**
* Curves by `variant`, as Recharts draws its mini charts: "natural" is
* monotone, "step" steps at the midpoint between points.
*/
const miniCurves = {
	linear: curveLinear,
	natural: curveMonotoneX,
	step: curveStep
};
/**
* Area/line geometry: the most recent points that fit, spread edge to edge,
* over a zero-anchored value range rounded as Recharts does, top margin 10px.
*/
function miniLineGeometry(data, width, height) {
	const points = toMiniChartPoints(recentPointsThatFit(data, width));
	const xScale = scalePoint().domain(points.map((_, i) => i)).range([0, width]);
	const yScale = scaleLinear().domain(rechartsNiceDomain(...miniValueDomain(points.map((p) => p.value)))).range([height, 10]);
	return {
		points,
		x: (index) => xScale(index) ?? 0,
		y: (value) => yScale(value)
	};
}
/**
* Bar geometry: the most recent bars that fit, right-aligned, each 8px wide
* and centered in its slot (offset truncated, as Recharts does), over a
* zero-anchored value range rounded as Recharts does.
*/
function miniBarGeometry(data, width, height) {
	const bars = toMiniChartPoints(recentBarsThatFit(data, width));
	if (bars.length === 0) return [];
	const start = 5 + miniBarsLeftPadding(bars.length, width);
	const slot = (width - 5 - start) / bars.length;
	const offset = Math.trunc((slot - 8) / 2);
	const yScale = scaleLinear().domain(rechartsNiceDomain(...miniValueDomain(bars.map((b) => b.value)))).range([height - 5, 5]);
	const zero = yScale(0);
	return bars.map((bar, i) => {
		const top = bar.value === null ? zero : yScale(bar.value);
		return {
			...bar,
			x: start + i * slot + offset,
			y: Math.min(top, zero),
			height: Math.abs(zero - top),
			negative: (bar.value ?? 0) < 0
		};
	});
}
//#endregion
//#region src/components/Charts/MiniAreaChart/MiniAreaChart.tsx
const CLASS$2 = `${CHART_CLASS_PREFIX}-mini-area-chart`;
/**
* A compact, axis-free area sparkline: the most recent values that fit, one series, a gradient fill under a 1.5px
* line.
*/
function MiniAreaChart({ data, customPalette, variant = "natural", opacity = .5, isAnimationActive = false, onAreaClick, size = "100%", className, areaColor, useGradient = true }) {
	const animate = useEffectiveAnimation(isAnimationActive);
	const [color = ""] = useChartPalette({
		customPalette: customPalette ?? (areaColor ? [areaColor] : void 0),
		themePaletteName: "areaChartPalette",
		dataLength: 1
	});
	const gradientId = `${CLASS$2}-gradient-${useId().replace(/:/g, "")}`;
	const curve = miniCurves[variant] ?? miniCurves.natural;
	const animated = animate ? ` ${CHART_CLASS_PREFIX}-mini-chart-mark--animated` : "";
	return /* @__PURE__ */ jsx(MiniChartFrame, {
		chart: "area",
		size,
		className,
		onClick: onAreaClick,
		children: (width, height) => {
			const { points, x, y } = miniLineGeometry(toChartData(data), width, height);
			const areaD = area().defined((p) => p.value !== null).x((_, i) => x(i)).y0(y(0)).y1((p) => y(p.value ?? 0)).curve(curve)(points) ?? "";
			const lineD = line().defined((p) => p.value !== null).x((_, i) => x(i)).y((p) => y(p.value ?? 0)).curve(curve)(points) ?? "";
			return /* @__PURE__ */ jsxs(Fragment$1, { children: [
				useGradient && /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsxs("linearGradient", {
					id: gradientId,
					x1: "0",
					y1: "0",
					x2: "0",
					y2: "1",
					children: [/* @__PURE__ */ jsx("stop", {
						offset: "5%",
						stopColor: color,
						stopOpacity: .6
					}), /* @__PURE__ */ jsx("stop", {
						offset: "95%",
						stopColor: color,
						stopOpacity: 0
					})]
				}) }),
				/* @__PURE__ */ jsx("path", {
					className: `${CLASS$2}-area${animated}`,
					d: areaD,
					fill: useGradient ? `url(#${gradientId})` : color,
					fillOpacity: useGradient ? 1 : opacity
				}),
				/* @__PURE__ */ jsx("path", {
					className: `${CLASS$2}-line${animated}`,
					d: lineD,
					fill: "none",
					stroke: color,
					strokeWidth: 1.5
				}),
				miniLonePoints(points).map((i) => /* @__PURE__ */ jsx("circle", {
					className: `${CLASS$2}-point${animated}`,
					cx: x(i),
					cy: y(points[i].value ?? 0),
					r: 3,
					fill: useGradient ? `url(#${gradientId})` : color,
					fillOpacity: useGradient ? 1 : opacity,
					stroke: color,
					strokeWidth: 1.5
				}, i))
			] });
		}
	});
}
//#endregion
//#region src/components/Charts/MiniBarChart/MiniBarChart.tsx
const CLASS$1 = `${CHART_CLASS_PREFIX}-mini-bar-chart`;
const INNER_LINE_INSET = 6;
const INNER_LINE_MIN_HEIGHT = 8;
/**
* Compact, axis-free bars: the most recent values that fit, 8px bars right-aligned, rounded outer corners, and
* a thin inner line.
*/
function MiniBarChart({ data, customPalette, radius = 1, isAnimationActive = false, onBarsClick, size = "100%", className, barColor }) {
	const animate = useEffectiveAnimation(isAnimationActive);
	const [color = ""] = useChartPalette({
		customPalette: customPalette ?? (barColor ? [barColor] : void 0),
		themePaletteName: "barChartPalette",
		dataLength: 1
	});
	const { mode } = useTheme();
	const innerLineColor = mode === "light" ? "rgba(255, 255, 255, 0.3)" : "rgba(0, 0, 0, 0.3)";
	const animated = animate ? ` ${CHART_CLASS_PREFIX}-mini-chart-mark--animated` : "";
	return /* @__PURE__ */ jsx(MiniChartFrame, {
		chart: "bar",
		size,
		className,
		onClick: onBarsClick,
		children: (width, height) => miniBarGeometry(toChartData(data), width, height).map((bar, i) => bar.height > 0 ? /* @__PURE__ */ jsxs("g", {
			className: `${CLASS$1}-bar-group${animated}`,
			children: [/* @__PURE__ */ jsx("path", {
				className: `${CLASS$1}-bar`,
				d: roundedBarPath(bar.x, bar.y, 8, bar.height, bar.negative ? [
					0,
					0,
					radius,
					radius
				] : [
					radius,
					radius,
					0,
					0
				]),
				fill: color
			}), bar.height >= INNER_LINE_MIN_HEIGHT && /* @__PURE__ */ jsx("line", {
				className: `${CLASS$1}-inner-line`,
				x1: bar.x + 8 / 2,
				y1: bar.y + INNER_LINE_INSET,
				x2: bar.x + 8 / 2,
				y2: bar.y + bar.height - INNER_LINE_INSET,
				stroke: innerLineColor,
				strokeWidth: 1,
				strokeLinecap: "round"
			})]
		}, i) : null)
	});
}
//#endregion
//#region src/components/Charts/MiniLineChart/MiniLineChart.tsx
const CLASS = `${CHART_CLASS_PREFIX}-mini-line-chart`;
/**
* A compact, axis-free line sparkline: the most recent values that fit, one series, no dots.
*/
function MiniLineChart({ data, customPalette, variant = "natural", strokeWidth = 2, isAnimationActive = false, onLineClick, size = "100%", className, lineColor }) {
	const animate = useEffectiveAnimation(isAnimationActive);
	const [color = ""] = useChartPalette({
		customPalette: customPalette ?? (lineColor ? [lineColor] : void 0),
		themePaletteName: "lineChartPalette",
		dataLength: 1
	});
	const curve = miniCurves[variant] ?? miniCurves.natural;
	const animated = animate ? ` ${CHART_CLASS_PREFIX}-mini-chart-mark--animated` : "";
	return /* @__PURE__ */ jsx(MiniChartFrame, {
		chart: "line",
		size,
		className,
		onClick: onLineClick,
		children: (width, height) => {
			const { points, x, y } = miniLineGeometry(toChartData(data), width, height);
			const lineD = line().defined((p) => p.value !== null).x((_, i) => x(i)).y((p) => y(p.value ?? 0)).curve(curve)(points) ?? "";
			const lone = miniLonePoints(points);
			return /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx("path", {
				className: `${CLASS}-line${animated}`,
				d: lineD,
				fill: "none",
				stroke: color,
				strokeWidth
			}), lone.map((i) => /* @__PURE__ */ jsx("circle", {
				className: `${CLASS}-point${animated}`,
				cx: x(i),
				cy: y(points[i].value ?? 0),
				r: 3,
				stroke: color,
				strokeWidth
			}, i))] });
		}
	});
}
//#endregion
//#region src/components/CheckBoxGroup/CheckBoxGroup.tsx
const variantMap$3 = {
	clear: "openui-checkbox-group-clear",
	card: "openui-checkbox-group-card",
	sunk: "openui-checkbox-group-sunk"
};
const CheckBoxGroup = React.forwardRef((props, ref) => {
	const { children, className, style, variant = "clear" } = props;
	return /* @__PURE__ */ jsx("div", {
		ref,
		className: clsx("openui-checkbox-group", variantMap$3[variant], className),
		style,
		children
	});
});
CheckBoxGroup.displayName = "CheckBoxGroup";
//#endregion
//#region src/components/CheckBoxItem/CheckBoxItem.tsx
const CheckBoxItem = forwardRef((props, ref) => {
	const { label, description, onChange, className, disabled, required, ...rest } = props;
	const id = useId();
	return /* @__PURE__ */ jsxs("label", {
		htmlFor: id,
		className: "openui-checkbox-item-container",
		children: [/* @__PURE__ */ jsx(Checkbox.Root, {
			...rest,
			ref,
			onCheckedChange: onChange,
			id,
			className: clsx("openui-checkbox-item-root", className),
			disabled,
			required,
			children: /* @__PURE__ */ jsx(Checkbox.Indicator, {
				className: "openui-checkbox-item-indicator",
				children: /* @__PURE__ */ jsx("svg", {
					width: "10",
					height: "8",
					viewBox: "0 0 10 8",
					fill: "none",
					xmlns: "http://www.w3.org/2000/svg",
					children: /* @__PURE__ */ jsx("path", {
						d: "M9 1L3.5 6.5L1 4",
						stroke: "currentColor",
						strokeWidth: "1.5",
						strokeLinecap: "round",
						strokeLinejoin: "round"
					})
				})
			})
		}), /* @__PURE__ */ jsxs("div", {
			className: "openui-checkbox-item-content",
			children: [label && /* @__PURE__ */ jsx("label", {
				htmlFor: id,
				className: "openui-checkbox-item-label",
				children: label
			}), description && /* @__PURE__ */ jsx("p", {
				className: "openui-checkbox-item-description",
				children: description
			})]
		})]
	});
});
CheckBoxItem.displayName = "CheckBoxItem";
//#endregion
//#region src/components/Chips/Chips.tsx
const Chips = forwardRef((props, ref) => {
	const { items, selected = [], type = "multiple", disabled = false, onToggle, className, ...rest } = props;
	const renderableItems = (items ?? []).filter((item) => Boolean(item?.value));
	return /* @__PURE__ */ jsx("div", {
		ref,
		className: clsx("openui-chips", className),
		role: "listbox",
		"aria-multiselectable": type === "multiple",
		...rest,
		children: renderableItems.map((item) => {
			const isSelected = selected.includes(item.value);
			const isDisabled = disabled || item.disabled === true;
			return /* @__PURE__ */ jsxs("button", {
				type: "button",
				role: "option",
				"aria-selected": isSelected,
				disabled: isDisabled,
				className: clsx("openui-chip-item", isSelected && "openui-chip-item--selected", isDisabled && "openui-chip-item--disabled"),
				onClick: () => onToggle?.(item.value),
				children: [item.icon ? /* @__PURE__ */ jsx("span", {
					className: "openui-chip-item__icon",
					children: item.icon
				}) : null, /* @__PURE__ */ jsx("span", {
					className: "openui-chip-item__text",
					children: item.label
				})]
			}, item.value);
		})
	});
});
Chips.displayName = "Chips";
//#endregion
//#region src/components/_shared/hooks/useId.ts
const useId$1 = () => {
	return useMemo(() => crypto.randomUUID(), []);
};
//#endregion
//#region src/components/_shared/hooks/usePinnableTooltip.ts
const PINNABLE_TOOLTIP_OPEN_EVENT = `openui-pinnable-tooltip-open`;
const DEFAULT_GROUP_ID = `openui-pinnable-tooltip-global`;
/**
* Hook for managing pinnable tooltip state with hover, click-to-pin,
* and group coordination functionality.
*
* @example
* ```tsx
* const {
*   isOpen,
*   handleMouseEnter,
*   handleMouseLeave,
*   handleTriggerClick,
*   handleContentClick,
*   getPointerDownOutsideHandler,
* } = usePinnableTooltip({ groupId: 'my-tooltip-group' })
*
* <Tooltip.Root open={isOpen}>
*   <Tooltip.Trigger
*     onClick={handleTriggerClick}
*     onMouseEnter={handleMouseEnter}
*     onMouseLeave={handleMouseLeave}
*   >
*     Trigger
*   </Tooltip.Trigger>
*   <Tooltip.Content
*     onMouseEnter={handleMouseEnter}
*     onMouseLeave={handleMouseLeave}
*     onClick={handleContentClick}
*     onPointerDownOutside={getPointerDownOutsideHandler('.my-trigger')}
*   >
*     Content
*   </Tooltip.Content>
* </Tooltip.Root>
* ```
*/
function usePinnableTooltip(options = {}) {
	const { groupId = DEFAULT_GROUP_ID, closeDelay = 200, onOpenChange } = options;
	const [isOpen, setIsOpen] = useState(false);
	const [isPinned, setIsPinned] = useState(false);
	const [suppressHoverUntilLeave, setSuppressHoverUntilLeave] = useState(false);
	const leaveTimeoutRef = useRef(null);
	const tooltipId = useId$1();
	const clearLeaveTimeout = useCallback(() => {
		if (leaveTimeoutRef.current !== null) {
			window.clearTimeout(leaveTimeoutRef.current);
			leaveTimeoutRef.current = null;
		}
	}, []);
	const handleMouseEnter = useCallback(() => {
		clearLeaveTimeout();
		if (isPinned) return;
		if (suppressHoverUntilLeave) setSuppressHoverUntilLeave(false);
		setIsOpen(true);
	}, [
		clearLeaveTimeout,
		isPinned,
		suppressHoverUntilLeave
	]);
	const handleMouseLeave = useCallback(() => {
		if (suppressHoverUntilLeave) setSuppressHoverUntilLeave(false);
		if (isPinned) return;
		leaveTimeoutRef.current = window.setTimeout(() => {
			setIsOpen(false);
			leaveTimeoutRef.current = null;
		}, closeDelay);
	}, [
		isPinned,
		suppressHoverUntilLeave,
		closeDelay
	]);
	const handleTriggerClick = useCallback(() => {
		clearLeaveTimeout();
		setIsPinned((prevPinned) => {
			const nextPinned = !prevPinned;
			setIsOpen(nextPinned);
			if (!nextPinned) setSuppressHoverUntilLeave(true);
			return nextPinned;
		});
	}, [clearLeaveTimeout]);
	const closeTooltip = useCallback(() => {
		clearLeaveTimeout();
		setIsPinned(false);
		setSuppressHoverUntilLeave(true);
		setIsOpen(false);
	}, [clearLeaveTimeout]);
	const handleContentClick = useCallback(() => {
		closeTooltip();
	}, [closeTooltip]);
	const getPointerDownOutsideHandler = useCallback((triggerSelector) => {
		return (event) => {
			if (event.target?.closest(triggerSelector)) return;
			closeTooltip();
		};
	}, [closeTooltip]);
	useEffect(() => {
		return () => {
			clearLeaveTimeout();
		};
	}, [clearLeaveTimeout]);
	useEffect(() => {
		onOpenChange?.(isOpen);
	}, [isOpen, onOpenChange]);
	useEffect(() => {
		if (!isOpen) return;
		window.dispatchEvent(new CustomEvent(PINNABLE_TOOLTIP_OPEN_EVENT, { detail: {
			id: tooltipId,
			groupId
		} }));
	}, [
		tooltipId,
		isOpen,
		groupId
	]);
	useEffect(() => {
		const handleExternalOpen = (event) => {
			const detail = event.detail;
			if (detail?.groupId !== groupId || detail?.id === tooltipId) return;
			closeTooltip();
		};
		window.addEventListener(PINNABLE_TOOLTIP_OPEN_EVENT, handleExternalOpen);
		return () => {
			window.removeEventListener(PINNABLE_TOOLTIP_OPEN_EVENT, handleExternalOpen);
		};
	}, [
		tooltipId,
		groupId,
		closeTooltip
	]);
	return {
		isOpen,
		isPinned,
		handleMouseEnter,
		handleMouseLeave,
		handleTriggerClick,
		handleContentClick,
		closeTooltip,
		getPointerDownOutsideHandler
	};
}
//#endregion
//#region src/components/_shared/icons/categoryFallbacks.ts
/**
* Semantic icon-category → representative lucide icon name (kebab-case).
*
* When an icon name doesn't resolve, surfaces fall back to the category's
* representative icon before their own generic fallback, so a miss still
* renders something topical (`finance` → dollar sign, not a bare circle).
*/
const categoryFallbacks = {
	accessibility: "accessibility",
	account: "user",
	animals: "cat",
	arrows: "arrow-right",
	brands: "box",
	buildings: "building",
	charts: "chart-line",
	communication: "message-square",
	connectivity: "wifi",
	cursors: "mouse-pointer",
	design: "palette",
	development: "code",
	devices: "smartphone",
	emoji: "smile",
	files: "file",
	finance: "dollar-sign",
	"food-beverage": "cooking-pot",
	gaming: "gamepad",
	home: "house",
	layout: "layout",
	mail: "mail",
	math: "calculator",
	medical: "heart-pulse",
	multimedia: "music",
	nature: "tree-pine",
	navigation: "map-pin",
	notifications: "bell",
	people: "users",
	photography: "camera",
	science: "microscope",
	seasons: "sun",
	security: "shield",
	shapes: "circle",
	shopping: "shopping-cart",
	social: "share-2",
	sports: "trophy",
	sustainability: "leaf",
	text: "type",
	time: "clock",
	tools: "wrench",
	transportation: "car",
	travel: "plane",
	weather: "cloud"
};
/** The icon name to load when a requested icon name misses the catalog. */
const getFallbackIconName = (category) => categoryFallbacks[category?.trim().toLowerCase() ?? ""] ?? "circle-dot";
//#endregion
//#region src/components/_shared/icons/iconNames.ts
/**
* Normalize PascalCase/camelCase input to kebab-case candidates for
* `lucide-react/dynamicIconImports` map keys. Unlike kebab → Pascal, this
* direction is ambiguous around digits (`ArrowUp10` is `arrow-up-1-0`
* upstream, but `Axis3d` is `axis-3d`). Dimension-shaped names add another
* ambiguity (`Grid2x2` is exported as both `grid-2x2` and `grid-2-x-2`), so
* callers try each deterministic candidate in priority order.
*/
const toKebabIconCandidates = (name) => {
	const base = name.trim().replace(/[\s_]+/g, "-").replace(/([A-Z]+)([A-Z][a-z])/g, "$1-$2").replace(/([a-z0-9])([A-Z])/g, "$1-$2").replace(/([A-Za-z])(\d)/g, "$1-$2").toLowerCase();
	const digitSplit = base.replace(/(\d)(?=\d)/g, "$1-");
	const compactDimension = base.replace(/(\d)x-(\d)/g, "$1x$2");
	const splitDimension = base.replace(/(\d)x-(\d)/g, "$1-x-$2");
	return [...new Set([
		base,
		digitSplit,
		compactDimension,
		splitDimension
	])];
};
//#endregion
const getIconNameMatchVariations = (iconName) => {
	const iconNameParts = iconName.split("-");
	const iconNameVariations = [iconNameParts[0]];
	let lastVariation = iconNameVariations[0];
	for (const part of iconNameParts.slice(1)) {
		const newVariation = `${lastVariation}-${part}`;
		lastVariation = newVariation;
		iconNameVariations.push(newVariation);
	}
	return iconNameVariations.reverse();
};
const getIconImport = (iconName) => async () => {
	const { iconFor } = await import("../ui/icons");
	const names = toKebabIconCandidates(iconName);
	for (const name of [iconName, ...names, ...getIconNameMatchVariations(names[0] ?? iconName)]) {
		const icon = iconFor(name);
		if (icon) return { default: icon };
	}
};
//#endregion
//#region src/components/_shared/icons/IconWrapper.tsx
const cachedIcons = /* @__PURE__ */ new Map();
const IconWrapper = ({ name, category, ...props }) => {
	const [IconComponent, setIconComponent] = useState(() => cachedIcons.get(name) || null);
	useEffect(() => {
		let cancelled = false;
		const loadIcon = async (iconName) => {
			const iconImport = getIconImport(iconName);
			if (!iconImport) return false;
			try {
				const module = await iconImport();
				if (module?.default) {
					cachedIcons.set(iconName, module.default);
					if (!cancelled) setIconComponent(() => module.default);
					return true;
				}
			} catch {
				return false;
			}
			return false;
		};
		const loadIconWithFallback = async () => {
			if (cachedIcons.has(name)) {
				setIconComponent(cachedIcons.get(name));
				return;
			}
			if (!await loadIcon(name) && !cancelled) {
				const fallbackName = getFallbackIconName(category);
				if (cachedIcons.has(fallbackName)) setIconComponent(cachedIcons.get(fallbackName));
				else await loadIcon(fallbackName);
			}
		};
		loadIconWithFallback();
		return () => {
			cancelled = true;
		};
	}, [name, category]);
	if (!IconComponent) return null;
	return /* @__PURE__ */ jsx(IconComponent, {
		size: 14,
		...props
	});
};
//#endregion
//#region src/components/_shared/icons/schema.ts
/**
* The icon wire contract shared by every surface that embeds an `Icon`
* (chat + dashboard `Icon` components). Field order is wire-load-bearing
* (openui-lang binds positionally): `name` first, `category` second — never
* reorder.
*
* Report/presentation blocks intentionally use a flat `iconName` field
* instead (it shipped positionally before this schema existed here).
*/
const iconPropsSchema = z.object({
	name: z.string().describe("lucide-react icon name in kebab-case (e.g. 'circle-check', 'rocket')."),
	category: z.string().optional().describe("Optional icon category (e.g. 'finance', 'charts', 'security', 'travel', 'people', 'time') used to pick a topical fallback icon when `name` doesn't resolve.")
});
//#endregion
//#region src/components/SourceFaviconImage/SourceFaviconImage.tsx
/**
* Favicon image with a globe-icon fallback. Google's favicon service returns a
* 16x16 placeholder when it has nothing better, which is treated as a miss.
*/
const SourceFaviconImage = memo(({ height, width, url, alt }) => {
	const ref = useRef(null);
	const [imageError, setImageError] = useState(false);
	useEffect(() => {
		setImageError(false);
	}, [url]);
	const onSuccess = () => {
		const img = ref.current;
		if (img && img.naturalWidth <= 16 && img.naturalHeight <= 16) setImageError(true);
		else setImageError(false);
	};
	const onError = () => {
		setImageError(true);
	};
	if (imageError || !url) return /* @__PURE__ */ jsx(IconWrapper, {
		name: "globe",
		size: Math.max(height, width)
	});
	return /* @__PURE__ */ jsx("img", {
		ref,
		src: url,
		alt,
		height,
		width,
		onLoad: onSuccess,
		onError,
		className: "openui-source-favicon-image"
	});
});
SourceFaviconImage.displayName = "SourceFaviconImage";
//#endregion
//#region src/components/_shared/utils/safeUrl.ts
/**
* Reject URLs whose scheme can execute JS in the host origin
* (`javascript:`, `data:`, `vbscript:`, `file:`). Mirrors the regex used by
* `sanitizeSvg` in MermaidDiagram/utils so the policy is consistent across
* every LLM-controlled URL sink (anchor `href`, `window.open`, etc.).
*
* Returns the trimmed URL when safe, otherwise `undefined`.
*/
const DANGEROUS_URI_RE = /^\s*(?:javascript|data|vbscript|file)\s*:/i;
const SCHEME_OBFUSCATION_RE = /[\u0000-\u001F\u007F]/g;
const safeUrl = (url) => {
	if (typeof url !== "string") return void 0;
	const trimmed = url.trim();
	if (!trimmed) return void 0;
	const normalized = trimmed.replace(SCHEME_OBFUSCATION_RE, "");
	if (DANGEROUS_URI_RE.test(normalized)) return void 0;
	return trimmed;
};
/**
* The single allowed entry point for `window.open` in this package.
*
* - Validates the URL through `safeUrl` (rejects `javascript:`/`data:`/
*   `vbscript:`/`file:` schemes, including control-char obfuscation).
* - Defaults `target` to `_blank` and `features` to `noopener,noreferrer`
*   to prevent reverse-tabnabbing.
* - Returns the opened `Window`, or `null` if the URL was rejected or
*   `window` is unavailable (SSR).
*
* Route every `window.open` call site through this util.
*/
const safeOpenUrl = (url, target = "_blank", features = "noopener,noreferrer") => {
	if (typeof window === "undefined") return null;
	const safe = safeUrl(url);
	if (!safe) return null;
	return window.open(safe, target, features);
};
/**
* Turn an LLM-controlled image URL into a `url("...")` CSS value, or `undefined`
* when the URL is unsafe. Quotes, backslashes and newlines are escaped so the
* value cannot break out of the declaration.
*/
const toCssUrl = (url) => {
	const safe = safeUrl(url);
	if (!safe) return void 0;
	return `url("${safe.replace(/[\\"\n\r]/g, (c) => `\\${c.charCodeAt(0).toString(16)} `)}")`;
};
//#endregion
//#region src/components/_shared/utils/index.ts
const isChatEmpty = ({ isLoadingMessages, messages }) => {
	return !isLoadingMessages && messages.length === 0;
};
//#endregion
//#region src/components/Sources/SourceContext.tsx
const CardSourceSchema = z.object({
	url: z.string().optional(),
	title: z.string(),
	sourceName: z.string()
});
const openSourceInNewTab = (url) => {
	safeOpenUrl(url);
};
/**
* React context that provides enriched source data to child components.
* Contains sources with favicon URLs, source IDs, and validation status.
*/
const CardSourceContext = createContext(void 0);
/**
* Returns the favicon URL for a given website using Google's favicon service.
*
* Attempts to parse the provided URL string and extract the hostname (domain).
* If parsing succeeds, returns a URL (with size 128) from Google's s2/favicons API.
* If the URL is invalid or parsing fails, returns an empty string.
*/
const getFaviconUrl = (url) => {
	try {
		if (!url) return "";
		return `https://www.google.com/s2/favicons?sz=128&domain=${new URL(url).hostname}`;
	} catch {
		return "";
	}
};
/**
* Context provider that enriches sources with favicon URLs.
* Generates favicon URLs from Google's service for each source.
*/
const CardSourceProvider = ({ sources, children }) => {
	const enrichedSources = useMemo(() => {
		return sources?.map((source) => ({
			...source,
			faviconUrl: getFaviconUrl(source.url)
		})) ?? [];
	}, [sources]);
	return /* @__PURE__ */ jsx(CardSourceContext.Provider, {
		value: enrichedSources,
		children
	});
};
/**
* Hook to access all enriched sources from CardSourceContext.
* Returns array of SourceWithFavicon objects, or empty array if context unavailable.
*/
const useCardSourceContext = () => {
	return useContext(CardSourceContext) ?? [];
};
//#endregion
//#region src/components/Citation/CitationItem.tsx
const CitationItem = memo((props) => {
	const { title, sourceName, onClick, faviconUrl, url } = props;
	const handleClick = () => {
		openSourceInNewTab(url);
		onClick?.();
	};
	return /* @__PURE__ */ jsxs("button", {
		className: clsx("openui-citation-item", { "openui-citation-item--has-url": url && url.trim() !== "" }),
		onClick: handleClick,
		type: "button",
		children: [/* @__PURE__ */ jsx("div", {
			className: "openui-citation-item__logo",
			children: /* @__PURE__ */ jsx(SourceFaviconImage, {
				url: faviconUrl,
				alt: sourceName,
				width: 24,
				height: 24
			})
		}), /* @__PURE__ */ jsxs("div", {
			className: "openui-citation-item__content",
			children: [/* @__PURE__ */ jsx("div", {
				className: "openui-citation-item__title",
				children: title
			}), /* @__PURE__ */ jsx("div", {
				className: "openui-citation-item__source",
				children: sourceName
			})]
		})]
	});
});
CitationItem.displayName = "CitationItem";
//#endregion
//#region src/components/Citation/Citation.tsx
const MultiCitation = memo((props) => {
	const { sources } = props;
	const { portalThemeClassName } = useTheme();
	const { isOpen, handleMouseEnter, handleMouseLeave, handleTriggerClick, handleContentClick, closeTooltip, getPointerDownOutsideHandler } = usePinnableTooltip();
	return /* @__PURE__ */ jsx("span", {
		className: "openui-citation-container",
		children: /* @__PURE__ */ jsx(Tooltip.Provider, { children: /* @__PURE__ */ jsxs(Tooltip.Root, {
			open: isOpen,
			children: [/* @__PURE__ */ jsx(Tooltip.Trigger, {
				asChild: true,
				children: /* @__PURE__ */ jsx("button", {
					type: "button",
					className: "openui-citation",
					"aria-label": "Citations",
					onClick: handleTriggerClick,
					onMouseEnter: handleMouseEnter,
					onMouseLeave: handleMouseLeave,
					children: /* @__PURE__ */ jsx(IconWrapper, {
						name: "globe",
						size: 12
					})
				})
			}), /* @__PURE__ */ jsx(Tooltip.Portal, { children: /* @__PURE__ */ jsx(Tooltip.Content, {
				side: "bottom",
				align: "start",
				sideOffset: 4,
				alignOffset: -8,
				className: clsx("openui-citation-tooltip", portalThemeClassName),
				onMouseEnter: handleMouseEnter,
				onMouseLeave: handleMouseLeave,
				onClick: handleContentClick,
				onPointerDownOutside: getPointerDownOutsideHandler(".openui-citation"),
				children: /* @__PURE__ */ jsx("div", {
					className: "openui-citation-tooltip__content",
					children: sources.map((itemProps, index) => {
						const { key: _key, ...rest } = itemProps;
						return /* @__PURE__ */ jsx(CitationItem, {
							...rest,
							onClick: closeTooltip
						}, index);
					})
				})
			}) })]
		}) })
	});
});
MultiCitation.displayName = "MultiCitation";
/**
* Inline citation trigger: a small globe button that opens a pinnable tooltip
* listing the cited sources.
*/
const Citation = memo((props) => {
	const { sources } = props;
	if (!sources || sources.length === 0) return null;
	return /* @__PURE__ */ jsx(MultiCitation, { ...props });
});
Citation.displayName = "Citation";
//#endregion
//#region src/components/Citation/TextContentCitation.tsx
const TextContentCitation = ({ node, children, ...rest }) => {
	const sources = useCardSourceContext();
	const properties = node?.properties ?? {};
	const componentType = properties["data-component-type"];
	const indicesString = properties["data-citation-indices"];
	if (componentType !== "citation" || !indicesString) return /* @__PURE__ */ jsx("span", {
		...rest,
		children
	});
	if (!sources.length) return null;
	const relevantSources = indicesString.split(",").map(Number).map((idx) => sources[idx - 1]).filter((source) => source !== void 0).filter((source) => source.sourceName && source.title && source.sourceName.trim() !== "" && source.title.trim() !== "");
	if (relevantSources.length === 0) return null;
	return /* @__PURE__ */ jsx(Citation, { sources: relevantSources });
};
//#endregion
//#region src/components/_shared/cards/smallCardBlockUtils.ts
/**
* Splits `n` items into rows of at most `maxPerRow` (2 or 3) so the grid never
* ends with a lonely single card when it can be avoided.
*/
function getRowConfiguration(n, maxPerRow) {
	if (n <= 0) return [];
	if (n === 1) return [1];
	if (maxPerRow === 2) {
		const fullRows = Math.floor(n / 2);
		const remainder = n % 2;
		const result = Array(fullRows).fill(2);
		if (remainder) result.push(1);
		return result;
	}
	if (n % 3 === 0) return Array(n / 3).fill(3);
	if (n % 3 === 2) {
		const threes = Math.floor(n / 3);
		const result = Array(threes).fill(3);
		result.splice(Math.ceil(result.length / 2), 0, 2);
		return result;
	}
	const threes = Math.floor((n - 4) / 3);
	return [
		...Array(threes).fill(3),
		2,
		2
	];
}
/** Tracks a horizontally scrolling element and reports whether either edge is overflowing. */
function useCarouselMask() {
	const [element, setElement] = useState(null);
	const [maskLeft, setMaskLeft] = useState(false);
	const [maskRight, setMaskRight] = useState(false);
	const updateMask = useCallback(() => {
		if (!element) return;
		setMaskLeft(element.scrollLeft > 0);
		setMaskRight(Math.ceil(element.scrollLeft) + element.offsetWidth < element.scrollWidth);
	}, [element]);
	useEffect(() => {
		if (!element) return;
		updateMask();
		const resizeObserver = new ResizeObserver(updateMask);
		resizeObserver.observe(element);
		const mutationObserver = new MutationObserver(updateMask);
		mutationObserver.observe(element, {
			childList: true,
			subtree: true
		});
		element.addEventListener("scroll", updateMask, { passive: true });
		return () => {
			element.removeEventListener("scroll", updateMask);
			resizeObserver.disconnect();
			mutationObserver.disconnect();
		};
	}, [element, updateMask]);
	return {
		scrollRef: setElement,
		maskLeft,
		maskRight
	};
}
//#endregion
//#region src/components/_shared/cards/CardBlockLayout.tsx
/** Shared grid/carousel scaffolding for the small and medium card blocks. */
function CardBlockLayoutInner(props, ref) {
	const { size, cardType, items, layout = "grid", responsive = true, maxPerRow, gap, renderItem, itemKey, className, style, ...rest } = props;
	const { scrollRef, maskLeft, maskRight } = useCarouselMask();
	const safeItems = items ?? [];
	const base = `openui-${size}-card-block`;
	const count = safeItems.length;
	const gapStyle = gap ? { [`--openui-${size}-card-gap`]: typeof gap === "number" ? `${gap}px` : gap } : void 0;
	const renderCell = (item, index) => /* @__PURE__ */ jsx("div", {
		className: layout === "carousel" ? `${base}__carousel-item` : `${base}__item`,
		children: renderItem(item, index)
	}, itemKey?.(item, index) ?? `${cardType}-${index}`);
	let rowStartIndex = 0;
	return /* @__PURE__ */ jsx("div", {
		ref,
		className: clsx(base, `${base}--${cardType}`, `${base}--${layout}`, className),
		"data-card-type": cardType,
		"data-layout": layout,
		"data-count": count,
		style: {
			...gapStyle,
			...style
		},
		...rest,
		children: layout === "carousel" ? /* @__PURE__ */ jsx("div", {
			ref: scrollRef,
			className: clsx(`${base}__carousel`, responsive && `${base}__carousel--responsive`, maskLeft && `${base}__carousel--mask-left`, maskRight && `${base}__carousel--mask-right`),
			children: /* @__PURE__ */ jsx("div", {
				className: `${base}__carousel-track`,
				children: safeItems.map((item, index) => renderCell(item, index))
			})
		}) : /* @__PURE__ */ jsx("div", {
			className: clsx(`${base}__grid`, responsive && `${base}__grid--responsive`, responsive && count % 2 === 1 && `${base}__grid--odd-count`),
			children: getRowConfiguration(count, maxPerRow).map((itemsInRow, rowIndex) => {
				const currentRowStartIndex = rowStartIndex;
				rowStartIndex += itemsInRow;
				return /* @__PURE__ */ jsx("div", {
					className: clsx(`${base}__row`, `${base}__row--${itemsInRow}`),
					children: safeItems.slice(currentRowStartIndex, currentRowStartIndex + itemsInRow).map((item, columnIndex) => renderCell(item, currentRowStartIndex + columnIndex))
				}, `${cardType}-row-${rowIndex}`);
			})
		})
	});
}
const CardBlockLayout = forwardRef(CardBlockLayoutInner);
/** Enter/Space keyboard activation for card-like `role="button"` divs. */
function cardKeyDownHandler(onActivate) {
	return (event) => {
		if (event.key !== "Enter" && event.key !== " ") return;
		event.preventDefault();
		onActivate();
	};
}
//#endregion
//#region src/components/CompositeCardBlock/CompositeCardBlock.tsx
/** A bordered card with header, stacked body content and a price/button footer. */
const CompositeCard = forwardRef((props, ref) => {
	const { item, clickable = false, onClick, className } = props;
	const { header, body, footer } = item;
	const bodyItems = body ?? [];
	const hasFooter = Boolean(footer?.price || footer?.button);
	return /* @__PURE__ */ jsx("div", {
		className: "openui-composite-card__wrapper",
		children: /* @__PURE__ */ jsxs("div", {
			ref,
			className: clsx("openui-composite-card", clickable ? "openui-composite-card--clickable" : "openui-composite-card--static", className),
			role: clickable ? "button" : void 0,
			tabIndex: clickable ? 0 : void 0,
			onClick: clickable ? onClick : void 0,
			onKeyDown: clickable && onClick ? cardKeyDownHandler(onClick) : void 0,
			children: [
				header && /* @__PURE__ */ jsx("div", {
					className: "openui-composite-card__header",
					children: header
				}),
				bodyItems.length > 0 && /* @__PURE__ */ jsx("div", {
					className: "openui-composite-card__body",
					children: bodyItems
				}),
				hasFooter && /* @__PURE__ */ jsx("div", {
					className: "openui-composite-card__footer",
					children: /* @__PURE__ */ jsxs("div", {
						className: "openui-composite-card__footer-content",
						children: [footer?.price ?? null, footer?.button ?? null]
					})
				})
			]
		})
	});
});
CompositeCard.displayName = "CompositeCard";
/** A two-per-row grid or carousel of CompositeCards. */
const CompositeCardBlock = forwardRef((props, ref) => {
	const { items, layout, responsive, gap, clickable = false, onItemClick, className } = props;
	return /* @__PURE__ */ jsx(CardBlockLayout, {
		ref,
		size: "medium",
		cardType: "composite-card",
		"data-card-type": "CompositeCard",
		items,
		layout,
		responsive,
		maxPerRow: 2,
		gap,
		className,
		itemKey: (item, index) => {
			const itemId = item.id?.trim();
			return itemId ? `composite-card-${itemId}-${index}` : `composite-card-${index}`;
		},
		renderItem: (item, index) => /* @__PURE__ */ jsx(CompositeCard, {
			item,
			clickable,
			onClick: () => onItemClick?.(index)
		})
	});
});
CompositeCardBlock.displayName = "CompositeCardBlock";
//#endregion
//#region src/components/_shared/remark/remarkCitations.ts
/**
* # remarkCitations
*
* Remark plugin that transforms citation patterns like [1][2] into custom React components.
* Scans markdown text nodes, splits them into text and citation parts, and converts
* citations to span elements with data attributes for TextContentCitation to render.
*
* **How it works:**
* 1. Uses regex `/(\[\d+\]\s*)+/g` to find citation patterns
* 2. Splits text nodes: text before → citation component → text after
* 3. Creates span nodes with `data-component-type="citation"` and `data-citation-indices="1,2"`
* 4. Replaces original text node with split parts in the AST
*
* **Example:**
* Input: "Statement [1][2] text" → Output: [Text, Citation(1,2), Text]
*/
/**
* Regex to match citation patterns like [1], [1][2], [1] [2]
* Matches one or more [number] patterns with optional whitespace
*/
const customComponentRegex = /(\[\d+\]\s*)+/g;
/**
* Regex to extract individual numbers from citation brackets
* Example: "[1][2]" → ["1", "2"]
*/
const numberExtractorRegex = /\[(\d+)\]/g;
/**
* Remark plugin that transforms citation patterns into custom component nodes.
* Returns a function that processes the markdown AST tree.
*/
const remarkCitations = () => {
	return (tree) => {
		visit(tree, "text", (node, index, parent) => {
			if (typeof node.value !== "string") return;
			const parts = [];
			let lastIndex = 0;
			let match;
			while ((match = customComponentRegex.exec(node.value)) !== null) {
				if (match.index > lastIndex) parts.push({
					type: "text",
					value: node.value.slice(lastIndex, match.index)
				});
				const fullMatch = match[0];
				const numbers = [];
				let numberMatch;
				while ((numberMatch = numberExtractorRegex.exec(fullMatch)) !== null) numbers.push(numberMatch[1] ?? "");
				numberExtractorRegex.lastIndex = 0;
				if (numbers.length > 0) parts.push({
					type: "customComponent",
					data: {
						hName: "span",
						hProperties: {
							"data-component-type": "citation",
							"data-citation-indices": numbers.join(",")
						}
					},
					children: [{
						type: "text",
						value: fullMatch.trim()
					}]
				});
				lastIndex = match.index + fullMatch.length;
			}
			customComponentRegex.lastIndex = 0;
			if (lastIndex < node.value.length) parts.push({
				type: "text",
				value: node.value.slice(lastIndex)
			});
			if (parts.length > 0 && parent && typeof index === "number") {
				parent.children.splice(index, 1, ...parts);
				return index + parts.length;
			}
		});
	};
};
//#endregion
//#region src/components/InlineMarkdownRenderer/InlineMarkdownRenderer.tsx
const Fragment$2 = ({ children }) => children;
/**
* Lightweight markdown renderer for inline text (bold, italic, links, code).
* Block-level elements (paragraphs, headings, lists) are flattened so the
* output stays inline.
*/
const InlineMarkdownRenderer = memo(({ content, className }) => {
	const { mode } = useTheme();
	if (!content) return null;
	return /* @__PURE__ */ jsx("span", {
		className: clsx("openui-inline-markdown-renderer", className, { "openui-inline-markdown-renderer--dark": mode === "dark" }),
		children: /* @__PURE__ */ jsx(MarkDownRenderer, {
			textMarkdown: content,
			options: {
				remarkPlugins: [
					remarkCitations,
					[remarkBreaks, { breaks: false }],
					[remarkGfm, { singleTilde: false }]
				],
				components: {
					p: Fragment$2,
					h1: Fragment$2,
					h2: Fragment$2,
					h3: Fragment$2,
					h4: Fragment$2,
					h5: Fragment$2,
					h6: Fragment$2,
					ul: Fragment$2,
					ol: Fragment$2,
					li: Fragment$2,
					span: TextContentCitation
				}
			}
		})
	});
});
InlineMarkdownRenderer.displayName = "InlineMarkdownRenderer";
//#endregion
//#region src/components/ContextCardBlock/ContextCardBlock.tsx
/** A compact tinted card with a title (text or tag) and a bold markdown body. */
const ContextCard = forwardRef((props, ref) => {
	const { item, clickable = false, onClick, className } = props;
	const { title, body, bgColor, bgImageSrc, bgImageAlt } = item;
	const backgroundImage = toCssUrl(bgImageSrc);
	const variant = backgroundImage ? "image" : bgColor;
	const titleContent = title == null || title === "" ? null : typeof title === "string" ? /* @__PURE__ */ jsx("span", {
		className: "openui-context-card__title-text",
		children: title
	}) : /* @__PURE__ */ jsx("div", {
		className: "openui-context-card__tag-wrapper",
		children: /* @__PURE__ */ jsx("div", {
			className: "openui-context-card__tag",
			children: title
		})
	});
	return /* @__PURE__ */ jsx("div", {
		ref,
		className: clsx("openui-context-card", clickable ? "openui-context-card--clickable" : "openui-context-card--static", variant && `openui-context-card--variant-${variant}`, className),
		style: backgroundImage ? { backgroundImage } : void 0,
		"aria-label": backgroundImage ? bgImageAlt : void 0,
		role: clickable ? "button" : void 0,
		tabIndex: clickable ? 0 : void 0,
		onClick: clickable ? onClick : void 0,
		onKeyDown: clickable && onClick ? cardKeyDownHandler(onClick) : void 0,
		children: /* @__PURE__ */ jsxs("div", {
			className: "openui-context-card__vertical",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "openui-context-card__slot openui-context-card__slot--top",
				children: [titleContent, clickable && /* @__PURE__ */ jsx("div", {
					className: "openui-context-card__chevron",
					"aria-hidden": "true",
					children: /* @__PURE__ */ jsx(ChevronRight, { size: 16 })
				})]
			}), body && /* @__PURE__ */ jsx("div", {
				className: "openui-context-card__slot openui-context-card__slot--bottom",
				children: /* @__PURE__ */ jsx("div", {
					className: "openui-context-card__body-text",
					children: /* @__PURE__ */ jsx(InlineMarkdownRenderer, { content: body })
				})
			})]
		})
	});
});
ContextCard.displayName = "ContextCard";
/** A grid or carousel of ContextCards (uses the small card block layout). */
const ContextCardBlock = forwardRef((props, ref) => {
	const { items, layout, responsive, gap, clickable = false, onItemClick, className } = props;
	return /* @__PURE__ */ jsx(CardBlockLayout, {
		ref,
		size: "small",
		cardType: "context-card",
		"data-card-type": "ContextCard",
		items,
		layout,
		responsive,
		maxPerRow: 3,
		gap,
		className,
		itemKey: (item, index) => item.id ?? `context-card-${index}`,
		renderItem: (item, index) => /* @__PURE__ */ jsx(ContextCard, {
			item,
			clickable,
			onClick: () => onItemClick?.(index)
		})
	});
});
ContextCardBlock.displayName = "ContextCardBlock";
//#endregion
//#region src/components/DatePicker/helpers/context/DatePickerContext.tsx
const DatePickerContext = createContext({
	selectedDate: void 0,
	selectedRange: {
		from: void 0,
		to: void 0
	},
	isOpen: false,
	mode: "single",
	botType: "fullscreen",
	setSelectedDate: (_date) => {},
	setSelectedRange: (_range) => {},
	setIsOpen: (_isOpen) => {}
});
const useDatePicker = () => {
	const context = useContext(DatePickerContext);
	if (!context) throw new Error("useDatePicker must be used within a DatePickerProvider");
	return context;
};
const DatePickerProvider = ({ children, selectedDateFromParent, selectedRangeFromParent, setSelectedDateFromParent, setSelectedRangeFromParent, isOpenFromParent, setIsOpenFromParent, mode, botType }) => {
	return /* @__PURE__ */ jsx(DatePickerContext.Provider, {
		value: {
			selectedDate: selectedDateFromParent,
			selectedRange: selectedRangeFromParent,
			setSelectedDate: setSelectedDateFromParent,
			setSelectedRange: setSelectedRangeFromParent,
			mode,
			isOpen: isOpenFromParent,
			setIsOpen: setIsOpenFromParent,
			botType
		},
		children
	});
};
//#endregion
//#region src/components/DatePicker/helpers/utils/helperFn.tsx
const formatDateRange = (range) => {
	if (!range) return "Select a range";
	const { from, to } = range;
	if (!from) return "Select a range";
	if (!to) return format(from, "MMM d, yyyy");
	if (from.toDateString() === to.toDateString()) return format(from, "MMM d, yyyy");
	return `${format(from, "MMM d, yyyy")} - ${format(to, "MMM d, yyyy")}`;
};
const formatSingleDate = (date) => {
	if (!date) return "Select a date";
	return format(date, "MMM d, yyyy");
};
//#endregion
//#region src/components/DatePicker/helpers/components/DatePickerRenderer.tsx
const DatepickerRenderer = forwardRef(({ className, style }, ref) => {
	const { selectedDate, selectedRange, mode, setSelectedDate, setSelectedRange } = useDatePicker();
	if (mode === "single") return /* @__PURE__ */ jsx("div", {
		ref,
		className: clsx("openui-date-picker-renderer-single-mode", className),
		style,
		children: /* @__PURE__ */ jsx(Calendar, {
			mode: "single",
			selected: selectedDate,
			onSelect: setSelectedDate,
			startMonth: new Date(1900, 0),
			endMonth: new Date(2100, 11)
		})
	});
	return /* @__PURE__ */ jsx("div", {
		ref,
		className: clsx("openui-date-picker-renderer-range-mode", className),
		style,
		children: /* @__PURE__ */ jsx(Calendar, {
			mode: "range",
			selected: selectedRange,
			onSelect: setSelectedRange,
			startMonth: new Date(1900, 0),
			endMonth: new Date(2100, 11)
		})
	});
});
//#endregion
//#region src/components/DatePicker/helpers/components/FloatingDatePickerRenderer.tsx
const FloatingDateInput = () => {
	const { mode, selectedDate, selectedRange, isOpen, setIsOpen } = useDatePicker();
	const hasSelectedDate = mode === "single" ? !!selectedDate : !!(selectedRange && selectedRange.from && selectedRange.to);
	return /* @__PURE__ */ jsxs("button", {
		type: "button",
		"aria-haspopup": "dialog",
		"aria-expanded": isOpen,
		className: clsx("openui-date-picker-renderer-floating-input-container", {
			"openui-date-picker-renderer-floating-input-container-open": isOpen,
			"openui-date-picker-renderer-floating-input-container-not-open": !isOpen,
			"openui-date-picker-renderer-floating-input-container-has-no-selected-date": !hasSelectedDate
		}),
		onClick: (e) => {
			e.stopPropagation();
			setIsOpen(!isOpen);
		},
		children: [/* @__PURE__ */ jsx("span", {
			className: "openui-date-picker-renderer-floating-input-container-text",
			children: mode === "single" ? formatSingleDate(selectedDate) : formatDateRange(selectedRange)
		}), /* @__PURE__ */ jsx(ChevronDown, {
			size: 16,
			className: clsx({ "openui-date-picker-renderer-floating-input-container-icon": isOpen })
		})]
	});
};
const FloatingDatePicker = forwardRef((_, ref) => {
	const { isOpen } = useDatePicker();
	const menuPositionDivRef = useRef(null);
	const { portalThemeClassName } = useTheme();
	const { refs: { setFloating, setReference }, floatingStyles } = useFloating({
		strategy: "absolute",
		placement: "bottom-start",
		whileElementsMounted: autoUpdate,
		middleware: [offset(5), flip()]
	});
	const menuPositionDivRefs = useMultipleRefs(setReference, menuPositionDivRef);
	const floatingRef = useMultipleRefs(setFloating, ref);
	if (!isOpen) return null;
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx("div", {
		ref: menuPositionDivRefs,
		className: clsx("openui-date-picker-renderer-floating-reference")
	}), createPortal(/* @__PURE__ */ jsx("div", {
		ref: floatingRef,
		style: {
			...floatingStyles,
			width: "fit-content"
		},
		role: "dialog",
		"aria-label": "Choose a date",
		className: clsx("openui-date-picker-renderer-floating-content", portalThemeClassName),
		children: /* @__PURE__ */ jsx("div", {
			className: "openui-date-picker-renderer-floating-menu",
			children: /* @__PURE__ */ jsx(DatepickerRenderer, {})
		})
	}), document.body)] });
});
const FloatingDatePickerRenderer = ({ className, style }) => {
	const { isOpen, setIsOpen } = useDatePicker();
	const menuRef = useRef(null);
	const containerRef = useRef(null);
	useEffect(() => {
		if (!isOpen) return;
		const handleInteraction = (e) => {
			const targetNode = e.target;
			if (menuRef.current?.contains(targetNode) || containerRef.current?.contains(targetNode)) return;
			setIsOpen(false);
		};
		document.body.addEventListener("mousedown", handleInteraction);
		document.body.addEventListener("touchstart", handleInteraction);
		return () => {
			document.body.removeEventListener("mousedown", handleInteraction);
			document.body.removeEventListener("touchstart", handleInteraction);
		};
	}, [isOpen, setIsOpen]);
	useEffect(() => {
		// It is put in its place a moment later: the page must not scroll to where it starts.
		if (isOpen) menuRef.current?.querySelector('[tabindex="0"]')?.focus({ preventScroll: true });
	}, [isOpen]);
	const onKeyDown = (e) => {
		if (!isOpen || e.defaultPrevented) return;
		const stops = menuRef.current?.contains(e.target) ? [...menuRef.current.querySelectorAll('button:not(:disabled, [tabindex="-1"])')] : [];
		if (e.key !== "Escape" && (e.key !== "Tab" || e.target !== stops[e.shiftKey ? 0 : stops.length - 1])) return;
		e.preventDefault();
		setIsOpen(false);
		containerRef.current?.querySelector("button")?.focus();
	};
	return /* @__PURE__ */ jsxs("div", {
		ref: containerRef,
		onKeyDown,
		className: clsx("openui-date-picker-renderer-floating-container", className),
		style,
		children: [/* @__PURE__ */ jsx(FloatingDateInput, {}), /* @__PURE__ */ jsx(FloatingDatePicker, { ref: menuRef })]
	});
};
//#endregion
//#region src/components/DatePicker/DatePicker.tsx
const DatePicker = (props) => {
	const { layout } = useLayoutContext();
	const { mode = "single", selectedSingleDate, selectedRangeDates, setSelectedSingleDate, setSelectedRangeDates, isOpen, setIsOpen, className, style } = props;
	const [internalSelectedDate, setInternalSelectedDate] = useState(selectedSingleDate);
	const [internalSelectedRange, setInternalSelectedRange] = useState(selectedRangeDates);
	const [internalIsOpen, setInternalIsOpen] = useState(isOpen ?? false);
	const selectedDateHandler = (selectedDate) => {
		if (selectedSingleDate) {
			setSelectedSingleDate?.(selectedDate);
			return;
		}
		setSelectedSingleDate?.(selectedDate);
		setInternalSelectedDate(selectedDate);
	};
	const selectedRangeHandler = (selectedRange) => {
		if (selectedRangeDates) {
			setSelectedRangeDates?.(selectedRange);
			return;
		}
		setSelectedRangeDates?.(selectedRange);
		setInternalSelectedRange(selectedRange);
	};
	return /* @__PURE__ */ jsx(DatePickerProvider, {
		mode,
		botType: layout,
		selectedDateFromParent: selectedSingleDate ?? internalSelectedDate,
		selectedRangeFromParent: selectedRangeDates ?? internalSelectedRange,
		setSelectedDateFromParent: selectedDateHandler,
		setSelectedRangeFromParent: selectedRangeHandler,
		isOpenFromParent: isOpen ?? internalIsOpen,
		setIsOpenFromParent: setIsOpen ?? setInternalIsOpen,
		children: /* @__PURE__ */ jsx(FloatingDatePickerRenderer, {
			className,
			style
		})
	});
};
//#endregion
//#region src/components/DotMatrixLoader/DotMatrixLoader.tsx
/** Time for each trail to complete one revolution of its ring. */
const REVOLUTION_MS = 1400;
const MIN_OPACITY = .14;
/** Trail length as a fraction of the ring — same visual proportion on both rings. */
const TRAIL_LENGTH = .28;
const createClockwiseRing = (gridSize, inset) => {
	const start = inset;
	const end = gridSize - inset - 1;
	const ring = [];
	for (let col = start; col <= end; col++) ring.push([start, col]);
	for (let row = start + 1; row <= end; row++) ring.push([row, end]);
	for (let col = end - 1; col >= start; col--) ring.push([end, col]);
	for (let row = end - 1; row > start; row--) ring.push([row, start]);
	return ring;
};
const RINGS = {
	4: {
		outer: createClockwiseRing(4, 0),
		inner: createClockwiseRing(4, 1)
	},
	5: {
		outer: createClockwiseRing(5, 0),
		inner: createClockwiseRing(5, 1)
	}
};
const DotMatrixLoader = ({ className, size, variant = "default" }) => {
	const dotsRef = useRef(/* @__PURE__ */ new Map());
	const isCompact = variant === "compact";
	const gridSize = isCompact ? 4 : 5;
	const rings = RINGS[gridSize];
	const resolvedSize = size ?? (isCompact ? 24 : 36);
	useEffect(() => {
		const dots = dotsRef.current;
		dots.forEach((dot) => {
			dot.style.opacity = String(MIN_OPACITY);
		});
		const paintRing = (ring, head) => {
			const tail = ring.length * TRAIL_LENGTH;
			for (let i = 0; i < ring.length; i++) {
				const cell = ring[i];
				const dot = cell && dots.get(`${cell[0]}-${cell[1]}`);
				if (!dot) continue;
				const distance = (head - i + ring.length) % ring.length;
				const trailIntensity = Math.exp(-distance / tail);
				const forwardDistance = (i - head + ring.length) % ring.length;
				const leadProgress = forwardDistance < 1 ? 1 - forwardDistance : 0;
				const leadIntensity = leadProgress * leadProgress * (3 - 2 * leadProgress);
				const intensity = Math.max(trailIntensity, leadIntensity);
				dot.style.opacity = String(MIN_OPACITY + (1 - MIN_OPACITY) * intensity);
			}
		};
		let frame;
		const tick = (now) => {
			const progress = now % REVOLUTION_MS / REVOLUTION_MS;
			paintRing(rings.outer, progress * rings.outer.length);
			paintRing(rings.inner, (1 - progress) * rings.inner.length);
			frame = requestAnimationFrame(tick);
		};
		frame = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(frame);
	}, [rings]);
	const dots = [];
	for (let row = 0; row < gridSize; row++) for (let col = 0; col < gridSize; col++) {
		const key = `${row}-${col}`;
		dots.push(/* @__PURE__ */ jsx("span", {
			className: "openui-dot-matrix-loader__dot",
			ref: (el) => {
				if (el) dotsRef.current.set(key, el);
				else dotsRef.current.delete(key);
			}
		}, key));
	}
	return /* @__PURE__ */ jsx("div", {
		className: clsx("openui-dot-matrix-loader", className),
		role: "status",
		"aria-live": "polite",
		"aria-label": "Loading",
		style: {
			"--openui-dot-matrix-loader-grid-size": gridSize,
			"--openui-dot-matrix-loader-size": `${resolvedSize}px`
		},
		children: dots
	});
};
//#endregion
//#region src/components/EditableTable/base/hooks/useEditableCellKeyboard.ts
const useEditableCellKeyboard = ({ isEditing, isSelected, rowIndex, columnId, onNavigate, onStartEdit, onSave, onCancel, onStartEditWithChar }) => {
	return { handleKeyDown: useCallback((e) => {
		if (isEditing) switch (e.key) {
			case "Enter":
				e.preventDefault();
				onSave();
				onNavigate("down");
				break;
			case "Tab":
				e.preventDefault();
				onSave();
				if (e.shiftKey) onNavigate("left");
				else onNavigate("right");
				break;
			case "Escape":
				e.preventDefault();
				onCancel();
				break;
		}
		else if (isSelected) switch (e.key) {
			case "Enter":
			case "F2":
				e.preventDefault();
				onStartEdit(rowIndex, columnId);
				break;
			case "Tab":
				e.preventDefault();
				if (e.shiftKey) onNavigate("left");
				else onNavigate("right");
				break;
			case "ArrowUp":
				e.preventDefault();
				onNavigate("up");
				break;
			case "ArrowDown":
				e.preventDefault();
				onNavigate("down");
				break;
			case "ArrowLeft":
				e.preventDefault();
				onNavigate("left");
				break;
			case "ArrowRight":
				e.preventDefault();
				onNavigate("right");
				break;
			default:
				if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
					e.preventDefault();
					onStartEdit(rowIndex, columnId);
					onStartEditWithChar?.(e.key);
				}
				break;
		}
	}, [
		isEditing,
		isSelected,
		rowIndex,
		columnId,
		onNavigate,
		onStartEdit,
		onSave,
		onCancel,
		onStartEditWithChar
	]) };
};
//#endregion
//#region src/components/EditableTable/base/components/CellOutline.tsx
const SIDES = [
	"top",
	"bottom",
	"left",
	"right"
];
const CellOutline = ({ isSelected, isEditing }) => {
	return /* @__PURE__ */ jsx(Fragment$1, { children: SIDES.map((side) => /* @__PURE__ */ jsx("div", { className: clsx(`openui-editable-table-cell-outline-${side}`, isSelected && `openui-editable-table-cell-outline-${side}-selected`, isEditing && `openui-editable-table-cell-outline-${side}-editing`) }, side)) });
};
//#endregion
//#region src/components/EditableTable/base/components/EditableDateCell.tsx
/** Table cells store dates as ISO strings; parse them back for the picker. */
function toDate(value) {
	if (value instanceof Date) return value;
	if (typeof value !== "string" && typeof value !== "number") return void 0;
	const d = new Date(value);
	return Number.isNaN(d.getTime()) ? void 0 : d;
}
const EditableDateCell = (props) => {
	const { value, rowIndex, columnId, isSelected, isEditing, onSelect, onStartEdit, onFinishEdit, onNavigate, table } = props;
	const [editDate, setEditDate] = useState(toDate(value));
	const cellRef = useRef(null);
	const updateTableData = table.options.meta?.updateData;
	useEffect(() => {
		if (!isEditing) setEditDate(toDate(value));
	}, [value, isEditing]);
	useEffect(() => {
		if (isSelected && !isEditing && cellRef.current) cellRef.current.focus();
	}, [isSelected, isEditing]);
	const handleCancel = useCallback(() => {
		setEditDate(toDate(value));
		onFinishEdit(false);
	}, [value, onFinishEdit]);
	const { handleKeyDown } = useEditableCellKeyboard({
		isEditing,
		isSelected,
		rowIndex,
		columnId,
		onNavigate,
		onStartEdit,
		onSave: () => {},
		onCancel: handleCancel
	});
	const handleKeyDownWithPicker = useCallback((e) => {
		if (isEditing) switch (e.key) {
			case "Tab":
				e.preventDefault();
				e.stopPropagation();
				onNavigate(e.shiftKey ? "left" : "right");
				return;
			case "Enter":
				e.preventDefault();
				e.stopPropagation();
				onNavigate("down");
				return;
			case "Escape":
				e.preventDefault();
				e.stopPropagation();
				handleCancel();
				return;
		}
		handleKeyDown(e);
	}, [
		isEditing,
		handleCancel,
		onNavigate,
		handleKeyDown
	]);
	const handleClick = (e) => {
		if (isEditing) return;
		e.stopPropagation();
		if (!isSelected) onSelect(rowIndex, columnId);
		else onStartEdit(rowIndex, columnId);
	};
	const handleDateChange = (date) => {
		setEditDate(date);
		updateTableData?.(rowIndex, columnId, date?.toISOString());
		onFinishEdit(true);
	};
	return /* @__PURE__ */ jsxs("div", {
		ref: cellRef,
		className: "openui-editable-table-cell-base",
		onClickCapture: handleClick,
		onKeyDown: handleKeyDownWithPicker,
		tabIndex: 0,
		style: { outline: "none" },
		children: [/* @__PURE__ */ jsx(CellOutline, {
			isSelected,
			isEditing
		}), /* @__PURE__ */ jsx(DatePicker, {
			selectedSingleDate: editDate,
			setSelectedSingleDate: handleDateChange,
			mode: "single",
			isOpen: isEditing,
			setIsOpen: (isOpen) => {
				if (!isOpen) onFinishEdit(true);
			}
		})]
	});
};
//#endregion
//#region src/components/TooltipWrapper/TooltipWrapper.tsx
const TooltipWrapper = ({ tooltipHeading, tooltipContent, children, className, side = "bottom", align = "start", sideOffset = 5, alignOffset = 0, delayDuration = 100, showOnlyWhenTruncated = false, headingSelector, contentSelector }) => {
	const { portalThemeClassName } = useTheme();
	const triggerRef = useRef(null);
	const [isHeadingTruncated, setIsHeadingTruncated] = useState(false);
	const [isContentTruncated, setIsContentTruncated] = useState(false);
	const child = React.Children.only(children);
	const triggerWithRef = isValidElement(child) && showOnlyWhenTruncated ? cloneElement(child, { ref: triggerRef }) : children;
	useLayoutEffect(() => {
		const measure = () => {
			if (triggerRef.current) {
				const { children: childNodes } = triggerRef.current;
				const elements = Array.from(childNodes);
				const headingEl = headingSelector ? triggerRef.current.querySelector(headingSelector) ?? void 0 : tooltipHeading ? elements[0] : void 0;
				const contentEl = contentSelector ? triggerRef.current.querySelector(contentSelector) ?? void 0 : tooltipContent ? tooltipHeading ? elements[1] : elements[elements.length - 1] : void 0;
				if (headingEl) {
					const isNowTruncated = headingEl.scrollWidth > headingEl.clientWidth || headingEl.scrollHeight > headingEl.clientHeight;
					if (isNowTruncated !== isHeadingTruncated) setIsHeadingTruncated(isNowTruncated);
				} else if (isHeadingTruncated) setIsHeadingTruncated(false);
				if (contentEl) {
					const isNowTruncated = contentEl.scrollWidth > contentEl.clientWidth || contentEl.scrollHeight > contentEl.clientHeight;
					if (isNowTruncated !== isContentTruncated) setIsContentTruncated(isNowTruncated);
				} else if (isContentTruncated) setIsContentTruncated(false);
			}
		};
		if (showOnlyWhenTruncated) {
			measure();
			const resizeObserver = new ResizeObserver(measure);
			const trigger = triggerRef.current;
			if (trigger) resizeObserver.observe(trigger);
			return () => {
				if (trigger) resizeObserver.unobserve(trigger);
			};
		}
	}, [
		children,
		showOnlyWhenTruncated,
		isHeadingTruncated,
		isContentTruncated,
		tooltipHeading,
		tooltipContent,
		headingSelector,
		contentSelector
	]);
	const displayTooltipHeading = showOnlyWhenTruncated ? isHeadingTruncated ? tooltipHeading : void 0 : tooltipHeading;
	const displayTooltipContent = showOnlyWhenTruncated ? isContentTruncated ? tooltipContent : void 0 : tooltipContent;
	if (!(displayTooltipHeading || displayTooltipContent)) return /* @__PURE__ */ jsx(Fragment$1, { children: triggerWithRef });
	return /* @__PURE__ */ jsx(Tooltip.Provider, { children: /* @__PURE__ */ jsxs(Tooltip.Root, {
		delayDuration,
		children: [/* @__PURE__ */ jsx(Tooltip.Trigger, {
			asChild: true,
			children: triggerWithRef
		}), /* @__PURE__ */ jsx(Tooltip.Portal, { children: /* @__PURE__ */ jsx(Tooltip.Content, {
			className: clsx("openui-tooltip-content", portalThemeClassName, className),
			side,
			align,
			sideOffset,
			alignOffset,
			children: /* @__PURE__ */ jsxs("div", {
				className: "openui-tooltip-body",
				children: [displayTooltipHeading && /* @__PURE__ */ jsx("span", {
					className: "openui-tooltip-heading",
					children: displayTooltipHeading
				}), displayTooltipContent && /* @__PURE__ */ jsx("span", {
					className: "openui-tooltip-text-content",
					children: displayTooltipContent
				})]
			})
		}) })]
	}) });
};
//#endregion
//#region src/components/EditableTable/base/utils/utilsFn.ts
const isValidUrl = (value) => {
	if (typeof value !== "string") return false;
	const str = value.trim();
	if (!str) return false;
	return (/* @__PURE__ */ new RegExp("^(https?:\\/\\/)?((([a-z\\d]([a-z\\d-]*[a-z\\d])*)\\.?)+[a-z]{2,}|((\\d{1,3}\\.){3}\\d{1,3}))(\\:\\d+)?(\\/[-a-z\\d%_.~+]*)*(\\?[;&a-z\\d%_.~+=-]*)?(\\#[-a-z\\d_]*)?$", "i")).test(str);
};
//#endregion
//#region src/components/EditableTable/base/components/TextBaseEditableCell.tsx
const toDisplayString = (value) => value === void 0 || value === null ? "" : String(value);
const TextBaseEditableCell = ({ value, rowIndex, columnId, isSelected, isEditing, onSelect, onStartEdit, onFinishEdit, onNavigate, table, inputType, parseOnSave, renderDisplay }) => {
	const [editValue, setEditValue] = useState(toDisplayString(value));
	const inputRef = useRef(null);
	const cellRef = useRef(null);
	const updateTableData = table.options.meta?.updateData;
	useEffect(() => {
		if (!isEditing) setEditValue(toDisplayString(value));
	}, [value, isEditing]);
	const justCancelledRef = useRef(false);
	useEffect(() => {
		if (isEditing && inputRef.current) {
			inputRef.current.focus();
			inputRef.current.select();
		}
	}, [isEditing]);
	useEffect(() => {
		if (isSelected && !isEditing && cellRef.current) cellRef.current.focus();
	}, [isSelected, isEditing]);
	const handleSave = useCallback(() => {
		const processedValue = parseOnSave(editValue);
		updateTableData?.(rowIndex, columnId, processedValue);
		onFinishEdit(true);
	}, [
		editValue,
		parseOnSave,
		rowIndex,
		columnId,
		updateTableData,
		onFinishEdit
	]);
	const { handleKeyDown } = useEditableCellKeyboard({
		isEditing,
		isSelected,
		rowIndex,
		columnId,
		onNavigate,
		onStartEdit,
		onSave: handleSave,
		onCancel: useCallback(() => {
			justCancelledRef.current = true;
			setEditValue(toDisplayString(value));
			onFinishEdit(false);
		}, [value, onFinishEdit]),
		onStartEditWithChar: (char) => setEditValue(char)
	});
	const handleClick = (e) => {
		if (e.target.closest("a")) return;
		e.stopPropagation();
		if (!isSelected && !isEditing) onSelect(rowIndex, columnId);
		else onStartEdit(rowIndex, columnId);
	};
	const handleContainerBlur = (e) => {
		if (justCancelledRef.current) {
			justCancelledRef.current = false;
			return;
		}
		if (!isEditing) return;
		const currentTarget = e.currentTarget;
		const nextFocusedElement = e.relatedTarget;
		if (nextFocusedElement && currentTarget.contains(nextFocusedElement)) return;
		handleSave();
	};
	const renderContent = () => {
		if (isEditing) return /* @__PURE__ */ jsx("input", {
			ref: inputRef,
			type: inputType,
			value: editValue,
			onChange: (e) => setEditValue(e.target.value),
			onKeyDown: handleKeyDown,
			className: "openui-editable-table-cell-input"
		});
		const display = renderDisplay ? renderDisplay(value) : value ?? "";
		if (inputType === "url") {
			const rawHref = toDisplayString(value);
			const safeHref = safeUrl(rawHref);
			const isValid = isValidUrl(rawHref) && safeHref !== void 0;
			return /* @__PURE__ */ jsxs("div", {
				className: "openui-editable-table-display-url-container",
				children: [
					/* @__PURE__ */ jsx(Link, {
						size: 16,
						className: "openui-editable-table-display-url-icon"
					}),
					safeHref ? /* @__PURE__ */ jsx("a", {
						href: safeHref,
						target: "_blank",
						rel: "noopener noreferrer",
						className: "openui-editable-table-display-url",
						onClick: (e) => e.stopPropagation(),
						children: display
					}) : /* @__PURE__ */ jsx("span", {
						className: "openui-editable-table-display-url",
						onClick: (e) => e.stopPropagation(),
						children: display
					}),
					!isValid && /* @__PURE__ */ jsx(TooltipWrapper, {
						tooltipContent: "This might not be a valid URL",
						side: "right",
						children: /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx(Info, {
							size: 16,
							className: "openui-editable-table-display-url-warning-icon"
						}) })
					})
				]
			});
		}
		return /* @__PURE__ */ jsx("span", {
			className: clsx({
				"openui-editable-table-display-text": inputType === "text",
				"openui-editable-table-display-number": inputType === "number"
			}),
			children: display
		});
	};
	return /* @__PURE__ */ jsxs("div", {
		ref: cellRef,
		className: "openui-editable-table-cell-base",
		onClick: handleClick,
		onKeyDown: handleKeyDown,
		onBlur: handleContainerBlur,
		tabIndex: 0,
		style: { outline: "none" },
		children: [/* @__PURE__ */ jsx(CellOutline, {
			isSelected,
			isEditing
		}), renderContent()]
	});
};
//#endregion
//#region src/components/EditableTable/base/components/EditableNumberCell.tsx
const EditableNumberCell = (props) => /* @__PURE__ */ jsx(TextBaseEditableCell, {
	...props,
	inputType: "number",
	parseOnSave: (raw) => {
		const parsed = parseFloat(raw);
		return Number.isFinite(parsed) ? parsed : 0;
	},
	renderDisplay: (value) => value === void 0 || value === null ? "" : String(value)
});
//#endregion
//#region src/components/EditableTable/base/components/EditableSelectCell.tsx
const EditableSelectCell = (props) => {
	const { value, rowIndex, columnId, isSelected, isEditing, onSelect, onStartEdit, onFinishEdit, onNavigate, table } = props;
	const [editValue, setEditValue] = useState(value || "");
	const cellRef = useRef(null);
	const options = (table.getColumn(columnId)?.columnDef?.meta)?.options ?? [];
	const updateTableData = table.options.meta?.updateData;
	useEffect(() => {
		if (!isEditing) setEditValue(value || "");
	}, [value, isEditing]);
	useEffect(() => {
		if (isSelected && !isEditing && cellRef.current) cellRef.current.focus();
	}, [isSelected, isEditing]);
	const handleSave = useCallback(() => {
		updateTableData?.(rowIndex, columnId, editValue);
		onFinishEdit(true);
	}, [
		editValue,
		rowIndex,
		columnId,
		updateTableData,
		onFinishEdit
	]);
	const handleCancel = useCallback(() => {
		setEditValue(value || "");
		onFinishEdit(false);
	}, [value, onFinishEdit]);
	const { handleKeyDown } = useEditableCellKeyboard({
		isEditing,
		isSelected,
		rowIndex,
		columnId,
		onNavigate,
		onStartEdit,
		onSave: handleSave,
		onCancel: handleCancel
	});
	const handleKeyDownWithSelect = useCallback((e) => {
		if (isEditing) switch (e.key) {
			case "Tab":
				e.preventDefault();
				e.stopPropagation();
				handleSave();
				onNavigate(e.shiftKey ? "left" : "right");
				return;
			case "Escape":
				e.preventDefault();
				e.stopPropagation();
				handleCancel();
				return;
		}
		handleKeyDown(e);
	}, [
		isEditing,
		handleSave,
		handleCancel,
		onNavigate,
		handleKeyDown
	]);
	const handleClick = () => {
		if (!isSelected && !isEditing) onSelect(rowIndex, columnId);
		else if (isSelected && !isEditing) onStartEdit(rowIndex, columnId);
	};
	const handleValueChange = (newValue) => {
		setEditValue(newValue);
		updateTableData?.(rowIndex, columnId, newValue);
		onFinishEdit(true);
	};
	const handleOpenChange = (open) => {
		if (!open && isEditing) onFinishEdit(false);
	};
	return /* @__PURE__ */ jsxs("div", {
		ref: cellRef,
		className: "openui-editable-table-cell-base",
		onClick: handleClick,
		onKeyDown: handleKeyDownWithSelect,
		tabIndex: 0,
		style: { outline: "none" },
		children: [/* @__PURE__ */ jsx(CellOutline, {
			isSelected,
			isEditing
		}), /* @__PURE__ */ jsxs(Select, {
			value: editValue,
			onValueChange: handleValueChange,
			open: isEditing,
			onOpenChange: handleOpenChange,
			children: [/* @__PURE__ */ jsx(SelectTrigger, {
				className: "openui-editable-table-select-trigger",
				children: /* @__PURE__ */ jsx(SelectValue, { placeholder: "Select an option" })
			}), /* @__PURE__ */ jsx(SelectContent, { children: options.map((option) => /* @__PURE__ */ jsx(SelectItem, {
				value: option.value,
				className: "openui-editable-table-select-item",
				children: option.label
			}, option.value)) })]
		})]
	});
};
//#endregion
//#region src/components/EditableTable/base/components/EditableTextCell.tsx
const EditableTextCell = (props) => /* @__PURE__ */ jsx(TextBaseEditableCell, {
	...props,
	inputType: "text",
	parseOnSave: (raw) => raw
});
//#endregion
//#region src/components/EditableTable/base/components/EditableUrlCell.tsx
const EditableUrlCell = (props) => /* @__PURE__ */ jsx(TextBaseEditableCell, {
	...props,
	inputType: "url",
	parseOnSave: (raw) => raw,
	renderDisplay: (value) => value === void 0 || value === null ? "" : String(value)
});
//#endregion
//#region src/components/EditableTable/base/components/cellRegistry.ts
const registry = {
	text: EditableTextCell,
	number: EditableNumberCell,
	"date-single": EditableDateCell,
	select: EditableSelectCell,
	url: EditableUrlCell
};
function getCellRenderer(type) {
	return registry[type ?? "text"];
}
//#endregion
//#region src/components/EditableTable/EditableTable.tsx
const CellRenderer = (info) => {
	const colKey = info.column.id;
	const CellCmp = getCellRenderer(info.columns.find((c) => c.key === colKey)?.type || "text");
	const rowIndex = info.row.index;
	const columnId = colKey;
	const isSelected = info.selectedPosition?.row === rowIndex && info.selectedPosition?.column === columnId;
	const isEditing = info.editingPosition?.row === rowIndex && info.editingPosition?.column === columnId;
	return /* @__PURE__ */ jsx(CellCmp, {
		value: info.getValue(),
		rowIndex,
		columnId,
		isSelected,
		isEditing,
		onSelect: info.handleCellSelect,
		onStartEdit: info.handleStartEdit,
		onFinishEdit: info.handleFinishEdit,
		onNavigate: info.handleNavigate,
		table: info.table
	});
};
const headerIcon = (type) => {
	switch (type) {
		case "url": return /* @__PURE__ */ jsx(Link, { size: 16 });
		case "date-single": return /* @__PURE__ */ jsx(CalendarDays, { size: 16 });
		case "select": return /* @__PURE__ */ jsx(List, { size: 16 });
		default: return /* @__PURE__ */ jsx(Type, { size: 16 });
	}
};
const PORTAL_CELL_TYPES = ["date-single", "select"];
/**
* Spreadsheet-like editable grid built on @tanstack/react-table. Cells are
* selected with a click / keyboard and edited inline according to the column
* `type` (text, number, url, date-single, select).
*/
const EditableTable = React.forwardRef(({ data, columns, onDataChange, className }, ref) => {
	const [selectedPosition, setSelectedPosition] = useState(null);
	const [editingPosition, setEditingPosition] = useState(null);
	const tableRef = useRef(null);
	const scrollContainerRef = useRef(null);
	/**
	* Horizontal scroll controls state
	* - isScrollable: whether content overflows horizontally
	* - canScrollLeft/canScrollRight: whether there is hidden content in that direction
	* - columnLefts: cumulative left offsets of header cells relative to the scroll container
	*   Used to snap scrolling by exactly one column at a time.
	*/
	const [isScrollable, setIsScrollable] = useState(false);
	const [canScrollLeft, setCanScrollLeft] = useState(false);
	const [canScrollRight, setCanScrollRight] = useState(false);
	const [columnLefts, setColumnLefts] = useState([]);
	React.useImperativeHandle(ref, () => tableRef.current);
	const updateData = useCallback((rowIndex, columnId, value) => {
		const oldRow = data[rowIndex];
		if (!oldRow) return;
		const newData = [...data];
		newData[rowIndex] = {
			...oldRow,
			[columnId]: value
		};
		onDataChange?.(newData);
	}, [data, onDataChange]);
	const handleCellSelect = useCallback((rowIndex, columnId) => {
		setSelectedPosition({
			row: rowIndex,
			column: columnId
		});
		setEditingPosition(null);
	}, []);
	const handleStartEdit = useCallback((rowIndex, columnId) => {
		const cellType = columns.find((col) => col.key === columnId)?.type ?? "text";
		setSelectedPosition({
			row: rowIndex,
			column: columnId
		});
		setEditingPosition({
			row: rowIndex,
			column: columnId,
			cellType
		});
	}, [columns]);
	const handleFinishEdit = useCallback((_save) => {
		setEditingPosition(null);
	}, []);
	const handleNavigate = useCallback((direction) => {
		if (!selectedPosition) return;
		const { row, column } = selectedPosition;
		const columnIndex = columns.findIndex((col) => col.key === column);
		let newRow = row;
		let newColumnIndex = columnIndex;
		switch (direction) {
			case "up":
				newRow = Math.max(0, row - 1);
				break;
			case "down":
				newRow = Math.min(data.length - 1, row + 1);
				break;
			case "left":
				newColumnIndex = Math.max(0, columnIndex - 1);
				break;
			case "right":
				newColumnIndex = Math.min(columns.length - 1, columnIndex + 1);
				break;
		}
		const newColumn = columns[newColumnIndex]?.key || column;
		setSelectedPosition({
			row: newRow,
			column: newColumn
		});
		setEditingPosition(null);
	}, [
		selectedPosition,
		columns,
		data.length
	]);
	useEffect(() => {
		const handleTableKeyDown = (e) => {
			if (!editingPosition && document.activeElement === tableRef.current) {
				if (e.key === "Tab") {
					e.preventDefault();
					if (!selectedPosition && data.length > 0 && columns.length > 0) {
						const firstColumn = columns[0];
						if (firstColumn) setSelectedPosition({
							row: 0,
							column: firstColumn.key
						});
					}
				}
			}
		};
		const tableElement = tableRef.current;
		if (tableElement) {
			tableElement.addEventListener("keydown", handleTableKeyDown);
			return () => {
				tableElement.removeEventListener("keydown", handleTableKeyDown);
			};
		}
	}, [
		editingPosition,
		selectedPosition,
		data.length,
		columns
	]);
	useEffect(() => {
		const handleClickOutside = (event) => {
			const isPortalCellEditing = editingPosition?.cellType && PORTAL_CELL_TYPES.includes(editingPosition.cellType);
			if (tableRef.current && !tableRef.current.contains(event.target) && !isPortalCellEditing) {
				setSelectedPosition(null);
				setEditingPosition(null);
			}
		};
		document.addEventListener("click", handleClickOutside);
		return () => {
			document.removeEventListener("click", handleClickOutside);
		};
	}, [editingPosition?.cellType]);
	const columnHelper = createColumnHelper();
	const table = useReactTable({
		data,
		columns: columns.map((col) => columnHelper.accessor(col.key, {
			header: col.header,
			minSize: 0,
			size: col.width || 120,
			meta: col.options ? {
				options: col.options,
				type: col.type
			} : { type: col.type }
		})),
		getCoreRowModel: getCoreRowModel(),
		meta: { updateData }
	});
	const headerIconForColumn = useCallback((column) => {
		const type = column.columnDef.meta?.type;
		return type ? headerIcon(type) : null;
	}, []);
	/**
	* Measure scrollability and header column positions.
	* - Recomputes on container resize via ResizeObserver
	* - Updates button enabled/disabled state on scroll
	* - Computes `columnLefts` by reading each <th> left position relative to the scroll container
	*/
	useEffect(() => {
		const container = scrollContainerRef.current;
		const wrapper = tableRef.current;
		if (!container || !wrapper) return;
		const updateScrollButtons = () => {
			setCanScrollLeft(container.scrollLeft > 0);
			setCanScrollRight(container.scrollLeft < container.scrollWidth - container.clientWidth - 1);
		};
		const compute = () => {
			setIsScrollable(container.scrollWidth > container.clientWidth);
			updateScrollButtons();
			const ths = wrapper.querySelectorAll("thead th");
			if (!ths || ths.length === 0) {
				setColumnLefts([]);
				return;
			}
			const containerRect = container.getBoundingClientRect();
			const lefts = [];
			ths.forEach((th) => {
				const left = th.getBoundingClientRect().left - containerRect.left + container.scrollLeft;
				lefts.push(Math.max(0, Math.round(left)));
			});
			setColumnLefts(Array.from(new Set(lefts)).sort((a, b) => a - b));
		};
		compute();
		const ro = new ResizeObserver(() => compute());
		ro.observe(container);
		container.addEventListener("scroll", updateScrollButtons);
		return () => {
			ro.disconnect();
			container.removeEventListener("scroll", updateScrollButtons);
		};
	}, [columns, data]);
	/**
	* Scroll right to the start of the next column that is not fully visible.
	* If no next column is found, scrolls to the maximum possible scroll position.
	*/
	const scrollToNextColumn = useCallback(() => {
		const container = scrollContainerRef.current;
		if (!container || columnLefts.length === 0) return;
		const current = container.scrollLeft;
		const target = columnLefts.find((l) => l > current + 1);
		const maxScroll = container.scrollWidth - container.clientWidth;
		const next = typeof target === "number" ? target : maxScroll;
		container.scrollTo({
			left: Math.min(next, maxScroll),
			behavior: "smooth"
		});
	}, [columnLefts]);
	/**
	* Scroll left to the start of the previous column.
	* Picks the nearest stored left offset smaller than current scrollLeft.
	*/
	const scrollToPrevColumn = useCallback(() => {
		const container = scrollContainerRef.current;
		if (!container || columnLefts.length === 0) return;
		const current = container.scrollLeft;
		const prev = columnLefts.filter((l) => l < current - 1).at(-1) ?? 0;
		container.scrollTo({
			left: Math.max(0, prev),
			behavior: "smooth"
		});
	}, [columnLefts]);
	return /* @__PURE__ */ jsxs("div", {
		className: clsx("openui-editable-table-wrapper", className),
		ref: tableRef,
		tabIndex: 0,
		children: [isScrollable && /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx("div", {
			className: clsx("openui-editable-table-scroll-control", "openui-editable-table-scroll-control--left", !canScrollLeft && "openui-editable-table-scroll-control--disabled"),
			children: /* @__PURE__ */ jsx(IconButton, {
				"aria-label": "Scroll left",
				size: "small",
				variant: "secondary",
				onClick: scrollToPrevColumn,
				disabled: !canScrollLeft,
				icon: /* @__PURE__ */ jsx(ChevronLeft, { size: 16 })
			})
		}), /* @__PURE__ */ jsx("div", {
			className: clsx("openui-editable-table-scroll-control", "openui-editable-table-scroll-control--right", !canScrollRight && "openui-editable-table-scroll-control--disabled"),
			children: /* @__PURE__ */ jsx(IconButton, {
				"aria-label": "Scroll right",
				size: "small",
				variant: "secondary",
				onClick: scrollToNextColumn,
				disabled: !canScrollRight,
				icon: /* @__PURE__ */ jsx(ChevronRight, { size: 16 })
			})
		})] }), /* @__PURE__ */ jsx("div", {
			className: "openui-editable-table-scroll-container",
			ref: scrollContainerRef,
			children: /* @__PURE__ */ jsxs("table", {
				className: "openui-editable-table-table",
				style: { width: isScrollable ? "max-content" : "100%" },
				children: [/* @__PURE__ */ jsx("thead", { children: table.getHeaderGroups().map((headerGroup) => /* @__PURE__ */ jsx("tr", { children: headerGroup.headers.map((header) => /* @__PURE__ */ jsx("th", {
					style: { width: header.getSize() },
					children: /* @__PURE__ */ jsxs("div", {
						className: "openui-editable-table-header-container",
						children: [header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext()), /* @__PURE__ */ jsx("div", {
							className: "openui-editable-table-header-icon",
							children: headerIconForColumn(header.column)
						})]
					})
				}, header.id)) }, headerGroup.id)) }), /* @__PURE__ */ jsx("tbody", { children: table.getRowModel().rows.map((row) => /* @__PURE__ */ jsx("tr", { children: row.getVisibleCells().map((cell) => /* @__PURE__ */ jsx("td", {
					style: { width: cell.column.getSize() },
					children: flexRender(CellRenderer, {
						...cell.getContext(),
						columns,
						selectedPosition,
						editingPosition,
						handleCellSelect,
						handleStartEdit,
						handleFinishEdit,
						handleNavigate
					})
				}, cell.id)) }, row.id)) })]
			})
		})]
	});
});
EditableTable.displayName = "EditableTable";
/**
* Pending-changes summary bar shown beneath an EditableTable, with reset / save actions.
* Renders nothing when `changedCellCount` is 0.
*/
const EditableTableChangesBar = ({ changedCellCount, onReset, onSave, resetLabel = "Reset", saveLabel = "Save Changes", className }) => {
	if (changedCellCount <= 0) return null;
	return /* @__PURE__ */ jsxs("div", {
		className: clsx("openui-editable-table-changes-container", className),
		children: [/* @__PURE__ */ jsxs("div", {
			className: "openui-editable-table-changes-count",
			children: [changedCellCount, " changes made"]
		}), /* @__PURE__ */ jsxs("div", {
			className: "openui-editable-table-changes-buttons",
			children: [/* @__PURE__ */ jsx(Button, {
				onClick: onReset,
				variant: "secondary",
				size: "small",
				iconLeft: /* @__PURE__ */ jsx(RotateCcw, { size: 16 }),
				children: resetLabel
			}), /* @__PURE__ */ jsx(Button, {
				onClick: onSave,
				variant: "primary",
				size: "small",
				iconLeft: /* @__PURE__ */ jsx(Check, { size: 16 }),
				children: saveLabel
			})]
		})]
	});
};
//#endregion
//#region src/components/EntityList/EntityList.tsx
function EntityListRowView({ row, rowType }) {
	const rightVariant = row.rightVariant ?? "text";
	return /* @__PURE__ */ jsxs("div", {
		className: clsx("openui-entity-list__row", `openui-entity-list__row--${rowType}`),
		children: [/* @__PURE__ */ jsx("span", {
			className: clsx("openui-entity-list__cell-left", `openui-entity-list__cell-left--${rowType}`),
			children: /* @__PURE__ */ jsx(InlineMarkdownRenderer, { content: row.left })
		}), /* @__PURE__ */ jsx("span", {
			className: clsx("openui-entity-list__cell-right", `openui-entity-list__cell-right--${rightVariant}`, `openui-entity-list__cell-right--${rowType}`),
			children: /* @__PURE__ */ jsx(InlineMarkdownRenderer, { content: row.right })
		})]
	});
}
/** A two-column key/value list with optional header and footer rows. */
const EntityList = forwardRef(({ rows = [], size = "default", header, footer, className }, ref) => {
	const showHeaderFooter = size === "default";
	return /* @__PURE__ */ jsxs("div", {
		ref,
		className: clsx("openui-entity-list", `openui-entity-list--${size}`, className),
		children: [
			showHeaderFooter && header && /* @__PURE__ */ jsx(EntityListRowView, {
				row: header,
				rowType: "header"
			}),
			rows.map((row, index) => /* @__PURE__ */ jsx(EntityListRowView, {
				row,
				rowType: "body"
			}, index)),
			showHeaderFooter && footer && /* @__PURE__ */ jsx(EntityListRowView, {
				row: footer,
				rowType: "footer"
			})
		]
	});
});
EntityList.displayName = "EntityList";
//#endregion
//#region src/components/FollowUpBlock/FollowUpBlock.tsx
const FollowUpBlock = forwardRef((props, ref) => {
	const { children, className, style, ...rest } = props;
	return /* @__PURE__ */ jsxs("div", {
		ref,
		className: clsx("openui-follow-up-block", className),
		style,
		...rest,
		children: [/* @__PURE__ */ jsx("div", {
			className: "openui-follow-up-block__header",
			children: "Related Queries"
		}), children]
	});
});
FollowUpBlock.displayName = "FollowUpBlock";
//#endregion
//#region src/components/FollowUpItem/FollowUpItem.tsx
const FollowUpItem = forwardRef((props, ref) => {
	const { className, text, icon, ...rest } = props;
	return /* @__PURE__ */ jsxs("button", {
		ref,
		className: clsx("openui-follow-up-item", className),
		...rest,
		children: [text && /* @__PURE__ */ jsx("span", {
			className: "openui-follow-up-item-text",
			children: text
		}), icon && /* @__PURE__ */ jsx("span", {
			className: "openui-follow-up-item-icon",
			children: icon
		})]
	});
});
FollowUpItem.displayName = "FollowUpItem";
//#endregion
//#region src/components/FormControl/FormControl.tsx
const FormControl = forwardRef((props, ref) => {
	const { children, className, style, hasError = false } = props;
	const formControlContextValue = useMemo(() => ({ hasError }), [hasError]);
	return /* @__PURE__ */ jsx("div", {
		ref,
		className: clsx("openui-form-control", className),
		style,
		children: /* @__PURE__ */ jsx(FormControlProvider, {
			value: formControlContextValue,
			children
		})
	});
});
FormControl.displayName = "FormControl";
//#endregion
//#region src/components/FormControl/Hint/Hint.tsx
const Hint = forwardRef(({ children, className, style, hasError, ...props }, ref) => {
	const ctx = useFormControlContext();
	return /* @__PURE__ */ jsx("div", {
		ref,
		className: clsx("openui-hint", className, { "openui-hint-error": hasError ?? ctx?.hasError ?? false }),
		style,
		...props,
		children
	});
});
Hint.displayName = "Hint";
//#endregion
//#region src/components/IconTag/IconTag.tsx
/** Small icon badge used inside card primitives. */
const IconTag = forwardRef(({ icon, size = "m", variant = "neutral", className }, ref) => {
	if (!icon?.name) return null;
	return /* @__PURE__ */ jsx("div", {
		ref,
		className: clsx("openui-icon-tag", `openui-icon-tag--${size}`, `openui-icon-tag--${variant}`, className),
		children: /* @__PURE__ */ jsx(IconWrapper, {
			name: icon.name,
			category: icon.category
		})
	});
});
IconTag.displayName = "IconTag";
//#endregion
//#region src/components/TextBlock/TextBlock.tsx
/**
* Low-level text primitive for card content: a primary line with optional
* secondary/tertiary lines. `variant`, `size`, `type` and `align` control
* emphasis, spacing and number styling.
*/
const TextBlockView = forwardRef(({ primary, secondary, tertiary, variant = "title-text", type = "text", size = "sm", align = "left", secondaryMaxLines, secondaryTone, className }, ref) => {
	const secondaryClassName = clsx("openui-text-block__secondary", secondaryTone && `openui-text-block__secondary--${secondaryTone}`);
	const secondaryStyle = secondaryMaxLines !== void 0 ? {
		display: "-webkit-box",
		WebkitLineClamp: secondaryMaxLines,
		WebkitBoxOrient: "vertical",
		overflow: "hidden",
		textOverflow: "ellipsis"
	} : void 0;
	return /* @__PURE__ */ jsxs("div", {
		ref,
		className: clsx("openui-text-block", `openui-text-block--${variant}`, `openui-text-block--size-${size}`, `openui-text-block--align-${align}`, `openui-text-block--type-${type}`, className),
		children: [
			/* @__PURE__ */ jsx(InlineMarkdownRenderer, {
				content: primary,
				className: "openui-text-block__primary"
			}),
			secondary && (secondaryStyle ? /* @__PURE__ */ jsx("div", {
				className: secondaryClassName,
				style: secondaryStyle,
				children: /* @__PURE__ */ jsx(InlineMarkdownRenderer, { content: secondary })
			}) : /* @__PURE__ */ jsx(InlineMarkdownRenderer, {
				content: secondary,
				className: secondaryClassName
			})),
			tertiary && /* @__PURE__ */ jsx(InlineMarkdownRenderer, {
				content: tertiary,
				className: "openui-text-block__tertiary"
			})
		]
	});
});
TextBlockView.displayName = "TextBlockView";
//#endregion
//#region src/components/IconText/IconText.tsx
function normalizeIconVariant(variant) {
	switch (variant) {
		case "filled":
		case "soft": return "neutral";
		default: return variant;
	}
}
/** An icon badge beside (or above) a title with an optional subtitle. */
const IconText = forwardRef(({ icon, title, subtitle, iconVariant = "neutral", bold = false, layout = "horizontal", className }, ref) => /* @__PURE__ */ jsxs("div", {
	ref,
	className: clsx("openui-icon-text", `openui-icon-text--${layout}`, className),
	children: [/* @__PURE__ */ jsx(IconTag, {
		icon,
		variant: normalizeIconVariant(iconVariant),
		size: "l"
	}), /* @__PURE__ */ jsx("div", {
		className: "openui-icon-text__content",
		children: /* @__PURE__ */ jsx(TextBlockView, {
			variant: bold ? "highlight-text-number-subtext" : "text-subtext",
			primary: title,
			secondary: subtitle,
			type: "text",
			size: layout === "horizontal" ? "xs" : "sm",
			align: "left"
		})
	})]
}));
IconText.displayName = "IconText";
//#endregion
//#region src/components/Image/Image.tsx
const aspectRatioMap = {
	"1:1": 1,
	"3:2": 3 / 2,
	"3:4": 3 / 4,
	"4:3": 4 / 3,
	"16:9": 16 / 9
};
const scaleMap = {
	fit: "openui-image-fit",
	fill: "openui-image-fill"
};
const Image = forwardRef((props, ref) => {
	const { src, alt, styles, className, aspectRatio = "3:2", scale = "fill", ...rest } = props;
	const [hasError, setHasError] = useState(false);
	const image = /* @__PURE__ */ jsx("img", {
		ref,
		src,
		alt,
		className: clsx("openui-image", {
			[`${scaleMap[scale]}`]: scale,
			"openui-image--error": hasError
		}, className),
		style: styles,
		onLoad: () => setHasError(false),
		onError: () => setHasError(true),
		...rest
	});
	return /* @__PURE__ */ jsx(AspectRatio.Root, {
		ratio: aspectRatioMap[aspectRatio],
		children: image
	});
});
Image.displayName = "Image";
//#endregion
//#region src/hooks/useResponsiveContainer.ts
function getBreakpoint(width) {
	if (width < 480) return "mobile";
	if (width < 800) return "tablet";
	return "desktop";
}
/**
* Continuously tracks a container's size via ResizeObserver and returns
* width, height, and a breakpoint derived from the container width.
*
* Breakpoints: mobile (<480px) | tablet (480–800px) | desktop (>800px)
*/
function useResponsiveContainer(containerRef) {
	const [size, setSize] = useState({
		width: 0,
		height: 0,
		breakpoint: "mobile"
	});
	const [element, setElement] = useState(null);
	useLayoutEffect(() => {
		const current = containerRef.current;
		if (current !== element) setElement(current);
	});
	useLayoutEffect(() => {
		if (!element) return;
		const updateSize = () => {
			const width = element.clientWidth;
			const height = element.clientHeight;
			setSize((prev) => {
				if (prev.width === width && prev.height === height) return prev;
				return {
					width,
					height,
					breakpoint: getBreakpoint(width)
				};
			});
		};
		const rafUpdateSize = () => requestAnimationFrame(updateSize);
		const resizeObserver = new ResizeObserver(rafUpdateSize);
		resizeObserver.observe(element);
		updateSize();
		return () => {
			resizeObserver.disconnect();
		};
	}, [element]);
	return size;
}
//#endregion
//#region src/components/ImageBlock/ImageBlock.tsx
const ImageBlock = forwardRef(({ src, alt, className, imageLoading, ...rest }, ref) => {
	const [isImageLoading, setIsImageLoading] = useState(imageLoading ?? true);
	const [hasError, setHasError] = useState(false);
	const containerRef = useRef(null);
	const { breakpoint } = useResponsiveContainer(containerRef);
	const isMobile = breakpoint === "mobile";
	if (!src) return null;
	return /* @__PURE__ */ jsxs("div", {
		ref: (node) => {
			containerRef.current = node;
			if (typeof ref === "function") ref(node);
			else if (ref) ref.current = node;
		},
		className: clsx("openui-image-block-wrapper", {
			"openui-image-block-wrapper--mobile": isMobile,
			"openui-image-block-wrapper--error": hasError
		}, className),
		style: src && !hasError ? { "--bg-image": `url(${src})` } : void 0,
		...rest,
		children: [/* @__PURE__ */ jsx("img", {
			src,
			alt,
			className: clsx("openui-image-block-image", {
				"openui-image-block-image--mobile": isMobile,
				"openui-image-block-image--error": hasError
			}),
			onLoad: () => {
				setIsImageLoading(false);
				setHasError(false);
			},
			onError: () => {
				setIsImageLoading(false);
				setHasError(true);
			}
		}), isImageLoading && /* @__PURE__ */ jsx("div", { className: "openui-image-block-loader" })]
	});
});
ImageBlock.displayName = "ImageBlock";
//#endregion
//#region src/components/ImageGallery/GalleryModal.tsx
const GalleryModal = ({ images, selectedImageIndex, setSelectedImageIndex, onClose }) => {
	const [scrollButtons, setScrollButtons] = useState({
		showLeft: false,
		showRight: false
	});
	const carouselRef = useRef(null);
	const modalContentRef = useRef(null);
	const { portalThemeClassName } = useTheme();
	const checkScroll = useCallback(() => {
		if (!carouselRef.current) return;
		const container = carouselRef.current;
		setScrollButtons({
			showLeft: container.scrollLeft > 0,
			showRight: container.scrollLeft + container.offsetWidth < container.scrollWidth
		});
	}, []);
	useEffect(() => {
		if (!carouselRef.current) return;
		const container = carouselRef.current;
		checkScroll();
		const resizeObserver = new ResizeObserver(checkScroll);
		resizeObserver.observe(container);
		container.addEventListener("scroll", checkScroll);
		return () => {
			container.removeEventListener("scroll", checkScroll);
			resizeObserver.disconnect();
		};
	}, [checkScroll]);
	useEffect(() => {
		document.body.style.overflow = "hidden";
		const handleKeyDown = (e) => {
			if (e.key === "Escape") onClose();
		};
		const handleOutsideClick = (e) => {
			if (modalContentRef.current && !modalContentRef.current.contains(e.target)) onClose();
		};
		document.addEventListener("keydown", handleKeyDown);
		document.addEventListener("mousedown", handleOutsideClick);
		return () => {
			document.body.style.overflow = "auto";
			document.removeEventListener("keydown", handleKeyDown);
			document.removeEventListener("mousedown", handleOutsideClick);
		};
	}, [onClose]);
	const scroll = (direction) => {
		if (carouselRef.current) {
			const container = carouselRef.current;
			const scrollAmount = container.getBoundingClientRect().width * .28;
			if (direction === "left") container.scrollBy({
				left: -scrollAmount,
				behavior: "smooth"
			});
			else container.scrollBy({
				left: scrollAmount,
				behavior: "smooth"
			});
		}
	};
	const handleThumbnailClick = useCallback((index) => () => setSelectedImageIndex(index), [setSelectedImageIndex]);
	return createPortal(/* @__PURE__ */ jsx("div", {
		className: clsx("openui-gallery__modal", portalThemeClassName),
		children: /* @__PURE__ */ jsxs("div", {
			className: "openui-gallery__modal-content",
			ref: modalContentRef,
			role: "dialog",
			"aria-modal": "true",
			"aria-labelledby": "openui-gallery-modal-heading",
			children: [
				/* @__PURE__ */ jsxs("div", {
					className: "openui-gallery__modal-header",
					children: [/* @__PURE__ */ jsx("span", {
						id: "openui-gallery-modal-heading",
						className: "openui-gallery__modal-heading",
						children: "All Photos"
					}), /* @__PURE__ */ jsx(IconButton, {
						size: "small",
						variant: "secondary",
						icon: /* @__PURE__ */ jsx(X, {}),
						onClick: onClose,
						"aria-label": "Close gallery"
					})]
				}),
				/* @__PURE__ */ jsx("div", {
					className: "openui-gallery__modal-main",
					children: /* @__PURE__ */ jsx("img", {
						src: images[selectedImageIndex]?.src,
						alt: images[selectedImageIndex]?.alt || `Gallery image ${selectedImageIndex + 1}`
					})
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "openui-gallery__modal-carousel-container",
					children: [
						scrollButtons.showLeft && /* @__PURE__ */ jsx("div", {
							className: clsx("openui-gallery__modal-carousel-button-container", "openui-gallery__modal-carousel-button-container-left"),
							children: /* @__PURE__ */ jsx(IconButton, {
								className: clsx("openui-gallery__carousel-button", "openui-gallery__carousel-button--left"),
								onClick: () => scroll("left"),
								"aria-label": "Scroll images left",
								icon: /* @__PURE__ */ jsx(ChevronLeft, {}),
								variant: "secondary",
								size: "extra-small"
							})
						}),
						/* @__PURE__ */ jsx("div", {
							className: "openui-gallery__modal-carousel",
							ref: carouselRef,
							children: images.map((image, index) => /* @__PURE__ */ jsx("div", {
								className: clsx("openui-gallery__modal-thumbnail", index === selectedImageIndex && "openui-gallery__modal-thumbnail--active"),
								role: "button",
								tabIndex: 0,
								"aria-label": image.alt || `Gallery image ${index + 1}`,
								"aria-pressed": index === selectedImageIndex,
								onClick: handleThumbnailClick(index),
								onKeyDown: (e) => {
									if (e.key === "Enter" || e.key === " ") {
										e.preventDefault();
										handleThumbnailClick(index)();
									}
								},
								children: /* @__PURE__ */ jsx("img", {
									src: image.src,
									alt: "",
									"aria-hidden": "true"
								})
							}, index))
						}),
						scrollButtons.showRight && /* @__PURE__ */ jsx("div", {
							className: clsx("openui-gallery__modal-carousel-button-container", "openui-gallery__modal-carousel-button-container-right"),
							children: /* @__PURE__ */ jsx(IconButton, {
								className: clsx("openui-gallery__carousel-button", "openui-gallery__carousel-button--right"),
								onClick: () => scroll("right"),
								"aria-label": "Scroll images right",
								icon: /* @__PURE__ */ jsx(ChevronRight, {}),
								variant: "secondary",
								size: "extra-small"
							})
						})
					]
				})
			]
		})
	}), document.body);
};
//#endregion
//#region src/components/ImageGallery/ImageGallery.tsx
const MAX_GRID_IMAGES = 5;
const getLayoutClassName = (imageCount) => {
	switch (imageCount) {
		case 1: return "openui-gallery--single";
		case 2: return "openui-gallery--double";
		case 3: return "openui-gallery--triple";
		case 4: return "openui-gallery--quad";
		default: return "openui-gallery--default";
	}
};
const ImageGallery = ({ images }) => {
	const [showAll, setShowAll] = useState(false);
	const [selectedImageIndex, setSelectedImageIndex] = useState(0);
	const layoutClass = useMemo(() => getLayoutClassName(images.length), [images.length]);
	const shouldShowButton = useMemo(() => images.length > MAX_GRID_IMAGES, [images.length]);
	const visibleImages = useMemo(() => images.slice(0, MAX_GRID_IMAGES), [images]);
	const toggleShowAll = useCallback(() => {
		setShowAll((prev) => !prev);
	}, []);
	const handleImageClick = useCallback((index) => {
		setSelectedImageIndex(index);
		setShowAll(true);
	}, []);
	const setSelectedImageIndexMemoized = useCallback((index) => {
		setSelectedImageIndex(index);
	}, []);
	return /* @__PURE__ */ jsxs("div", {
		className: clsx("openui-gallery", layoutClass),
		children: [/* @__PURE__ */ jsxs("div", {
			className: "openui-gallery__grid",
			children: [visibleImages.map((image, index) => /* @__PURE__ */ jsx("div", {
				className: clsx("openui-gallery__image", index === 0 && "openui-gallery__image--main"),
				onClick: () => handleImageClick(index),
				children: /* @__PURE__ */ jsx("img", {
					src: image.src,
					alt: image.alt || `Gallery image ${index + 1}`
				})
			}, index)), shouldShowButton && /* @__PURE__ */ jsx("div", {
				className: "openui-gallery__show-all-button",
				children: /* @__PURE__ */ jsx(Button, {
					variant: "primary",
					size: "small",
					onClick: toggleShowAll,
					children: "Show All"
				})
			})]
		}), showAll && /* @__PURE__ */ jsx(GalleryModal, {
			images,
			selectedImageIndex,
			setSelectedImageIndex: setSelectedImageIndexMemoized,
			onClose: toggleShowAll
		})]
	});
};
//#endregion
//#region src/components/ImageText/ImageText.tsx
/** A small square image beside (or above) a title with an optional subtitle. */
const ImageText = forwardRef(({ title, subtitle, src, alt, bold = false, layout = "horizontal", imageSize, className }, ref) => {
	const altText = alt ?? title;
	const size = imageSize ?? (layout === "horizontal" ? 40 : void 0);
	return /* @__PURE__ */ jsxs("div", {
		ref,
		className: clsx("openui-image-text", `openui-image-text--${layout}`, className),
		children: [/* @__PURE__ */ jsx("div", {
			className: "openui-image-text__image-container",
			style: size ? {
				width: size,
				height: size
			} : void 0,
			children: /* @__PURE__ */ jsx("img", {
				className: "openui-image-text__image",
				src,
				alt: altText
			})
		}), /* @__PURE__ */ jsx("div", {
			className: "openui-image-text__content",
			children: /* @__PURE__ */ jsx(TextBlockView, {
				variant: bold ? "highlight-text-number-subtext" : "text-subtext",
				primary: title,
				secondary: subtitle,
				type: "text",
				size: layout === "horizontal" ? "xs" : "sm",
				align: "left"
			})
		})]
	});
});
ImageText.displayName = "ImageText";
//#endregion
//#region src/components/ImageTextLarge/ImageTextLarge.tsx
/** A full-width banner image above a bold title with an optional subtitle. */
const ImageTextLarge = forwardRef(({ title, subtitle, src, alt, className }, ref) => {
	const altText = alt ?? title;
	return /* @__PURE__ */ jsxs("div", {
		ref,
		className: clsx("openui-image-text-large", className),
		children: [/* @__PURE__ */ jsx("div", {
			className: "openui-image-text-large__image-wrap",
			children: /* @__PURE__ */ jsx("img", {
				className: "openui-image-text-large__image",
				src,
				alt: altText
			})
		}), /* @__PURE__ */ jsx("div", {
			className: "openui-image-text-large__content",
			children: /* @__PURE__ */ jsx(TextBlockView, {
				variant: "highlight-text",
				primary: title,
				secondary: subtitle,
				type: "text",
				size: "sm",
				align: "left"
			})
		})]
	});
});
ImageTextLarge.displayName = "ImageTextLarge";
//#endregion
//#region src/components/InlineHeader/InlineHeader.tsx
const InlineHeader = ({ heading, description, className }) => {
	if (!heading && !description) return null;
	return /* @__PURE__ */ jsxs("div", {
		className: clsx("openui-inline-header", className),
		children: [heading && /* @__PURE__ */ jsx("div", {
			className: "openui-inline-header-heading",
			children: /* @__PURE__ */ jsx(InlineMarkdownRenderer, { content: heading })
		}), description && /* @__PURE__ */ jsx("div", {
			className: "openui-inline-header-description",
			children: /* @__PURE__ */ jsx(InlineMarkdownRenderer, { content: description })
		})]
	});
};
//#endregion
//#region src/components/Label/Label.tsx
const Label = forwardRef(({ children, className, style, disabled, required, ...props }, ref) => {
	return /* @__PURE__ */ jsxs(LabelPrimitive.Root, {
		ref,
		className: clsx("openui-label", { "openui-label-disabled": disabled }, className),
		style,
		...props,
		children: [children, required && /* @__PURE__ */ jsx("span", {
			className: "openui-label-required-asterisk",
			children: "*"
		})]
	});
});
Label.displayName = LabelPrimitive.Root.displayName;
//#endregion
//#region src/components/ListBlock/ListBlock.tsx
const ListBlock = forwardRef((props, ref) => {
	const { children, variant = "number", size = "default", className, style } = props;
	const listHasSubtitle = Children.toArray(children).some((child) => isValidElement(child) && !!child.props.subtitle);
	const enhancedChildren = Children.map(children, (child, index) => {
		if (isValidElement(child)) return cloneElement(child, {
			variant,
			size,
			listHasSubtitle,
			index
		});
		return child;
	});
	return /* @__PURE__ */ jsx("div", {
		ref,
		className: clsx("openui-list-block", size === "small" && "openui-list-block--small", className),
		style,
		children: enhancedChildren
	});
});
ListBlock.displayName = "ListBlock";
//#endregion
//#region src/components/ListItem/ListItem.tsx
const ListItem = React.forwardRef((props, ref) => {
	const { className, style, variant = "number", size = "default", icon, image, index = 0, listHasSubtitle, title, subtitle, actionIcon, actionLabel, onClick, ...rest } = props;
	const hasAction = !!onClick;
	return /* @__PURE__ */ jsx("div", {
		ref,
		className: clsx("openui-list-item-wrapper", size === "small" && "openui-list-item-wrapper--small", hasAction && "openui-list-item-wrapper-with-action", className),
		style,
		...rest,
		children: /* @__PURE__ */ jsxs("div", {
			className: clsx("openui-list-item", hasAction && "openui-list-item-clickable"),
			onClick,
			role: hasAction ? "button" : void 0,
			tabIndex: hasAction ? 0 : void 0,
			children: [/* @__PURE__ */ jsxs("div", {
				className: clsx("openui-list-item-indicator", !listHasSubtitle && "openui-list-item-indicator-no-subtitle", hasAction && "openui-list-item-indicator-clickable"),
				children: [
					variant === "number" && /* @__PURE__ */ jsx("div", {
						className: "openui-list-item-indicator-number",
						children: index + 1
					}),
					variant === "icon" && icon,
					variant === "image" && image && (image.src || image.alt) && /* @__PURE__ */ jsx("div", {
						className: "openui-list-item-indicator-image",
						children: /* @__PURE__ */ jsx("img", {
							src: image.src,
							alt: image.alt,
							width: 40,
							height: 40
						})
					})
				]
			}), /* @__PURE__ */ jsxs("div", {
				className: "openui-list-item-content-wrapper",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "openui-list-item-content",
					children: [title && /* @__PURE__ */ jsx("div", {
						className: "openui-list-item-title",
						children: title
					}), subtitle && /* @__PURE__ */ jsx("div", {
						className: "openui-list-item-subtitle",
						children: subtitle
					})]
				}), hasAction && (actionIcon || actionLabel) && /* @__PURE__ */ jsxs("div", {
					className: "openui-list-item-action",
					children: [actionLabel && /* @__PURE__ */ jsx("div", {
						className: "openui-list-item-action-label",
						children: actionLabel
					}), actionIcon && /* @__PURE__ */ jsx("div", {
						className: "openui-list-item-action-icon",
						children: actionIcon
					})]
				})]
			})]
		})
	});
});
ListItem.displayName = "ListItem";
//#endregion
//#region src/components/MetricIndicator/MetricIndicator.tsx
const MetricIndicatorBase = forwardRef(({ value, subtext, previousValue, trend, variant, className }, ref) => {
	const isPositive = trend?.direction === "up";
	const isInline = variant === "inline";
	return /* @__PURE__ */ jsxs("div", {
		ref,
		className: clsx("openui-metric-indicator", `openui-metric-indicator--variant-${variant}`, subtext && "openui-metric-indicator--has-subtext", className),
		children: [/* @__PURE__ */ jsxs("div", {
			className: "openui-metric-indicator__row",
			children: [
				/* @__PURE__ */ jsx("div", {
					className: "openui-metric-indicator__main-value",
					children: value
				}),
				!isInline && previousValue && /* @__PURE__ */ jsx("div", {
					className: "openui-metric-indicator__previous-value",
					children: previousValue
				}),
				trend && /* @__PURE__ */ jsxs("div", {
					className: clsx("openui-metric-indicator__trend", isPositive ? "openui-metric-indicator__trend--success" : "openui-metric-indicator__trend--danger"),
					children: [
						isPositive ? "+" : "-",
						trend.value,
						"%"
					]
				}),
				isInline && subtext && /* @__PURE__ */ jsx("div", {
					className: "openui-metric-indicator__subtext",
					children: subtext
				})
			]
		}), !isInline && subtext && /* @__PURE__ */ jsx("div", {
			className: "openui-metric-indicator__subtext",
			children: subtext
		})]
	});
});
MetricIndicatorBase.displayName = "MetricIndicatorBase";
/** A headline metric with an optional struck-through previous value, trend and subtext. */
const MetricIndicatorWithStrikethrough = forwardRef((props, ref) => /* @__PURE__ */ jsx(MetricIndicatorBase, {
	ref,
	...props,
	variant: "with-strikethrough"
}));
MetricIndicatorWithStrikethrough.displayName = "MetricIndicatorWithStrikethrough";
/** A headline metric with trend and subtext rendered on a single line. */
const MetricIndicatorInline = forwardRef((props, ref) => /* @__PURE__ */ jsx(MetricIndicatorBase, {
	ref,
	...props,
	variant: "inline"
}));
MetricIndicatorInline.displayName = "MetricIndicatorInline";
//#endregion
//#region src/components/Tag/Tag.tsx
const sizeMap = {
	sm: "openui-tag-sm",
	md: "openui-tag-md",
	lg: "openui-tag-lg"
};
const variantMap$2 = {
	neutral: "openui-tag-neutral",
	info: "openui-tag-info",
	success: "openui-tag-success",
	warning: "openui-tag-warning",
	danger: "openui-tag-danger"
};
const Tag = forwardRef((props, ref) => {
	const { className, styles, icon, text, size = "md", variant = "neutral", ...rest } = props;
	return /* @__PURE__ */ jsxs("div", {
		ref,
		className: clsx("openui-tag", sizeMap[size], variantMap$2[variant], className),
		style: styles,
		...rest,
		children: [icon && /* @__PURE__ */ jsx("span", {
			className: "openui-tag-icon",
			children: icon
		}), /* @__PURE__ */ jsx("span", {
			className: "openui-tag-text",
			children: text
		})]
	});
});
Tag.displayName = "Tag";
//#endregion
//#region src/components/ModelSwitcher/utils.ts
function groupModels(models) {
	const order = [];
	const byGroup = /* @__PURE__ */ new Map();
	for (const model of models) {
		const key = model.group ?? "";
		let bucket = byGroup.get(key);
		if (!bucket) {
			bucket = [];
			byGroup.set(key, bucket);
			order.push(key);
		}
		bucket.push(model);
	}
	return order.map((key) => ({
		label: key === "" ? null : key,
		models: byGroup.get(key) ?? []
	}));
}
const subscribeNoop = () => () => {};
function useHydrated() {
	return useSyncExternalStore(subscribeNoop, () => true, () => false);
}
//#endregion
//#region src/components/ModelSwitcher/ModelSwitcher.tsx
function ModelSwitcher({ models, value, onValueChange }) {
	const hydrated = useHydrated();
	const { mode } = useTheme();
	const selected = models.find((model) => model.id === value) ?? models[0];
	const groups = groupModels(models);
	return /* @__PURE__ */ jsx("div", {
		className: "openui-model-switcher",
		children: /* @__PURE__ */ jsxs(Select, {
			value,
			onValueChange,
			size: "sm",
			children: [/* @__PURE__ */ jsx(SelectTrigger, {
				"aria-label": "Select model",
				title: hydrated ? selected?.id ?? value : void 0,
				className: "openui-model-switcher-trigger",
				children: hydrated ? /* @__PURE__ */ jsx(TriggerContent, {
					option: selected,
					fallback: value,
					mode
				}) : /* @__PURE__ */ jsx(TriggerSkeleton, {})
			}), /* @__PURE__ */ jsx(SelectContent, {
				align: "start",
				className: "openui-model-switcher-content",
				children: groups.map((group, index) => /* @__PURE__ */ jsxs(SelectGroup, { children: [
					index > 0 ? /* @__PURE__ */ jsx(SelectSeparator, {}) : null,
					group.label ? /* @__PURE__ */ jsx(SelectLabel, { children: group.label }) : null,
					group.models.map((model) => /* @__PURE__ */ jsx(SelectItem, {
						value: model.id,
						showTick: false,
						className: "openui-model-switcher-item",
						children: /* @__PURE__ */ jsx(ModelRow, {
							model,
							mode
						})
					}, model.id))
				] }, group.label ?? `group-${index}`))
			})]
		})
	});
}
function resolveLogo(logo, mode) {
	if (logo && typeof logo === "object" && "light" in logo && "dark" in logo) return mode === "dark" ? logo.dark : logo.light;
	return logo ?? null;
}
function TriggerContent({ option, fallback, mode }) {
	const logo = option ? resolveLogo(option.logo, mode) : null;
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [
		logo ? /* @__PURE__ */ jsx("span", {
			className: "openui-model-switcher-logo",
			children: logo
		}) : null,
		/* @__PURE__ */ jsx("span", {
			className: "openui-model-switcher-name",
			children: option?.name ?? fallback
		}),
		option ? /* @__PURE__ */ jsx(Badge, {
			model: option,
			variant: "trigger"
		}) : null
	] });
}
function TriggerSkeleton() {
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx("span", {
		"aria-hidden": "true",
		className: "openui-model-switcher-skeleton-dot"
	}), /* @__PURE__ */ jsx("span", {
		"aria-hidden": "true",
		className: "openui-model-switcher-skeleton-bar"
	})] });
}
function ModelRow({ model, mode }) {
	const logo = resolveLogo(model.logo, mode);
	return /* @__PURE__ */ jsxs("span", {
		className: "openui-model-switcher-row",
		children: [
			logo ? /* @__PURE__ */ jsx("span", {
				className: "openui-model-switcher-logo",
				children: logo
			}) : null,
			/* @__PURE__ */ jsx("span", {
				className: "openui-model-switcher-name",
				children: model.name
			}),
			/* @__PURE__ */ jsx(Badge, {
				model,
				variant: "row"
			})
		]
	});
}
function badgeFor(model) {
	if (model.recommended) return {
		label: "Recommended",
		kind: "recommended"
	};
	if (model.badge) return {
		label: model.badge,
		kind: "badge"
	};
	return null;
}
function Badge({ model, variant }) {
	const badge = badgeFor(model);
	if (!badge) return null;
	if (variant === "trigger") return /* @__PURE__ */ jsxs("span", {
		className: "openui-model-switcher-badge-trigger",
		children: [/* @__PURE__ */ jsx("span", {
			"aria-hidden": "true",
			className: clsx("openui-model-switcher-dot", `openui-model-switcher-dot-${badge.kind}`)
		}), /* @__PURE__ */ jsx("span", {
			className: "openui-model-switcher-sr",
			children: badge.label
		})]
	});
	return /* @__PURE__ */ jsx(Tag, {
		size: "sm",
		variant: badge.kind === "recommended" ? "info" : "success",
		text: badge.label
	});
}
//#endregion
//#region src/components/OpenUIChat/ShareThreadModal.tsx
const getErrorMessage = (error) => {
	if (error instanceof DOMException && error.name === "NotAllowedError") return "Clipboard access denied. Please allow clipboard access in your browser settings, or copy the link manually from the text area above.";
	else if (error instanceof DOMException && error.name === "NotSupportedError") return "Clipboard not supported. Please copy the link manually from the text area above.";
	else return "Failed to copy to clipboard. Please copy the link manually from the text area above.";
};
/**
* Modal dialog for generating and copying a shareable link.
*
* @category Components
*/
const ShareThreadModal = forwardRef(({ title, trigger, generateLink, themeClassName }, _ref) => {
	const { portalThemeClassName } = useTheme();
	const { layout } = useLayoutContext() || {};
	const isMobile = layout === "mobile";
	const [isOpen, setIsOpen] = useState(false);
	const [isLoading, setIsLoading] = useState(false);
	const [generatedLink, setGeneratedLink] = useState(null);
	const [hasCopied, setHasCopied] = useState(false);
	const [clipboardError, setClipboardError] = useState(null);
	const handleGenerateLink = useCallback(async () => {
		setIsLoading(true);
		try {
			setGeneratedLink(await generateLink());
		} catch (_error) {
			console.error(_error);
		} finally {
			setIsLoading(false);
		}
	}, [generateLink]);
	const handleCopy = useCallback(async () => {
		if (!generatedLink) return;
		setClipboardError(null);
		if (!navigator.clipboard) {
			setClipboardError("Clipboard access not available. Please copy the link manually from the text area above.");
			return;
		}
		try {
			await navigator.clipboard.writeText(generatedLink);
			setHasCopied(true);
			setTimeout(() => setHasCopied(false), 2e3);
		} catch (error) {
			console.warn("Copy to clipboard failed:", error);
			setClipboardError(getErrorMessage(error));
		}
	}, [generatedLink]);
	const handleOnOpenChange = useCallback((open) => {
		setIsOpen(open);
		if (!open) setTimeout(() => {
			setIsLoading(false);
			setGeneratedLink(null);
			setHasCopied(false);
			setClipboardError(null);
		}, 300);
	}, []);
	const renderActionButton = () => {
		if (isLoading) return /* @__PURE__ */ jsxs(Button, {
			onClick: handleCopy,
			size: "medium",
			disabled: true,
			children: [/* @__PURE__ */ jsx(Loader2, { className: "openui-share-thread-modal__loading-icon" }), "Generating..."]
		});
		if (generatedLink) return /* @__PURE__ */ jsxs(Button, {
			onClick: handleCopy,
			size: "medium",
			children: [hasCopied ? /* @__PURE__ */ jsx(Check, {}) : /* @__PURE__ */ jsx(Copy, {}), hasCopied ? "Copied!" : "Copy link"]
		});
		return /* @__PURE__ */ jsxs(Button, {
			onClick: handleGenerateLink,
			size: "medium",
			children: [/* @__PURE__ */ jsx(Link, {}), "Generate link"]
		});
	};
	return /* @__PURE__ */ jsxs(Dialog.Root, {
		open: isOpen,
		onOpenChange: handleOnOpenChange,
		children: [/* @__PURE__ */ jsx(Dialog.Trigger, {
			asChild: true,
			children: trigger
		}), /* @__PURE__ */ jsxs(Dialog.Portal, { children: [/* @__PURE__ */ jsx(Dialog.Overlay, { className: clsx("openui-share-thread-modal__overlay", themeClassName || portalThemeClassName) }), /* @__PURE__ */ jsxs(Dialog.Content, {
			className: clsx("openui-share-thread-modal__content", isMobile ? "openui-share-thread-modal__content--mobile" : "", themeClassName || portalThemeClassName),
			children: [/* @__PURE__ */ jsxs("div", {
				className: "openui-share-thread-modal__header",
				children: [/* @__PURE__ */ jsx(Dialog.Title, {
					className: "openui-share-thread-modal__title",
					children: title ?? "Share chat"
				}), /* @__PURE__ */ jsx(IconButton, {
					icon: /* @__PURE__ */ jsx(X, {}),
					variant: "tertiary",
					size: "small",
					onClick: () => handleOnOpenChange(false),
					className: "openui-share-thread-modal__close-button"
				})]
			}), /* @__PURE__ */ jsxs("div", {
				className: "openui-share-thread-modal__body",
				children: [/* @__PURE__ */ jsx("p", {
					className: "openui-share-thread-modal__description",
					children: "This conversation may include personal information. Take a moment to check the content before sharing the link."
				}), /* @__PURE__ */ jsxs("div", {
					className: "openui-share-thread-modal__input-section",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "openui-share-thread-modal__input-wrapper",
						children: [/* @__PURE__ */ jsx(Input, {
							value: generatedLink || "",
							placeholder: generatedLink ? "" : "Click \"Generate link\" to create a shareable link",
							readOnly: true,
							className: "openui-share-thread-modal__input"
						}), /* @__PURE__ */ jsx("div", {
							className: "openui-share-thread-modal__button-container",
							children: renderActionButton()
						})]
					}), clipboardError && /* @__PURE__ */ jsx("p", {
						className: "openui-share-thread-modal__error-message",
						children: clipboardError
					})]
				})]
			})]
		})] })]
	});
});
ShareThreadModal.displayName = "ShareThreadModal";
//#endregion
//#region src/components/OpenUIChat/useShareThread.ts
/**
* Hook for sharing conversation threads by threadId.
* The consumer's backend looks up messages by threadId.
*
* @category Hooks
*/
const useShareThread = ({ generateShareLink }) => {
	const { isRunning, isLoadingMessages, messages } = useThread();
	const { selectedThreadId } = useThreadList();
	const getShareThreadLink = useCallback(async () => {
		if (!selectedThreadId) throw new Error("No thread selected");
		return generateShareLink(selectedThreadId);
	}, [generateShareLink, selectedThreadId]);
	return {
		shouldDisableShareButton: isRunning || isLoadingMessages || !selectedThreadId,
		hasMessages: messages.length > 0,
		getShareThreadLink
	};
};
//#endregion
//#region src/components/OpenUIChat/ShareThread.tsx
/**
* Share button that opens a modal for generating and copying a shareable link.
* Renders nothing when there are no messages to share.
*
* @category Components
*/
const ShareThread = ({ generateShareLink, modalTitle, customTrigger }) => {
	const { layout } = useLayoutContext() || {};
	const isMobile = layout === "mobile";
	const { portalThemeClassName } = useTheme();
	const { hasMessages, getShareThreadLink, shouldDisableShareButton } = useShareThread({ generateShareLink });
	if (!hasMessages) return null;
	return /* @__PURE__ */ jsx(ShareThreadModal, {
		title: modalTitle,
		trigger: customTrigger ?? /* @__PURE__ */ jsx(DefaultShareButton, {
			isMobile,
			shouldDisableShareButton
		}),
		generateLink: getShareThreadLink,
		themeClassName: portalThemeClassName
	});
};
ShareThread.displayName = "ShareThread";
const DefaultShareButton = React.forwardRef(({ isMobile, shouldDisableShareButton, ...props }, ref) => {
	return isMobile ? /* @__PURE__ */ jsx(IconButton, {
		ref,
		size: "medium",
		icon: /* @__PURE__ */ jsx(Share2, { size: "1em" }),
		variant: "secondary",
		disabled: shouldDisableShareButton,
		...props
	}) : /* @__PURE__ */ jsxs(Button, {
		ref,
		variant: "secondary",
		disabled: shouldDisableShareButton,
		...props,
		children: [/* @__PURE__ */ jsx(Share2, {}), "Share"]
	});
});
DefaultShareButton.displayName = "DefaultShareButton";
//#endregion
//#region src/components/OpenUIChat/utils/index.ts
/**
* Type guard to check if a WelcomeMessageConfig is a custom React component.
*
* Use this to differentiate between a custom component and a props-based
* configuration when rendering the welcome message.
*
* @param config - The welcome message configuration to check
* @returns `true` if config is a React component, `false` if it's a props object
*
* @example
* if (isWelcomeComponent(welcomeMessage)) {
*   // welcomeMessage is a React.ComponentType
*   const CustomWelcome = welcomeMessage;
*   return <CustomWelcome />;
* } else {
*   // welcomeMessage is { title?, description?, image? }
*   return <WelcomeScreen {...welcomeMessage} />;
* }
*/
const isWelcomeComponent = (config) => {
	return typeof config === "function";
};
//#endregion
//#region src/components/OptionCards/OptionCards.tsx
const OptionCards = forwardRef((props, ref) => {
	const { items, selected = [], type = "single", disabled = false, onToggle, className, ...rest } = props;
	const renderableItems = (items ?? []).filter((item) => Boolean(item?.value));
	const rowConfiguration = getRowConfiguration(renderableItems.length, 3);
	let cardIndex = 0;
	return /* @__PURE__ */ jsx("div", {
		ref,
		className: clsx("openui-option-cards", className),
		role: type === "single" ? "radiogroup" : "group",
		...rest,
		children: /* @__PURE__ */ jsx("div", {
			className: clsx("openui-option-cards__grid", "openui-option-cards__grid--responsive", renderableItems.length % 2 === 1 && "openui-option-cards__grid--odd-count"),
			children: rowConfiguration.map((itemsInRow, rowIndex) => {
				const rowItems = renderableItems.slice(cardIndex, cardIndex + itemsInRow);
				cardIndex += itemsInRow;
				return /* @__PURE__ */ jsx("div", {
					className: clsx("openui-option-cards__row", `openui-option-cards__row--${itemsInRow}`),
					children: rowItems.map((item) => {
						const isSelected = selected.includes(item.value);
						const isDisabled = disabled || item.disabled === true;
						const hasTopContent = item.topContent != null;
						const topVariant = item.topContentVariant ?? "icon";
						return /* @__PURE__ */ jsx("div", {
							className: "openui-option-cards__item",
							children: /* @__PURE__ */ jsx("button", {
								type: "button",
								role: type === "single" ? "radio" : "checkbox",
								"aria-checked": isSelected,
								disabled: isDisabled,
								className: clsx("openui-option-card", isSelected && "openui-option-card--selected", isDisabled && "openui-option-card--disabled"),
								onClick: () => onToggle?.(item.value),
								children: /* @__PURE__ */ jsxs("div", {
									className: "openui-option-card__content",
									children: [hasTopContent ? /* @__PURE__ */ jsx("div", {
										className: clsx("openui-option-card__top", `openui-option-card__top--${topVariant}`),
										children: item.topContent
									}) : null, /* @__PURE__ */ jsxs("div", {
										className: "openui-option-card__text",
										children: [/* @__PURE__ */ jsx("div", {
											className: "openui-option-card__title",
											children: /* @__PURE__ */ jsx(InlineMarkdownRenderer, { content: item.title })
										}), item.subtitle ? /* @__PURE__ */ jsx("div", {
											className: "openui-option-card__subtitle",
											children: /* @__PURE__ */ jsx(InlineMarkdownRenderer, { content: item.subtitle })
										}) : null]
									})]
								})
							})
						}, item.value);
					})
				}, `option-cards-row-${rowIndex}`);
			})
		})
	});
});
OptionCards.displayName = "OptionCards";
//#endregion
//#region src/components/OverviewCardBlock/OverviewCardBlock.tsx
const OverviewCardBlock = forwardRef((props, ref) => {
	const { items, layout = "grid", responsive = true, gap, clickable = false, onItemClick, className, ...rest } = props;
	const isClickable = clickable && Boolean(onItemClick);
	return /* @__PURE__ */ jsx(CardBlockLayout, {
		ref,
		size: "small",
		cardType: "overview-card",
		"data-card-type": "OverviewCard",
		items: items ?? [],
		layout,
		responsive,
		maxPerRow: 3,
		gap,
		className,
		itemKey: (item, index) => item.id ?? `overview-card-${index}`,
		renderItem: (item, index) => /* @__PURE__ */ jsx("div", {
			className: clsx("openui-overview-card", isClickable && "openui-overview-card--clickable"),
			role: isClickable ? "button" : void 0,
			tabIndex: isClickable ? 0 : void 0,
			onClick: isClickable ? () => onItemClick?.(item, index) : void 0,
			onKeyDown: isClickable ? cardKeyDownHandler(() => onItemClick?.(item, index)) : void 0,
			children: /* @__PURE__ */ jsxs("div", {
				className: "openui-overview-card__vertical",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "openui-overview-card__top-row",
					children: [item.top != null && /* @__PURE__ */ jsx("div", {
						className: "openui-overview-card__slot openui-overview-card__slot--top",
						children: item.top
					}), isClickable && /* @__PURE__ */ jsx("div", {
						className: "openui-overview-card__chevron",
						"aria-hidden": "true",
						children: /* @__PURE__ */ jsx(ChevronRight, { size: 14 })
					})]
				}), item.bottom && /* @__PURE__ */ jsx("div", {
					className: "openui-overview-card__slot openui-overview-card__slot--bottom",
					children: /* @__PURE__ */ jsx(MetricIndicatorInline, { ...item.bottom })
				})]
			})
		}),
		...rest
	});
});
OverviewCardBlock.displayName = "OverviewCardBlock";
//#endregion
//#region src/components/RadioGroup/RadioGroup.tsx
const variants$2 = {
	clear: "openui-radio-group-clear",
	card: "openui-radio-group-card",
	sunk: "openui-radio-group-sunk"
};
const RadioGroup = forwardRef((props, ref) => {
	const { children, className, style, variant = "clear", ...rest } = props;
	return /* @__PURE__ */ jsx(Radio.Root, {
		ref,
		className: clsx("openui-radio-group", variants$2[variant], className),
		style,
		...rest,
		children
	});
});
RadioGroup.displayName = "RadioGroup";
//#endregion
//#region src/components/RadioItem/RadioItem.tsx
const RadioItem = forwardRef((props, ref) => {
	const { label, description, className, style, disabled, required, value } = props;
	const id = useId();
	return /* @__PURE__ */ jsxs("label", {
		htmlFor: id,
		className: "openui-radio-item-container",
		children: [/* @__PURE__ */ jsx(Radio.Item, {
			ref,
			id,
			className: clsx("openui-radio-item-root", className),
			value,
			disabled,
			required,
			style,
			children: /* @__PURE__ */ jsxs("svg", {
				width: 16,
				height: 16,
				fill: "none",
				viewBox: "0 0 16 16",
				className: "openui-radio-item-svg",
				children: [
					/* @__PURE__ */ jsx("path", {
						fill: "currentColor",
						d: "M1 8a7 7 0 1 1 14 0A7 7 0 0 1 1 8Z",
						className: "openui-radio-item-svg-path"
					}),
					/* @__PURE__ */ jsx("path", {
						stroke: "currentColor",
						d: "M1.5 8a6.5 6.5 0 1 1 13 0 6.5 6.5 0 0 1-13 0Z",
						className: "openui-radio-item-svg-border"
					}),
					/* @__PURE__ */ jsx("path", {
						fill: "currentColor",
						d: "M4 8a4 4 0 1 1 8 0 4 4 0 0 1-8 0Z",
						className: "openui-radio-item-svg-inner"
					})
				]
			})
		}), /* @__PURE__ */ jsxs("div", {
			className: "openui-radio-item-content",
			children: [label && /* @__PURE__ */ jsx("label", {
				htmlFor: id,
				className: "openui-radio-item-label",
				children: label
			}), description && /* @__PURE__ */ jsx("p", {
				className: "openui-radio-item-description",
				children: description
			})]
		})]
	});
});
RadioItem.displayName = "RadioItem";
//#endregion
//#region src/components/SectionBlock/FoldableSection.tsx
const FoldableSectionRoot = forwardRef(({ className, style, ...props }, ref) => /* @__PURE__ */ jsx(AccordionPrimitive.Root, {
	ref,
	className: clsx("openui-foldable-section-root", className),
	style,
	...props
}));
FoldableSectionRoot.displayName = "FoldableSectionRoot";
const FoldableSectionItem = forwardRef(({ className, style, value, ...props }, ref) => /* @__PURE__ */ jsx(AccordionPrimitive.Item, {
	ref,
	className: clsx("openui-foldable-section-item", className),
	style,
	value,
	...props
}));
FoldableSectionItem.displayName = "FoldableSectionItem";
const FoldableSectionTrigger = forwardRef(({ className, style, text, ...props }, ref) => /* @__PURE__ */ jsx(AccordionPrimitive.Header, {
	className: "openui-foldable-section-header",
	children: /* @__PURE__ */ jsx(AccordionPrimitive.Trigger, {
		ref,
		className: clsx("openui-foldable-section-trigger", className),
		style,
		...props,
		children: /* @__PURE__ */ jsxs("div", {
			className: "openui-foldable-section-trigger-content-wrapper",
			children: [/* @__PURE__ */ jsx(Separator, { className: "openui-foldable-section-trigger-content-separator" }), /* @__PURE__ */ jsxs("div", {
				className: "openui-foldable-section-trigger-content-icon-button-wrapper",
				children: [/* @__PURE__ */ jsx(IconButton, {
					asChild: true,
					icon: /* @__PURE__ */ jsx(ChevronRight, { className: "openui-foldable-section-trigger-content-icon-button-icon" }),
					size: "3-extra-small",
					variant: "secondary",
					className: "openui-foldable-section-trigger-content-icon-button",
					children: /* @__PURE__ */ jsx("span", { "aria-hidden": "true" })
				}), /* @__PURE__ */ jsx("div", {
					className: "openui-foldable-section-trigger-content-text",
					children: text
				})]
			})]
		})
	})
}));
FoldableSectionTrigger.displayName = "FoldableSectionTrigger";
const FoldableSectionContent = forwardRef(({ className, style, children, ...props }, ref) => /* @__PURE__ */ jsx(AccordionPrimitive.Content, {
	ref,
	className: clsx("openui-foldable-section-content", className),
	style,
	...props,
	children
}));
FoldableSectionContent.displayName = "FoldableSectionContent";
//#endregion
//#region src/components/SectionBlock/SectionV2.tsx
const SectionV2 = ({ trigger, children }) => {
	return /* @__PURE__ */ jsx("div", {
		className: "openui-section-v2",
		children: /* @__PURE__ */ jsxs("div", {
			className: "openui-section-v2-wrapper",
			children: [
				/* @__PURE__ */ jsx(Separator, { orientation: "horizontal" }),
				/* @__PURE__ */ jsx("div", {
					className: "openui-section-v2-header",
					children: /* @__PURE__ */ jsx("div", {
						className: "openui-section-v2-header-trigger",
						children: trigger
					})
				}),
				/* @__PURE__ */ jsx("div", {
					className: "openui-section-v2-content",
					children
				})
			]
		})
	});
};
//#endregion
//#region src/components/Slider/Slider.tsx
const formatNumber = (num) => {
	if (num === void 0) return "";
	if (num >= 1e3) return new Intl.NumberFormat("en-US", {
		notation: "compact",
		compactDisplay: "short"
	}).format(num).toLowerCase();
	return String(num);
};
const Slider = forwardRef(({ variant, min, max, step, disabled, value, defaultValue, onValueChange, className, style, leftContent, rightContent, ...props }, ref) => {
	const [internalValue, setInternalValue] = useState(defaultValue && defaultValue.length > 0 ? defaultValue : [min]);
	const isControlled = value !== void 0;
	const valueToShow = isControlled ? value : internalValue;
	const isRange = valueToShow && valueToShow.length > 1;
	const thumbs = useMemo(() => {
		const thumbClass = "openui-slider-thumb-handle";
		const valueIndicatorClass = "openui-slider-thumb-value";
		if (isRange) return /* @__PURE__ */ jsx(Fragment$1, { children: valueToShow?.map((v, i) => /* @__PURE__ */ jsx(SliderPrimitive.Thumb, {
			className: "openui-slider-thumb",
			children: /* @__PURE__ */ jsxs("div", {
				className: thumbClass,
				children: [/* @__PURE__ */ jsx("div", {
					className: "openui-slider-thumb-handle-inner",
					children: /* @__PURE__ */ jsx("div", { className: "openui-slider-thumb-handle-inner-dot" })
				}), !disabled && /* @__PURE__ */ jsx("div", {
					className: valueIndicatorClass,
					children: formatNumber(v)
				})]
			})
		}, i)) });
		return /* @__PURE__ */ jsx(SliderPrimitive.Thumb, {
			className: "openui-slider-thumb",
			children: /* @__PURE__ */ jsxs("div", {
				className: thumbClass,
				children: [/* @__PURE__ */ jsx("div", {
					className: "openui-slider-thumb-handle-inner",
					children: /* @__PURE__ */ jsx("div", { className: "openui-slider-thumb-handle-inner-dot" })
				}), !disabled && /* @__PURE__ */ jsx("div", {
					className: valueIndicatorClass,
					children: formatNumber(valueToShow?.[0])
				})]
			})
		});
	}, [
		disabled,
		valueToShow,
		isRange
	]);
	const renderDots = () => {
		if (variant === "discrete" && step) {
			const numSteps = Math.floor((max - min) / step);
			const currentValue = valueToShow?.[0] ?? min;
			return Array.from({ length: numSteps + 1 }, (_, index) => {
				const value = min + step * index;
				const position = (value - min) / (max - min) * 100;
				return /* @__PURE__ */ jsx("div", {
					className: clsx("openui-slider-dots-dot", { "openui-slider-dots-dot--active": isRange ? value >= (valueToShow?.[0] ?? min) && value <= (valueToShow?.[1] ?? max) : value <= currentValue }),
					style: { left: `${position}%` }
				}, value);
			});
		}
		return null;
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "openui-slider-wrapper",
		children: [
			leftContent && /* @__PURE__ */ jsx("div", {
				className: "openui-slider-left-content",
				children: leftContent
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "openui-slider-container-wrapper",
				children: [/* @__PURE__ */ jsx("div", {
					className: "openui-slider-container",
					children: /* @__PURE__ */ createElement(SliderPrimitive.Root, {
						ref,
						className: clsx("openui-slider-root", { "openui-slider--disabled": disabled }, className),
						...props,
						min,
						max,
						step,
						value: valueToShow,
						onValueChange: (val) => {
							if (!isControlled) setInternalValue(val);
							onValueChange?.(val);
						},
						minStepsBetweenThumbs: 1,
						disabled,
						key: variant,
						style
					}, /* @__PURE__ */ jsxs(SliderPrimitive.Track, {
						className: "openui-slider-track",
						children: [/* @__PURE__ */ jsx(SliderPrimitive.Range, { className: clsx("openui-slider-range", { "openui-slider-range--at-min": !isRange && valueToShow?.[0] === min }) }), variant === "discrete" && renderDots()]
					}), thumbs)
				}), /* @__PURE__ */ jsxs("div", {
					className: "openui-slider-labels",
					children: [/* @__PURE__ */ jsx("span", { children: formatNumber(min) }), /* @__PURE__ */ jsx("span", { children: formatNumber(max) })]
				})]
			}),
			rightContent && /* @__PURE__ */ jsx("div", {
				className: "openui-slider-right-content",
				children: rightContent
			})
		]
	});
});
//#endregion
//#region src/components/Slider/SliderBlock.tsx
const ValueInput = ({ value, onChange, error, disabled }) => {
	const [inputValue, setInputValue] = useState(value);
	const [isFocused, setIsFocused] = useState(false);
	useEffect(() => {
		if (!isFocused) setInputValue(value);
	}, [value, isFocused]);
	return /* @__PURE__ */ jsx("div", {
		className: "openui-slider-block__validated-input",
		children: /* @__PURE__ */ jsx(Input, {
			type: "text",
			value: inputValue,
			onChange: (e) => {
				const { value: newValue } = e.target;
				setInputValue(newValue);
				if (!isNaN(Number(newValue))) onChange(Number(newValue));
			},
			className: clsx("openui-slider-block__input", { "openui-slider-block__input-error": error }),
			disabled,
			onFocus: () => setIsFocused(true),
			onBlur: () => setIsFocused(false)
		})
	});
};
const SliderBlock = (props) => {
	const { label, name, variant, min = 0, max = 100, step, defaultValue, disabled, isStreaming, ...sliderProps } = props;
	const [value, setValue] = useState(defaultValue ?? [min]);
	const { min: minError, max: maxError } = useMemo(() => {
		const [minValue, maxValue] = value;
		const checkValue = (v) => {
			if (isNaN(v)) return "Invalid number";
			if (v < min || v > max) return `Value must be between ${min} and ${max}`;
			return "";
		};
		const error = {
			min: checkValue(minValue),
			max: checkValue(maxValue)
		};
		if (value.length > 1 && minValue > maxValue) error.min = "Min must be less than max";
		return error;
	}, [
		value,
		min,
		max
	]);
	const onValueCommitRef = useRef(sliderProps?.onValueCommit);
	onValueCommitRef.current = sliderProps.onValueCommit;
	const debouncedOnValueCommit = useMemo(() => debounce((newValue) => {
		onValueCommitRef.current?.(newValue);
	}, 200), []);
	useEffect(() => {
		return () => {
			debouncedOnValueCommit.flush();
		};
	}, [debouncedOnValueCommit]);
	const setValueAndCommit = useCallback((newValue) => {
		setValue(newValue);
		debouncedOnValueCommit(newValue);
	}, [debouncedOnValueCommit]);
	useEffect(() => {
		setValue(defaultValue ?? [min]);
	}, [defaultValue, min]);
	const isRange = value.length > 1;
	const isDiscrete = variant === "discrete";
	const effectiveStep = isDiscrete ? step ?? 1 : Math.max(1, step ?? 1);
	const controlElements = useMemo(() => {
		if (isStreaming) return null;
		if (isDiscrete) {
			const allOptions = Array.from({ length: Math.floor((max - min) / effectiveStep) + 1 }, (_, i) => min + i * effectiveStep);
			return isRange ? /* @__PURE__ */ jsx("div", {
				className: "openui-slider-block__controls is-range",
				children: /* @__PURE__ */ jsxs("div", {
					className: "openui-slider-block__validated-select-container",
					children: [
						/* @__PURE__ */ jsxs(Select, {
							value: String(value[0]),
							disabled,
							onValueChange: (val) => setValueAndCommit([Number(val), value[1] ?? max].sort((a, b) => a - b)),
							children: [/* @__PURE__ */ jsx(SelectTrigger, { children: /* @__PURE__ */ jsx(SelectValue, {}) }), /* @__PURE__ */ jsx(SelectContent, { children: allOptions.filter((o) => o < (value[1] ?? max)).map((o) => /* @__PURE__ */ jsx(SelectItem, {
								value: String(o),
								children: String(o)
							}, o)) })]
						}),
						/* @__PURE__ */ jsx("div", { className: "openui-slider-block__separator" }),
						/* @__PURE__ */ jsxs(Select, {
							value: String(value[1]),
							disabled,
							onValueChange: (val) => setValueAndCommit([value[0] ?? min, Number(val)].sort((a, b) => a - b)),
							children: [/* @__PURE__ */ jsx(SelectTrigger, { children: /* @__PURE__ */ jsx(SelectValue, {}) }), /* @__PURE__ */ jsx(SelectContent, { children: allOptions.filter((o) => o > (value[0] ?? min)).map((o) => /* @__PURE__ */ jsx(SelectItem, {
								value: String(o),
								children: String(o)
							}, o)) })]
						})
					]
				})
			}) : /* @__PURE__ */ jsx("div", {
				className: "openui-slider-block__controls is-single",
				children: /* @__PURE__ */ jsxs(Select, {
					value: String(value[0]),
					disabled,
					onValueChange: (val) => setValueAndCommit([Number(val)]),
					children: [/* @__PURE__ */ jsx(SelectTrigger, { children: /* @__PURE__ */ jsx(SelectValue, {}) }), /* @__PURE__ */ jsx(SelectContent, { children: allOptions.map((o) => /* @__PURE__ */ jsx(SelectItem, {
						value: String(o),
						children: String(o)
					}, o)) })]
				})
			});
		} else return isRange ? /* @__PURE__ */ jsxs("div", {
			className: "openui-slider-block__controls openui-slider-block__controls--inputs is-range",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "openui-slider-block__validated-input-container",
				children: [
					/* @__PURE__ */ jsx(ValueInput, {
						value: value[0] ?? min,
						onChange: (newMin) => setValueAndCommit([newMin, value[1] ?? max]),
						error: minError,
						disabled
					}),
					/* @__PURE__ */ jsx("div", { className: "openui-slider-block__separator" }),
					/* @__PURE__ */ jsx(ValueInput, {
						value: value[1] ?? max,
						onChange: (newMax) => setValueAndCommit([value[0] ?? min, newMax]),
						error: maxError,
						disabled
					})
				]
			}), (minError || maxError) && /* @__PURE__ */ jsxs("div", {
				className: "openui-slider-block__error-message",
				children: [
					/* @__PURE__ */ jsx(AlertCircle, { size: 14 }),
					" ",
					minError || maxError
				]
			})]
		}) : /* @__PURE__ */ jsxs("div", {
			className: "openui-slider-block__controls openui-slider-block__controls--inputs is-single",
			children: [/* @__PURE__ */ jsx(ValueInput, {
				value: value[0] ?? min,
				onChange: (newVal) => setValueAndCommit([newVal]),
				error: minError,
				disabled
			}), minError && /* @__PURE__ */ jsxs("div", {
				className: "openui-slider-block__error-message",
				children: [/* @__PURE__ */ jsx(AlertCircle, { size: 14 }), minError]
			})]
		});
	}, [
		isStreaming,
		isDiscrete,
		isRange,
		value,
		min,
		max,
		effectiveStep,
		minError,
		maxError,
		disabled,
		setValueAndCommit
	]);
	return /* @__PURE__ */ jsxs("div", {
		className: "openui-slider-block",
		children: [/* @__PURE__ */ jsxs("div", {
			className: clsx("openui-slider-block__header", { "openui-slider-block__header--with-error": !isStreaming && !isDiscrete && (isRange ? Boolean(minError || maxError) : Boolean(minError)) }),
			children: [/* @__PURE__ */ jsx("span", {
				className: "openui-slider-block__label",
				children: label
			}), controlElements]
		}), /* @__PURE__ */ jsx("div", {
			className: "openui-slider-block__content",
			children: /* @__PURE__ */ jsx(Slider, {
				...sliderProps,
				value,
				onValueChange: (v) => {
					setValueAndCommit([...v].sort((a, b) => a - b));
				},
				min,
				max,
				step: effectiveStep,
				variant: isStreaming ? "continuous" : variant,
				name,
				disabled
			})
		})]
	});
};
//#endregion
//#region src/components/SnippetCardBlock/SnippetCardBlock.tsx
const TEXT_BLOCK_HEADING_SELECTOR = ".openui-text-block__primary";
const TEXT_BLOCK_CONTENT_SELECTOR = ".openui-text-block__secondary";
const SnippetCardBlock = forwardRef((props, ref) => {
	const { items, responsive = true, gap, clickable = false, onItemClick, className, ...rest } = props;
	const isClickable = clickable && Boolean(onItemClick);
	return /* @__PURE__ */ jsx(CardBlockLayout, {
		ref,
		size: "small",
		cardType: "value-card",
		"data-card-type": "SnippetCard",
		items: items ?? [],
		layout: "grid",
		responsive,
		maxPerRow: 2,
		gap,
		className,
		itemKey: (item, index) => item.id ?? `snippet-card-${index}`,
		renderItem: (item, index) => /* @__PURE__ */ jsxs("div", {
			className: clsx("openui-value-card", !isClickable && "openui-value-card--static", isClickable && "openui-value-card--clickable"),
			role: isClickable ? "button" : void 0,
			tabIndex: isClickable ? 0 : void 0,
			onClick: isClickable ? () => onItemClick?.(item, index) : void 0,
			onKeyDown: isClickable ? cardKeyDownHandler(() => onItemClick?.(item, index)) : void 0,
			children: [item.lhs != null && /* @__PURE__ */ jsx(TooltipWrapper, {
				tooltipHeading: item.lhsTooltip?.heading,
				tooltipContent: item.lhsTooltip?.content,
				showOnlyWhenTruncated: true,
				headingSelector: TEXT_BLOCK_HEADING_SELECTOR,
				contentSelector: TEXT_BLOCK_CONTENT_SELECTOR,
				children: /* @__PURE__ */ jsx("div", {
					className: "openui-value-card__lhs",
					children: item.lhs
				})
			}), /* @__PURE__ */ jsx("div", {
				className: "openui-value-card__rhs",
				children: item.rhs != null ? /* @__PURE__ */ jsx(TooltipWrapper, {
					tooltipHeading: item.rhsTooltip?.heading,
					tooltipContent: item.rhsTooltip?.content,
					showOnlyWhenTruncated: true,
					headingSelector: TEXT_BLOCK_HEADING_SELECTOR,
					contentSelector: TEXT_BLOCK_CONTENT_SELECTOR,
					children: /* @__PURE__ */ jsx("div", {
						className: "openui-value-card__rhs-content",
						children: item.rhs
					})
				}) : isClickable && /* @__PURE__ */ jsx("div", {
					className: "openui-value-card__chevron",
					"aria-hidden": "true",
					children: /* @__PURE__ */ jsx(ChevronRight, { size: 14 })
				})
			})]
		}),
		...rest
	});
});
SnippetCardBlock.displayName = "SnippetCardBlock";
//#endregion
//#region src/components/Sources/SourcesItem.tsx
const ListedSourceItem = memo((props) => {
	const { title, sourceName, onClick, faviconUrl, url, sourceId } = props;
	const handleClick = () => {
		openSourceInNewTab(url);
		onClick?.();
	};
	return /* @__PURE__ */ jsxs("div", {
		className: clsx("openui-listed-source-item", { "openui-listed-source-item--has-url": url && url.trim() !== "" }),
		onClick: handleClick,
		role: "button",
		tabIndex: 0,
		"data-source-id": sourceId,
		onKeyDown: (event) => {
			if (event.key === "Enter" || event.key === " ") {
				event.preventDefault();
				handleClick();
			}
		},
		children: [/* @__PURE__ */ jsxs("div", {
			className: "openui-listed-source-item__header",
			children: [/* @__PURE__ */ jsx("div", {
				className: "openui-listed-source-item__logo",
				children: /* @__PURE__ */ jsx(SourceFaviconImage, {
					url: faviconUrl,
					alt: sourceName,
					width: 20,
					height: 20
				})
			}), /* @__PURE__ */ jsx("span", {
				className: "openui-listed-source-item__source-name",
				children: sourceName
			})]
		}), /* @__PURE__ */ jsx("div", {
			className: "openui-listed-source-item__title",
			children: title
		})]
	});
});
ListedSourceItem.displayName = "ListedSourceItem";
//#endregion
//#region src/components/Sources/ListedSources.tsx
const ListedSources = memo((props) => {
	const sources = props.sources ?? [];
	const ref = useRef(null);
	const [scroll, setScroll] = useState({
		left: false,
		right: false
	});
	const handleScrollLeftEnabled = useCallback((enabled) => {
		setScroll((prev) => ({
			...prev,
			left: enabled
		}));
	}, []);
	const handleScrollRightEnabled = useCallback((enabled) => {
		setScroll((prev) => ({
			...prev,
			right: enabled
		}));
	}, []);
	if (!sources.length) return null;
	const hasOverflow = scroll.left || scroll.right;
	return /* @__PURE__ */ jsxs("div", {
		className: "openui-listed-sources",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "openui-listed-sources-header",
			children: [/* @__PURE__ */ jsx("span", {
				className: "openui-listed-sources-header__title",
				children: "Sources"
			}), hasOverflow && /* @__PURE__ */ jsxs("div", {
				className: "openui-listed-sources-header__buttons",
				children: [/* @__PURE__ */ jsx(IconButton, {
					variant: "secondary",
					size: "small",
					onClick: () => ref.current?.scroll("left"),
					disabled: !scroll.left,
					icon: /* @__PURE__ */ jsx(ChevronLeft, {})
				}), /* @__PURE__ */ jsx(IconButton, {
					variant: "secondary",
					size: "small",
					onClick: () => ref.current?.scroll("right"),
					disabled: !scroll.right,
					icon: /* @__PURE__ */ jsx(ChevronRight, {})
				})]
			})]
		}), /* @__PURE__ */ jsx(Carousel, {
			variant: "sunk",
			ref,
			showButtons: false,
			onScrollLeftEnabled: handleScrollLeftEnabled,
			onScrollRightEnabled: handleScrollRightEnabled,
			children: /* @__PURE__ */ jsx(CarouselContent, { children: sources.map((item, index) => {
				const { key: _key, ...rest } = item;
				return /* @__PURE__ */ jsx(CarouselItem, {
					className: clsx("openui-listed-sources-item-container", { "openui-listed-sources-item-container--has-url": item.url }),
					children: /* @__PURE__ */ jsx(ListedSourceItem, {
						...rest,
						sourceId: index
					})
				}, item.url ?? index);
			}) })
		})]
	});
});
ListedSources.displayName = "ListedSources";
//#endregion
//#region src/components/Sources/Sources.tsx
/**
* Renders the sources strip for the enclosing `CardSourceProvider`.
* Returns null when there are no sources.
*/
const Sources = memo(() => {
	const sources = useCardSourceContext();
	if (!sources.length) return null;
	return /* @__PURE__ */ jsx(ListedSources, { sources });
});
Sources.displayName = "Sources";
//#endregion
//#region src/components/Steps/Steps.tsx
const StepNumberContext = createContext(0);
const Steps = ({ children }) => {
	return /* @__PURE__ */ jsx("div", {
		className: `openui-steps-container`,
		children: /* @__PURE__ */ jsx("div", {
			className: "openui-steps",
			children: React.Children.map(children, (child, index) => /* @__PURE__ */ jsx(StepNumberContext.Provider, {
				value: index + 1,
				children: child
			}))
		})
	});
};
const StepsItem = ({ title, details, number }) => {
	const stepNumber = useContext(StepNumberContext);
	return /* @__PURE__ */ jsxs("div", {
		className: "openui-step-item",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "openui-step-connector",
			children: [/* @__PURE__ */ jsx("div", {
				className: "openui-step-number",
				children: /* @__PURE__ */ jsx("div", {
					className: "openui-step-number-inner",
					children: Number.isInteger(number) ? number : stepNumber
				})
			}), /* @__PURE__ */ jsx("div", { className: "openui-connector-line" })]
		}), /* @__PURE__ */ jsxs("div", {
			className: "openui-step-content",
			children: [/* @__PURE__ */ jsx("span", {
				className: "openui-step-title",
				children: title
			}), /* @__PURE__ */ jsx("div", {
				className: "openui-step-details",
				children: details
			})]
		})]
	});
};
//#endregion
//#region src/components/SwitchGroup/SwitchGroup.tsx
const variants$1 = {
	clear: "openui-switch-group-clear",
	card: "openui-switch-group-card",
	sunk: "openui-switch-group-sunk"
};
const SwitchGroup = forwardRef((props, ref) => {
	const { children, className, style, variant = "clear" } = props;
	return /* @__PURE__ */ jsx("div", {
		ref,
		className: clsx("openui-switch-group", variants$1[variant], className),
		style,
		children
	});
});
SwitchGroup.displayName = "SwitchGroup";
//#endregion
//#region src/components/SwitchItem/SwitchItem.tsx
const SwitchItem = forwardRef((props, ref) => {
	const { label, description, onChange, className, disabled, required, ...rest } = props;
	const id = useId();
	return /* @__PURE__ */ jsxs("div", {
		className: "openui-switch-item-container",
		children: [/* @__PURE__ */ jsx(Switch.Root, {
			ref,
			onCheckedChange: onChange,
			id,
			className: clsx("openui-switch-item-root", className),
			disabled,
			required,
			...rest,
			children: /* @__PURE__ */ jsx(Switch.Thumb, { className: "openui-switch-item-thumb" })
		}), /* @__PURE__ */ jsxs("div", {
			className: "openui-switch-item-content",
			children: [label && /* @__PURE__ */ jsx("label", {
				htmlFor: id,
				className: "openui-switch-item-label",
				children: label
			}), description && /* @__PURE__ */ jsx("p", {
				className: "openui-switch-item-description",
				children: description
			})]
		})]
	});
});
SwitchItem.displayName = "SwitchItem";
//#endregion
//#region src/components/Tabs/Tabs.tsx
const tabsVariants = { clear: "openui-tabs-clear" };
const Tabs = forwardRef(({ className, style, variant = "clear", ...props }, ref) => /* @__PURE__ */ jsx(TabsPrimitive.Root, {
	ref,
	className: clsx("openui-tabs", tabsVariants[variant], className),
	style,
	...props
}));
Tabs.displayName = "Tabs";
const tabsListVariants = {
	title: "openui-tabs-list--title",
	iconTitle: "openui-tabs-list--icon-title",
	iconTitleSubtext: "openui-tabs-list--icon-title-subtext",
	imageTitle: "openui-tabs-list--image-title",
	imageTitleSubtext: "openui-tabs-list--image-title-subtext"
};
const TabsList = forwardRef(({ className, style, variant = "title", ...props }, ref) => {
	const listRef = useRef(null);
	const indicatorRef = useRef(null);
	const [showLeftButton, setShowLeftButton] = useState(false);
	const [showRightButton, setShowRightButton] = useState(false);
	const updateIndicator = useCallback((animated) => {
		const list = listRef.current;
		const indicator = indicatorRef.current;
		if (!list || !indicator) return;
		const activeTab = list.querySelector("[role=\"tab\"][data-state=\"active\"]");
		if (!activeTab) return;
		const left = activeTab.offsetLeft - list.scrollLeft;
		const width = activeTab.offsetWidth;
		indicator.style.transition = animated ? "transform 0.25s cubic-bezier(0.4, 0, 0.2, 1), width 0.25s cubic-bezier(0.4, 0, 0.2, 1)" : "none";
		indicator.style.width = `${width}px`;
		indicator.style.transform = `translateX(${left}px)`;
		indicator.style.opacity = "1";
	}, []);
	useEffect(() => {
		const checkScroll = () => {
			if (listRef.current) {
				const { scrollLeft, scrollWidth, clientWidth } = listRef.current;
				setShowLeftButton(scrollLeft > 0);
				setShowRightButton(scrollLeft < scrollWidth - clientWidth - 1);
			}
		};
		const handleScroll = () => {
			checkScroll();
			updateIndicator(false);
		};
		checkScroll();
		updateIndicator(false);
		const currentRef = listRef.current;
		if (currentRef) {
			currentRef.addEventListener("scroll", handleScroll);
			const resizeObserver = new ResizeObserver(() => {
				checkScroll();
				updateIndicator(false);
			});
			resizeObserver.observe(currentRef);
			return () => {
				currentRef.removeEventListener("scroll", handleScroll);
				resizeObserver.disconnect();
			};
		}
		return () => {};
	}, [updateIndicator]);
	useEffect(() => {
		const list = listRef.current;
		if (!list) return;
		const observer = new MutationObserver(() => updateIndicator(true));
		observer.observe(list, {
			attributes: true,
			subtree: true,
			attributeFilter: ["data-state"]
		});
		return () => observer.disconnect();
	}, [updateIndicator]);
	useEffect(() => {
		const list = listRef.current;
		if (!list) return;
		const handleClick = (e) => {
			const trigger = e.target.closest("[role=\"tab\"]");
			if (!trigger) return;
			const listWidth = list.clientWidth;
			const triggerLeft = trigger.offsetLeft;
			const triggerWidth = trigger.offsetWidth;
			const scrollTo = triggerLeft - listWidth / 2 + triggerWidth / 2;
			list.scrollTo({
				left: scrollTo,
				behavior: "smooth"
			});
		};
		list.addEventListener("click", handleClick);
		return () => list.removeEventListener("click", handleClick);
	}, []);
	const scrollLeft = () => {
		if (listRef.current) listRef.current.scrollBy({
			left: -120,
			behavior: "smooth"
		});
	};
	const scrollRight = () => {
		if (listRef.current) listRef.current.scrollBy({
			left: 120,
			behavior: "smooth"
		});
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "openui-tabs-list-container",
		children: [
			showLeftButton && /* @__PURE__ */ jsx("div", {
				className: "openui-tabs-scroll-button-container-left",
				children: /* @__PURE__ */ jsx(IconButton, {
					className: "openui-tabs-scroll-button openui-tabs-scroll-left",
					onClick: scrollLeft,
					"aria-label": "Scroll tabs left",
					icon: /* @__PURE__ */ jsx(ChevronLeft, {}),
					variant: "secondary",
					size: "small"
				})
			}),
			/* @__PURE__ */ jsx(TabsPrimitive.List, {
				ref: (node) => {
					if (typeof ref === "function") ref(node);
					else if (ref) ref.current = node;
					listRef.current = node;
				},
				className: clsx("openui-tabs-list", tabsListVariants[variant], className),
				style,
				...props
			}),
			/* @__PURE__ */ jsx("div", {
				className: "openui-tabs-indicator",
				ref: indicatorRef
			}),
			showRightButton && /* @__PURE__ */ jsx("div", {
				className: "openui-tabs-scroll-button-container-right",
				children: /* @__PURE__ */ jsx(IconButton, {
					className: "openui-tabs-scroll-button openui-tabs-scroll-right",
					onClick: scrollRight,
					"aria-label": "Scroll tabs right",
					icon: /* @__PURE__ */ jsx(ChevronRight, {}),
					variant: "secondary",
					size: "small"
				})
			})
		]
	});
});
TabsList.displayName = "TabsList";
const TabsTrigger = forwardRef(({ className, style, icon, text, subtext, image, value, ...props }, ref) => /* @__PURE__ */ jsxs(TabsPrimitive.Trigger, {
	ref,
	className: clsx("openui-tabs-trigger", className),
	style,
	value,
	...props,
	children: [
		image && /* @__PURE__ */ jsx("span", {
			className: "openui-tabs-trigger-image",
			children: /* @__PURE__ */ jsx("img", {
				src: image,
				alt: ""
			})
		}),
		icon && /* @__PURE__ */ jsx("span", {
			className: "openui-tabs-trigger-icon",
			children: icon
		}),
		/* @__PURE__ */ jsxs("span", {
			className: "openui-tabs-trigger-content",
			children: [text && /* @__PURE__ */ jsx("span", {
				className: "openui-tabs-trigger-text",
				children: text
			}), subtext && /* @__PURE__ */ jsx("span", {
				className: "openui-tabs-trigger-subtext",
				children: subtext
			})]
		})
	]
}));
TabsTrigger.displayName = "TabsTrigger";
const TabsContent = forwardRef(({ className, style, children, ...props }, ref) => /* @__PURE__ */ jsx(TabsPrimitive.Content, {
	ref,
	className: clsx("openui-tabs-content", className),
	style,
	...props,
	children: /* @__PURE__ */ jsx("div", {
		className: "openui-tabs-content-inner",
		children
	})
}));
TabsContent.displayName = "TabsContent";
//#endregion
//#region src/components/TagBlock/TagBlock.tsx
const TagBlock = forwardRef((props, ref) => {
	return /* @__PURE__ */ jsx("div", {
		ref,
		className: clsx("openui-tag-block", props.className),
		style: props.styles,
		children: props.children
	});
});
TagBlock.displayName = "TagBlock";
//#endregion
//#region src/components/TextArea/TextArea.tsx
const TextArea = forwardRef((props, ref) => {
	const { className, rows = 3, hasError, ...rest } = props;
	const ctx = useFormControlContext();
	return /* @__PURE__ */ jsx("textarea", {
		ref,
		className: clsx("openui-textarea", className, { "openui-textarea-error": hasError ?? ctx?.hasError ?? false }),
		...rest,
		rows
	});
});
TextArea.displayName = "TextArea";
//#endregion
//#region src/components/TextCallout/TextCallout.tsx
const variantMap$1 = {
	neutral: "openui-text-callout-neutral",
	info: "openui-text-callout-info",
	warning: "openui-text-callout-warning",
	success: "openui-text-callout-success",
	danger: "openui-text-callout-danger"
};
const TextCallout = React.forwardRef((props, ref) => {
	const { className, variant = "neutral", title, description, ...rest } = props;
	return /* @__PURE__ */ jsx("div", {
		ref,
		className: clsx("openui-text-callout", variantMap$1[variant], className),
		...rest,
		children: /* @__PURE__ */ jsxs("div", {
			className: "openui-text-callout-content",
			children: [title && /* @__PURE__ */ jsx("span", {
				className: "openui-text-callout-content-title",
				children: title
			}), description && /* @__PURE__ */ jsx("span", {
				className: "openui-text-callout-content-description",
				children: description
			})]
		})
	});
});
//#endregion
//#region src/components/TextContent/TextContent.tsx
const variants = {
	clear: "text-content-clear",
	card: "text-content-card",
	sunk: "text-content-sunk"
};
const TextContent = (props) => {
	const { children, variant = "sunk", className, style } = props;
	return /* @__PURE__ */ jsx("div", {
		className: clsx("text-content", variants[variant], className),
		style,
		children
	});
};
//#endregion
//#region src/components/TextContentWrapper/TextContentWrapper.tsx
/**
* Full-featured markdown block for chat responses: GFM, math (KaTeX),
* line breaks, and inline `[n]` citations resolved against the enclosing
* `CardSourceProvider`.
*/
const TextContentWrapper = memo((props) => {
	const { mode } = useTheme();
	const [rehypeKatex, setRehypeKatex] = useState(null);
	useEffect(() => {
		let cancelled = false;
		import("rehype-katex").then((m) => {
			if (!cancelled) setRehypeKatex(() => m.default);
		});
		return () => {
			cancelled = true;
		};
	}, []);
	return /* @__PURE__ */ jsxs("div", {
		className: clsx("openui-text-content", props.className),
		children: [props.header && /* @__PURE__ */ jsx(InlineHeader, {
			heading: props.header.heading,
			description: props.header.description
		}), /* @__PURE__ */ jsx(MarkDownRenderer, {
			textMarkdown: props.textMarkdown,
			variant: props.variant,
			options: {
				remarkPlugins: [
					[remarkGfm, { singleTilde: false }],
					[remarkMath, { singleDollarTextMath: false }],
					[remarkBreaks, { breaks: true }],
					remarkCitations
				],
				rehypePlugins: rehypeKatex ? [rehypeKatex] : [],
				components: { span: TextContentCitation }
			},
			className: clsx("openui-text-content-markdown", { "openui-text-content-markdown-dark-mode": mode === "dark" })
		})]
	});
});
TextContentWrapper.displayName = "TextContentWrapper";
//#endregion
//#region src/components/ToolResult/ToolResult.tsx
const ToolResult = ({ message, toolName, className }) => {
	const [isExpanded, setIsExpanded] = useState(false);
	const hasError = !!message.error;
	return /* @__PURE__ */ jsxs("div", {
		className: clsx("openui-tool-result", className, { "openui-tool-result--error": hasError }),
		children: [/* @__PURE__ */ jsxs("button", {
			className: "openui-tool-result__header",
			onClick: () => setIsExpanded(!isExpanded),
			type: "button",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "openui-tool-result__header-left",
				children: [hasError ? /* @__PURE__ */ jsx(AlertCircle, {
					size: 14,
					className: "openui-tool-result__icon--error"
				}) : /* @__PURE__ */ jsx(CheckCircle2, {
					size: 14,
					className: "openui-tool-result__icon--success"
				}), /* @__PURE__ */ jsx("span", {
					className: "openui-tool-result__label",
					children: toolName ? `${toolName} result` : "Tool result"
				})]
			}), /* @__PURE__ */ jsx(ChevronDown, {
				size: 14,
				className: clsx("openui-tool-result__chevron", { "openui-tool-result__chevron--expanded": isExpanded })
			})]
		}), isExpanded && /* @__PURE__ */ jsxs("div", {
			className: "openui-tool-result__content",
			children: [hasError && /* @__PURE__ */ jsx("div", {
				className: "openui-tool-result__error",
				children: message.error
			}), /* @__PURE__ */ jsx("pre", {
				className: "openui-tool-result__output",
				children: message.content
			})]
		})]
	});
};
//#endregion
//#region src/components/VisualCardBlock/VisualCardBlock.tsx
/** A photo-first card: background image with gradient, a tag on top and a body panel at the bottom. */
const VisualCard = forwardRef((props, ref) => {
	const { item, clickable = false, onClick, className } = props;
	const { tag, body, bgImageSrc, bgImageAlt } = item;
	const backgroundImage = toCssUrl(bgImageSrc);
	const cardImageStyle = backgroundImage ? { "--openui-visual-card-image": backgroundImage } : void 0;
	return /* @__PURE__ */ jsxs("div", {
		ref,
		className: clsx("openui-visual-first-card", clickable ? "openui-visual-first-card--clickable" : "openui-visual-first-card--static", className),
		style: cardImageStyle,
		"aria-label": cardImageStyle ? bgImageAlt : void 0,
		role: clickable ? "button" : void 0,
		tabIndex: clickable ? 0 : void 0,
		onClick: clickable ? onClick : void 0,
		onKeyDown: clickable && onClick ? cardKeyDownHandler(onClick) : void 0,
		children: [/* @__PURE__ */ jsxs("div", {
			className: "openui-visual-first-card__top",
			children: [/* @__PURE__ */ jsx("div", {
				className: "openui-visual-first-card__tag",
				children: tag ?? null
			}), clickable && /* @__PURE__ */ jsx("div", {
				className: "openui-visual-first-card__action",
				"aria-hidden": "true",
				children: /* @__PURE__ */ jsx(ChevronRight, { size: 16 })
			})]
		}), body ? /* @__PURE__ */ jsx("div", {
			className: "openui-visual-first-card__bottom",
			children: body
		}) : null]
	});
});
VisualCard.displayName = "VisualCard";
/** A three-per-row grid or carousel of VisualCards. */
const VisualCardBlock = forwardRef((props, ref) => {
	const { items, layout, responsive, gap, clickable = false, onItemClick, className } = props;
	return /* @__PURE__ */ jsx(CardBlockLayout, {
		ref,
		size: "medium",
		cardType: "visual-first-card",
		"data-card-type": "VisualCard",
		items,
		layout,
		responsive,
		maxPerRow: 3,
		gap,
		className,
		itemKey: (item, index) => item.id ?? `visual-card-${index}`,
		renderItem: (item, index) => /* @__PURE__ */ jsx(VisualCard, {
			item,
			clickable,
			onClick: () => onItemClick?.(index)
		})
	});
});
VisualCardBlock.displayName = "VisualCardBlock";
//#endregion
//#region src/genui-lib/Text/schema.ts
const TextSchema = z.object({
	variant: z.enum(["text", "number"]).default("text"),
	value: z.string(),
	subtext: z.string().optional(),
	subtextVariant: z.enum([
		"text",
		"number",
		"metric"
	]).default("text"),
	size: z.enum([
		"xs",
		"sm",
		"md",
		"lg"
	]).default("sm")
});
//#endregion
//#region src/genui-lib/Text/index.tsx
function getMetricSubtextTone(subtextVariant, subtext) {
	if (subtextVariant !== "metric" || !subtext) return void 0;
	if (subtext.startsWith("+")) return "positive";
	if (subtext.startsWith("-")) return "negative";
}
function TextRenderer({ props }) {
	return /* @__PURE__ */ jsx(TextBlockView, {
		variant: props.subtext ? "text-subtext" : "text",
		primary: props.value,
		secondary: props.subtext,
		type: props.variant,
		size: props.size,
		align: "left",
		secondaryTone: getMetricSubtextTone(props.subtextVariant, props.subtext)
	});
}
const Text = defineComponent({
	name: "Text",
	props: TextSchema,
	description: "Plain text line with optional subtext. variant 'number' uses tabular number styling; subtextVariant 'metric' colors a leading +/- subtext green/red.",
	component: TextRenderer
});
//#endregion
//#region src/genui-lib/BoldText/schema.ts
const BoldTextSchema = z.object({
	variant: z.enum(["text", "number"]).default("text"),
	value: z.string(),
	subtext: z.string().optional(),
	subtextVariant: z.enum([
		"text",
		"number",
		"metric"
	]).default("text"),
	size: z.enum([
		"xs",
		"sm",
		"md",
		"lg"
	]).default("sm")
});
//#endregion
//#region src/genui-lib/BoldText/index.tsx
function BoldTextRenderer({ props }) {
	return /* @__PURE__ */ jsx(TextBlockView, {
		variant: props.subtext ? "highlight-text-number-subtext" : props.variant === "number" ? "highlight-number" : "highlight-text",
		primary: props.value,
		secondary: props.subtext,
		type: props.variant,
		size: props.size,
		align: "left",
		secondaryTone: getMetricSubtextTone(props.subtextVariant, props.subtext)
	});
}
const BoldText = defineComponent({
	name: "BoldText",
	props: BoldTextSchema,
	description: "Emphasized (bold) text line with optional subtext. variant 'number' uses tabular number styling; subtextVariant 'metric' colors a leading +/- subtext green/red.",
	component: BoldTextRenderer
});
//#endregion
//#region src/genui-lib/helpers.ts
function hasAllProps(obj, ...keys) {
	return keys.every((k) => obj[k] != null);
}
function asArray(v) {
	if (Array.isArray(v)) return v;
	if (v == null) return [];
	return [v];
}
function asElementNodes(v) {
	return asArray(v).filter((x) => typeof x === "object" && x !== null && x["type"] === "element");
}
function buildChartData(labels, series) {
	const lbls = asArray(labels);
	const rows = asArray(series);
	if (rows.length > 0 && Array.isArray(rows[0])) {
		const seriesNames = lbls.slice(1);
		return rows.map((row) => {
			const cells = row;
			const point = { category: String(cells[0] ?? "") };
			seriesNames.forEach((name, si) => {
				point[name] = toChartNumber(cells[si + 1]);
			});
			return point;
		});
	}
	const seriesNodes = asElementNodes(series);
	return lbls.map((label, i) => {
		const point = { category: label };
		seriesNodes.forEach((s) => {
			const cat = s.props["category"];
			const vals = s.props["values"];
			if (typeof cat === "string" && Array.isArray(vals) && i < vals.length) point[cat] = vals[i];
		});
		return point;
	});
}
function buildSliceData(slices) {
	return asElementNodes(slices).map((s) => ({
		category: s.props["category"],
		value: toChartNumber(s.props["value"])
	}));
}
//#endregion
//#region src/genui-lib/EntityList/schema.ts
const EntityListRowSchema = z.object({
	left: z.string(),
	right: z.string(),
	rightVariant: z.enum(["text", "number"]).default("text")
});
const EntityListSchema = z.object({
	rows: z.array(EntityListRowSchema).default([]),
	size: z.enum(["small", "default"]).default("default"),
	header: EntityListRowSchema.optional(),
	footer: EntityListRowSchema.optional()
}).refine(({ size, header, footer }) => size === "default" || !header && !footer, {
	message: "EntityList size=\"small\" does not support header or footer.",
	path: ["size"]
});
//#endregion
//#region src/genui-lib/EntityList/index.tsx
function EntityListRenderer({ props }) {
	return /* @__PURE__ */ jsx(EntityList, {
		rows: asArray(props.rows),
		size: props.size,
		header: props.header,
		footer: props.footer
	});
}
const EntityList$1 = defineComponent({
	name: "EntityList",
	props: EntityListSchema,
	description: "Two-column key/value rows (left label, right value). size 'default' supports optional header and footer rows; rightVariant 'number' uses tabular numbers.",
	component: EntityListRenderer
});
//#endregion
//#region src/genui-lib/Action/schema.ts
/** Shared action prop schema: react-lang's `action()`, tagged `ActionExpression`. */
const actionPropSchema = action();
//#endregion
//#region src/genui-lib/Icon/index.tsx
function IconRenderer({ props }) {
	if (!props.name) return null;
	return /* @__PURE__ */ jsx(IconWrapper, {
		name: props.name,
		category: props.category
	});
}
const Icon = defineComponent({
	name: "Icon",
	props: iconPropsSchema,
	description: "A lucide icon by kebab-case name (e.g. 'circle-check'). Optional category picks a topical fallback when the name doesn't resolve.",
	component: IconRenderer
});
//#endregion
//#region src/genui-lib/IconButton/schema.ts
const IconButtonSchema = z.object({
	name: z.string(),
	icon: Icon.ref,
	action: actionPropSchema.optional(),
	variant: z.enum([
		"primary",
		"secondary",
		"tertiary"
	]).optional(),
	size: z.enum([
		"extra-small",
		"small",
		"medium",
		"large"
	]).optional(),
	shape: z.enum(["square", "circle"]).optional()
});
//#endregion
//#region src/genui-lib/IconButton/index.tsx
function IconButtonRenderer({ props }) {
	const triggerAction = useTriggerAction();
	const formName = useFormName();
	const isStreaming = useIsStreaming();
	return /* @__PURE__ */ jsx(IconButton, {
		icon: /* @__PURE__ */ jsx(IconWrapper, {
			name: props.icon.props.name,
			category: props.icon.props.category
		}),
		variant: props.variant ?? "secondary",
		size: props.size ?? "medium",
		shape: props.shape ?? "square",
		disabled: isStreaming,
		"aria-label": props.name,
		onClick: () => triggerAction(props.name, formName, props.action)
	});
}
const IconButton$1 = defineComponent({
	name: "IconButton",
	props: IconButtonSchema,
	description: "Icon-only button. name is the accessible label and the action label; icon is an Icon; action fires on click.",
	component: IconButtonRenderer
});
//#endregion
//#region src/genui-lib/IconText/schema.ts
const IconTextSchema = z.object({
	icon: Icon.ref,
	iconVariant: z.enum([
		"neutral",
		"info",
		"success",
		"warning",
		"danger",
		"inverted",
		"filled",
		"soft"
	]).default("neutral"),
	iconSize: z.enum([
		"xs",
		"s",
		"m",
		"l",
		"xl",
		"sm",
		"md",
		"lg"
	]).default("m"),
	title: z.string(),
	subtitle: z.string().optional(),
	bold: z.boolean().default(false),
	layout: z.enum(["horizontal", "vertical"]).default("horizontal")
});
//#endregion
//#region src/genui-lib/IconText/index.tsx
function IconTextRenderer({ props }) {
	return /* @__PURE__ */ jsx(IconText, {
		icon: props.icon.props,
		iconVariant: props.iconVariant,
		title: props.title,
		subtitle: props.subtitle,
		bold: props.bold,
		layout: props.layout
	});
}
const IconText$1 = defineComponent({
	name: "IconText",
	props: IconTextSchema,
	description: "An icon badge with a title and optional subtitle, laid out horizontally or vertically. iconVariant sets the badge color.",
	component: IconTextRenderer
});
//#endregion
//#region src/genui-lib/ImageText/schema.ts
const ImageTextSchema = z.object({
	src: z.string(),
	alt: z.string().optional(),
	title: z.string(),
	subtitle: z.string().optional(),
	bold: z.boolean().default(false),
	layout: z.enum(["horizontal", "vertical"]).default("horizontal"),
	imageSize: z.number().optional()
});
//#endregion
//#region src/genui-lib/ImageText/index.tsx
function ImageTextRenderer({ props }) {
	return /* @__PURE__ */ jsx(ImageText, {
		src: props.src,
		alt: props.alt,
		title: props.title,
		subtitle: props.subtitle,
		bold: props.bold,
		layout: props.layout,
		imageSize: props.imageSize
	});
}
const ImageText$1 = defineComponent({
	name: "ImageText",
	props: ImageTextSchema,
	description: "A small square image (thumbnail/avatar) with a title and optional subtitle. src must be a real image URL.",
	component: ImageTextRenderer
});
//#endregion
//#region src/genui-lib/ImageTextLarge/schema.ts
const ImageTextLargeSchema = z.object({
	src: z.string(),
	alt: z.string().optional(),
	title: z.string(),
	subtitle: z.string().optional(),
	bold: z.boolean().default(false)
});
//#endregion
//#region src/genui-lib/ImageTextLarge/index.tsx
function ImageTextLargeRenderer({ props }) {
	return /* @__PURE__ */ jsx(ImageTextLarge, {
		src: props.src,
		alt: props.alt,
		title: props.title,
		subtitle: props.subtitle
	});
}
const ImageTextLarge$1 = defineComponent({
	name: "ImageTextLarge",
	props: ImageTextLargeSchema,
	description: "A full-width banner image above a bold title and optional subtitle. src must be a real image URL.",
	component: ImageTextLargeRenderer
});
//#endregion
//#region src/genui-lib/InlineHeader/schema.ts
const InlineHeaderSchema = z.object({
	heading: z.string(),
	description: z.string().optional()
});
//#endregion
//#region src/genui-lib/InlineHeader/index.tsx
function InlineHeaderRenderer({ props }) {
	return /* @__PURE__ */ jsx(InlineHeader, {
		heading: props.heading,
		description: props.description
	});
}
const InlineHeader$1 = defineComponent({
	name: "InlineHeader",
	props: InlineHeaderSchema,
	description: "Compact section heading with an optional one-line description, for use inside cards.",
	component: InlineHeaderRenderer
});
//#endregion
//#region src/genui-lib/ListItem/index.tsx
const ListItem$1 = defineComponent({
	name: "ListItem",
	props: z.object({
		title: z.string(),
		subtitle: z.string().optional(),
		image: z.object({
			src: z.string(),
			alt: z.string()
		}).optional(),
		actionLabel: z.string().optional(),
		action: actionPropSchema.optional()
	}),
	description: "Item in a ListBlock — displays a title with an optional subtitle and image. When action is provided, the item becomes clickable.",
	component: () => null
});
//#endregion
//#region src/genui-lib/ListBlock/index.tsx
const ListBlock$1 = defineComponent({
	name: "ListBlock",
	props: z.object({
		items: z.array(ListItem$1.ref),
		variant: z.enum(["number", "image"]).optional(),
		size: z.enum(["default", "small"]).optional()
	}),
	description: "A list of items with number or image indicators. Each item can optionally have an action. size small renders a compact list.",
	component: ({ props }) => {
		const triggerAction = useTriggerAction();
		const items = props.items ?? [];
		const variant = props.variant ?? "number";
		const size = props.size ?? "default";
		const listHasSubtitle = items.some((item) => !!item?.props?.subtitle);
		return /* @__PURE__ */ jsx(ListBlock, {
			variant,
			size,
			children: items.map((item, index) => {
				const title = String(item?.props?.title ?? "");
				const subtitle = item?.props?.subtitle ? String(item.props.subtitle) : void 0;
				const image = item?.props?.image;
				const actionLabel = item?.props?.actionLabel ? String(item.props.actionLabel) : void 0;
				const action = item?.props?.action;
				const hasAction = !!action;
				return /* @__PURE__ */ jsx(ListItem, {
					title,
					subtitle,
					listHasSubtitle,
					image: variant === "image" ? image : void 0,
					actionLabel: hasAction ? actionLabel : void 0,
					actionIcon: hasAction ? /* @__PURE__ */ jsx(ChevronRight, { size: 16 }) : void 0,
					onClick: hasAction ? () => triggerAction(title, void 0, action) : void 0
				}, index);
			})
		});
	}
});
//#endregion
//#region src/genui-lib/MetricIndicator/schema.ts
const MetricIndicatorTrendSchema = z.object({
	direction: z.enum(["up", "down"]),
	value: z.number()
});
const MetricIndicatorWithStrikethroughSchema = z.object({
	value: z.string(),
	subtext: z.string().optional(),
	previousValue: z.string().optional(),
	trend: MetricIndicatorTrendSchema.optional()
});
const MetricIndicatorInlineSchema = z.object({
	value: z.string(),
	subtext: z.string().optional(),
	trend: MetricIndicatorTrendSchema.optional()
});
//#endregion
//#region src/genui-lib/MetricIndicator/index.tsx
function MetricIndicatorWithStrikethroughRenderer({ props }) {
	return /* @__PURE__ */ jsx(MetricIndicatorWithStrikethrough, {
		value: props.value,
		subtext: props.subtext,
		previousValue: props.previousValue,
		trend: props.trend
	});
}
function MetricIndicatorInlineRenderer({ props }) {
	return /* @__PURE__ */ jsx(MetricIndicatorInline, {
		value: props.value,
		subtext: props.subtext,
		trend: props.trend
	});
}
const MetricIndicatorWithStrikethrough$1 = defineComponent({
	name: "MetricIndicatorWithStrikethrough",
	props: MetricIndicatorWithStrikethroughSchema,
	description: "Headline metric value with an optional struck-through previousValue, a +/- percentage trend, and subtext below.",
	component: MetricIndicatorWithStrikethroughRenderer
});
const MetricIndicatorInline$1 = defineComponent({
	name: "MetricIndicatorInline",
	props: MetricIndicatorInlineSchema,
	description: "Headline metric value with an optional +/- percentage trend and subtext, all on one line.",
	component: MetricIndicatorInlineRenderer
});
//#endregion
//#region src/genui-lib/EditableTable/schema.ts
const EditableTableSchema = z.object({
	/** Unique name of the table; used as the form field name for the edited data */
	name: z.string().default(""),
	/** Column definitions; `options` is only used by `select` columns */
	columns: z.array(z.object({
		type: z.enum([
			"text",
			"number",
			"date-single",
			"select",
			"url"
		]),
		key: z.string().default("default"),
		header: z.string().default(""),
		width: z.number().optional(),
		options: z.array(z.object({
			value: z.string(),
			label: z.string()
		})).optional()
	})).default([]),
	/** Rows; `values` are ordered positionally to match `columns` */
	data: z.array(z.object({
		id: z.string(),
		values: z.array(z.union([z.string(), z.number()]))
	})).default([])
});
//#endregion
//#region src/genui-lib/EditableTable/index.tsx
function EditableTableRenderer({ props }) {
	const triggerAction = useTriggerAction();
	const setFieldValue = useSetFieldValue();
	const getFieldValue = useGetFieldValue();
	const isStreaming = useIsStreaming();
	const tableName = props.name;
	const columns = props.columns;
	const initialData = props.data;
	const columnKeys = useMemo(() => columns.map((c) => c.key), [columns]);
	const toRows = useCallback((data) => data.map((row) => {
		return {
			...columnKeys.reduce((acc, key, index) => {
				acc[key] = row.values[index];
				return acc;
			}, {}),
			id: row.id
		};
	}), [columnKeys]);
	const fromRows = useCallback((rows) => rows.map((row) => ({
		id: row.id,
		values: columnKeys.map((key) => row[key])
	})), [columnKeys]);
	const existingValue = getFieldValue(tableName, tableName);
	const baselineDataMapRef = useRef(void 0);
	const [tableData, setTableData] = useState(() => toRows(existingValue || initialData));
	const [changedCellCount, setChangedCellCount] = useState(0);
	useEffect(() => {
		setTableData(toRows(existingValue || initialData));
	}, [
		existingValue,
		initialData,
		toRows
	]);
	useEffect(() => {
		if (!isStreaming && baselineDataMapRef.current === void 0) baselineDataMapRef.current = new Map(toRows(existingValue || initialData).map((row) => [row.id, row]));
	}, [
		isStreaming,
		existingValue,
		initialData,
		toRows
	]);
	const calculateChangedCellCount = useCallback((changedData, baseline) => {
		if (!baseline) {
			setChangedCellCount(0);
			return;
		}
		let count = 0;
		const changedMap = new Map(changedData.map(({ id, ...values }) => [id, values]));
		baseline.forEach((baseValues, id) => {
			const changedValues = changedMap.get(id);
			if (!changedValues) return;
			for (const key of columnKeys) if (changedValues[key] !== baseValues[key]) count++;
		});
		setChangedCellCount(count);
	}, [columnKeys]);
	const handleDataChange = useCallback((changedData) => {
		calculateChangedCellCount(changedData, baselineDataMapRef.current);
		setTableData(changedData);
	}, [calculateChangedCellCount]);
	const handleReset = useCallback(() => {
		setChangedCellCount(0);
		if (baselineDataMapRef.current) setTableData(Array.from(baselineDataMapRef.current.values()));
	}, []);
	const handleSubmit = useCallback(() => {
		setFieldValue(tableName, "EditableTable", tableName, fromRows(tableData));
		triggerAction("Save Changes", tableName);
		setChangedCellCount(0);
		baselineDataMapRef.current = new Map(tableData.map((row) => [row.id, row]));
	}, [
		tableName,
		tableData,
		fromRows,
		setFieldValue,
		triggerAction
	]);
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(EditableTable, {
		data: tableData,
		columns,
		onDataChange: handleDataChange
	}), /* @__PURE__ */ jsx(EditableTableChangesBar, {
		changedCellCount,
		onReset: handleReset,
		onSave: handleSubmit
	})] });
}
const EditableTable$1 = defineComponent({
	name: "EditableTable",
	props: EditableTableSchema,
	description: "Spreadsheet-like table whose cells the user can edit inline (text, number, url, date, select columns); edits are saved back as a form field",
	component: EditableTableRenderer
});
//#endregion
//#region src/genui-lib/formDefaultValueUtils.ts
function useHydrateDefaultFieldValue({ formName, componentType, name, existingValue, defaultValue }) {
	useHydrateDefaultFieldValues({
		formName,
		fields: React.useMemo(() => [{
			componentType,
			name,
			existingValue,
			defaultValue
		}], [
			componentType,
			name,
			existingValue,
			defaultValue
		])
	});
}
function useHydrateDefaultFieldValues({ formName, fields }) {
	const setFieldValue = useSetFieldValue();
	const isStreaming = useIsStreaming();
	React.useEffect(() => {
		if (isStreaming) return;
		fields.forEach(({ componentType, name, existingValue, defaultValue }) => {
			if (existingValue === void 0 && defaultValue !== void 0) setFieldValue(formName, componentType, name, defaultValue, false);
		});
	}, [
		fields,
		formName,
		isStreaming,
		setFieldValue
	]);
}
//#endregion
//#region src/genui-lib/selectionFieldUtils.ts
const onlyStrings = (values) => values.filter((value) => typeof value === "string");
/** Resolves the stored form value (falling back to defaultValue) into a list of selected values. */
function normalizeSelection(type, storedValue, defaultValue) {
	if (type === "single") {
		if (typeof storedValue === "string") return storedValue ? [storedValue] : [];
		if (Array.isArray(storedValue) && typeof storedValue[0] === "string") return storedValue[0] ? [storedValue[0]] : [];
		if (typeof defaultValue === "string") return defaultValue ? [defaultValue] : [];
		if (Array.isArray(defaultValue) && typeof defaultValue[0] === "string") return defaultValue[0] ? [defaultValue[0]] : [];
		return [];
	}
	if (Array.isArray(storedValue)) return onlyStrings(storedValue);
	if (typeof storedValue === "string") return storedValue ? [storedValue] : [];
	if (Array.isArray(defaultValue)) return onlyStrings(defaultValue);
	if (typeof defaultValue === "string") return defaultValue ? [defaultValue] : [];
	return [];
}
/** Shape of defaultValue as it should be written into form state (string for single, string[] for multiple). */
function getStoredDefaultValue(type, defaultValue) {
	if (type === "single") {
		if (typeof defaultValue === "string") return defaultValue || void 0;
		if (Array.isArray(defaultValue) && typeof defaultValue[0] === "string") return defaultValue[0] || void 0;
		return;
	}
	if (Array.isArray(defaultValue)) return onlyStrings(defaultValue);
	if (typeof defaultValue === "string") return defaultValue ? [defaultValue] : [];
}
/** Toggles `itemValue` in `selection` according to the selection type. */
function toggleSelection(type, selection, itemValue) {
	if (type === "single") return selection[0] === itemValue ? [] : [itemValue];
	return selection.includes(itemValue) ? selection.filter((value) => value !== itemValue) : [...selection, itemValue];
}
//#endregion
//#region src/genui-lib/rules.ts
/**
* Structured validation rules for form field components.
* Example: { required: true, email: true, minLength: 5, max: 100 }
* Available keys: required, email, url, numeric, min (number), max (number), minLength (number), maxLength (number), pattern (regex string)
*/
const rulesSchema = z.object({
	required: z.boolean().optional(),
	email: z.boolean().optional(),
	url: z.boolean().optional(),
	numeric: z.boolean().optional(),
	min: z.number().optional(),
	max: z.number().optional(),
	minLength: z.number().optional(),
	maxLength: z.number().optional(),
	pattern: z.string().optional()
}).optional();
const ChipItem = defineComponent({
	name: "ChipItem",
	props: z.object({
		value: z.string(),
		label: z.string(),
		icon: z.optional(Icon.ref),
		disabled: z.boolean().optional()
	}),
	description: "A single selectable chip inside a Chips group, with a value, label and optional icon.",
	component: () => null
});
const ChipsSchema = z.object({
	name: z.string(),
	type: z.enum(["single", "multiple"]).default("multiple"),
	items: z.array(ChipItem.ref).default([]),
	rules: rulesSchema,
	defaultValue: z.union([z.string(), z.array(z.string())]).optional()
});
//#endregion
//#region src/genui-lib/Chips/index.tsx
function ChipsRenderer({ props, renderNode }) {
	const formName = useFormName();
	const getFieldValue = useGetFieldValue();
	const setFieldValue = useSetFieldValue();
	const isStreaming = useIsStreaming();
	const formValidation = useFormValidation();
	const fieldName = props.name;
	const type = props.type ?? "multiple";
	const rules = React.useMemo(() => parseStructuredRules(props.rules), [props.rules]);
	const hasRules = rules.length > 0;
	const items = (props.items ?? []).filter((item) => item.props.value);
	const existingValue = getFieldValue(formName, fieldName);
	const selection = normalizeSelection(type, existingValue, props.defaultValue);
	const storedDefaultValue = React.useMemo(() => getStoredDefaultValue(type, props.defaultValue), [type, props.defaultValue]);
	useHydrateDefaultFieldValue({
		formName,
		componentType: "Chips",
		name: fieldName,
		existingValue,
		defaultValue: storedDefaultValue
	});
	React.useEffect(() => {
		if (!isStreaming && hasRules && formValidation) {
			formValidation.registerField(fieldName, rules, () => {
				const value = getFieldValue(formName, fieldName) ?? storedDefaultValue;
				if (type === "single") return typeof value === "string" && value ? value : void 0;
				return Array.isArray(value) && value.length > 0 ? value : void 0;
			});
			return () => formValidation.unregisterField(fieldName);
		}
	}, [
		fieldName,
		formName,
		formValidation,
		getFieldValue,
		hasRules,
		isStreaming,
		rules,
		storedDefaultValue,
		type
	]);
	const handleToggle = (itemValue) => {
		if (isStreaming) return;
		const nextSelection = toggleSelection(type, selection, itemValue);
		const storedValue = type === "single" ? nextSelection[0] ?? void 0 : nextSelection;
		const validationValue = type === "single" ? nextSelection[0] ?? void 0 : nextSelection.length > 0 ? nextSelection : void 0;
		setFieldValue(formName, "Chips", fieldName, storedValue, true);
		if (hasRules) formValidation?.validateField(fieldName, validationValue, rules);
	};
	return /* @__PURE__ */ jsx(Chips, {
		type,
		selected: selection,
		disabled: isStreaming,
		onToggle: handleToggle,
		items: items.map((item) => ({
			value: item.props.value,
			label: item.props.label,
			icon: item.props.icon ? renderNode(item.props.icon) : void 0,
			disabled: item.props.disabled
		}))
	});
}
const Chips$1 = defineComponent({
	name: "Chips",
	props: ChipsSchema,
	description: "A form field of compact selectable chips for choosing one or many short options; the selection is stored under `name`.",
	component: ChipsRenderer
});
//#endregion
//#region src/genui-lib/Image/index.tsx
const Image$1 = defineComponent({
	name: "Image",
	props: z.object({
		alt: z.string(),
		src: z.string().optional()
	}),
	description: "Image with alt text and optional URL",
	component: ({ props }) => /* @__PURE__ */ jsx(Image, {
		src: props.src || "",
		alt: props.alt
	})
});
const OptionCard = defineComponent({
	name: "OptionCard",
	props: z.object({
		value: z.string(),
		title: z.string(),
		subtitle: z.string().optional(),
		topContent: z.union([Icon.ref, Image$1.ref]).optional(),
		disabled: z.boolean().optional()
	}),
	description: "A single selectable card inside an OptionCards group, with a value, title, optional subtitle and an optional Icon or Image on top.",
	component: () => null
});
const OptionCardsSchema = z.object({
	name: z.string(),
	type: z.enum(["single", "multiple"]).default("single"),
	items: z.array(OptionCard.ref).default([]),
	rules: rulesSchema,
	defaultValue: z.union([z.string(), z.array(z.string())]).optional()
});
//#endregion
//#region src/genui-lib/OptionCards/index.tsx
function isImageTopContent(topContent) {
	const candidate = topContent;
	return typeof candidate === "object" && candidate !== null && candidate.type === "element" && typeof candidate.props?.src === "string";
}
function OptionCardsRenderer({ props, renderNode }) {
	const formName = useFormName();
	const getFieldValue = useGetFieldValue();
	const setFieldValue = useSetFieldValue();
	const isStreaming = useIsStreaming();
	const formValidation = useFormValidation();
	const fieldName = props.name;
	const type = props.type ?? "single";
	const rules = React.useMemo(() => parseStructuredRules(props.rules), [props.rules]);
	const hasRules = rules.length > 0;
	const items = (props.items ?? []).filter((item) => item.props.value);
	const existingValue = getFieldValue(formName, fieldName);
	const selection = normalizeSelection(type, existingValue, props.defaultValue);
	const storedDefaultValue = React.useMemo(() => getStoredDefaultValue(type, props.defaultValue), [type, props.defaultValue]);
	useHydrateDefaultFieldValue({
		formName,
		componentType: "OptionCards",
		name: fieldName,
		existingValue,
		defaultValue: storedDefaultValue
	});
	React.useEffect(() => {
		if (!isStreaming && hasRules && formValidation) {
			formValidation.registerField(fieldName, rules, () => {
				const value = getFieldValue(formName, fieldName) ?? storedDefaultValue;
				if (type === "single") return typeof value === "string" && value ? value : void 0;
				return Array.isArray(value) && value.length > 0 ? value : void 0;
			});
			return () => formValidation.unregisterField(fieldName);
		}
	}, [
		fieldName,
		formName,
		formValidation,
		getFieldValue,
		hasRules,
		isStreaming,
		rules,
		storedDefaultValue,
		type
	]);
	const handleToggle = (itemValue) => {
		if (isStreaming) return;
		const nextSelection = toggleSelection(type, selection, itemValue);
		const storedValue = type === "single" ? nextSelection[0] ?? void 0 : nextSelection;
		const validationValue = type === "single" ? nextSelection[0] ?? void 0 : nextSelection.length > 0 ? nextSelection : void 0;
		setFieldValue(formName, "OptionCards", fieldName, storedValue, true);
		if (hasRules) formValidation?.validateField(fieldName, validationValue, rules);
	};
	return /* @__PURE__ */ jsx(OptionCards, {
		type,
		selected: selection,
		disabled: isStreaming,
		onToggle: handleToggle,
		items: items.map((item) => {
			const topContent = item.props.topContent;
			return {
				value: item.props.value,
				title: item.props.title,
				subtitle: item.props.subtitle,
				topContent: topContent != null ? renderNode(topContent) : void 0,
				topContentVariant: isImageTopContent(topContent) ? "image" : "icon",
				disabled: item.props.disabled
			};
		})
	});
}
const OptionCards$1 = defineComponent({
	name: "OptionCards",
	props: OptionCardsSchema,
	description: "A form field of selectable cards (title, optional subtitle, optional icon or image) laid out in a responsive grid for choosing one or many options; the selection is stored under `name`.",
	component: OptionCardsRenderer
});
//#endregion
//#region src/genui-lib/Button/schema.ts
const ButtonSchema = z.object({
	label: z.string(),
	action: actionPropSchema.optional(),
	variant: z.enum([
		"primary",
		"secondary",
		"tertiary"
	]).optional(),
	type: z.enum(["normal", "destructive"]).optional(),
	size: z.enum([
		"extra-small",
		"small",
		"medium",
		"large"
	]).optional()
});
//#endregion
//#region src/genui-lib/Button/index.tsx
const variantMap = {
	primary: "primary",
	secondary: "secondary",
	ghost: "tertiary",
	tertiary: "tertiary"
};
const Button$1 = defineComponent({
	name: "Button",
	props: ButtonSchema,
	description: "Clickable button",
	component: ({ props }) => {
		const triggerAction = useTriggerAction();
		const formName = useFormName();
		const isStreaming = useIsStreaming();
		const formValidation = useFormValidation();
		const label = props.label;
		return /* @__PURE__ */ jsx(Button, {
			variant: variantMap[props.variant] || "primary",
			size: props.size || "medium",
			buttonType: props.type,
			disabled: isStreaming,
			onClick: () => {
				const action = props.action;
				const variant = props.variant || "primary";
				if (formValidation && variant === "primary") {
					if (action?.steps) {
						if (action.steps.some((s) => s.type === ACTION_STEPS.ToAssistant || s.type === "custom_action" || s.type === ACTION_STEPS.Run && s.refType === "mutation") && !formValidation.validateForm()) return;
					} else if (!formValidation.validateForm()) return;
				}
				triggerAction(label, formName, action);
			},
			children: label
		});
	}
});
//#endregion
//#region src/genui-lib/cardActionUtils.ts
/** Serialize item context for the ToAssistant `context` string (the only ActionPlan channel the executor forwards). */
function formatItemContext(context) {
	return `Selected item: ${JSON.stringify(context)}`;
}
function isActionPlan(action) {
	return typeof action === "object" && action !== null && Array.isArray(action.steps);
}
function dropUndefined(context) {
	return Object.fromEntries(Object.entries(context).filter(([, value]) => value !== void 0));
}
/**
* Merge per-item click context (itemIndex, itemId, itemTitle, ...) into a card
* block's `action` prop. Item context wins on
* key clash.
*
* - Legacy `{ type?, params? }` (and the bare `{ url }` / `{ context }` shapes):
*   returns `{ type, params }` with url/context/params and item context merged.
* - `ActionPlan` (`{ steps }`): returns a copy whose ToAssistant steps get the
*   item context appended to their `context` string (react-lang forwards only
*   `step.context` to the host for that step type); other steps untouched.
* - `undefined`: returns a ContinueConversation action carrying the item context.
*/
function withItemContext(action, itemContext) {
	const context = dropUndefined(itemContext);
	if (action === void 0 || action === null) return {
		type: BuiltinActionType.ContinueConversation,
		params: context
	};
	if (isActionPlan(action)) {
		if (Object.keys(context).length === 0) return action;
		const suffix = formatItemContext(context);
		return {
			...action,
			steps: action.steps.map((step) => {
				if (step.type !== ACTION_STEPS.ToAssistant) return step;
				if (step.context == null) return {
					...step,
					context: suffix
				};
				const existing = typeof step.context === "string" ? step.context : JSON.stringify(step.context);
				return {
					...step,
					context: `${existing}\n${suffix}`
				};
			})
		};
	}
	const legacy = action;
	return {
		type: legacy.type ?? BuiltinActionType.ContinueConversation,
		params: {
			...legacy.params ?? {},
			...legacy.url !== void 0 ? { url: legacy.url } : {},
			...legacy.context ? { context: legacy.context } : {},
			...context
		}
	};
}
//#endregion
//#region src/genui-lib/Charts/Point.ts
const PointSchema = z.object({
	x: z.number(),
	y: z.number(),
	z: z.number().optional()
});
const Point = defineComponent({
	name: "Point",
	props: PointSchema,
	description: "Data point with numeric coordinates",
	component: () => null
});
//#endregion
//#region src/genui-lib/Charts/ScatterSeries.ts
const ScatterSeriesSchema = z.object({
	name: z.string(),
	points: z.array(PointSchema)
});
const ScatterSeries = defineComponent({
	name: "ScatterSeries",
	props: ScatterSeriesSchema,
	description: "Named dataset",
	component: () => null
});
//#endregion
//#region src/genui-lib/Charts/Series.ts
const SeriesSchema = z.object({
	category: z.string(),
	values: z.array(z.number().nullable())
});
const Series = defineComponent({
	name: "Series",
	props: SeriesSchema,
	description: "One data series; use null for a missing value",
	component: () => null
});
const Slice = defineComponent({
	name: "Slice",
	props: z.object({
		category: z.string(),
		value: z.number()
	}),
	description: "One slice with label and numeric value",
	component: () => null
});
const HorizontalBarChart$1 = defineComponent({
	name: "HorizontalBarChart",
	props: z.object({
		labels: z.array(z.string()),
		series: z.array(SeriesSchema),
		variant: z.enum(["grouped", "stacked"]).optional(),
		xLabel: z.string().optional(),
		yLabel: z.string().optional()
	}),
	description: "Horizontal bars; prefer when category labels are long or for ranked lists",
	component: ({ props }) => {
		if (!hasAllProps(props, "labels", "series")) return null;
		const data = buildChartData(props.labels, props.series);
		if (!data.length) return null;
		return React.createElement(HorizontalBarChart, {
			data,
			categoryKey: "category",
			variant: props.variant,
			xAxisLabel: props.xLabel,
			yAxisLabel: props.yLabel,
			isAnimationActive: false
		});
	}
});
const RadarChart$1 = defineComponent({
	name: "RadarChart",
	props: z.object({
		labels: z.array(z.string()),
		series: z.array(SeriesSchema)
	}),
	description: "Spider/web chart; use for comparing multiple variables across one or more entities",
	component: ({ props }) => {
		if (!hasAllProps(props, "labels", "series")) return null;
		const data = buildChartData(props.labels, props.series);
		if (!data.length) return null;
		return React.createElement(RadarChart, {
			data,
			categoryKey: "category",
			isAnimationActive: false
		});
	}
});
const PieChart$1 = defineComponent({
	name: "PieChart",
	props: z.object({
		labels: z.array(z.string()),
		values: z.array(z.number()),
		variant: z.enum(["pie", "donut"]).optional(),
		appearance: z.enum(["circular", "semiCircular"]).optional()
	}),
	description: "Circular slices; use plucked arrays: PieChart(data.categories, data.values)",
	component: ({ props }) => {
		const isQueryLoading = useIsQueryLoading();
		const labels = asArray(props.labels);
		const values = asArray(props.values);
		const variant = props.variant ?? "pie";
		const appearance = props.appearance ?? "circular";
		if (labels.length > 0 && values.length > 0) {
			const data = labels.map((cat, i) => ({
				category: cat,
				value: typeof values[i] === "number" ? values[i] : 0
			}));
			return React.createElement(PieChart, {
				data,
				categoryKey: "category",
				dataKey: "value",
				variant,
				appearance,
				isAnimationActive: false
			});
		}
		const sliceData = buildSliceData(props.labels);
		if (sliceData.length) return React.createElement(PieChart, {
			data: sliceData,
			categoryKey: "category",
			dataKey: "value",
			variant,
			appearance,
			isAnimationActive: false
		});
		if (isQueryLoading) return React.createElement(PieChartSkeleton, {
			variant,
			appearance
		});
		return null;
	}
});
const RadialChart$1 = defineComponent({
	name: "RadialChart",
	props: z.object({
		labels: z.array(z.string()),
		values: z.array(z.number())
	}),
	description: "Radial bars; use plucked arrays: RadialChart(data.categories, data.values)",
	component: ({ props }) => {
		const labels = asArray(props.labels);
		const values = asArray(props.values);
		if (labels.length > 0 && values.length > 0) {
			const data = labels.map((cat, i) => ({
				category: cat,
				value: typeof values[i] === "number" ? values[i] : 0
			}));
			if (!data.length) return null;
			return React.createElement(RadialChart, {
				data,
				categoryKey: "category",
				dataKey: "value",
				isAnimationActive: false
			});
		}
		const sliceData = buildSliceData(props.labels);
		if (sliceData.length) return React.createElement(RadialChart, {
			data: sliceData,
			categoryKey: "category",
			dataKey: "value",
			isAnimationActive: false
		});
		return null;
	}
});
const SingleStackedBarChart = defineComponent({
	name: "SingleStackedBarChart",
	props: z.object({
		labels: z.array(z.string()),
		values: z.array(z.number())
	}),
	description: "Single horizontal stacked bar; use plucked arrays: SingleStackedBarChart(data.categories, data.values)",
	component: ({ props }) => {
		const labels = asArray(props.labels);
		const values = asArray(props.values);
		if (labels.length > 0 && values.length > 0) {
			const data = labels.map((cat, i) => ({
				category: cat,
				value: typeof values[i] === "number" ? values[i] : 0
			}));
			if (!data.length) return null;
			return React.createElement(SingleStackedBar, {
				data,
				categoryKey: "category",
				dataKey: "value"
			});
		}
		const sliceData = buildSliceData(props.labels);
		if (sliceData.length) return React.createElement(SingleStackedBar, {
			data: sliceData,
			categoryKey: "category",
			dataKey: "value"
		});
		return null;
	}
});
//#endregion
//#region src/genui-lib/Charts/ScatterChart.ts
const ScatterChartSchema = z.object({
	datasets: z.array(ScatterSeriesSchema),
	xLabel: z.string().optional(),
	yLabel: z.string().optional()
});
const unwrap = (node) => node?.type === "element" ? node.props : node;
const ScatterChart$1 = defineComponent({
	name: "ScatterChart",
	props: ScatterChartSchema,
	description: "X/Y scatter plot; use for correlations, distributions, and clustering",
	component: ({ props }) => {
		if (!hasAllProps(props, "datasets")) return null;
		const data = asArray(props.datasets).map((ds) => {
			const dsProps = unwrap(ds);
			const rawPoints = asArray(dsProps?.points);
			return {
				name: dsProps?.name ?? "",
				data: rawPoints.flatMap((pt) => {
					const ptProps = unwrap(pt);
					const x = toChartNumber(ptProps?.x);
					const y = toChartNumber(ptProps?.y);
					if (x === null || y === null) return [];
					const z = toChartNumber(ptProps?.z);
					return [{
						x,
						y,
						...z !== null ? { z } : {}
					}];
				})
			};
		});
		if (!data.length) return null;
		return React.createElement(ScatterChart, {
			data,
			xAxisDataKey: "x",
			yAxisDataKey: "y",
			xAxisLabel: props.xLabel,
			yAxisLabel: props.yLabel,
			isAnimationActive: false
		});
	}
});
const AreaChartCondensed$1 = defineComponent({
	name: "AreaChart",
	props: z.object({
		labels: z.array(z.string()),
		series: z.array(SeriesSchema),
		variant: z.enum([
			"linear",
			"natural",
			"step"
		]).optional(),
		xLabel: z.string().optional(),
		yLabel: z.string().optional(),
		height: z.number().optional()
	}),
	description: "Filled area under lines; use for cumulative totals or volume trends over time",
	component: ({ props }) => {
		if (!hasAllProps(props, "labels", "series")) return null;
		const data = buildChartData(props.labels, props.series);
		if (!data.length) return null;
		return React.createElement(AreaChartCondensed, {
			data,
			categoryKey: "category",
			variant: props.variant,
			xAxisLabel: props.xLabel,
			yAxisLabel: props.yLabel,
			height: props.height,
			isAnimationActive: false
		});
	}
});
const BarChartCondensed$1 = defineComponent({
	name: "BarChart",
	props: z.object({
		labels: z.array(z.string()),
		series: z.array(SeriesSchema),
		variant: z.enum(["grouped", "stacked"]).optional(),
		xLabel: z.string().optional(),
		yLabel: z.string().optional(),
		height: z.number().optional(),
		stackGroups: z.record(z.string(), z.string()).optional().describe("In grouped mode, series with the same stack ID share a bar")
	}),
	description: "Vertical bars; use for comparing values across categories with one or more series",
	component: ({ props }) => {
		if (!hasAllProps(props, "labels", "series")) return null;
		const data = buildChartData(props.labels, props.series);
		if (!data.length) return null;
		return React.createElement(BarChartCondensed, {
			data,
			categoryKey: "category",
			variant: props.variant,
			xAxisLabel: props.xLabel,
			yAxisLabel: props.yLabel,
			height: props.height,
			stackGroups: props.stackGroups,
			isAnimationActive: false
		});
	}
});
const LineChartCondensed$1 = defineComponent({
	name: "LineChart",
	props: z.object({
		labels: z.array(z.string()),
		series: z.array(SeriesSchema),
		variant: z.enum([
			"linear",
			"natural",
			"step"
		]).optional(),
		xLabel: z.string().optional(),
		yLabel: z.string().optional(),
		height: z.number().optional()
	}),
	description: "Lines over categories; use for trends and continuous data over time",
	component: ({ props }) => {
		if (!hasAllProps(props, "labels", "series")) return null;
		const data = buildChartData(props.labels, props.series);
		if (!data.length) return null;
		return React.createElement(LineChartCondensed, {
			data,
			categoryKey: "category",
			variant: props.variant,
			xAxisLabel: props.xLabel,
			yAxisLabel: props.yLabel,
			height: props.height,
			isAnimationActive: false
		});
	}
});
//#endregion
//#region src/genui-lib/TagBlock/index.tsx
const TagBlock$1 = defineComponent({
	name: "TagBlock",
	props: z.object({
		tags: z.array(z.string()),
		size: z.enum([
			"sm",
			"md",
			"lg"
		]).optional()
	}),
	description: "tags is an array of strings; optional size sm | md | lg",
	component: ({ props }) => {
		const tags = asArray(props.tags);
		const size = props.size;
		return /* @__PURE__ */ jsx(TagBlock, { children: tags.map((tag, i) => /* @__PURE__ */ jsx(Tag, {
			text: tag,
			size
		}, i)) });
	}
});
//#endregion
//#region src/genui-lib/CompositeCardBlock/schema.ts
const CompositeCardBodyItemSchema = z.union([
	Text.ref,
	BoldText.ref,
	MetricIndicatorInline$1.ref,
	IconText$1.ref,
	Image$1.ref,
	AreaChartCondensed$1.ref,
	BarChartCondensed$1.ref,
	LineChartCondensed$1.ref,
	ListBlock$1.ref,
	TagBlock$1.ref,
	EntityList$1.ref
]);
const CompositeCardFooterSchema = z.object({
	price: z.union([BoldText.ref, MetricIndicatorWithStrikethrough$1.ref]).optional(),
	button: z.optional(Button$1.ref)
});
const CompositeCardItem = defineComponent({
	name: "CompositeCardItem",
	props: z.object({
		id: z.string().optional(),
		header: z.union([
			IconText$1.ref,
			ImageText$1.ref,
			ImageTextLarge$1.ref,
			Text.ref,
			Image$1.ref
		]).optional(),
		body: z.array(CompositeCardBodyItemSchema).default([]),
		footer: CompositeCardFooterSchema.optional()
	}),
	description: "A single card inside a CompositeCardBlock: an optional header (icon/image/text), a stack of body elements (text, metrics, charts, lists, tags), and an optional price/button footer.",
	component: () => null
});
const CompositeCardBlockSchema = z.object({
	items: z.array(CompositeCardItem.ref).min(2),
	layout: z.enum(["grid", "carousel"]).default("grid"),
	responsive: z.boolean().default(true),
	action: actionPropSchema.optional(),
	gap: z.union([z.number(), z.string()]).optional()
});
//#endregion
//#region src/genui-lib/CompositeCardBlock/index.tsx
const COMPOSITE_CARD_CHART_HEIGHT = 180;
function isElementOf(node, typeNames) {
	return typeof node === "object" && node !== null && node.type === "element" && typeNames.includes(node.typeName ?? "");
}
function withProps(node, overrides) {
	return {
		...node,
		props: {
			...node.props,
			...overrides
		}
	};
}
/** Composite cards keep text size, metric size and chart height visually consistent. */
function renderCompositeCardNode(node, renderNode, key, location) {
	let value = node;
	if (location === "body" && isElementOf(node, [Text.name, BoldText.name])) value = withProps(node, { size: "xs" });
	else if (isElementOf(node, [
		AreaChartCondensed$1.name,
		BarChartCondensed$1.name,
		LineChartCondensed$1.name
	])) value = withProps(node, { height: COMPOSITE_CARD_CHART_HEIGHT });
	else if (isElementOf(node, [ListBlock$1.name])) value = withProps(node, { size: "small" });
	else if (isElementOf(node, [EntityList$1.name])) value = withProps(node, {
		size: "small",
		header: void 0,
		footer: void 0
	});
	else if (isElementOf(node, [TagBlock$1.name])) value = withProps(node, { size: "sm" });
	else if (isElementOf(node, [Button$1.name])) value = withProps(node, { size: "small" });
	else if (location === "body" && isElementOf(node, [MetricIndicatorInline$1.name, MetricIndicatorWithStrikethrough$1.name])) value = node;
	return /* @__PURE__ */ jsx(Fragment, { children: renderNode(value) }, key);
}
function getCompositeHeaderText(item) {
	const headerProps = item.props.header?.props;
	if (!headerProps) return {};
	const pick = (...keys) => {
		for (const key of keys) {
			const value = headerProps[key];
			if (typeof value === "string") return value;
		}
	};
	return {
		title: pick("title", "value"),
		subtitle: pick("subtitle", "subtext"),
		imageAlt: pick("alt")
	};
}
function CompositeCardBlockRenderer({ props, renderNode }) {
	const triggerAction = useTriggerAction();
	const formName = useFormName();
	const isStreaming = useIsStreaming();
	const items = props.items ?? [];
	const isClickable = Boolean(props.action) && !isStreaming;
	const handleItemClick = (index) => {
		const item = items[index];
		if (!item || !props.action || isStreaming) return;
		const { title, subtitle, imageAlt } = getCompositeHeaderText(item);
		const { id, body, footer } = item.props;
		const bodyItems = Array.isArray(body) ? body : [];
		const priceProps = footer?.price?.props;
		triggerAction(title || imageAlt || id || `Composite card ${index + 1}`, formName, withItemContext(props.action, {
			itemIndex: index,
			itemId: id,
			itemHeaderTitle: title,
			itemHeaderSubtitle: subtitle,
			itemHeaderAlt: imageAlt,
			itemBodyCount: bodyItems.length,
			itemFooterPrice: priceProps && "value" in priceProps ? priceProps["value"] : void 0,
			itemFooterButtonLabel: footer?.button?.props.label
		}));
	};
	return /* @__PURE__ */ jsx(CompositeCardBlock, {
		layout: props.layout ?? "grid",
		responsive: props.responsive !== false,
		gap: props.gap,
		clickable: isClickable,
		onItemClick: handleItemClick,
		items: items.map((item, index) => {
			const { id, header, body, footer } = item.props;
			const itemKey = id?.trim() ? `composite-card-${id.trim()}-${index}` : `composite-card-${index}`;
			const bodyItems = Array.isArray(body) ? body : [];
			return {
				id,
				header: header ? renderNode(header) : void 0,
				body: bodyItems.map((node, bodyIndex) => renderCompositeCardNode(node, renderNode, `${itemKey}-body-${bodyIndex}`, "body")),
				footer: footer ? {
					price: footer.price ? renderCompositeCardNode(footer.price, renderNode, `${itemKey}-footer-price`, "footer") : void 0,
					button: footer.button ? renderCompositeCardNode(footer.button, renderNode, `${itemKey}-footer-button`, "footer") : void 0
				} : void 0
			};
		})
	});
}
const CompositeCardBlock$1 = defineComponent({
	name: "CompositeCardBlock",
	props: CompositeCardBlockSchema,
	description: "A two-per-row grid or carousel of rich cards, each with an optional header, stacked body content (text, metrics, charts, lists, tags) and a price/button footer; an optional action makes every card clickable.",
	component: CompositeCardBlockRenderer
});
//#endregion
//#region src/genui-lib/cardTagUtils.tsx
/** Renders a `Tag` element ref (as used inside card blocks) at the small size. */
function renderCardTag(tag, key) {
	if (!tag) return null;
	const { text, variant, icon } = tag.props;
	return /* @__PURE__ */ jsx(Tag, {
		text,
		variant: variant ?? "neutral",
		size: "sm",
		icon: icon?.props?.name ? /* @__PURE__ */ jsx(IconWrapper, {
			name: icon.props.name,
			category: icon.props.category
		}) : void 0
	}, key);
}
//#endregion
//#region src/genui-lib/Tag/index.tsx
const Tag$1 = defineComponent({
	name: "Tag",
	props: z.object({
		text: z.string(),
		icon: z.optional(Icon.ref),
		size: z.enum([
			"sm",
			"md",
			"lg"
		]).optional(),
		variant: z.enum([
			"neutral",
			"info",
			"success",
			"warning",
			"danger"
		]).optional()
	}),
	description: "Styled tag/badge with optional Icon and variant",
	component: ({ props }) => {
		const icon = props["icon"];
		return /* @__PURE__ */ jsx(Tag, {
			text: props.text,
			icon: icon?.props?.name ? /* @__PURE__ */ jsx(IconWrapper, {
				name: icon.props.name,
				category: icon.props.category
			}) : void 0,
			size: props.size,
			variant: props.variant
		});
	}
});
//#endregion
//#region src/genui-lib/ContextCardBlock/schema.ts
const contextCardBgColorSchema = z.enum(["gray"]);
const ContextCardItem = defineComponent({
	name: "ContextCardItem",
	props: z.object({
		id: z.string().optional(),
		title: z.union([z.string(), Tag$1.ref]),
		body: z.string().optional(),
		bgColor: contextCardBgColorSchema.optional(),
		bgImageSrc: z.string().optional(),
		bgImageAlt: z.string().optional()
	}),
	description: "A single card inside a ContextCardBlock: a title (plain string or Tag), an optional markdown body, and an optional gray tint or background image.",
	component: () => null
});
const ContextCardBlockSchema = z.object({
	items: z.array(ContextCardItem.ref).min(2),
	layout: z.enum(["grid", "carousel"]).default("grid"),
	responsive: z.boolean().default(true),
	action: actionPropSchema.optional(),
	gap: z.union([z.number(), z.string()]).optional()
});
//#endregion
//#region src/genui-lib/ContextCardBlock/index.tsx
function getContextTitleText(item) {
	const { title } = item.props;
	if (!title) return "";
	return typeof title === "string" ? title : title.props?.text ?? "";
}
function ContextCardBlockRenderer({ props }) {
	const triggerAction = useTriggerAction();
	const formName = useFormName();
	const isStreaming = useIsStreaming();
	const items = props.items ?? [];
	const isClickable = Boolean(props.action) && !isStreaming;
	const handleItemClick = (index) => {
		const item = items[index];
		if (!item || !props.action || isStreaming) return;
		const { id, body, bgColor, bgImageSrc, bgImageAlt } = item.props;
		triggerAction(getContextTitleText(item) || id || `Context card ${index + 1}`, formName, withItemContext(props.action, {
			itemIndex: index,
			itemId: id,
			itemTitle: getContextTitleText(item),
			itemBody: body,
			itemBgColor: bgColor,
			itemBgImageSrc: bgImageSrc,
			itemBgImageAlt: bgImageAlt
		}));
	};
	return /* @__PURE__ */ jsx(ContextCardBlock, {
		layout: props.layout ?? "grid",
		responsive: props.responsive !== false,
		gap: props.gap,
		clickable: isClickable,
		onItemClick: handleItemClick,
		items: items.map((item, index) => {
			const { id, title, body, bgColor, bgImageSrc, bgImageAlt } = item.props;
			return {
				id,
				title: typeof title === "string" ? title : renderCardTag(title, `context-card-tag-${index}`),
				body,
				bgColor,
				bgImageSrc,
				bgImageAlt
			};
		})
	});
}
const ContextCardBlock$1 = defineComponent({
	name: "ContextCardBlock",
	props: ContextCardBlockSchema,
	description: "A grid or carousel of compact tinted context cards (title or tag plus a short bold body); an optional action makes every card clickable.",
	component: ContextCardBlockRenderer
});
const OverviewCardItem = defineComponent({
	name: "OverviewCardItem",
	props: z.object({
		id: z.string().optional(),
		top: z.union([
			IconText$1.ref,
			ImageText$1.ref,
			Text.ref
		]),
		bottom: z.optional(MetricIndicatorInline$1.ref)
	}),
	description: "One overview card: a heading slot at the top (IconText, ImageText or Text) and an optional MetricIndicatorInline at the bottom.",
	component: () => null
});
const OverviewCardBlockSchema = z.object({
	items: z.array(OverviewCardItem.ref).min(2),
	layout: z.enum(["grid", "carousel"]).default("grid"),
	responsive: z.boolean().default(true),
	action: actionPropSchema.optional(),
	gap: z.union([z.number(), z.string()]).optional()
});
//#endregion
//#region src/genui-lib/OverviewCardBlock/index.tsx
function getStringProp$1(node, key) {
	const value = (typeof node === "object" && node !== null && "props" in node ? node.props : void 0)?.[key];
	return typeof value === "string" ? value : void 0;
}
function getOverviewTitle(item) {
	return getStringProp$1(item.props.top, "title") ?? getStringProp$1(item.props.top, "value");
}
function OverviewCardBlockRenderer({ props, renderNode }) {
	const triggerAction = useTriggerAction();
	const formName = useFormName();
	const isStreaming = useIsStreaming();
	const items = props.items ?? [];
	const isClickable = Boolean(props.action) && !isStreaming;
	const handleItemClick = (item, index) => {
		if (!props.action || isStreaming) return;
		const { id, top, bottom } = item.props;
		const title = getOverviewTitle(item);
		triggerAction(title ?? id ?? `Overview card ${index + 1}`, formName, withItemContext(props.action, {
			itemIndex: index,
			itemId: id,
			itemTitle: title,
			itemSubtitle: getStringProp$1(top, "subtitle") ?? getStringProp$1(top, "subtext"),
			itemMetricValue: bottom?.props.value
		}));
	};
	return /* @__PURE__ */ jsx(OverviewCardBlock, {
		layout: props.layout ?? "grid",
		responsive: props.responsive !== false,
		gap: props.gap,
		clickable: isClickable,
		onItemClick: isClickable ? (_item, index) => {
			const item = items[index];
			if (item) handleItemClick(item, index);
		} : void 0,
		items: items.map((item) => {
			const { id, top, bottom } = item.props;
			return {
				id,
				top: top ? renderNode(top) : void 0,
				bottom: bottom ? {
					value: bottom.props.value,
					subtext: bottom.props.subtext,
					trend: bottom.props.trend
				} : void 0
			};
		})
	});
}
const OverviewCardBlock$1 = defineComponent({
	name: "OverviewCardBlock",
	props: OverviewCardBlockSchema,
	description: "A grid or horizontal carousel of compact overview cards, each with a heading (icon/image/text) on top and an inline metric below; optionally clickable with a shared action.",
	component: OverviewCardBlockRenderer
});
const SnippetCardItem = defineComponent({
	name: "SnippetCardItem",
	props: z.object({
		id: z.string().optional(),
		lhs: z.union([IconText$1.ref, ImageText$1.ref]),
		rhs: z.union([Text.ref, BoldText.ref]).optional()
	}),
	description: "One row-style snippet card: a label on the left (IconText or ImageText) and an optional value on the right (Text or BoldText).",
	component: () => null
});
const SnippetCardBlockSchema = z.object({
	items: z.array(SnippetCardItem.ref).min(2),
	layout: z.enum(["grid"]).default("grid"),
	responsive: z.boolean().default(true),
	action: actionPropSchema.optional(),
	gap: z.union([z.number(), z.string()]).optional()
});
//#endregion
//#region src/genui-lib/SnippetCardBlock/index.tsx
function getStringProp(node, key) {
	const value = (typeof node === "object" && node !== null && "props" in node ? node.props : void 0)?.[key];
	return typeof value === "string" ? value : void 0;
}
function SnippetCardBlockRenderer({ props, renderNode }) {
	const triggerAction = useTriggerAction();
	const formName = useFormName();
	const isStreaming = useIsStreaming();
	const items = props.items ?? [];
	const isClickable = Boolean(props.action) && !isStreaming;
	const handleItemClick = (item, index) => {
		if (!props.action || isStreaming) return;
		const { id, lhs, rhs } = item.props;
		triggerAction(getStringProp(lhs, "title") ?? id ?? `Snippet card ${index + 1}`, formName, withItemContext(props.action, {
			itemIndex: index,
			itemId: id,
			itemTitle: getStringProp(lhs, "title"),
			itemSubtitle: getStringProp(lhs, "subtitle"),
			itemValue: getStringProp(rhs, "value")
		}));
	};
	return /* @__PURE__ */ jsx(SnippetCardBlock, {
		responsive: props.responsive !== false,
		gap: props.gap,
		clickable: isClickable,
		onItemClick: isClickable ? (_item, index) => {
			const item = items[index];
			if (item) handleItemClick(item, index);
		} : void 0,
		items: items.map((item) => {
			const { id, lhs, rhs } = item.props;
			return {
				id,
				lhs: renderNode(lhs),
				rhs: rhs ? renderNode({
					...rhs,
					props: {
						...rhs.props,
						size: "xs"
					}
				}) : void 0,
				lhsTooltip: {
					heading: getStringProp(lhs, "title"),
					content: getStringProp(lhs, "subtitle")
				},
				rhsTooltip: {
					heading: getStringProp(rhs, "value"),
					content: getStringProp(rhs, "subtext")
				}
			};
		})
	});
}
const SnippetCardBlock$1 = defineComponent({
	name: "SnippetCardBlock",
	props: SnippetCardBlockSchema,
	description: "A responsive grid of compact label/value cards (2 per row) for showing several short facts side by side; optionally clickable with a shared action.",
	component: SnippetCardBlockRenderer
});
const VisualCardItem = defineComponent({
	name: "VisualCardItem",
	props: z.object({
		body: BoldText.ref,
		id: z.string().optional(),
		bgImageSrc: z.string().optional(),
		tag: z.optional(Tag$1.ref),
		bgImageAlt: z.string().optional()
	}),
	description: "A single photo-first card inside a VisualCardBlock: a BoldText body panel, an optional Tag, and a background image (bgImageSrc must be a real URL; bgImageAlt is its alt text).",
	component: () => null
});
const VisualCardBlockSchema = z.object({
	items: z.array(VisualCardItem.ref).min(2),
	layout: z.enum(["grid", "carousel"]).default("grid"),
	responsive: z.boolean().default(true),
	action: actionPropSchema.optional(),
	gap: z.union([z.number(), z.string()]).optional()
});
//#endregion
//#region src/genui-lib/VisualCardBlock/index.tsx
function VisualCardBlockRenderer({ props, renderNode }) {
	const triggerAction = useTriggerAction();
	const formName = useFormName();
	const isStreaming = useIsStreaming();
	const items = props.items ?? [];
	const isClickable = Boolean(props.action) && !isStreaming;
	const handleItemClick = (index) => {
		const item = items[index];
		if (!item || !props.action || isStreaming) return;
		const { id, body, tag, bgImageSrc, bgImageAlt } = item.props;
		const bodyValue = body?.props?.value;
		const tagText = tag?.props?.text;
		triggerAction(bodyValue || tagText || id || `Visual card ${index + 1}`, formName, withItemContext(props.action, {
			itemIndex: index,
			itemId: id,
			itemTag: tagText,
			itemBody: bodyValue,
			itemBodySubtext: body?.props?.subtext,
			itemBgImageSrc: bgImageSrc,
			itemBgImageAlt: bgImageAlt
		}));
	};
	return /* @__PURE__ */ jsx(VisualCardBlock, {
		layout: props.layout ?? "grid",
		responsive: props.responsive !== false,
		gap: props.gap,
		clickable: isClickable,
		onItemClick: handleItemClick,
		items: items.map((item, index) => {
			const { id, body, tag, bgImageSrc, bgImageAlt } = item.props;
			return {
				id,
				tag: renderCardTag(tag, `visual-card-tag-${index}`),
				body: body ? renderNode(body) : null,
				bgImageSrc,
				bgImageAlt
			};
		})
	});
}
const VisualCardBlock$1 = defineComponent({
	name: "VisualCardBlock",
	props: VisualCardBlockSchema,
	description: "A grid or carousel of photo-first cards: a full-bleed background image with a tag on top and a bold text panel at the bottom; an optional action makes every card clickable.",
	component: VisualCardBlockRenderer
});
//#endregion
//#region src/genui-lib/Callout/index.tsx
const Callout$1 = defineComponent({
	name: "Callout",
	props: z.object({
		variant: z.enum([
			"info",
			"warning",
			"error",
			"success",
			"neutral"
		]),
		title: z.string(),
		description: z.string(),
		visible: reactive(z.boolean().optional())
	}),
	description: "Callout banner. Optional visible is a reactive $boolean — auto-dismisses after 3s by setting $visible to false.",
	component: ({ props }) => {
		const field = useStateField("visible", props.visible);
		const hasVisibleBinding = field.isReactive;
		const isVisible = hasVisibleBinding ? field.value === true || field.value === "true" : true;
		React.useEffect(() => {
			if (!hasVisibleBinding || !isVisible) return;
			const timer = setTimeout(() => {
				field.setValue(false);
			}, 3e3);
			return () => clearTimeout(timer);
		}, [
			hasVisibleBinding,
			isVisible,
			field
		]);
		if (!isVisible) return null;
		return /* @__PURE__ */ jsx(Callout, {
			variant: {
				info: "info",
				warning: "warning",
				success: "success",
				error: "warning",
				neutral: "neutral"
			}[props.variant] || "info",
			title: props.title,
			description: /* @__PURE__ */ jsx(MarkDownRenderer, { textMarkdown: props.description }),
			duration: hasVisibleBinding ? 3e3 : void 0
		});
	}
});
//#endregion
//#region src/genui-lib/CardHeader/index.tsx
const CardHeader$1 = defineComponent({
	name: "CardHeader",
	props: z.object({
		title: z.string().optional(),
		subtitle: z.string().optional()
	}),
	description: "Header with optional title and subtitle",
	component: ({ props }) => /* @__PURE__ */ jsx(CardHeader, {
		title: props.title,
		subtitle: props.subtitle
	})
});
//#endregion
//#region src/genui-lib/CodeBlock/index.tsx
const CodeBlock$1 = defineComponent({
	name: "CodeBlock",
	props: z.object({
		language: z.string(),
		codeString: z.string()
	}),
	description: "Syntax-highlighted code block",
	component: ({ props }) => /* @__PURE__ */ jsx(CodeBlock, {
		language: props.language,
		codeString: props.codeString
	})
});
//#endregion
//#region src/genui-lib/ImageBlock/index.tsx
const ImageBlock$1 = defineComponent({
	name: "ImageBlock",
	props: z.object({
		src: z.string(),
		alt: z.string().optional()
	}),
	description: "Image block with loading state",
	component: ({ props }) => /* @__PURE__ */ jsx(ImageBlock, {
		src: props.src,
		alt: props.alt
	})
});
//#endregion
//#region src/genui-lib/ImageGallery/schema.ts
const ImageItemSchema = z.object({
	src: z.string(),
	alt: z.string().optional(),
	details: z.string().optional()
});
//#endregion
//#region src/genui-lib/ImageGallery/index.tsx
const ImageGallery$1 = defineComponent({
	name: "ImageGallery",
	props: z.object({ images: z.array(ImageItemSchema) }),
	description: "Gallery grid of images with modal preview",
	component: ({ props }) => {
		const images = Array.isArray(props.images) ? props.images : [];
		if (!images.length) return null;
		return /* @__PURE__ */ jsx(ImageGallery, { images });
	}
});
//#endregion
//#region src/genui-lib/MarkDownRenderer/index.tsx
const MarkDownRenderer$1 = defineComponent({
	name: "MarkDownRenderer",
	props: z.object({
		textMarkdown: z.string(),
		variant: z.enum([
			"clear",
			"card",
			"sunk"
		]).optional()
	}),
	description: "Renders markdown text with optional container variant",
	component: ({ props }) => /* @__PURE__ */ jsx(MarkDownRenderer, {
		textMarkdown: props.textMarkdown,
		variant: props.variant
	})
});
//#endregion
//#region src/genui-lib/Separator/index.tsx
const Separator$1 = defineComponent({
	name: "Separator",
	props: z.object({
		orientation: z.enum(["horizontal", "vertical"]).optional(),
		decorative: z.boolean().optional()
	}),
	description: "Visual divider between content sections",
	component: ({ props }) => /* @__PURE__ */ jsx(Separator, {
		orientation: props.orientation,
		decorative: props.decorative
	})
});
//#endregion
//#region src/genui-lib/TextCallout/index.tsx
const TextCallout$1 = defineComponent({
	name: "TextCallout",
	props: z.object({
		variant: z.enum([
			"neutral",
			"info",
			"warning",
			"success",
			"danger"
		]).optional(),
		title: z.string().optional(),
		description: z.string().optional()
	}),
	description: "Text callout with variant, title, and description",
	component: ({ props }) => /* @__PURE__ */ jsx(TextCallout, {
		variant: props.variant,
		title: props.title,
		description: props.description
	})
});
//#endregion
//#region src/genui-lib/TextContent/schema.ts
const TextContentSchema = z.object({
	text: z.string(),
	size: z.enum([
		"small",
		"default",
		"large",
		"small-heavy",
		"large-heavy"
	]).optional()
});
//#endregion
//#region src/genui-lib/TextContent/index.tsx
const BODY_SIZE_VARS = {
	small: "--openui-text-body-sm",
	default: "--openui-text-body-default",
	large: "--openui-text-body-lg",
	"small-heavy": "--openui-text-body-sm-heavy",
	"large-heavy": "--openui-text-body-lg-heavy"
};
const TextContent$1 = defineComponent({
	name: "TextContent",
	props: TextContentSchema,
	description: "Text block. Supports markdown. Optional size: \"small\" | \"default\" | \"large\" | \"small-heavy\" | \"large-heavy\".",
	component: ({ props }) => {
		const size = props.size ?? "default";
		const varName = BODY_SIZE_VARS[size] ?? BODY_SIZE_VARS["default"];
		return /* @__PURE__ */ jsx("div", {
			style: size === "default" ? void 0 : {
				"--openui-text-body-default": `var(${varName})`,
				"--openui-text-body-default-letter-spacing": `var(${varName}-letter-spacing)`
			},
			children: /* @__PURE__ */ jsx(TextContentWrapper, { textMarkdown: props.text == null ? "" : String(props.text) })
		});
	}
});
//#endregion
//#region src/genui-lib/Table/schema.ts
const ColSchema = z.object({
	/** Column header label */
	label: z.string(),
	/** Column data — array of values or components (one per row). Use array pluck for text, Each() for styled cells like Tag. */
	data: z.any(),
	/** Optional display type hint */
	type: z.enum([
		"string",
		"number",
		"action"
	]).optional()
});
//#endregion
//#region src/genui-lib/Table/index.tsx
const DEFAULT_PAGE_SIZE = 10;
const Col = defineComponent({
	name: "Col",
	props: ColSchema,
	description: "Column definition — holds label + data array",
	component: () => null
});
const Table$1 = defineComponent({
	name: "Table",
	props: z.object({ columns: z.array(Col.ref) }),
	description: "Data table — column-oriented. Each Col holds its own data array.",
	component: ({ props, renderNode }) => {
		const isQueryLoading = useIsQueryLoading();
		const effectivePageSize = DEFAULT_PAGE_SIZE;
		const [currentPage, setCurrentPage] = React.useState(0);
		const columns = props.columns ?? [];
		const colDefs = columns.filter((c) => c != null && c.props).map((c) => ({
			label: c.props?.label ?? "",
			data: asArray(c.props?.data ?? [])
		}));
		const rowCount = colDefs.length > 0 ? Math.max(...colDefs.map((c) => c.data.length), 0) : 0;
		if (isQueryLoading && rowCount === 0) return /* @__PURE__ */ jsx(TableSkeleton, {
			rows: 5,
			columns: Math.max(colDefs.length || columns.length, 3)
		});
		if (!colDefs.length) return null;
		const totalPages = Math.ceil(rowCount / effectivePageSize);
		const safePage = Math.min(currentPage, Math.max(0, totalPages - 1));
		const startRow = safePage * effectivePageSize;
		const visibleRowCount = Math.min(startRow + effectivePageSize, rowCount) - startRow;
		return /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs(ScrollableTable, { children: [/* @__PURE__ */ jsx(TableHeader, { children: /* @__PURE__ */ jsx(TableRow, { children: colDefs.map((c, i) => /* @__PURE__ */ jsx(TableHead, { children: c.label }, i)) }) }), /* @__PURE__ */ jsx(TableBody, { children: Array.from({ length: visibleRowCount }, (_, i) => {
			const ri = startRow + i;
			return /* @__PURE__ */ jsx(TableRow, { children: colDefs.map((col, ci) => {
				const cell = col.data[ri];
				return /* @__PURE__ */ jsx(TableCell, { children: typeof cell === "object" && cell !== null ? renderNode(cell) : String(cell ?? "") }, ci);
			}) }, ri);
		}) })] }), totalPages > 1 && /* @__PURE__ */ jsxs("div", {
			style: {
				display: "flex",
				alignItems: "center",
				justifyContent: "flex-end",
				gap: "8px",
				paddingTop: "8px"
			},
			children: [
				/* @__PURE__ */ jsx(IconButton, {
					"aria-label": "Previous page",
					size: "small",
					variant: "secondary",
					icon: /* @__PURE__ */ jsx(ChevronLeft, { size: 16 }),
					disabled: safePage === 0,
					onClick: () => setCurrentPage((p) => Math.max(0, p - 1))
				}),
				/* @__PURE__ */ jsxs("span", {
					style: {
						fontSize: "13px",
						color: "#6b7280"
					},
					children: [
						safePage + 1,
						" / ",
						totalPages
					]
				}),
				/* @__PURE__ */ jsx(IconButton, {
					"aria-label": "Next page",
					size: "small",
					variant: "secondary",
					icon: /* @__PURE__ */ jsx(ChevronRight, { size: 16 }),
					disabled: safePage >= totalPages - 1,
					onClick: () => setCurrentPage((p) => Math.min(totalPages - 1, p + 1))
				})
			]
		})] });
	}
});
//#endregion
//#region src/genui-lib/Buttons/schema.ts
const ButtonsSchema = z.object({
	buttons: z.array(Button$1.ref),
	direction: z.enum(["row", "column"]).optional()
});
//#endregion
//#region src/genui-lib/Buttons/index.tsx
const directionToVariant = {
	row: "horizontal",
	column: "vertical"
};
const Buttons$1 = defineComponent({
	name: "Buttons",
	props: ButtonsSchema,
	description: "Group of Button components. direction: \"row\" (default) | \"column\".",
	component: ({ props, renderNode }) => /* @__PURE__ */ jsx(Buttons, {
		variant: directionToVariant[props.direction] ?? "horizontal",
		children: renderNode(props.buttons)
	})
});
//#endregion
//#region src/genui-lib/CheckBoxGroup/schema.ts
const CheckBoxItemSchema = z.object({
	label: z.string(),
	description: z.string(),
	name: z.string(),
	defaultChecked: z.boolean().optional()
});
function createCheckBoxGroupSchema(CheckBoxItem) {
	return z.object({
		name: z.string(),
		items: z.array(CheckBoxItem.ref),
		rules: rulesSchema,
		value: reactive(z.record(z.string(), z.boolean()).optional())
	});
}
//#endregion
//#region src/genui-lib/CheckBoxGroup/index.tsx
const CheckBoxItem$1 = defineComponent({
	name: "CheckBoxItem",
	props: CheckBoxItemSchema,
	description: "",
	component: () => null
});
const CheckBoxGroup$1 = defineComponent({
	name: "CheckBoxGroup",
	props: createCheckBoxGroupSchema(CheckBoxItem$1),
	description: "",
	component: ({ props }) => {
		const isStreaming = useIsStreaming();
		const formValidation = useFormValidation();
		const field = useStateField(props.name, props.value);
		const rules = React.useMemo(() => parseStructuredRules(props.rules), [props.rules]);
		const hasRules = rules.length > 0;
		const items = props.items ?? [];
		const getAggregate = React.useCallback(() => {
			const stored = field.value;
			const result = {};
			for (const item of items) result[item.props.name] = stored?.[item.props.name] ?? item.props.defaultChecked ?? false;
			return result;
		}, [field.value, items]);
		React.useEffect(() => {
			if (!isStreaming && hasRules && formValidation) {
				formValidation.registerField(field.name, rules, () => field.value);
				return () => formValidation.unregisterField(field.name);
			}
		}, [
			field.name,
			field.value,
			formValidation,
			hasRules,
			isStreaming,
			rules
		]);
		if (!items.length) return null;
		const aggregate = getAggregate();
		return /* @__PURE__ */ jsx(CheckBoxGroup, { children: items.map((item, i) => /* @__PURE__ */ jsx(CheckBoxItem, {
			name: item.props.name,
			label: item.props.label,
			description: item.props.description || "",
			checked: aggregate[item.props.name] ?? item.props.defaultChecked ?? false,
			onChange: (val) => {
				const newAggregate = {
					...getAggregate(),
					[item.props.name]: val
				};
				field.setValue(newAggregate);
				if (hasRules) formValidation?.validateField(field.name, newAggregate, rules);
			},
			disabled: isStreaming
		}, i)) });
	}
});
//#endregion
//#region src/genui-lib/DatePicker/index.tsx
const DatePicker$1 = defineComponent({
	name: "DatePicker",
	props: z.object({
		name: z.string(),
		mode: z.enum(["single", "range"]).optional(),
		rules: rulesSchema,
		value: reactive(z.unknown().optional())
	}),
	description: "",
	component: ({ props }) => {
		const isStreaming = useIsStreaming();
		const formValidation = useFormValidation();
		const field = useStateField(props.name, props.value);
		const mode = props.mode || "single";
		const rules = React.useMemo(() => parseStructuredRules(props.rules), [props.rules]);
		const hasRules = rules.length > 0;
		React.useEffect(() => {
			if (!isStreaming && hasRules && formValidation) {
				formValidation.registerField(field.name, rules, () => field.value);
				return () => formValidation.unregisterField(field.name);
			}
		}, [
			field.name,
			field.value,
			formValidation,
			hasRules,
			isStreaming,
			rules
		]);
		const handleChange = (val) => {
			field.setValue(val);
			if (hasRules) formValidation?.validateField(field.name, val, rules);
		};
		if (mode === "range") return /* @__PURE__ */ jsx(DatePicker, {
			mode: "range",
			selectedRangeDates: field.value,
			setSelectedRangeDates: handleChange
		});
		return /* @__PURE__ */ jsx(DatePicker, {
			mode: "single",
			selectedSingleDate: field.value,
			setSelectedSingleDate: handleChange
		});
	}
});
//#endregion
//#region src/genui-lib/Input/index.tsx
const Input$1 = defineComponent({
	name: "Input",
	props: z.object({
		name: z.string(),
		placeholder: z.string().optional(),
		type: z.enum([
			"text",
			"email",
			"password",
			"number",
			"url"
		]).optional(),
		rules: rulesSchema,
		value: reactive(z.string().optional())
	}),
	description: "",
	component: ({ props }) => {
		const isStreaming = useIsStreaming();
		const formValidation = useFormValidation();
		const field = useStateField(props.name, props.value);
		const rules = React.useMemo(() => parseStructuredRules(props.rules), [props.rules]);
		const hasRules = rules.length > 0;
		React.useEffect(() => {
			if (!isStreaming && hasRules && formValidation) {
				formValidation.registerField(field.name, rules, () => field.value);
				return () => formValidation.unregisterField(field.name);
			}
		}, [
			field.name,
			field.value,
			formValidation,
			hasRules,
			isStreaming,
			rules
		]);
		return /* @__PURE__ */ jsx(Input, {
			id: field.name,
			name: field.name,
			placeholder: props.placeholder || "",
			type: props.type || "text",
			value: field.value ?? "",
			onFocus: () => formValidation?.clearFieldError(field.name),
			onChange: (e) => {
				const val = e.target.value;
				field.setValue(val);
				if (hasRules) formValidation?.clearFieldError(field.name);
			},
			onBlur: (e) => {
				if (hasRules) formValidation?.validateField(field.name, e.target.value, rules);
			},
			disabled: isStreaming
		});
	}
});
//#endregion
//#region src/genui-lib/RadioGroup/index.tsx
const RadioItem$1 = defineComponent({
	name: "RadioItem",
	props: z.object({
		label: z.string(),
		description: z.string(),
		value: z.string()
	}),
	description: "",
	component: () => null
});
const RadioGroup$1 = defineComponent({
	name: "RadioGroup",
	props: z.object({
		name: z.string(),
		items: z.array(RadioItem$1.ref),
		defaultValue: z.string().optional(),
		rules: rulesSchema,
		value: reactive(z.string().optional())
	}),
	description: "",
	component: ({ props }) => {
		const isStreaming = useIsStreaming();
		const formValidation = useFormValidation();
		const field = useStateField(props.name, props.value);
		const rules = React.useMemo(() => parseStructuredRules(props.rules), [props.rules]);
		const hasRules = rules.length > 0;
		const items = props.items ?? [];
		const value = field.value ?? props.defaultValue;
		React.useEffect(() => {
			if (!isStreaming && hasRules && formValidation) {
				formValidation.registerField(field.name, rules, () => field.value);
				return () => formValidation.unregisterField(field.name);
			}
		}, [
			field.name,
			field.value,
			formValidation,
			hasRules,
			isStreaming,
			rules
		]);
		if (!items.length) return null;
		return /* @__PURE__ */ jsx(RadioGroup, {
			name: field.name,
			value: value ?? "",
			onValueChange: (val) => {
				field.setValue(val);
				if (hasRules) formValidation?.validateField(field.name, val, rules);
			},
			disabled: isStreaming,
			children: items.map((item, i) => /* @__PURE__ */ jsx(RadioItem, {
				value: item.props.value,
				label: item.props.label,
				description: item.props.description || ""
			}, i))
		});
	}
});
//#endregion
//#region src/genui-lib/Select/schema.ts
const SelectItemSchema = z.object({
	value: z.string(),
	label: z.string()
});
function createSelectSchema(SelectItem) {
	return z.object({
		name: z.string(),
		items: z.array(SelectItem.ref),
		placeholder: z.string().optional(),
		rules: rulesSchema,
		value: reactive(z.string().optional()),
		size: z.enum([
			"small",
			"medium",
			"large"
		]).optional()
	});
}
//#endregion
//#region src/genui-lib/Select/index.tsx
const SelectItem$1 = defineComponent({
	name: "SelectItem",
	props: SelectItemSchema,
	description: "Option for Select",
	component: () => null
});
const Select$1 = defineComponent({
	name: "Select",
	props: createSelectSchema(SelectItem$1),
	description: "",
	component: ({ props }) => {
		const isStreaming = useIsStreaming();
		const formValidation = useFormValidation();
		const field = useStateField(props.name, props.value);
		const rules = React.useMemo(() => parseStructuredRules(props.rules), [props.rules]);
		const hasRules = rules.length > 0;
		const items = (props.items ?? []).filter((item) => item?.props?.value);
		const value = field.value ?? "";
		const handleChange = React.useCallback((val) => {
			field.setValue(val);
			if (hasRules) formValidation?.validateField(field.name, val, rules);
		}, [
			field,
			formValidation,
			hasRules,
			rules
		]);
		React.useEffect(() => {
			if (!isStreaming && hasRules && formValidation) {
				formValidation.registerField(field.name, rules, () => field.value);
				return () => formValidation.unregisterField(field.name);
			}
		}, [
			field.name,
			field.value,
			formValidation,
			hasRules,
			isStreaming,
			rules
		]);
		return /* @__PURE__ */ jsxs(Select, {
			name: field.name,
			value,
			onValueChange: handleChange,
			disabled: isStreaming,
			size: {
				small: "sm",
				medium: "md",
				large: "lg"
			}[props.size] ?? "md",
			children: [/* @__PURE__ */ jsx(SelectTrigger, { children: /* @__PURE__ */ jsx(SelectValue, { placeholder: props.placeholder || "Select..." }) }), /* @__PURE__ */ jsx(SelectContent, { children: items.map((item, i) => /* @__PURE__ */ jsx(SelectItem, {
				value: item.props.value,
				children: item.props.label || item.props.value
			}, i)) })]
		});
	}
});
//#endregion
//#region src/genui-lib/Slider/schema.ts
const SliderSchema = z.object({
	name: z.string(),
	variant: z.enum(["continuous", "discrete"]),
	min: z.number(),
	max: z.number(),
	step: z.number().optional(),
	defaultValue: z.array(z.number()).optional(),
	label: z.string().optional(),
	rules: rulesSchema,
	value: reactive(z.array(z.number()).optional())
});
//#endregion
//#region src/genui-lib/Slider/index.tsx
const valueToValidate = (vals, rules) => vals?.find((v) => validate(v, rules) !== void 0) ?? vals?.[0];
const Slider$1 = defineComponent({
	name: "Slider",
	props: SliderSchema,
	description: "Numeric slider input; supports continuous and discrete (stepped) variants",
	component: ({ props }) => {
		const isStreaming = useIsStreaming();
		const formValidation = useFormValidation();
		const field = useStateField(props.name, props.value);
		const rules = React.useMemo(() => parseStructuredRules(props.rules), [props.rules]);
		const hasRules = rules.length > 0;
		const value = field.value ?? props.defaultValue;
		React.useEffect(() => {
			if (!isStreaming && hasRules && formValidation) {
				formValidation.registerField(field.name, rules, () => valueToValidate(field.value, rules));
				return () => formValidation.unregisterField(field.name);
			}
		}, [
			field.name,
			field.value,
			formValidation,
			hasRules,
			isStreaming,
			rules
		]);
		return /* @__PURE__ */ jsx(SliderBlock, {
			label: props.label || field.name,
			name: field.name,
			variant: props.variant || "continuous",
			min: props.min,
			max: props.max,
			step: props.step,
			defaultValue: value != null ? value : void 0,
			onValueCommit: (vals) => {
				field.setValue(vals);
				if (hasRules) formValidation?.validateField(field.name, valueToValidate(vals, rules), rules);
			},
			disabled: isStreaming,
			isStreaming
		});
	}
});
//#endregion
//#region src/genui-lib/TextArea/index.tsx
const TextArea$1 = defineComponent({
	name: "TextArea",
	props: z.object({
		name: z.string(),
		placeholder: z.string().optional(),
		rows: z.number().optional(),
		rules: rulesSchema,
		value: reactive(z.string().optional())
	}),
	description: "",
	component: ({ props }) => {
		const isStreaming = useIsStreaming();
		const formValidation = useFormValidation();
		const field = useStateField(props.name, props.value);
		const rules = React.useMemo(() => parseStructuredRules(props.rules), [props.rules]);
		const hasRules = rules.length > 0;
		React.useEffect(() => {
			if (!isStreaming && hasRules && formValidation) {
				formValidation.registerField(field.name, rules, () => field.value);
				return () => formValidation.unregisterField(field.name);
			}
		}, [
			field.name,
			field.value,
			formValidation,
			hasRules,
			isStreaming,
			rules
		]);
		return /* @__PURE__ */ jsx(TextArea, {
			name: field.name,
			placeholder: props.placeholder || "",
			rows: props.rows || 3,
			value: field.value ?? "",
			onFocus: () => formValidation?.clearFieldError(field.name),
			onChange: (e) => {
				const val = e.target.value;
				field.setValue(val);
				if (hasRules) formValidation?.clearFieldError(field.name);
			},
			onBlur: (e) => {
				if (hasRules) formValidation?.validateField(field.name, e.target.value, rules);
			},
			disabled: isStreaming
		});
	}
});
//#endregion
//#region src/genui-lib/FormControl/schema.ts
const FormControlSchema = z.object({
	label: z.string(),
	input: z.union([
		Input$1.ref,
		TextArea$1.ref,
		Select$1.ref,
		DatePicker$1.ref,
		Slider$1.ref,
		CheckBoxGroup$1.ref,
		RadioGroup$1.ref,
		Chips$1.ref,
		OptionCards$1.ref
	]),
	hint: z.string().optional()
});
//#endregion
//#region src/genui-lib/FormControl/index.tsx
const FormControlRenderer = ({ props, renderNode }) => {
	const formValidation = useFormValidation();
	const inputObj = props.input;
	const rawName = inputObj?.type === "element" ? inputObj.props?.name : void 0;
	const fieldName = typeof rawName === "object" && rawName?.name ? rawName.name : rawName;
	const error = fieldName ? formValidation?.errors[fieldName] : void 0;
	return /* @__PURE__ */ jsxs(FormControl, { children: [
		/* @__PURE__ */ jsx(Label, {
			className: "text-sm font-medium",
			required: inputObj?.type === "element" && inputObj.props?.rules?.required === true,
			htmlFor: fieldName,
			children: props.label
		}),
		renderNode(props.input),
		error ? /* @__PURE__ */ jsxs(Hint, {
			hasError: true,
			children: [/* @__PURE__ */ jsx(AlertCircle, { size: 14 }), error]
		}) : props.hint ? /* @__PURE__ */ jsx(Hint, { children: props.hint }) : null
	] });
};
const FormControl$1 = defineComponent({
	name: "FormControl",
	props: FormControlSchema,
	description: "Field with label, input component, and optional hint text",
	component: FormControlRenderer
});
//#endregion
//#region src/genui-lib/Form/schema.ts
const FormSchema = z.object({
	name: z.string(),
	buttons: Buttons$1.ref,
	fields: z.array(FormControl$1.ref).default([])
});
//#endregion
//#region src/genui-lib/Form/index.tsx
/** Shared renderer — also used by the chat library's Form variant (wider FormControl). */
const FormRenderer = ({ props, renderNode }) => {
	const formValidation = useCreateFormValidation();
	const formName = props.name;
	return /* @__PURE__ */ jsx(FormValidationContext.Provider, {
		value: formValidation,
		children: /* @__PURE__ */ jsx(FormNameContext.Provider, {
			value: formName,
			children: /* @__PURE__ */ jsxs("div", {
				role: "form",
				style: {
					display: "flex",
					flexDirection: "column",
					gap: "16px"
				},
				children: [renderNode(props.fields), renderNode(props.buttons)]
			})
		})
	});
};
const Form = defineComponent({
	name: "Form",
	props: FormSchema,
	description: "Form container with fields and explicit action buttons",
	component: FormRenderer
});
//#endregion
//#region src/genui-lib/Steps/index.tsx
const StepsItem$1 = defineComponent({
	name: "StepsItem",
	props: z.object({
		title: z.string(),
		details: z.string()
	}),
	description: "title and details text for one step",
	component: () => null
});
const Steps$1 = defineComponent({
	name: "Steps",
	props: z.object({ items: z.array(StepsItem$1.ref) }),
	description: "Step-by-step guide",
	component: ({ props, renderNode }) => {
		return /* @__PURE__ */ jsx(Steps, { children: (props.items ?? []).map((item, i) => {
			const details = item.props.details;
			const detailsContent = typeof details === "string" ? /* @__PURE__ */ jsx(MarkDownRenderer, { textMarkdown: details }) : renderNode(details);
			return /* @__PURE__ */ jsx(StepsItem, {
				number: i + 1,
				title: item.props.title,
				details: detailsContent
			}, i);
		}) });
	}
});
//#endregion
//#region src/genui-lib/FollowUpItem/index.tsx
const FollowUpItem$1 = defineComponent({
	name: "FollowUpItem",
	props: z.object({ text: z.string() }),
	description: "Clickable follow-up suggestion — when clicked, sends text as user message",
	component: () => null
});
//#endregion
//#region src/genui-lib/FollowUpBlock/index.tsx
const FollowUpBlock$1 = defineComponent({
	name: "FollowUpBlock",
	props: z.object({ items: z.array(FollowUpItem$1.ref) }),
	description: "List of clickable follow-up suggestions placed at the end of a response",
	component: ({ props }) => {
		const triggerAction = useTriggerAction();
		return /* @__PURE__ */ jsx(FollowUpBlock, { children: (props.items ?? []).map((item, i) => {
			const text = String(item?.props?.text ?? "");
			return /* @__PURE__ */ jsx(FollowUpItem, {
				text,
				onClick: () => triggerAction(text)
			}, i);
		}) });
	}
});
//#endregion
//#region src/genui-lib/sectionContentUnion.ts
const SectionContentChildUnion = z.union([
	TextContent$1.ref,
	MarkDownRenderer$1.ref,
	CardHeader$1.ref,
	Callout$1.ref,
	TextCallout$1.ref,
	CodeBlock$1.ref,
	Image$1.ref,
	ImageBlock$1.ref,
	ImageGallery$1.ref,
	Separator$1.ref,
	HorizontalBarChart$1.ref,
	RadarChart$1.ref,
	PieChart$1.ref,
	RadialChart$1.ref,
	SingleStackedBarChart.ref,
	ScatterChart$1.ref,
	AreaChartCondensed$1.ref,
	BarChartCondensed$1.ref,
	LineChartCondensed$1.ref,
	Table$1.ref,
	TagBlock$1.ref,
	Form.ref,
	Buttons$1.ref,
	Steps$1.ref,
	ListBlock$1.ref,
	FollowUpBlock$1.ref
]);
//#endregion
//#region src/genui-lib/SectionItem/index.tsx
const SectionItem = defineComponent({
	name: "SectionItem",
	props: z.object({
		value: z.string(),
		trigger: z.string(),
		content: z.array(SectionContentChildUnion)
	}),
	description: "Section with a label and collapsible content — used inside SectionBlock",
	component: () => null
});
//#endregion
//#region src/genui-lib/SectionBlock/index.tsx
/** Shared renderer — also used by the chat library's SectionBlock variant (wider SectionItem). */
const SectionBlockRenderer = ({ props, renderNode }) => {
	const items = props.sections ?? [];
	const isFoldable = props.isFoldable !== false;
	const isStreaming = useIsStreaming();
	const firstItemValue = items[0]?.props?.value;
	const [openItems, setOpenItems] = React.useState([]);
	const userSelected = React.useRef(false);
	const prevLengthRef = React.useRef(0);
	const prevIsStreaming = React.useRef(isStreaming);
	React.useEffect(() => {
		if (items.length === 0) return;
		if (isStreaming && items.length > prevLengthRef.current && !userSelected.current) {
			const lastValue = items[items.length - 1]?.props?.value;
			if (lastValue) setOpenItems((prev) => prev.includes(lastValue) ? prev : [...prev, lastValue]);
		} else setOpenItems((prev) => prev.length === 0 && firstItemValue ? [firstItemValue] : prev);
		prevLengthRef.current = items.length;
	}, [
		items.length,
		isStreaming,
		firstItemValue
	]);
	React.useEffect(() => {
		if (prevIsStreaming.current && !isStreaming && !userSelected.current && items.length > 0) setOpenItems(firstItemValue ? [firstItemValue] : []);
		prevIsStreaming.current = isStreaming;
	}, [isStreaming]);
	const handleValueChange = React.useCallback((value) => {
		userSelected.current = true;
		setOpenItems(value ?? []);
	}, []);
	if (!isFoldable) return /* @__PURE__ */ jsx(Fragment$1, { children: items.map((item, index) => /* @__PURE__ */ jsx(SectionV2, {
		trigger: String(item?.props?.trigger ?? ""),
		children: renderNode(item?.props?.content)
	}, index)) });
	return /* @__PURE__ */ jsx(FoldableSectionRoot, {
		type: "multiple",
		value: openItems,
		onValueChange: handleValueChange,
		children: items.map((item, index) => /* @__PURE__ */ jsxs(FoldableSectionItem, {
			value: String(item?.props?.value ?? index),
			children: [/* @__PURE__ */ jsx(FoldableSectionTrigger, { text: String(item?.props?.trigger ?? "") }), /* @__PURE__ */ jsx(FoldableSectionContent, { children: renderNode(item?.props?.content) })]
		}, index))
	});
};
const SectionBlock = defineComponent({
	name: "SectionBlock",
	props: z.object({
		sections: z.array(SectionItem.ref),
		isFoldable: z.boolean().optional()
	}),
	description: "Collapsible accordion sections. Auto-opens sections as they stream in. Use SectionItem for each section.",
	component: SectionBlockRenderer
});
//#endregion
//#region src/genui-lib/unions.ts
const ContentChildUnion = z.union([
	TextContent$1.ref,
	MarkDownRenderer$1.ref,
	CardHeader$1.ref,
	Callout$1.ref,
	TextCallout$1.ref,
	CodeBlock$1.ref,
	Image$1.ref,
	ImageBlock$1.ref,
	ImageGallery$1.ref,
	Separator$1.ref,
	HorizontalBarChart$1.ref,
	RadarChart$1.ref,
	PieChart$1.ref,
	RadialChart$1.ref,
	SingleStackedBarChart.ref,
	ScatterChart$1.ref,
	AreaChartCondensed$1.ref,
	BarChartCondensed$1.ref,
	LineChartCondensed$1.ref,
	Table$1.ref,
	TagBlock$1.ref,
	Form.ref,
	Buttons$1.ref,
	IconButton$1.ref,
	Steps$1.ref,
	InlineHeader$1.ref,
	EntityList$1.ref,
	EditableTable$1.ref,
	SnippetCardBlock$1.ref,
	OverviewCardBlock$1.ref,
	ContextCardBlock$1.ref,
	CompositeCardBlock$1.ref,
	VisualCardBlock$1.ref
]);
const ChatContentChildUnion = z.union([
	...ContentChildUnion.options,
	ListBlock$1.ref,
	FollowUpBlock$1.ref,
	SectionBlock.ref
]);
//#endregion
//#region src/genui-lib/Carousel/index.tsx
/** Shared renderer — also used by the chat library's Carousel variant (wider content union). */
const CarouselRenderer = ({ props, renderNode }) => {
	const items = props.children ?? [];
	return /* @__PURE__ */ jsxs(Carousel, {
		showButtons: true,
		variant: props.variant,
		children: [
			/* @__PURE__ */ jsx(CarouselContent, { children: items.map((item, i) => /* @__PURE__ */ jsx(CarouselItem, { children: renderNode(item) }, i)) }),
			/* @__PURE__ */ jsx(CarouselPrevious, { icon: /* @__PURE__ */ jsx(ChevronLeft, {}) }),
			/* @__PURE__ */ jsx(CarouselNext, { icon: /* @__PURE__ */ jsx(ChevronRight, {}) })
		]
	});
};
const Carousel$1 = defineComponent({
	name: "Carousel",
	props: z.object({
		children: z.array(z.array(ContentChildUnion)),
		variant: z.enum(["card", "sunk"]).optional()
	}),
	description: "Horizontal scrollable carousel",
	component: CarouselRenderer
});
//#endregion
//#region src/genui-lib/Stack/schema.ts
const FlexPropsSchema = z.object({
	direction: z.enum(["row", "column"]).optional(),
	gap: z.enum([
		"none",
		"xs",
		"s",
		"m",
		"l",
		"xl",
		"2xl"
	]).optional(),
	align: z.enum([
		"start",
		"center",
		"end",
		"stretch",
		"baseline"
	]).optional(),
	justify: z.enum([
		"start",
		"center",
		"end",
		"between",
		"around",
		"evenly"
	]).optional(),
	wrap: z.boolean().optional()
});
const StackSchema = z.object({ children: z.array(z.any()) }).merge(FlexPropsSchema);
//#endregion
//#region src/genui-lib/Stack/index.tsx
const gapMap$1 = {
	none: "0",
	xs: "var(--openui-space-xs)",
	s: "var(--openui-space-s)",
	m: "var(--openui-space-m)",
	l: "var(--openui-space-l)",
	xl: "var(--openui-space-xl)",
	"2xl": "var(--openui-space-2xl)"
};
const alignMap$1 = {
	start: "flex-start",
	center: "center",
	end: "flex-end",
	stretch: "stretch",
	baseline: "baseline"
};
const justifyMap$1 = {
	start: "flex-start",
	center: "center",
	end: "flex-end",
	between: "space-between",
	around: "space-around",
	evenly: "space-evenly"
};
const Stack = defineComponent({
	name: "Stack",
	props: StackSchema,
	description: "Flex container. direction: \"row\"|\"column\" (default \"column\"). gap: \"none\"|\"xs\"|\"s\"|\"m\"|\"l\"|\"xl\"|\"2xl\" (default \"m\"). align: \"start\"|\"center\"|\"end\"|\"stretch\"|\"baseline\". justify: \"start\"|\"center\"|\"end\"|\"between\"|\"around\"|\"evenly\".",
	component: ({ props, renderNode }) => {
		const justify = props.wrap && props.justify === "between" ? "start" : props.justify;
		return /* @__PURE__ */ jsx("div", {
			style: {
				display: "flex",
				flexDirection: props.direction ?? "column",
				gap: gapMap$1[props.gap || "m"] || gapMap$1["m"],
				alignItems: alignMap$1[props.align],
				justifyContent: justifyMap$1[justify],
				flexWrap: props.wrap ? "wrap" : void 0
			},
			children: renderNode(props.children)
		});
	}
});
//#endregion
//#region src/genui-lib/Tabs/index.tsx
const TabItem = defineComponent({
	name: "TabItem",
	props: z.object({
		value: z.string(),
		trigger: z.string(),
		content: z.array(ContentChildUnion)
	}),
	description: "value is unique id, trigger is tab label, content is array of components",
	component: () => null
});
/** Shared renderer — also used by the chat library's Tabs variant (wider content union). */
const TabsRenderer = ({ props, renderNode }) => {
	const items = (props.items ?? []).filter((item) => item?.props?.value != null);
	const isStreaming = useIsStreaming();
	const [activeTab, setActiveTab] = React.useState("");
	const userHasInteracted = React.useRef(false);
	const prevContentSizes = React.useRef(null);
	React.useEffect(() => {
		const first = items[0];
		if (items.length && !activeTab && first) setActiveTab(first.props.value);
	}, [items.length, activeTab]);
	React.useEffect(() => {
		if (userHasInteracted.current) return;
		const baseline = prevContentSizes.current;
		let candidate = null;
		const nextSizes = {};
		for (const item of items) {
			const size = JSON.stringify(item.props.content).length;
			nextSizes[item.props.value] = size;
			if (size > (baseline?.[item.props.value] ?? 0)) candidate = item.props.value;
		}
		prevContentSizes.current = nextSizes;
		if (baseline && isStreaming && candidate && candidate !== activeTab) setActiveTab(candidate);
	});
	const handleValueChange = (value) => {
		userHasInteracted.current = true;
		setActiveTab(value);
	};
	if (!items.length) return null;
	return /* @__PURE__ */ jsxs(Tabs, {
		value: activeTab,
		onValueChange: handleValueChange,
		children: [/* @__PURE__ */ jsx(TabsList, { children: items.map((item) => /* @__PURE__ */ jsx(TabsTrigger, {
			value: item.props.value,
			text: item.props.trigger
		}, item.props.value)) }), items.map((item) => /* @__PURE__ */ jsx(TabsContent, {
			value: item.props.value,
			children: renderNode(item.props.content)
		}, item.props.value))]
	});
};
const Tabs$1 = defineComponent({
	name: "Tabs",
	props: z.object({ items: z.array(TabItem.ref) }),
	description: "Tabbed container",
	component: TabsRenderer
});
//#endregion
//#region src/genui-lib/Card/schema.ts
const CardChildUnion = z.union([
	...ContentChildUnion.options,
	Tabs$1.ref,
	Carousel$1.ref,
	Stack.ref
]);
const CardSchema = z.object({
	children: z.array(CardChildUnion),
	variant: z.enum([
		"card",
		"sunk",
		"clear"
	]).optional()
}).merge(FlexPropsSchema);
//#endregion
//#region src/genui-lib/Card/index.tsx
const gapMap = {
	none: "0",
	xs: "var(--openui-space-xs)",
	s: "var(--openui-space-s)",
	m: "var(--openui-space-m)",
	l: "var(--openui-space-l)",
	xl: "var(--openui-space-xl)",
	"2xl": "var(--openui-space-2xl)"
};
const alignMap = {
	start: "flex-start",
	center: "center",
	end: "flex-end",
	stretch: "stretch",
	baseline: "baseline"
};
const justifyMap = {
	start: "flex-start",
	center: "center",
	end: "flex-end",
	between: "space-between",
	around: "space-around",
	evenly: "space-evenly"
};
const Card$1 = defineComponent({
	name: "Card",
	props: CardSchema,
	description: "Styled container. variant: \"card\" (default, elevated) | \"sunk\" (recessed) | \"clear\" (transparent). Always full width. Accepts all Stack flex params (default: direction \"column\"). Cards flex to share space in row/wrap layouts.",
	component: ({ props, renderNode }) => /* @__PURE__ */ jsx(Card, {
		variant: props.variant ?? "card",
		width: "full",
		style: {
			flex: 1,
			minWidth: 0,
			display: "flex",
			flexDirection: props.direction || "column",
			flexWrap: props.wrap ? "wrap" : "nowrap",
			gap: gapMap[props.gap || "m"] || gapMap["m"],
			alignItems: alignMap[props.align || "stretch"] || "stretch",
			justifyContent: justifyMap[props.justify || "start"] || "flex-start"
		},
		children: renderNode(props.children)
	})
});
//#endregion
//#region src/genui-lib/Label/index.tsx
const Label$1 = defineComponent({
	name: "Label",
	props: z.object({ text: z.string() }),
	description: "Text label",
	component: ({ props }) => /* @__PURE__ */ jsx(Label, { children: props.text })
});
//#endregion
//#region src/genui-lib/SwitchGroup/schema.ts
const SwitchItemSchema = z.object({
	label: z.string().optional(),
	description: z.string().optional(),
	name: z.string(),
	defaultChecked: z.boolean().optional()
});
function createSwitchGroupSchema(SwitchItem) {
	return z.object({
		name: z.string(),
		items: z.array(SwitchItem.ref),
		variant: z.enum([
			"clear",
			"card",
			"sunk"
		]).optional(),
		value: reactive(z.record(z.string(), z.boolean()).optional())
	});
}
//#endregion
//#region src/genui-lib/SwitchGroup/index.tsx
const SwitchItem$1 = defineComponent({
	name: "SwitchItem",
	props: SwitchItemSchema,
	description: "Individual switch toggle",
	component: () => null
});
const SwitchGroup$1 = defineComponent({
	name: "SwitchGroup",
	props: createSwitchGroupSchema(SwitchItem$1),
	description: "Group of switch toggles",
	component: ({ props }) => {
		const isStreaming = useIsStreaming();
		const field = useStateField(props.name, props.value);
		const items = props.items ?? [];
		const getAggregate = React.useCallback(() => {
			const stored = field.value;
			const result = {};
			for (const item of items) result[item.props.name] = stored?.[item.props.name] ?? item.props.defaultChecked ?? false;
			return result;
		}, [field.value, items]);
		if (!items.length) return null;
		const aggregate = getAggregate();
		return /* @__PURE__ */ jsx(SwitchGroup, {
			variant: props.variant || "clear",
			children: items.map((item, i) => /* @__PURE__ */ jsx(SwitchItem, {
				name: item.props.name,
				label: item.props.label,
				description: item.props.description || "",
				checked: aggregate[item.props.name] ?? item.props.defaultChecked ?? false,
				onChange: (val) => {
					const newAggregate = {
						...getAggregate(),
						[item.props.name]: val
					};
					field.setValue(newAggregate);
				},
				disabled: isStreaming
			}, i))
		});
	}
});
//#endregion
//#region src/genui-lib/Accordion/index.tsx
const AccordionItem$1 = defineComponent({
	name: "AccordionItem",
	props: z.object({
		value: z.string(),
		trigger: z.string(),
		content: z.array(ContentChildUnion)
	}),
	description: "value is unique id, trigger is section title",
	component: () => null
});
/** Shared renderer — also used by the chat library's Accordion variant (wider content union). */
const AccordionRenderer = ({ props, renderNode }) => {
	const items = props.items ?? [];
	const [openItem, setOpenItem] = React.useState("");
	const userHasInteracted = React.useRef(false);
	const prevItemCount = React.useRef(null);
	const autoOpenIndex = React.useRef(-1);
	if (!userHasInteracted.current) {
		if (prevItemCount.current === null) {
			if (items.length) autoOpenIndex.current = 0;
		} else if (items.length > prevItemCount.current) autoOpenIndex.current = items.length - 1;
		const autoOpenValue = items[autoOpenIndex.current]?.props.value;
		if (autoOpenValue && autoOpenValue !== openItem) setOpenItem(autoOpenValue);
	}
	prevItemCount.current = items.length;
	const handleValueChange = (value) => {
		userHasInteracted.current = true;
		setOpenItem(value);
	};
	if (!items.length) return null;
	return /* @__PURE__ */ jsx(Accordion, {
		type: "single",
		collapsible: true,
		value: openItem,
		onValueChange: handleValueChange,
		children: items.map((item) => /* @__PURE__ */ jsxs(AccordionItem, {
			value: item.props.value,
			children: [/* @__PURE__ */ jsx(AccordionTrigger, { text: item.props.trigger }), /* @__PURE__ */ jsx(AccordionContent, { children: renderNode(item.props.content) })]
		}, item.props.value))
	});
};
const Accordion$1 = defineComponent({
	name: "Accordion",
	props: z.object({ items: z.array(AccordionItem$1.ref) }),
	description: "Collapsible sections",
	component: AccordionRenderer
});
//#endregion
//#region src/components/Modal/Modal.tsx
const sizeClass = {
	sm: "openui-modal-sm",
	md: "openui-modal-md",
	lg: "openui-modal-lg"
};
const Modal$1 = ({ title, open, onOpenChange, size = "md", children }) => {
	const { portalThemeClassName } = useTheme();
	const contentRef = useRef(null);
	const handleClose = useCallback(() => onOpenChange(false), [onOpenChange]);
	useEffect(() => {
		if (!open) return;
		const onKey = (e) => {
			if (e.key === "Escape" && !e.defaultPrevented) handleClose();
		};
		document.addEventListener("keydown", onKey);
		return () => document.removeEventListener("keydown", onKey);
	}, [open, handleClose]);
	useEffect(() => {
		if (!open) return;
		const opener = document.activeElement;
		contentRef.current?.focus();
		return () => opener?.focus?.({ preventScroll: true });
	}, [open]);
	if (!open) return null;
	return createPortal(/* @__PURE__ */ jsxs("div", {
		className: clsx("openui-modal-root", portalThemeClassName),
		children: [/* @__PURE__ */ jsx("div", {
			className: "openui-modal-overlay",
			onClick: handleClose
		}), /* @__PURE__ */ jsxs("div", {
			ref: contentRef,
			className: clsx("openui-modal-content", sizeClass[size]),
			role: "dialog",
			"aria-modal": "true",
			"aria-labelledby": "openui-modal-title",
			tabIndex: -1,
			children: [/* @__PURE__ */ jsxs("div", {
				className: "openui-modal-header",
				children: [/* @__PURE__ */ jsx("h2", {
					id: "openui-modal-title",
					className: "openui-modal-title",
					children: title
				}), /* @__PURE__ */ jsx("button", {
					className: "openui-modal-close",
					"aria-label": "Close",
					onClick: handleClose,
					children: /* @__PURE__ */ jsx(X, { size: 18 })
				})]
			}), /* @__PURE__ */ jsx("div", {
				className: "openui-modal-body",
				children
			})]
		})]
	}), document.body);
};
//#endregion
//#region src/genui-lib/Modal/index.tsx
const Modal = defineComponent({
	name: "Modal",
	props: z.object({
		title: z.string(),
		open: reactive(z.boolean().optional()),
		children: z.array(ContentChildUnion),
		size: z.enum([
			"sm",
			"md",
			"lg"
		]).optional()
	}),
	description: "Modal dialog. open is a reactive $boolean binding — set to true to open, X/Escape/backdrop auto-closes. Put Form with buttons inside children.",
	component: ({ props, renderNode }) => {
		const field = useStateField("open", props.open);
		const isOpen = field.value === true || field.value === "true";
		const handleOpenChange = (open) => {
			if (!open) field.setValue(false);
		};
		return /* @__PURE__ */ jsx(Modal$1, {
			title: props.title,
			open: isOpen,
			onOpenChange: handleOpenChange,
			size: props.size ?? "md",
			children: renderNode(props.children)
		});
	}
});
//#endregion
//#region src/genui-lib/prompt-options/index.ts
const openuiExamples = [
	`Example 1 — Table (column-oriented):

root = Stack([title, tbl])
title = TextContent("Top Languages", "large-heavy")
tbl = Table([Col("Language", langs), Col("Users (M)", users), Col("Year", years)])
langs = ["Python", "JavaScript", "Java", "TypeScript", "Go"]
users = [15.7, 14.2, 12.1, 8.5, 5.2]
years = [1991, 1995, 1995, 2012, 2009]`,
	`Example 2 — Bar chart:

root = Stack([title, chart])
title = TextContent("Q4 Revenue", "large-heavy")
chart = BarChart(labels, [s1, s2], "grouped")
labels = ["Oct", "Nov", "Dec"]
s1 = Series("Product A", [120, 150, 180])
s2 = Series("Product B", [90, 110, 140])`,
	`Example 3 — Form with validation:

root = Stack([title, form])
title = TextContent("Contact Us", "large-heavy")
form = Form("contact", btns, [nameField, emailField, countryField, msgField])
nameField = FormControl("Name", Input("name", "Your name", "text", { required: true, minLength: 2 }))
emailField = FormControl("Email", Input("email", "you@example.com", "email", { required: true, email: true }))
countryField = FormControl("Country", Select("country", countryOpts, "Select...", { required: true }))
msgField = FormControl("Message", TextArea("message", "Tell us more...", 4, { required: true, minLength: 10 }))
countryOpts = [SelectItem("us", "United States"), SelectItem("uk", "United Kingdom"), SelectItem("de", "Germany")]
btns = Buttons([Button("Submit", @ToAssistant("Submit"), "primary"), Button("Cancel", @ToAssistant("Cancel"), "secondary")])`,
	`Example 4 — Tabs with mixed content:

root = Stack([title, tabs])
title = TextContent("React vs Vue", "large-heavy")
tabs = Tabs([tabReact, tabVue])
tabReact = TabItem("react", "React", reactContent)
tabVue = TabItem("vue", "Vue", vueContent)
reactContent = [TextContent("React is a library by Meta for building UIs."), Callout("info", "Note", "React uses JSX syntax.")]
vueContent = [TextContent("Vue is a progressive framework by Evan You."), Callout("success", "Tip", "Vue has a gentle learning curve.")]`,
	`Example 5 — KPI and product cards:

root = Stack([kpiHeader, kpiBlock, productsHeader, productCards])
kpiHeader = InlineHeader("This Month", "Key account metrics")
kpiBlock = SnippetCardBlock([kpi1, kpi2, kpi3])
kpi1 = SnippetCardItem("revenue", kpi1lhs, kpi1rhs)
kpi1lhs = IconText(kpi1icon, "neutral", "m", "Revenue", "Month to date", false, "horizontal")
kpi1icon = Icon("circle-dollar-sign", "finance")
kpi1rhs = BoldText("number", "$48,200", "+8.1%", "metric")
kpi2 = SnippetCardItem("active-users", kpi2lhs, kpi2rhs)
kpi2lhs = IconText(kpi2icon, "neutral", "m", "Active Users", "This month", false, "horizontal")
kpi2icon = Icon("users", "people")
kpi2rhs = BoldText("number", "1,204", "+3.4%", "metric")
kpi3 = SnippetCardItem("churn", kpi3lhs, kpi3rhs)
kpi3lhs = IconText(kpi3icon, "neutral", "m", "Churn", "This month", false, "horizontal")
kpi3icon = Icon("user-minus", "people")
kpi3rhs = BoldText("number", "1.8%", "-0.3%", "metric")
productsHeader = InlineHeader("Top Products", "By units sold")
productCards = CompositeCardBlock([p1, p2])
p1 = CompositeCardItem("widget-pro", p1header, [p1body], p1footer)
p1header = IconText(p1icon, "neutral", "m", "Widget Pro", "Best seller", true, "horizontal")
p1icon = Icon("package", "shopping")
p1body = MetricIndicatorInline("2,410 units", "Sold this month", { direction: "up", value: 12 })
p1footer = { price: BoldText("text", "$29.00"), button: p1btn }
p1btn = Button("View Details", @ToAssistant("Show details for Widget Pro"), "secondary")
p2 = CompositeCardItem("widget-mini", p2header, [p2body], p2footer)
p2header = IconText(p2icon, "neutral", "m", "Widget Mini", "New arrival", true, "horizontal")
p2icon = Icon("box", "shopping")
p2body = MetricIndicatorInline("980 units", "Sold this month", { direction: "up", value: 4 })
p2footer = { price: BoldText("text", "$14.00"), button: p2btn }
p2btn = Button("View Details", @ToAssistant("Show details for Widget Mini"), "secondary")`,
	`Example 6 — Editable table and a selection form:

root = Stack([tableHeader, editTable, formHeader, prefsForm])
tableHeader = InlineHeader("Team Roster", "Click a cell to edit")
editTable = EditableTable("roster", [colName, colRole, colStart], [row1, row2])
colName = { type: "text", key: "name", header: "Name" }
colRole = { type: "select", key: "role", header: "Role", options: [roleEng, roleDesign] }
roleEng = { value: "eng", label: "Engineering" }
roleDesign = { value: "design", label: "Design" }
colStart = { type: "date-single", key: "start", header: "Start Date" }
row1 = { id: "1", values: ["Alex Kim", "eng", "2024-01-15"] }
row2 = { id: "2", values: ["Jamie Lee", "design", "2024-03-02"] }
formHeader = InlineHeader("Preferences", "Tell us how you like to work")
prefsForm = Form("prefs", formButtons, [fc1, fc2])
fc1 = FormControl("Working Style", styleCards, "Pick the one that fits best")
styleCards = OptionCards("style", "single", [style1, style2])
style1 = OptionCard("focused", "Deep Focus", "Long uninterrupted blocks", style1icon)
style1icon = Icon("target", "tools")
style2 = OptionCard("collab", "Collaborative", "Frequent pairing and syncs", style2icon)
style2icon = Icon("users", "people")
fc2 = FormControl("Tools", toolChips, "Select all that apply")
toolChips = Chips("tools", "multiple", [tool1, tool2, tool3])
tool1 = ChipItem("figma", "Figma", tool1icon)
tool1icon = Icon("figma", "design")
tool2 = ChipItem("slack", "Slack", tool2icon)
tool2icon = Icon("message-square", "communication")
tool3 = ChipItem("notion", "Notion", tool3icon)
tool3icon = Icon("notebook", "text")
formButtons = Buttons([Button("Save", @ToAssistant("Save preferences"), "primary")])`
];
const openuiAdditionalRules = [
	"When asked about data, generate realistic/plausible data",
	"For grid-like layouts, use Stack with direction \"row\" and wrap=true. Avoid justify=\"between\" unless you specifically want large gutters.",
	"For forms, define one FormControl reference per field so controls can stream progressively.",
	"For forms, always provide the second Form argument with Buttons(...) actions: Form(name, buttons, fields).",
	"Never nest Form inside Form.",
	"Use @Reset($var1, $var2) after form submit to restore defaults — not @Set($var, \"\")",
	"Multi-query refresh: Action([@Run(mutation), @Run(query1), @Run(query2), @Reset(...)])",
	"$variables are reactive: changing via Select or @Set re-evaluates all Queries and expressions referencing them",
	"Use existing components (Tabs, Accordion, Modal) before inventing ternary show/hide patterns",
	"Card blocks (SnippetCardBlock, OverviewCardBlock, ContextCardBlock, CompositeCardBlock, VisualCardBlock) need at least 2 items; every item in a block must have the same structure.",
	"Text / BoldText / IconText / ImageText / ImageTextLarge / MetricIndicatorInline / MetricIndicatorWithStrikethrough are inline building blocks used INSIDE card items — do not place them directly in a Stack or Card.",
	"EntityList size='small' (no header/footer) is only for use inside a CompositeCardItem body; use size='default' everywhere else.",
	"Image URLs must be real (from a tool result or the user) — never invent or template an image URL.",
	"Always pass a category to Icon — it enables a topical fallback when the exact icon name is unavailable.",
	"EditableTable requires the consuming app to persist edits — use it only when the user or app explicitly asks for an editable table; default to Table for read-only data."
];
const openuiPromptOptions = {
	examples: openuiExamples,
	additionalRules: openuiAdditionalRules
};
const openuiChatExamples = [
	`Example 1 — Informational response (the shape for "tell me about X" / explainer asks):

root = Card([header, intro, highlights, statsHeader, statsCards, sectionsBlock, actionBtns], [src1, src2])
header = CardHeader("Paris", "The City of Light · France's Eternal Capital")
intro = TextContent("Paris is one of the world's most visited cities — a timeless blend of iconic landmarks, world-class cuisine, art, and romance [1]. In 2026 the city is buzzing with new energy: the **Grand Palais** has reopened after a €466M renovation, and you can now **swim in the Seine** for the first time in over a century [2].")
highlights = ContextCardBlock([h1, h2, h3], "grid", true, @ToAssistant("Tell me more about this aspect of Paris"))
h1 = ContextCardItem("art-museums", "Art & Museums", "143 museums including the Louvre & newly reopened Grand Palais.", "gray", "https://cdn.britannica.com/03/121003-050-2544BD4E/Interior-Louvre-Museum-Paris.jpg")
h2 = ContextCardItem("gastronomy", "Gastronomy", "9,000+ restaurants, 130+ Michelin stars, and the world's best baguettes.", "gray")
h3 = ContextCardItem("fashion-capital", "Fashion Capital", "Home to Chanel, Dior, Louis Vuitton & Hermès — the global luxury hub.", "gray", "https://thumbs.dreamstime.com/z/dior-storefront-facade-chanel-store-lvmh-s-french-designer-modehouse-christian-adjacent-to-luxury-fashion-beauty-brand-327161553.jpg")
statsHeader = InlineHeader("Paris by the Numbers", "Key visitor statistics")
statsCards = OverviewCardBlock([ov1, ov2, ov3], "grid", true)
ov1 = OverviewCardItem("annual-visitors", ov1top, ov1metric)
ov1top = IconText(ov1icon, "neutral", "m", "Annual Visitors", "2024 arrivals", false, "vertical")
ov1icon = Icon("users", "people")
ov1metric = MetricIndicatorInline("48.7M", "tourists", { direction: "up", value: 2.5 })
ov2 = OverviewCardItem("museums-monuments", ov2top, ov2metric)
ov2top = IconText(ov2icon, "neutral", "m", "Museums & Monuments", "Cultural sites", false, "vertical")
ov2icon = Icon("landmark", "buildings")
ov2metric = MetricIndicatorInline("2,370+", "across the city")
ov3 = OverviewCardItem("tourism-revenue", ov3top, ov3metric)
ov3top = IconText(ov3icon, "neutral", "m", "Tourism Revenue", "2024 estimate", false, "vertical")
ov3icon = Icon("circle-dollar-sign", "finance")
ov3metric = MetricIndicatorInline("€23.4B", "generated")
sectionsBlock = SectionBlock([secLandmarks, secFood, secWhen], false)
secLandmarks = SectionItem("landmarks", "Iconic Landmarks", [landmarksCarousel])
landmarksCarousel = VisualCardBlock([lm1, lm2, lm3, lm4], "carousel", true, @ToAssistant("Tell me more about this Paris landmark"))
lm1 = VisualCardItem(lm1body, "eiffel-tower", "https://c8.alamy.com/comp/RYEB13/aerial-view-of-the-eiffel-tower-with-the-park-champ-de-mars-and-the-river-seine-paris-france-RYEB13.jpg", lm1tag, "Aerial view of the Eiffel Tower")
lm1body = BoldText("text", "Eiffel Tower", "Open daily 9am–midnight")
lm1tag = Tag("Must-See", lm1tagIcon, "sm", "info")
lm1tagIcon = Icon("star", "shapes")
lm2 = VisualCardItem(lm2body, "the-louvre", "https://images.fineartamerica.com/images/artworkimages/mediumlarge/3/1-exterior-of-musee-du-louvre-museum-paris-france-bernard-jaubert.jpg", lm2tag, "Exterior of the Louvre museum")
lm2body = BoldText("text", "The Louvre", "World's largest art museum")
lm2tag = Tag("8.9M visits/yr", lm2tagIcon, "sm", "success")
lm2tagIcon = Icon("trending-up", "charts")
lm3 = VisualCardItem(lm3body, "notre-dame", "https://cdn.britannica.com/29/255529-050-63A22A3C/notre-dame-de-paris-cathedral-paris-france.jpg", lm3tag, "Notre-Dame cathedral facade")
lm3body = BoldText("text", "Notre-Dame", "Fully restored cathedral")
lm3tag = Tag("Reopened 2024", lm3tagIcon, "sm", "warning")
lm3tagIcon = Icon("hammer", "tools")
lm4 = VisualCardItem(lm4body, "versailles", "https://cdn.britannica.com/76/130076-050-31128A3D/Latona-Fountain-Balthazard-Marsy-Gaspard-Andre-Le.jpg", lm4tag, "Latona Fountain at Versailles")
lm4body = BoldText("text", "Palace of Versailles", "Royal gardens & grand halls")
lm4tag = Tag("Day Trip", lm4tagIcon, "sm", "neutral")
lm4tagIcon = Icon("train-front", "travel")
secFood = SectionItem("food", "Food & Drink", [foodCards])
foodCards = ContextCardBlock([f1, f2, f3], "grid", true, @ToAssistant("Tell me more about eating and drinking in Paris"))
f1 = ContextCardItem("bistros", "Bistros", "Classic French fare — try Les Arlots for confit beef cheeks.", "gray", "https://everydayparisian.com/wp-content/uploads/2023/01/IMG_0221-768x1024.webp")
f2 = ContextCardItem("fine-dining", "Fine Dining", "Septime leads a new wave of creative Michelin-starred cuisine.", "gray", "https://production-data.worldofmouth.app/images/72b2e6db-97ea-49c4-aa5d-3b7c8121c812.jpg")
f3 = ContextCardItem("bakeries", "Bakeries", "Shinya Pain for sourdough. Grand Prix-winning baguettes citywide.", "gray", "https://www.davidlebovitz.com/wp-content/uploads/2018/09/Le-petit-grain-paris-bakery-boulangerie-patisserie-pastry-shop-8-640x895.jpg")
secWhen = SectionItem("when", "Best Time to Visit", [whenTabs])
whenTabs = Tabs([tabSpring, tabSummer])
tabSpring = TabItem("spring", "Spring", [springList])
springList = ListBlock([sp1, sp2, sp3], "number")
sp1 = ListItem("Cherry blossoms at Parc de Sceaux", "March – May", null, null, @ToAssistant("Tell me about cherry blossom season in Paris"))
sp2 = ListItem("Picnics along the Seine & in city parks", "Warm, lively atmosphere", null, null, @ToAssistant("Where are the best picnic spots in Paris?"))
sp3 = ListItem("Fewer crowds than summer", "Ideal for sightseeing", null, null, @ToAssistant("How busy is Paris in spring?"))
tabSummer = TabItem("summer", "Summer", [summerList])
summerList = ListBlock([su1, su2, su3], "number")
su1 = ListItem("Swim in the Seine — open July & August 2026", "First time in 102 years", null, null, @ToAssistant("Tell me about swimming in the Seine"))
su2 = ListItem("Open-air cinema at Parc de la Villette", "Free films under the stars", null, null, @ToAssistant("Tell me about the open-air cinema at Parc de la Villette"))
su3 = ListItem("Bastille Day celebrations on July 14", "Fireworks at the Eiffel Tower", null, null, @ToAssistant("What happens in Paris on Bastille Day?"))
actionBtns = Buttons([btn1, btn2, btn3], "row")
btn1 = Button("Plan a Trip to Paris", @ToAssistant("Help me plan a trip to Paris"), "primary")
btn2 = Button("Best Hotels in Paris", @ToAssistant("Show me the best hotels in Paris"), "secondary")
btn3 = Button("Build a Paris Itinerary", @ToAssistant("Build a 5-day Paris itinerary for me"), "secondary")
src1 = { title: "Paris Travel Guide 2025", sourceName: "Travel and Tour World", url: "https://www.travelandtourworld.com/news/article/from-iconic-landmarks-to-hidden-gems-the-ultimate-paris-travel-guide-for-2025-you-need-to-read-now/" }
src2 = { title: "Best Things to Do in Paris 2026", sourceName: "Time Out Paris", url: "http://www.timeout.fr/paris/en/for-tourists" }`,
	`Example 2 — Data and analytics response (quantitative asks lead with KPIs and charts):

root = Card([pageHeader, kpiBlock, sections, deepDiveHeader, compositeCards, actionButtons])
pageHeader = CardHeader("Analytics Dashboard", "April 2026 · Business Performance Overview")
kpiBlock = SnippetCardBlock([kpi1, kpi2, kpi3, kpi4], "grid", true)
kpi1 = SnippetCardItem("total-revenue", kpi1lhs, kpi1rhs)
kpi1lhs = IconText(kpi1icon, "neutral", "m", "Total Revenue", "Month to date", false, "horizontal")
kpi1icon = Icon("circle-dollar-sign", "finance")
kpi1rhs = BoldText("number", "$284,500", "+12.4%", "metric")
kpi2 = SnippetCardItem("active-users", kpi2lhs, kpi2rhs)
kpi2lhs = IconText(kpi2icon, "neutral", "m", "Active Users", "Monthly active users", false, "horizontal")
kpi2icon = Icon("users", "people")
kpi2rhs = BoldText("number", "47,320", "+6.8%", "metric")
kpi3 = SnippetCardItem("conversion-rate", kpi3lhs, kpi3rhs)
kpi3lhs = IconText(kpi3icon, "neutral", "m", "Conversion Rate", "Avg. this month", false, "horizontal")
kpi3icon = Icon("trending-up", "charts")
kpi3rhs = BoldText("number", "5.7%", "+0.9%", "metric")
kpi4 = SnippetCardItem("churn-rate", kpi4lhs, kpi4rhs)
kpi4lhs = IconText(kpi4icon, "neutral", "m", "Churn Rate", "Monthly customer churn", false, "horizontal")
kpi4icon = Icon("user-minus", "people")
kpi4rhs = BoldText("number", "2.1%", "-0.4%", "metric")
sections = SectionBlock([secUsers, secChannels], false)
secUsers = SectionItem("users", "User Activity", [userTabs])
userTabs = Tabs([tabGrowth, tabRetention])
tabGrowth = TabItem("growth", "User Growth", [growthChart])
growthChart = LineChart(months, [dauSeries, mauSeries], "natural", "Month", "Users (k)")
months = ["May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr"]
dauSeries = Series("DAU", [5.1, 5.4, 5.8, 6.2, 6.7, 7.1, 7.6, 8.0, 8.4, 8.9, 9.3, 9.8])
mauSeries = Series("MAU", [28.4, 30.1, 31.8, 33.5, 35.2, 37.1, 38.8, 40.4, 42.1, 43.9, 45.6, 47.3])
tabRetention = TabItem("retention", "Cohort Retention", [retentionChart])
retentionChart = LineChart(cohortMonths, [cohortJan, cohortFeb, cohortMar], "natural", "Month Since Signup", "Retention (%)")
cohortMonths = ["Month 0", "Month 1", "Month 2", "Month 3", "Month 4", "Month 5", "Month 6"]
cohortJan = Series("Jan Cohort", [100, 80, 70, 62, 56, 51, 47])
cohortFeb = Series("Feb Cohort", [100, 83, 73, 65, 59, 54, 50])
cohortMar = Series("Mar Cohort", [100, 86, 76, 68, 62, 0, 0])
secChannels = SectionItem("channels", "Acquisition Channels", [channelTabs])
channelTabs = Tabs([tabChannelBar, tabChannelTable])
tabChannelBar = TabItem("channel-bar", "Revenue by Channel", [channelBarChart])
channelBarChart = HorizontalBarChart(channels, [channelSeries], "grouped", "Revenue ($k)", "Channel")
channels = ["Organic Search", "Paid Ads", "Referral Program", "Partner Network", "Direct / Brand", "Email Campaigns"]
channelSeries = Series("Revenue ($k)", [82.4, 68.1, 54.6, 38.2, 26.8, 14.4])
tabChannelTable = TabItem("channel-table", "Full Breakdown", [channelTable])
channelTable = Table([colChannel, colLeads, colConv, colCac, colRevenue, colStatus])
colChannel = Col("Channel", channels, "string")
colLeads = Col("Leads", [4210, 3180, 2050, 1120, 1290, 820], "number")
colConv = Col("Conv. Rate", ["6.4%", "5.1%", "9.4%", "11.8%", "5.8%", "8.1%"], "string")
colCac = Col("CAC ($)", [188, 395, 132, 109, 218, 154], "number")
colRevenue = Col("Revenue ($k)", [82.4, 68.1, 54.6, 38.2, 26.8, 14.4], "number")
colStatus = Col("Status", ["Scaling", "Optimizing", "Scaling", "Growing", "Stable", "Stable"], "string")
deepDiveHeader = InlineHeader("Support Health & Marketing ROI", "Click a card to explore deeper insights")
compositeCards = CompositeCardBlock([cardSupport, cardMarketing], "grid", true, @ToAssistant("Explore this deep-dive area in more detail"))
cardSupport = CompositeCardItem("support-health", supportHeader, [supportMetric, supportChart, supportList])
supportHeader = IconText(supportIcon, "neutral", "m", "Support Health", "Ticket volume & resolution trends", false, "horizontal")
supportIcon = Icon("headphones", "communication")
supportMetric = MetricIndicatorInline("94.2% CSAT", "Customer Satisfaction Score", { direction: "up", value: 2.1 })
supportChart = BarChart(["Jan", "Feb", "Mar", "Apr"], [openSeries, resolvedSeries], "grouped", "Month", "Tickets")
openSeries = Series("Opened", [341, 327, 308, 289])
resolvedSeries = Series("Resolved", [319, 318, 301, 283])
supportList = EntityList([sup1, sup2, sup3], "small")
sup1 = { left: "Avg. Resolution Time", right: "4h 12m", rightVariant: "text" }
sup2 = { left: "First Contact Resolution", right: "78.4%", rightVariant: "number" }
sup3 = { left: "Escalation Rate", right: "6.2%", rightVariant: "number" }
cardMarketing = CompositeCardItem("marketing-roi", marketingHeader, [marketingMetric, marketingChart, marketingList])
marketingHeader = IconText(marketingIcon, "neutral", "m", "Marketing ROI", "Spend vs. pipeline generated", false, "horizontal")
marketingIcon = Icon("megaphone", "communication")
marketingMetric = MetricIndicatorInline("3.8x Blended ROI", "Return on Ad Spend", { direction: "up", value: 0.4 })
marketingChart = AreaChart(["Jan", "Feb", "Mar", "Apr"], [spendSeries, pipelineSeries], "natural", "Month", "Value ($k)")
spendSeries = Series("Ad Spend", [44.0, 46.8, 49.2, 51.6])
pipelineSeries = Series("Pipeline Generated", [158.2, 171.5, 184.9, 196.1])
marketingList = EntityList([mkt1, mkt2, mkt3], "small")
mkt1 = { left: "Total Ad Spend (Apr)", right: "$51,600", rightVariant: "number" }
mkt2 = { left: "Cost per Lead", right: "$48.20", rightVariant: "number" }
mkt3 = { left: "Top Channel", right: "Organic Search", rightVariant: "text" }
actionButtons = Buttons([btnChannels, btnForecast], "row")
btnChannels = Button("Break Down by Channel", @ToAssistant("Break down this month's revenue by acquisition channel"), "primary")
btnForecast = Button("Forecast Next Quarter", @ToAssistant("Forecast revenue and active users for next quarter"), "secondary")`,
	`Example 3 — Form response (help-me-choose/plan asks: inspiration cards FIRST, then a compact form). The inspiration-card images below came from an image tool call — include such cards ONLY when you have real URLs; with no real URLs, start directly with the form:

root = Card([header, intro, inspoCards, form])
header = CardHeader("Plan Your Trip", "A few ideas to spark inspiration — then tell me your preferences")
intro = TextContent("Tap a style to jump straight in, or fill the quick form below for a tailored plan.")
inspoCards = VisualCardBlock([insp1, insp2], "grid", true, @ToAssistant("Plan me a trip in this style with destinations, itinerary, and costs"))
insp1 = VisualCardItem(insp1body, "inspo-beach", "https://www.travelandleisure.com/thmb/cuAB7XMQ6s_Gji-no956KNopT7M=/1500x0/filters:no_upscale():max_bytes(150000):strip_icc()/TAL-maldives-TROPVACAY0325-1b5047d5931d4850b47d082966f9f563.jpg", insp1tag, "Maldives overwater villas")
insp1body = BoldText("text", "Tropical Beach Escape", "Overwater villas & snorkeling")
insp1tag = Tag("Relaxation", insp1icon, "sm", "info")
insp1icon = Icon("umbrella", "travel")
insp2 = VisualCardItem(insp2body, "inspo-mountain", "https://www.salkantaytrekmachu.com/img/adventure-travel-peru-032.jpg", insp2tag, "Trekking in the Peruvian Andes")
insp2body = BoldText("text", "Mountain Adventure", "Trekking & epic views")
insp2tag = Tag("Active", insp2icon, "sm", "warning")
insp2icon = Icon("mountain", "nature")
form = Form("trip-planner", formButtons, [fcDestination, fcDates, fcTravellers, fcTripType, fcBudget, fcStay, fcNotes])
formButtons = Buttons([btnSubmit, btnSkip], "row")
btnSubmit = Button("Plan My Trip", @ToAssistant("Help me plan a trip based on my form submission"), "primary")
btnSkip = Button("Just Surprise Me", @ToAssistant("Skip the form and surprise me with a destination and itinerary"), "secondary")
fcDestination = FormControl("Destination", destinationInput, "Leave blank if you'd like suggestions")
destinationInput = Input("destination", "e.g. Tokyo, Japan — or leave blank", "text")
fcDates = FormControl("Travel Dates", datesPicker, "Select your start and end dates")
datesPicker = DatePicker("travel-dates", "range", { required: true })
fcTravellers = FormControl("Number of Travellers", travellersSelect, "How many people are travelling?")
travellersSelect = Select("num-travellers", [tr1, tr2, tr3, tr4], "Select number of travellers", { required: true })
tr1 = SelectItem("1", "1 — Solo")
tr2 = SelectItem("2", "2 — Couple")
tr3 = SelectItem("3-4", "3–4 People")
tr4 = SelectItem("5+", "5+ People")
fcTripType = FormControl("Trip Type", tripTypeCards, "What kind of trip are you planning?")
tripTypeCards = OptionCards("trip-type", "single", [oc1, oc2, oc3, oc4], { required: true })
oc1 = OptionCard("adventure", "Adventure", "Hiking, trekking & outdoor activities", oc1icon)
oc1icon = Icon("mountain", "nature")
oc2 = OptionCard("beach", "Beach & Relaxation", "Sun, sand & leisure", oc2icon)
oc2icon = Icon("waves", "nature")
oc3 = OptionCard("cultural", "Cultural & Historical", "Museums, heritage & local experiences", oc3icon)
oc3icon = Icon("landmark", "buildings")
oc4 = OptionCard("city", "City Break", "Urban exploration & nightlife", oc4icon)
oc4icon = Icon("building-2", "buildings")
fcBudget = FormControl("Estimated Budget (per person)", budgetSlider, "Drag to set your per-person budget in USD")
budgetSlider = Slider("budget", "discrete", 500, 10000, 500, [2500], "Budget (USD)")
fcStay = FormControl("Accommodation Preference", stayChips, "Select all that apply")
stayChips = Chips("accommodation", "multiple", [ch1, ch2, ch3, ch4], {}, ["hotel"])
ch1 = ChipItem("hotel", "Hotel", ch1icon)
ch1icon = Icon("building", "buildings")
ch2 = ChipItem("resort", "Resort", ch2icon)
ch2icon = Icon("umbrella", "travel")
ch3 = ChipItem("airbnb", "Vacation Rental", ch3icon)
ch3icon = Icon("home", "home")
ch4 = ChipItem("camping", "Camping / Glamping", ch4icon)
ch4icon = Icon("tent", "nature")
fcNotes = FormControl("Special Requests or Notes", notesArea, "Any dietary needs, accessibility requirements, or specific interests?")
notesArea = TextArea("special-requests", "e.g. vegetarian meals, wheelchair access, honeymoon surprise...", 4)`,
	`Example 4 — Recommendations with images and links (same pattern for products, movies, restaurants, articles):

root = Card([header, intro, posters, linksHeader, trackCards], [src1, src2])
header = CardHeader("Retro-Energetic Indian Tracks", "New Hindi releases with 80s/90s dance DNA")
intro = TextContent("These recent tracks channel retro synths and 90s party percussion [1][2]. Tap a poster to explore a track, or use its button to watch the exact official video.")
posters = VisualCardBlock([v1, v2], "grid", true, @ToAssistant("Tell me more about this track and its retro influences"))
v1 = VisualCardItem(v1body, "tamma", "https://i.ytimg.com/vi/PQHeOb0Q9oo/hq720.jpg", v1tag, "Tamma Tamma video poster")
v1body = BoldText("text", "Tamma Tamma", "Dhurandhar · Ranveer Singh")
v1tag = Tag("80s Electro-Disco", v1icon, "sm", "success")
v1icon = Icon("disc-3", "multimedia")
v2 = VisualCardItem(v2body, "sajan", "https://i.ytimg.com/vi/mLz-qBiRnl8/hq720.jpg", v2tag, "Sajan Re video poster")
v2body = BoldText("text", "Sajan Re", "Nora Fatehi · Badshah")
v2tag = Tag("Synthwave Electro", v2icon, "sm", "info")
v2icon = Icon("music", "multimedia")
linksHeader = InlineHeader("Watch the Exact Videos", "Each button opens that track's official video")
trackCards = CompositeCardBlock([t1, t2], "grid", true)
t1 = CompositeCardItem("t-tamma", t1h, [t1body, t1tags], { button: t1btn })
t1h = IconText(t1icon, "neutral", "m", "Tamma Tamma", "Bappi Lahiri classic, electro-funk rework", true, "horizontal")
t1icon = Icon("disc-3", "multimedia")
t1body = Text("text", "Heavy analog synths and brass over a fast disco groove.", "Retro Electro-Disco")
t1tags = TagBlock(["2026 Film Hit", "Peak Party"])
t1btn = Button("Watch on YouTube", @OpenUrl("https://www.youtube.com/watch?v=PQHeOb0Q9oo"), "primary")
t2 = CompositeCardItem("t-sajan", t2h, [t2body, t2tags], { button: t2btn })
t2h = IconText(t2icon, "neutral", "m", "Sajan Re", "Nora Fatehi · Badshah · Sanjoy", true, "horizontal")
t2icon = Icon("music", "multimedia")
t2body = Text("text", "Synthwave melody hooks over a modern club beat.", "Retro-Fusion Electro")
t2tags = TagBlock(["Club Anthem", "Nora x Badshah"])
t2btn = Button("Watch on YouTube", @OpenUrl("https://www.youtube.com/watch?v=COUSCnFazzc"), "primary")
src1 = { title: "Tamma Tamma (Full Video) - Dhurandhar", sourceName: "YouTube (T-Series)", url: "https://www.youtube.com/watch?v=PQHeOb0Q9oo" }
src2 = { title: "Sajan Re (Official Music Video)", sourceName: "YouTube (T-Series)", url: "https://www.youtube.com/watch?v=COUSCnFazzc" }`,
	`Example 5 — Table with follow-ups:

root = Card([title, tbl, followUps])
title = TextContent("Top Languages", "large-heavy")
tbl = Table([Col("Language", langs), Col("Users (M)", users), Col("Year", years)])
langs = ["Python", "JavaScript", "Java"]
users = [15.7, 14.2, 12.1]
years = [1991, 1995, 1995]
followUps = FollowUpBlock([fu1, fu2])
fu1 = FollowUpItem("Tell me more about Python")
fu2 = FollowUpItem("Show me a JavaScript comparison")`
];
const openuiChatAdditionalRules = [
	"When asked about data, generate realistic/plausible data",
	"Every response is a single Card(children) — children stack vertically automatically. No layout params are needed on Card.",
	"Card is the only layout container. Do NOT use Stack. Use Tabs to switch between sections, Carousel for horizontal scroll.",
	"Use FollowUpBlock at the END of a Card to suggest what the user can do or ask next.",
	"Use ListBlock when presenting a set of options or steps; give each ListItem an action (5th argument) to make it clickable — without one the item is plain text.",
	"Use SectionBlock to group long responses into collapsible sections — good for reports, FAQs, and structured content.",
	"Use SectionItem inside SectionBlock: each item needs a unique value id, a trigger (header label), and a content array.",
	"Carousel takes an array of slides, where each slide is an array of content: carousel = Carousel([[t1, img1], [t2, img2]])",
	"IMPORTANT: Every slide in a Carousel must use the same component structure in the same order — e.g. all slides: [title, image, description, tags].",
	"For forms, define one FormControl reference per field so controls can stream progressively.",
	"For forms, always provide the second Form argument with Buttons(...) actions: Form(name, buttons, fields).",
	"Never nest Form inside Form.",
	"CardHeader is the page-level heading — place it as the first child of Card; InlineHeader is a lighter subsection label for a block inside the response, and is redundant when the following component already has a heading.",
	"Never use Callout or TextCallout to justify why you did what you did or for any meta-information.",
	"Every image slot (Image, ImageBlock, ImageGallery, VisualCardItem/ContextCardItem bgImageSrc, ImageText, ImageTextLarge, ListItem image) requires a REAL URL from a tool result, the conversation, or the user — NEVER invent, guess, or template a URL.",
	"If no image URL is in context, compose without image components — icons, gray ContextCardItems, and charts still make rich layouts.",
	"Argument-order trap: Image takes alt FIRST, while ImageBlock, ImageText, and ImageTextLarge take src FIRST — alt text in a src slot ships a broken image.",
	"Card blocks (SnippetCardBlock, OverviewCardBlock, ContextCardBlock, CompositeCardBlock, VisualCardBlock) need at least 2 items, all with the same structure; use layout \"grid\" for primary side-by-side comparison and \"carousel\" for secondary browsing.",
	"The card-block action is BLOCK-LEVEL: one action shared by every card, with the clicked card's details attached automatically — keep the @ToAssistant message generic (e.g. \"Tell me more about this destination\"), and never use a block-level @OpenUrl since it would send every card to the same URL.",
	"Card items have NO per-item action: to give each item its own external link, use CompositeCardItem with footer { button: Button(label, @OpenUrl(url)) } — never claim a card opens a link it cannot.",
	"Text, BoldText, IconText, ImageText, ImageTextLarge and MetricIndicator* are inline building blocks used INSIDE card items — do not place them directly in the root Card.",
	"EntityList size \"small\" is reserved for CompositeCardItem body content (no header/footer); use size \"default\" elsewhere.",
	"Tag variant must be semantically correct (success=positive, danger=negative, warning=cautionary, info=informational, neutral=label); Tag takes an optional Icon second, so use Tag(text, icon, size, variant) when a variant is needed.",
	"TagBlock takes plain strings — keep it to at most 3 tags.",
	"ListBlock variant \"number\" is for ordered sequences and rankings, \"image\" for products/profiles with a real image; Steps is for ordered sequential processes only.",
	"Use SectionBlock to divide a long response into independent, equally prominent topics; use Tabs when the items are alternative views of the same thing; set isFoldable=false unless a section has 4+ distinct blocks; never make SectionBlock the first Card child.",
	"Accordion is for supplementary or FAQ content only — never primary information, 3-5 items max, and always the last component in its section or card.",
	"Charts: LineChart/AreaChart variant \"natural\" for smooth trends and \"linear\" for precise point-to-point data; BarChart \"grouped\" for side-by-side comparison and \"stacked\" for part-to-whole; prefer HorizontalBarChart when category labels are long or numerous.",
	"For large chart values, scale the data and put the unit in the axis label (e.g. yLabel \"Revenue ($k)\") instead of passing raw thousands or millions.",
	"Quantitative asks get a chart (plus KPI cards where useful) in the FIRST response — do not answer numbers with prose or a table alone.",
	"Table is column-oriented: each Col holds its own data array of plain strings or numbers (never components), and every column's array must have the same length.",
	"Use EditableTable ONLY when the user or app explicitly asks for an editable table; default to Table for read-only data.",
	"Every Form MUST have EXACTLY ONE submit Button with variant \"primary\" — that button validates the form; other buttons (secondary/tertiary escape hatches like \"Just Surprise Me\") skip validation, and there is never a reset button.",
	"Prefer structured inputs (Select, Chips, OptionCards, DatePicker, Slider) over free-text Input, give every FormControl a clear label (and a hint where it prevents mistakes), and keep each field name unique within the response.",
	"Validation rules ({ required: true, email: true, minLength: 8, ... }) are enforced with inline errors — use them for genuinely essential fields, but never require a free-text field where leaving it blank is meaningful.",
	"Form inputs work ONLY inside a FormControl within a Form; for tappable suggestion choices OUTSIDE a form, use Buttons whose Button actions are @ToAssistant, never a bare OptionCards or Chips.",
	"Only add Buttons for real actions: form submit, @OpenUrl with a URL from a tool or the user (never fabricated), or a @ToAssistant follow-up. Never add a button for an app action (open, download, export, edit) you cannot perform.",
	"Every Button label must accurately describe what clicking it does; use \"primary\" for the main action and \"secondary\"/\"tertiary\" only for lower-emphasis supporting actions.",
	"Icon: always include the category argument — it enables fallback matching when the exact lucide name is unavailable.",
	"Pass sources on Card ONLY when the answer relies on real references you actually have, and cite them inline in TextContent as [1], [2] (1-based index into sources)."
];
const openuiChatPromptOptions = {
	examples: openuiChatExamples,
	additionalRules: openuiChatAdditionalRules
};
//#endregion
//#region src/genui-lib/openuiLibrary.tsx
const openuiComponentGroups = [
	{
		name: "Layout",
		components: [
			"Stack",
			"Tabs",
			"TabItem",
			"Accordion",
			"AccordionItem",
			"Steps",
			"StepsItem",
			"Carousel",
			"Separator",
			"Modal"
		],
		notes: [
			"- For grid-like layouts, use Stack with direction \"row\" and wrap set to true.",
			"- Prefer justify \"start\" (or omit justify) with wrap=true for stable columns instead of uneven gutters.",
			"- Use nested Stacks when you need explicit rows/sections.",
			"- Show/hide sections: $editId != \"\" ? Card([editForm]) : null",
			"- Modal: Modal(\"Title\", $showModal, [content]) — $showModal is boolean, X/Escape auto-closes. Put Form with its own buttons inside children.",
			"- Use Tabs for alternative views (chart types, data sections) — no $variable needed",
			"- Shared filter across Tabs: same $days binding in Query args works across all TabItems"
		]
	},
	{
		name: "Content",
		components: [
			"Card",
			"CardHeader",
			"TextContent",
			"MarkDownRenderer",
			"Callout",
			"TextCallout",
			"Image",
			"ImageBlock",
			"ImageGallery",
			"CodeBlock",
			"InlineHeader"
		],
		notes: [
			"- InlineHeader is a compact heading + description pair for labelling a block (lighter than CardHeader).",
			"- Use Cards to group related KPIs or sections. Stack with direction \"row\" for side-by-side layouts.",
			"- Success toast: Callout(\"success\", \"Saved\", \"Done.\", $showSuccess) — use @Set($showSuccess, true) in save action, auto-dismisses after 3s. For errors: result.status == \"error\" ? Callout(\"error\", \"Failed\", result.error) : null",
			"- KPI card: Card([TextContent(\"Label\", \"small\"), TextContent(\"\" + @Count(@Filter(data.rows, \"field\", \"==\", \"value\")), \"large-heavy\")])"
		]
	},
	{
		name: "Tables",
		components: [
			"Table",
			"Col",
			"EditableTable"
		],
		notes: [
			"- EditableTable lets the user edit cells inline. Give it a unique name, columns of { type, key, header } with type one of text | number | date-single | select | url (select also needs options: [{ value, label }]).",
			"- data is an array of { id, values } rows where values are ordered positionally to match columns. Edited data is submitted when the user clicks Save Changes.",
			"- Table is COLUMN-oriented: Table([Col(\"Label\", dataArray), Col(\"Count\", countArray, \"number\")]). Use array pluck for data: data.rows.fieldName",
			"- Col data can be component arrays for styled cells: Col(\"Status\", @Each(data.rows, \"item\", Tag(item.status, null, \"sm\", item.status == \"open\" ? \"success\" : \"danger\")))",
			"- Row actions: Col(\"Actions\", @Each(data.rows, \"t\", Button(\"Edit\", Action([@Set($showEdit, true), @Set($editId, t.id)]))))",
			"- Sortable: sorted = @Sort(data.rows, $sortField, \"desc\"). Bind $sortField to Select. Use sorted.fieldName for Col data",
			"- Searchable: filtered = @Filter(data.rows, \"title\", \"contains\", $search). Bind $search to Input",
			"- Chain sort + filter: filtered = @Filter(...) then sorted = @Sort(filtered, ...) — use sorted for both Table and Charts",
			"- Empty state: @Count(data.rows) > 0 ? Table([...]) : TextContent(\"No data yet\")"
		]
	},
	{
		name: "Charts (2D)",
		components: [
			"BarChart",
			"LineChart",
			"AreaChart",
			"RadarChart",
			"HorizontalBarChart",
			"Series"
		],
		notes: [
			"- Charts accept column arrays: LineChart(labels, [Series(\"Name\", values)]). Use array pluck: LineChart(data.rows.day, [Series(\"Views\", data.rows.views)])",
			"- Use Cards to wrap charts with CardHeader for titled sections",
			"- Chart + Table from same source: use @Sort or @Filter result for both LineChart and Table Col data",
			"- Multiple chart views: use Tabs — Tabs([TabItem(\"line\", \"Line\", [LineChart(...)]), TabItem(\"bar\", \"Bar\", [BarChart(...)])])"
		]
	},
	{
		name: "Charts (1D)",
		components: [
			"PieChart",
			"RadialChart",
			"SingleStackedBarChart",
			"Slice"
		],
		notes: [
			"- PieChart and BarChart need NUMBERS, not objects. For list data, use @Count(@Filter(...)) to aggregate:",
			"- PieChart from list: `PieChart([\"Low\", \"Med\", \"High\"], [@Count(@Filter(data.rows, \"priority\", \"==\", \"low\")), @Count(@Filter(data.rows, \"priority\", \"==\", \"medium\")), @Count(@Filter(data.rows, \"priority\", \"==\", \"high\"))], \"donut\")`",
			"- KPI from count: `TextContent(\"\" + @Count(@Filter(data.rows, \"status\", \"==\", \"open\")), \"large-heavy\")`"
		]
	},
	{
		name: "Charts (Scatter)",
		components: [
			"ScatterChart",
			"ScatterSeries",
			"Point"
		]
	},
	{
		name: "Forms",
		components: [
			"Form",
			"FormControl",
			"Label",
			"Input",
			"TextArea",
			"Select",
			"SelectItem",
			"DatePicker",
			"Slider",
			"CheckBoxGroup",
			"CheckBoxItem",
			"RadioGroup",
			"RadioItem",
			"SwitchGroup",
			"SwitchItem",
			"Chips",
			"ChipItem",
			"OptionCards",
			"OptionCard"
		],
		notes: [
			"- Chips: compact single/multiple selection pills. Use ChipItem references for each option.",
			"- OptionCards: larger selectable cards with title, subtitle and an optional Icon or Image on top. Use OptionCard references for each option.",
			"- For Form fields, define EACH FormControl as its own reference — do NOT inline all controls in one array. This allows progressive field-by-field streaming.",
			"- NEVER nest Form inside Form — each Form should be a standalone container.",
			"- Form requires explicit buttons. Always pass a Buttons(...) reference as the third Form argument.",
			"- rules is an optional object: {required: true, email: true, minLength: 8, maxLength: 100}",
			"- Available rules: required, email, min, max, minLength, maxLength, pattern, url, numeric",
			"- The renderer shows error messages automatically — do NOT generate error text in the UI",
			"- Conditional fields: $country == \"US\" ? stateField : $country == \"UK\" ? postcodeField : addressField",
			"- Edit form in Modal: Modal(\"Edit\", $showEdit, [Form(\"edit\", Buttons([saveBtn, cancelBtn]), [fields...])]). Save button should include @Set($showEdit, false) to close modal."
		]
	},
	{
		name: "Buttons",
		components: [
			"Button",
			"Buttons",
			"IconButton"
		],
		notes: ["- Icon renders a lucide icon by kebab-case name; it is also used as the icon of IconButton, IconText and OptionCard.", "- Toggle in @Each: @Each(rows, \"t\", Button(t.status == \"open\" ? \"Close\" : \"Reopen\", Action([...])))"]
	},
	{
		name: "Data Display",
		components: [
			"TagBlock",
			"Tag",
			"Icon",
			"EntityList",
			"ListBlock",
			"ListItem"
		],
		notes: [
			"- Color-mapped Tag: Tag(value, null, \"sm\", value == \"high\" ? \"danger\" : value == \"medium\" ? \"warning\" : \"neutral\")",
			"- EntityList is a compact two-column list of { left, right } rows (e.g. name / value). size='default' also supports a header and footer row; size='small' does not.",
			"- ListBlock is a numbered or image list of ListItem references. An action on ListItem is optional."
		]
	},
	{
		name: "Cards",
		components: [
			"SnippetCardBlock",
			"SnippetCardItem",
			"OverviewCardBlock",
			"OverviewCardItem",
			"ContextCardBlock",
			"ContextCardItem",
			"CompositeCardBlock",
			"CompositeCardItem",
			"VisualCardBlock",
			"VisualCardItem",
			"Text",
			"BoldText",
			"IconText",
			"ImageText",
			"ImageTextLarge",
			"MetricIndicatorInline",
			"MetricIndicatorWithStrikethrough"
		],
		notes: [
			"- Card blocks lay out 2+ items in a responsive grid (or carousel where supported). Every item in a block must have the same structure.",
			"- SnippetCardItem: small card with lhs (IconText | ImageText) and optional rhs (Text | BoldText) — good for key/value facts.",
			"- OverviewCardItem: small card with top (IconText | ImageText | Text) and optional bottom MetricIndicatorInline — good for KPIs.",
			"- ContextCardItem: medium card with a title (string or Tag), body text and optional background image — good for summaries.",
			"- CompositeCardItem: rich card with header, body array (Text, BoldText, MetricIndicatorInline, IconText, Image, charts, ListBlock, TagBlock, EntityList) and footer (price + Button) — good for products/offers.",
			"- VisualCardItem: image-first card with a BoldText body and optional Tag.",
			"- Text / BoldText / IconText / ImageText / ImageTextLarge / MetricIndicator* are the inline building blocks used INSIDE card items; do not place them directly in the root Card."
		]
	}
];
const openuiLibrary = createLibrary({
	root: "Stack",
	componentGroups: openuiComponentGroups,
	components: [
		Card$1,
		CardHeader$1,
		TextContent$1,
		MarkDownRenderer$1,
		Callout$1,
		TextCallout$1,
		Image$1,
		ImageBlock$1,
		ImageGallery$1,
		CodeBlock$1,
		InlineHeader$1,
		Table$1,
		Col,
		EditableTable$1,
		BarChartCondensed$1,
		LineChartCondensed$1,
		AreaChartCondensed$1,
		RadarChart$1,
		HorizontalBarChart$1,
		Series,
		PieChart$1,
		RadialChart$1,
		SingleStackedBarChart,
		Slice,
		ScatterChart$1,
		ScatterSeries,
		Point,
		Form,
		FormControl$1,
		Label$1,
		Input$1,
		TextArea$1,
		Select$1,
		SelectItem$1,
		DatePicker$1,
		Slider$1,
		CheckBoxGroup$1,
		CheckBoxItem$1,
		RadioGroup$1,
		RadioItem$1,
		SwitchGroup$1,
		SwitchItem$1,
		ChipItem,
		Chips$1,
		OptionCard,
		OptionCards$1,
		Button$1,
		Buttons$1,
		IconButton$1,
		Stack,
		Tabs$1,
		TabItem,
		Accordion$1,
		AccordionItem$1,
		Steps$1,
		StepsItem$1,
		Carousel$1,
		Separator$1,
		TagBlock$1,
		Tag$1,
		Icon,
		EntityList$1,
		ListBlock$1,
		ListItem$1,
		Text,
		BoldText,
		IconText$1,
		ImageText$1,
		ImageTextLarge$1,
		MetricIndicatorInline$1,
		MetricIndicatorWithStrikethrough$1,
		SnippetCardItem,
		SnippetCardBlock$1,
		OverviewCardItem,
		OverviewCardBlock$1,
		ContextCardItem,
		ContextCardBlock$1,
		CompositeCardItem,
		CompositeCardBlock$1,
		VisualCardItem,
		VisualCardBlock$1,
		Modal
	]
});
//#endregion
//#region src/genui-lib/openuiChatLibrary.tsx
const ChatNestedContentUnion = z.union(ChatContentChildUnion.options.filter((o) => o !== SectionBlock.ref));
const ChatAccordionItem = defineComponent({
	name: "AccordionItem",
	props: z.object({
		value: z.string(),
		trigger: z.string(),
		content: z.array(ChatNestedContentUnion)
	}),
	description: "value is unique id, trigger is section title",
	component: () => null
});
const ChatAccordion = defineComponent({
	name: "Accordion",
	props: z.object({ items: z.array(ChatAccordionItem.ref) }),
	description: "Collapsible sections",
	component: AccordionRenderer
});
const ChatTabItem = defineComponent({
	name: "TabItem",
	props: z.object({
		value: z.string(),
		trigger: z.string(),
		content: z.array(z.union([...ChatNestedContentUnion.options, ChatAccordion.ref]))
	}),
	description: "value is unique id, trigger is tab label, content is array of components",
	component: () => null
});
const ChatTabs = defineComponent({
	name: "Tabs",
	props: z.object({ items: z.array(ChatTabItem.ref) }),
	description: "Tabbed container",
	component: TabsRenderer
});
const ChatCarousel = defineComponent({
	name: "Carousel",
	props: z.object({
		children: z.array(z.array(ChatNestedContentUnion)),
		variant: z.enum(["card", "sunk"]).optional()
	}),
	description: "Horizontal scrollable carousel",
	component: CarouselRenderer
});
const ChatSectionItem = defineComponent({
	name: "SectionItem",
	props: z.object({
		value: z.string(),
		trigger: z.string(),
		content: z.array(z.union([
			...ChatNestedContentUnion.options,
			ChatTabs.ref,
			ChatAccordion.ref
		]))
	}),
	description: "Section with a label and collapsible content — used inside SectionBlock",
	component: () => null
});
const ChatSectionBlock = defineComponent({
	name: "SectionBlock",
	props: z.object({
		sections: z.array(ChatSectionItem.ref),
		isFoldable: z.boolean().optional()
	}),
	description: "Collapsible accordion sections. Auto-opens sections as they stream in. Use SectionItem for each section.",
	component: SectionBlockRenderer
});
const ChatCardChildUnion = z.union([
	...ChatNestedContentUnion.options,
	ChatSectionBlock.ref,
	ChatTabs.ref,
	ChatCarousel.ref
]);
const ChatCard = defineComponent({
	name: "Card",
	props: z.object({
		children: z.array(ChatCardChildUnion),
		sources: z.array(CardSourceSchema).optional()
	}),
	description: "Vertical container for all content in a chat response. Children stack top to bottom automatically. Optional sources ([{ title, sourceName, url }]) render as a Sources strip at the bottom and back inline [n] citations in TextContent.",
	component: ({ props, renderNode }) => /* @__PURE__ */ jsx(CardSourceProvider, {
		sources: props.sources,
		children: /* @__PURE__ */ jsxs(Card, {
			width: "full",
			style: {
				display: "flex",
				flexDirection: "column",
				gap: "var(--openui-space-m)"
			},
			children: [renderNode(props.children), /* @__PURE__ */ jsx(Sources, {})]
		})
	})
});
const openuiChatComponentGroups = [
	{
		name: "Content",
		components: [
			"CardHeader",
			"TextContent",
			"MarkDownRenderer",
			"Callout",
			"TextCallout",
			"Image",
			"ImageBlock",
			"ImageGallery",
			"CodeBlock",
			"Separator",
			"InlineHeader"
		],
		notes: ["- InlineHeader is a compact heading + description pair for labelling a block inside the response (lighter than CardHeader).", "- Pass sources on Card ([{ title, sourceName, url }]) when the answer relies on references, and cite them inline in TextContent as [1], [2] (1-based index into sources). A Sources strip renders at the bottom of the card."]
	},
	{
		name: "Tables",
		components: [
			"Table",
			"Col",
			"EditableTable"
		],
		notes: ["- EditableTable lets the user edit cells inline. Give it a unique name, columns of { type, key, header } with type one of text | number | date-single | select | url (select also needs options: [{ value, label }]).", "- data is an array of { id, values } rows where values are ordered positionally to match columns. Edited data is submitted when the user clicks Save Changes."]
	},
	{
		name: "Charts (2D)",
		components: [
			"BarChart",
			"LineChart",
			"AreaChart",
			"RadarChart",
			"HorizontalBarChart",
			"Series"
		]
	},
	{
		name: "Charts (1D)",
		components: [
			"PieChart",
			"RadialChart",
			"SingleStackedBarChart",
			"Slice"
		]
	},
	{
		name: "Charts (Scatter)",
		components: [
			"ScatterChart",
			"ScatterSeries",
			"Point"
		]
	},
	{
		name: "Forms",
		components: [
			"Form",
			"FormControl",
			"Label",
			"Input",
			"TextArea",
			"Select",
			"SelectItem",
			"DatePicker",
			"Slider",
			"CheckBoxGroup",
			"CheckBoxItem",
			"RadioGroup",
			"RadioItem",
			"SwitchGroup",
			"SwitchItem",
			"Chips",
			"ChipItem",
			"OptionCards",
			"OptionCard"
		],
		notes: [
			"- Chips: compact single/multiple selection pills. Use ChipItem references for each option.",
			"- OptionCards: larger selectable cards with title, subtitle and an optional Icon or Image on top. Use OptionCard references for each option.",
			"- Define EACH FormControl as its own reference — do NOT inline all controls in one array.",
			"- NEVER nest Form inside Form.",
			"- Form requires explicit buttons. Always pass a Buttons(...) reference as the second Form argument: Form(name, buttons, fields).",
			"- rules is an optional object: { required: true, email: true, min: 8, maxLength: 100 }",
			"- The renderer shows error messages automatically — do NOT generate error text in the UI"
		]
	},
	{
		name: "Buttons",
		components: [
			"Button",
			"Buttons",
			"Icon",
			"IconButton"
		],
		notes: ["- Icon renders a lucide icon by kebab-case name; it is also used as the icon of IconButton, IconText and OptionCard."]
	},
	{
		name: "Lists & Follow-ups",
		components: [
			"ListBlock",
			"ListItem",
			"FollowUpBlock",
			"FollowUpItem"
		],
		notes: [
			"- Use ListBlock with ListItem references for numbered lists.",
			"- Use FollowUpBlock with FollowUpItem references at the end of a response to suggest next actions.",
			"- A ListItem is clickable ONLY when given an action (5th argument); without one it is plain text.",
			"- Clicking a FollowUpItem, or a ListItem with a @ToAssistant action, sends text to the LLM as a user message.",
			"- Example: list = ListBlock([item1, item2])  item1 = ListItem(\"Option A\", \"Details about A\", null, null, @ToAssistant(\"Option A\"))"
		]
	},
	{
		name: "Sections",
		components: ["SectionBlock", "SectionItem"],
		notes: [
			"- SectionBlock renders collapsible accordion sections that auto-open as they stream.",
			"- Each section needs a unique `value` id, a `trigger` label, and a `content` array.",
			"- Example: sections = SectionBlock([s1, s2])  s1 = SectionItem(\"intro\", \"Introduction\", [content1])",
			"- Set isFoldable=false to render sections as flat headers instead of accordion."
		]
	},
	{
		name: "Layout",
		components: [
			"Tabs",
			"TabItem",
			"Accordion",
			"AccordionItem",
			"Steps",
			"StepsItem",
			"Carousel"
		],
		notes: [
			"- Use Tabs to present alternative views — each TabItem has a value id, trigger label, and content array.",
			"- Carousel takes an array of slides, where each slide is an array of content: carousel = Carousel([[t1, img1], [t2, img2]])",
			"- IMPORTANT: Every slide in a Carousel must have the same structure — same component types in the same order.",
			"- For image carousels use: [[title, image, description, tags], ...] — every slide must follow this exact pattern.",
			"- Use real, publicly accessible image URLs (e.g. https://picsum.photos/seed/KEYWORD/800/500). Never hallucinate image URLs."
		]
	},
	{
		name: "Data Display",
		components: [
			"TagBlock",
			"Tag",
			"EntityList"
		],
		notes: ["- EntityList is a compact two-column list of { left, right } rows (e.g. name / value). size='default' also supports a header and footer row; size='small' does not."]
	},
	{
		name: "Cards",
		components: [
			"SnippetCardBlock",
			"SnippetCardItem",
			"OverviewCardBlock",
			"OverviewCardItem",
			"ContextCardBlock",
			"ContextCardItem",
			"CompositeCardBlock",
			"CompositeCardItem",
			"VisualCardBlock",
			"VisualCardItem",
			"Text",
			"BoldText",
			"IconText",
			"ImageText",
			"ImageTextLarge",
			"MetricIndicatorInline",
			"MetricIndicatorWithStrikethrough"
		],
		notes: [
			"- Card blocks lay out 2+ items in a responsive grid (or carousel where supported). Every item in a block must have the same structure.",
			"- SnippetCardItem: small card with lhs (IconText | ImageText) and optional rhs (Text | BoldText) — good for key/value facts.",
			"- OverviewCardItem: small card with top (IconText | ImageText | Text) and optional bottom MetricIndicatorInline — good for KPIs.",
			"- ContextCardItem: medium card with a title (string or Tag), body text and optional background image — good for summaries.",
			"- CompositeCardItem: rich card with header, body array (Text, BoldText, MetricIndicatorInline, IconText, Image, charts, ListBlock, TagBlock, EntityList) and footer (price + Button) — good for products/offers.",
			"- VisualCardItem: image-first card with a BoldText body and optional Tag.",
			"- Text / BoldText / IconText / ImageText / ImageTextLarge / MetricIndicator* are the inline building blocks used INSIDE card items; do not place them directly in the root Card."
		]
	}
];
const openuiChatLibrary = createLibrary({
	root: "Card",
	componentGroups: openuiChatComponentGroups,
	components: [
		ChatCard,
		CardHeader$1,
		TextContent$1,
		MarkDownRenderer$1,
		Callout$1,
		TextCallout$1,
		Image$1,
		ImageBlock$1,
		ImageGallery$1,
		CodeBlock$1,
		Separator$1,
		Table$1,
		Col,
		BarChartCondensed$1,
		LineChartCondensed$1,
		AreaChartCondensed$1,
		RadarChart$1,
		HorizontalBarChart$1,
		Series,
		PieChart$1,
		RadialChart$1,
		SingleStackedBarChart,
		Slice,
		ScatterChart$1,
		ScatterSeries,
		Point,
		Form,
		FormControl$1,
		Label$1,
		Input$1,
		TextArea$1,
		Select$1,
		SelectItem$1,
		DatePicker$1,
		Slider$1,
		CheckBoxGroup$1,
		CheckBoxItem$1,
		RadioGroup$1,
		RadioItem$1,
		SwitchGroup$1,
		SwitchItem$1,
		Button$1,
		Buttons$1,
		ListBlock$1,
		ListItem$1,
		FollowUpBlock$1,
		FollowUpItem$1,
		ChatSectionBlock,
		ChatSectionItem,
		ChatTabs,
		ChatTabItem,
		ChatAccordion,
		ChatAccordionItem,
		Steps$1,
		StepsItem$1,
		ChatCarousel,
		TagBlock$1,
		Tag$1,
		EntityList$1,
		InlineHeader$1,
		Icon,
		IconButton$1,
		EditableTable$1,
		ChipItem,
		Chips$1,
		OptionCard,
		OptionCards$1,
		Text,
		BoldText,
		IconText$1,
		ImageText$1,
		ImageTextLarge$1,
		MetricIndicatorInline$1,
		MetricIndicatorWithStrikethrough$1,
		SnippetCardItem,
		SnippetCardBlock$1,
		OverviewCardItem,
		OverviewCardBlock$1,
		ContextCardItem,
		ContextCardBlock$1,
		CompositeCardItem,
		CompositeCardBlock$1,
		VisualCardItem,
		VisualCardBlock$1
	]
});
//#endregion
export { Accordion, AccordionContent, AccordionItem, AccordionTrigger, AgentInterface, AreaChart, AreaChartCondensed, ArtifactGlyph, ArtifactNav, BarChart, BarChartCondensed, BehindTheScenes, Button, Buttons, CHART_CLASS_PREFIX, CHART_PALETTE_KEYS, Calendar, CalendarHeatmap, Callout, Card, CardHeader, CardSourceContext, CardSourceProvider, CardSourceSchema, Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, CheckBoxGroup, CheckBoxItem, Chips, Citation, CitationItem, CodeBlock, Collapsible, CompositeCard, CompositeCardBlock, ContextCard, ContextCardBlock, DatePicker, DefaultToolCard, DetailedViewPanel, DetailedViewPortalTarget, DotMatrixLoader, EditableTable, EditableTableChangesBar, EntityList, ErrorGlyph, FoldableSectionContent, FoldableSectionItem, FoldableSectionRoot, FoldableSectionTrigger, FollowUpBlock, FollowUpItem, FormControl, FunnelChart, GalleryModal, GenUIUserMessage, HeatmapChart, Hint, HorizontalBarChart, IconButton, IconTag, IconText, IconWrapper, Image, ImageBlock, ImageGallery, ImageSearchGlyph, ImageText, ImageTextLarge, InlineHeader, InlineMarkdownRenderer, Input, Label, LayoutContext, LayoutContextProvider, LegendStoreProvider, LineChart, LineChartCondensed, ListBlock, ListItem, ListedSourceItem, ListedSources, MarkDownRenderer, MetricIndicatorInline, MetricIndicatorWithStrikethrough, MiniAreaChart, MiniBarChart, MiniLineChart, ModelSwitcher, OptionCards, OverviewCardBlock, PieChart, PieChartSkeleton, PrintContext, PrintContextProvider, RadarChart, RadialChart, RadioGroup, RadioItem, ScatterChart, ScrollableTable, SearchGlyph, SectionV2, SegmentedBar, Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectSeparator, SelectTrigger, SelectValue, Separator, ShareThread, ShareThreadModal, SidebarItem, SingleStackedBar, Skeleton, Slider, SliderBlock, SnippetCardBlock, SourceFaviconImage, SourceIcon, Sources, StackedLegend, Steps, StepsItem, SwitchGroup, SwitchItem, THEME_MODE_ATTRIBUTE, THEME_MODE_STORAGE_KEY, Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow, TableSkeleton, Tabs, TabsContent, TabsList, TabsTrigger, Tag, TagBlock, TerminalGlyph, TextArea, TextBlockView, TextCallout, TextContent, TextContentCitation, TextContentWrapper, ThemeContext, ThemeModeToggle, ThemeProvider, ThinkingGlyph, TimelineEntry, TimelineToolCard, ToolActivityRenderer, ToolCall, ToolCallComponent, ToolCallEntry, ToolCallErrorFallback, ToolCallTimeline, ToolLabelsProvider, ToolMessageRenderer, ToolResult, TooltipWrapper, VisualCard, VisualCardBlock, WeatherGlyph, WelcomeGlow, WelcomeMascot, artifactListPath, artifactViewPath, black, calculateScatterDomain, createTheme, defaultDarkTheme, defaultLabel, defaultLightTheme, defineArtifactRenderer, extractToolSources, fetchLLM, formatScatterTooltipValue, getFaviconUrl, getScatterDatasets, humanizeToolName, isChatEmpty, isWelcomeComponent, openSourceInNewTab, openuiAdditionalRules, openuiChatAdditionalRules, openuiChatComponentGroups, openuiChatExamples, openuiChatLibrary, openuiChatPromptOptions, openuiComponentGroups, openuiExamples, openuiLibrary, openuiPromptOptions, pairToolActivity, partialJSONParse, prettyResult, restStorage, safeOpenUrl, safeUrl, swatch, swatchToken, swatchTokens, toolIcon, toolLabel, transformScatterData, useActiveDetailedView, useCardSourceContext, useDetailedView, useLayoutContext, useLegendEntry, useNav, usePrintContext, useSystemThemeMode, useTheme, useThemeModePreference, useToolActivities, useToolCall, useToolLabels, white, withAlpha };

