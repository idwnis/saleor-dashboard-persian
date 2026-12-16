import postcssRTLCSS from "postcss-rtlcss";
import { Mode } from "postcss-rtlcss/options";

// Right-to-left (Persian, Arabic): writes a mirrored version of every left/right CSS rule.
// "combined" splits such a rule into a left-to-right and a right-to-left one. The default,
// "override", instead resets the opposite side to 0, which loses spacing set by another class
// (`padding: 8px 24px` on a cell, `padding-right: 4px` on its modifier). :where() keeps each
// rule's specificity as it was, so nothing changes for left-to-right languages.
const mirrorCss = postcssRTLCSS({
  mode: Mode.combined,
  processKeyFrames: true,
  ltrPrefix: ':where(html:not([dir="rtl"]))',
  rtlPrefix: ':where([dir="rtl"])',
});
export const rtlStyles = {
  postcssPlugin: "postcss-rtlcss-saleor",
  Once(root, helpers) {
    // The data grid (Glide) only knows left-to-right. The whole grid is flipped instead; see Datagrid/rtl.
    if (root.source?.input?.file?.includes("@glideapps")) {
      return;
    }

    return mirrorCss.Once(root, helpers);
  },
};
