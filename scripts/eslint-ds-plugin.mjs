/**
 * DS-08 — Design System ESLint rules (zero dependencies).
 *
 * Only rules that are DETERMINISTIC and currently at ZERO violations are
 * registered as lint ERRORS, so `npm run lint` stays clean while blocking
 * the two cheapest-to-introduce regressions:
 *
 *   ds/no-physical-direction  marginLeft / marginRight / paddingLeft /
 *                             paddingRight in props or style objects —
 *                             accidental RTL regressions (DS-06 contract).
 *                             Use ms/me/ps/pe or insetInlineStart/End.
 *
 *   ds/no-raw-box-shadow      raw boxShadow string literals — bypasses the
 *                             elevation token ladder in theme.shadows.
 *
 * Everything else (raw colors, numeric borderRadius, raw fontWeight, raw
 * font sizes, spacing literals) is measured by the ratchet audit instead:
 * `node scripts/design-system-audit.cjs --check`. Those categories still
 * carry baseline debt or unavoidable false positives (icon sizes, chart
 * geometry), so an ESLint error would either fail today's lint or be
 * noise-prone. See docs/design-system/README.md.
 *
 * The theme layer (`src/app/theme/`) is exempt: it DEFINES these values.
 */

const PHYSICAL_DIRECTION_PROPERTIES = new Set([
  "marginLeft",
  "marginRight",
  "paddingLeft",
  "paddingRight",
]);

function isThemeLayer(filename) {
  return /[\\/]src[\\/]app[\\/]theme[\\/]/.test(filename);
}

function keyName(node) {
  if (!node) return null;
  if (node.type === "Identifier") return node.name;
  if (node.type === "Literal" && typeof node.value === "string") return node.value;
  if (node.type === "JSXIdentifier") return node.name;
  return null;
}

const noPhysicalDirection = {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow physical direction spacing (RTL regression risk)",
    },
    schema: [],
    messages: {
      physical:
        "'{{name}}' is a physical direction property. Use 'ms'/'me'/'ps'/'pe' (sx) or 'insetInlineStart'/'insetInlineEnd' so the layout mirrors correctly in RTL.",
    },
  },
  create(context) {
    const filename = context.filename ?? context.getFilename();
    if (isThemeLayer(filename)) return {};

    const check = (node, name) => {
      if (!PHYSICAL_DIRECTION_PROPERTIES.has(name)) return;
      context.report({ node, messageId: "physical", data: { name } });
    };

    return {
      Property(node) {
        const name = keyName(node.key);
        if (name) check(node.key, name);
      },
      JSXAttribute(node) {
        const name = keyName(node.name);
        if (name) check(node.name, name);
      },
    };
  },
};

const noRawBoxShadow = {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow raw boxShadow string literals (use theme.shadows / elevation tokens)",
    },
    schema: [],
    messages: {
      rawShadow:
        "Raw boxShadow literal bypasses the elevation tokens. Use theme.shadows[n] (or the elevation ladder in src/app/theme/tokens.ts).",
    },
  },
  create(context) {
    const filename = context.filename ?? context.getFilename();
    if (isThemeLayer(filename)) return {};

    const report = (node) => context.report({ node, messageId: "rawShadow" });

    const isRawShadowValue = (valueNode) => {
      if (!valueNode) return false;
      // `shadows[3]`, `elevation.light[2]`, `theme.shadows[1]` — token-backed.
      if (valueNode.type !== "Literal" && valueNode.type !== "TemplateLiteral") return false;
      if (valueNode.type === "TemplateLiteral") {
        // Template with interpolation is token-backed; a static one is raw.
        if (valueNode.expressions.length > 0) return false;
        const raw = valueNode.quasis.map((q) => q.value.cooked).join("");
        return raw.trim() !== "" && raw.trim() !== "none";
      }
      if (typeof valueNode.value !== "string") return false;
      return valueNode.value.trim() !== "none";
    };

    return {
      Property(node) {
        if (keyName(node.key) !== "boxShadow") return;
        if (isRawShadowValue(node.value)) report(node.value);
      },
      JSXAttribute(node) {
        if (keyName(node.name) !== "boxShadow") return;
        if (node.value && node.value.type === "Literal" && isRawShadowValue(node.value)) {
          report(node.value);
        }
      },
    };
  },
};

const dsPlugin = {
  rules: {
    "no-physical-direction": noPhysicalDirection,
    "no-raw-box-shadow": noRawBoxShadow,
  },
};

export default dsPlugin;
