// Define and Use, without React: a reply's Define("ticket", view, data) saves its block's source (server.ts stores
// it per thread); a later Use("ticket", newData) rebuilds that block as a program whose root is the Define and the
// block's Styles, with the data statement replaced by newData (lang-core's mergeStatements drops everything else,
// a Look included). Also the call finder that check_openui uses for Style and Use. Shared by server and browser.
import { mergeStatements, parseExpression, split, tokenize, walkAST, type ASTNode } from "@openuidev/lang-core";

export const DEFINE_NAME = /^[a-z][a-z0-9-]{0,39}$/;
export const MAX_DEFINE_CHARS = 30_000; // one block's source
export const MAX_DEFINES = 50; // names per thread
export const MAX_USE_DEPTH = 3; // programs inside programs (Use, LiveFile); one that shows itself stops here

type Statement = { id: string; ast: ASTNode | null };

function statements(program: string): Statement[] {
  return split(tokenize(program)).map((s) => {
    try {
      return { id: s.id, ast: parseExpression(s.tokens) };
    } catch {
      return { id: s.id, ast: null };
    }
  });
}

const isCall = (ast: ASTNode | null, name: string): ast is Extract<ASTNode, { k: "Comp" }> => ast?.k === "Comp" && ast.name === name;
const str = (ast: ASTNode | undefined) => (ast?.k === "Str" ? ast.v : null);

/**
 * The string first argument of every call to a component, at any depth: Style("css") or Use("name", ...). A
 * reference to a statement holding a string (css = Style(sheet), sheet = "...") is followed one level.
 */
export function callArgs(program: string, component: string): string[] {
  const all = statements(program);
  const strings = new Map(all.flatMap((s) => (s.ast?.k === "Str" ? [[s.id, s.ast.v] as const] : [])));
  const found: string[] = [];
  for (const { ast } of all) {
    if (!ast) continue;
    walkAST(ast, (node) => {
      if (!isCall(node, component)) return;
      const first = node.args[0];
      const value = str(first) ?? (first?.k === "Ref" ? strings.get(first.n) : undefined);
      if (typeof value === "string") found.push(value);
    });
  }
  return found;
}

/** The names a program Defines, in order. */
export const definedNames = (program: string) => callArgs(program, "Define").filter((name) => DEFINE_NAME.test(name));

/** A value as an openui-lang literal: JSON is valid openui-lang (checked by define.test.ts). */
const literal = (value: unknown) => JSON.stringify(value === undefined ? null : value) ?? "null";

/**
 * The program a Use(name, data) renders: the defining block's source, rooted at its Define(name, ...) and its
 * Styles, with Define's data statement set to data. Null when the block defines no such name.
 */
export function programFor(program: string, name: string, data: unknown): string | null {
  const all = statements(program);
  const define = all.find((s) => isCall(s.ast, "Define") && str(s.ast.args[0]) === name);
  if (!define || !isCall(define.ast, "Define")) return null;
  const styles = all.filter((s) => isCall(s.ast, "Style")).map((s) => s.id);
  const dataArg = define.ast.args[2];
  const patch = [`root = Stack([${[...styles, define.id].join(", ")}])`];
  if (dataArg?.k === "Ref" && data !== undefined) patch.push(`${dataArg.n} = ${literal(data)}`);
  return mergeStatements(program, patch.join("\n"));
}
