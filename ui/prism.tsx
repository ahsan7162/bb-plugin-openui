// Code colouring for OpenUI's CodeBlock and Markdown (vendor/react-ui.js): 300 languages, read when the first code is
// shown. Until then the same code stands there without colours.
import { lazy, Suspense, type ComponentType, type CSSProperties } from "react";

type Props = { style?: Record<string, CSSProperties>; className?: string; language?: string; PreTag?: string; children?: string };
// @ts-expect-error The package has no types.
const Colours = lazy(() => import("react-syntax-highlighter/dist/esm/prism") as Promise<{ default: ComponentType<Props> }>);

export function Prism(props: Props) {
  const plain = (
    <div className={props.className} style={props.style?.['pre[class*="language-"]']}>
      <code style={props.style?.['code[class*="language-"]']}>{props.children}</code>
    </div>
  );
  return (
    <Suspense fallback={plain}>
      <Colours {...props} />
    </Suspense>
  );
}
