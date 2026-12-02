#!/usr/bin/env node
/**
 * Codemod: make the muted paragraph colour explicit.
 *
 * apps/web-vite/app/globals.css used to colour every <p> with `p { color: var(--muted-foreground) }`.
 * coss styles text per element instead, so that rule goes. Before it does, every JSX <p> that sets
 * no text colour of its own gets `text-muted-foreground`, so rendering stays the same:
 * - no className: adds className="text-muted-foreground";
 * - string className (bare or braced): appends the class;
 * - cn()/clsx() call: prepends "text-muted-foreground" as the first argument when no string
 *   argument sets a colour (callers' later classes still win through tailwind-merge);
 * - template literal: prepends the class to its static head.
 * It throws when the colour cannot be known statically (a className variable, a props spread).
 *
 * Usage: node scripts/codemods/explicit-muted-paragraphs.mjs <dir>...
 */

import ts from "typescript";
import { applyEdits, runCodemod } from "./lib/ts-rename.mjs";

const MUTED = "text-muted-foreground";
/** `text-*` utilities that set size, alignment or wrapping rather than colour. */
const NON_COLOR = new Set([
  "xs", "sm", "base", "lg", "xl", "2xl", "3xl", "4xl", "5xl", "6xl", "7xl", "8xl", "9xl",
  "left", "center", "right", "justify", "start", "end",
  "wrap", "nowrap", "balance", "pretty", "ellipsis", "clip",
]);
const CLASS_HELPERS = new Set(["cn", "clsx", "cx", "twMerge"]);

/**
 * True when a class string contains a text colour utility (any variant, opacity modifier or
 * arbitrary colour value). `text-[10px]`-style arbitrary lengths count as sizes.
 * @param {string} classes
 */
export function hasTextColor(classes) {
  return classes.split(/\s+/).some((token) => {
    const utility = token.slice(token.lastIndexOf(":") + 1).replace(/^!/, "");
    if (!utility.startsWith("text-")) return false;
    const value = utility.slice(5).split("/")[0];
    if (NON_COLOR.has(value)) return false;
    if (/^\[\d*\.?\d+(px|rem|em|%|vw|vh|ch)?\]$/.test(value)) return false;
    if (/^\[length:/.test(value)) return false;
    return value.length > 0;
  });
}

/** Every string fragment reachable inside an expression (literals, template parts, nested calls). */
function staticStrings(node, sf) {
  const out = [];
  const visit = (n) => {
    if (ts.isStringLiteralLike(n)) out.push(n.text);
    else if (ts.isTemplateExpression(n)) {
      out.push(n.head.text, ...n.templateSpans.map((s) => s.literal.text));
      n.templateSpans.forEach((s) => visit(s.expression));
      return;
    }
    ts.forEachChild(n, visit);
  };
  visit(node);
  return out;
}

/**
 * True when every class string an expression can produce is a literal: string or template
 * literals, conditionals of those, and `cond && "…"` / `a || "…"` forms.
 */
function isStaticClassExpression(node) {
  if (ts.isParenthesizedExpression(node)) return isStaticClassExpression(node.expression);
  if (ts.isStringLiteralLike(node)) return true;
  if (ts.isTemplateExpression(node)) return node.templateSpans.every((s) => isStaticClassExpression(s.expression));
  if (ts.isConditionalExpression(node)) return isStaticClassExpression(node.whenTrue) && isStaticClassExpression(node.whenFalse);
  if (ts.isBinaryExpression(node)) {
    const op = node.operatorToken.kind;
    if (op === ts.SyntaxKind.AmpersandAmpersandToken) return isStaticClassExpression(node.right);
    if (op === ts.SyntaxKind.BarBarToken || op === ts.SyntaxKind.QuestionQuestionToken) {
      return isStaticClassExpression(node.left) && isStaticClassExpression(node.right);
    }
  }
  return false;
}

/**
 * @param {string} fileName
 * @param {string} text
 * @returns {string}
 */
export function transformSource(fileName, text) {
  const sf = ts.createSourceFile(fileName, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const fail = (message, node) => {
    const { line } = sf.getLineAndCharacterOfPosition(node.getStart(sf));
    throw new Error(`${message} at ${fileName}:${line + 1}`);
  };
  /** @type {{ start: number, end: number, text: string }[]} */
  const edits = [];

  const visit = (node) => {
    if ((ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) && ts.isIdentifier(node.tagName) && node.tagName.text === "p") {
      const props = node.attributes.properties;
      if (props.some(ts.isJsxSpreadAttribute)) fail("cannot decide the colour of a <p> with a props spread", node);
      const classAttr = props.find((a) => ts.isJsxAttribute(a) && a.name.getText(sf) === "className");

      if (!classAttr) {
        edits.push({ start: node.tagName.end, end: node.tagName.end, text: ` className="${MUTED}"` });
      } else {
        const init = classAttr.initializer;
        const literal = init && ts.isStringLiteral(init) ? init : init && ts.isJsxExpression(init) && init.expression && ts.isStringLiteralLike(init.expression) ? init.expression : null;
        if (literal) {
          if (!hasTextColor(literal.text)) {
            const closeQuote = literal.end - 1;
            const sep = literal.text.trim().length > 0 && !/\s$/.test(literal.text) ? " " : "";
            edits.push({ start: closeQuote, end: closeQuote, text: `${sep}${MUTED}` });
          }
        } else if (init && ts.isJsxExpression(init) && init.expression) {
          const expr = init.expression;
          if (!staticStrings(expr, sf).some(hasTextColor)) {
            if (ts.isCallExpression(expr) && ts.isIdentifier(expr.expression) && CLASS_HELPERS.has(expr.expression.text)) {
              const quote = expr.arguments.find(ts.isStringLiteral)?.getText(sf)[0] ?? '"';
              const at = expr.arguments.length > 0 ? expr.arguments[0].getStart(sf) : expr.arguments.pos;
              const tail = expr.arguments.length > 0 ? ", " : "";
              edits.push({ start: at, end: at, text: `${quote}${MUTED}${quote}${tail}` });
            } else if (ts.isTemplateExpression(expr)) {
              // A template is not merged by tailwind-merge: an unknown interpolation could carry a colour
              // that would then clash with the added class, so only fully static templates are rewritten.
              if (!expr.templateSpans.every((span) => isStaticClassExpression(span.expression))) {
                fail("cannot resolve className statically", node);
              }
              const at = expr.head.getStart(sf) + 1;
              edits.push({ start: at, end: at, text: `${MUTED} ` });
            } else {
              fail("cannot resolve className statically", node);
            }
          }
        } else {
          fail("cannot resolve className statically", node);
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);

  return applyEdits(text, edits, [], (message) => {
    throw new Error(`${message} in ${fileName}`);
  });
}

if (import.meta.main) {
  runCodemod("explicit-muted-paragraphs", process.argv.slice(2), (file, text) => transformSource(file, text));
}
