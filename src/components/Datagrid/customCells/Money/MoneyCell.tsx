import { type Locale } from "@dashboard/components/Locale/Locale";
import { formatTomanToParts, isTomanDisplay } from "@dashboard/components/Money/toman";
import {
  type CustomCell,
  type CustomRenderer,
  getMiddleCenterBias,
  GridCellKind,
  type ProvideEditorCallback,
} from "@glideapps/glide-data-grid";

import { usePriceField } from "../../../PriceField/usePriceField";
import { type NumericEditorEmpty, useDatagridNumericEdit } from "../useDatagridNumericEdit";
import { drawBreakdownMarker, drawCurrency, hasDiscountValue } from "./utils";

interface MoneyCellProps {
  readonly kind: "money-cell";
  readonly currency: string;
  readonly value: number | number[] | null;
  /** When true, draws a subtle dot signalling the price has a breakdown. */
  readonly hasBreakdown?: boolean;
}

export type MoneyCell = CustomCell<MoneyCellProps>;

const MoneyCellEdit: ReturnType<ProvideEditorCallback<MoneyCell>> = ({
  value: cell,
  onChange: onChangeBase,
  initialValue,
  isHighlighted,
}) => {
  const committedValue = Array.isArray(cell.data.value) ? null : cell.data.value;
  const commit = (next: number | NumericEditorEmpty): void => {
    onChangeBase({
      ...cell,
      data: {
        ...cell.data,
        value: typeof next === "number" ? next : null,
      },
    });
  };
  const { draft, inputRef, setDraft } = useDatagridNumericEdit({
    committedValue,
    emptyValue: null,
    initialValue,
    isHighlighted,
    onCommit: commit,
  });
  const { onChange, onKeyDown, minValue, step } = usePriceField(cell.data.currency, event => {
    const next = event.target.value;

    commit(typeof next === "number" && Number.isFinite(next) ? next : null);
  });

  // TODO: range is read only - we don't need support for editing,
  // it is better to split component into range and editable money cell
  return (
    <input
      ref={inputRef}
      type="number"
      onChange={event => {
        setDraft(event.target.value);
        onChange(event);
      }}
      onKeyDown={onKeyDown}
      value={Array.isArray(cell.data.value) ? "" : draft}
      min={minValue}
      step={step}
      autoFocus
    />
  );
};

/**
 * Joins the parts between currency parts into one, so a number is drawn as one text.
 * In right-to-left languages the grid is mirrored and every drawn text is flipped back on its
 * own (see `rtl/mirroredCanvas.ts`); a number drawn in pieces would come out as «۰۰۰٬۸۵۰».
 */
export const joinNumberParts = (parts: Intl.NumberFormatPart[]): Intl.NumberFormatPart[] =>
  parts.reduce<Intl.NumberFormatPart[]>((joined, part) => {
    const last = joined.at(-1);

    if (part.type !== "currency" && last && last.type !== "currency") {
      return [...joined.slice(0, -1), { type: last.type, value: last.value + part.value }];
    }

    return [...joined, { type: part.type, value: part.value }];
  }, []);

interface MoneyCellPartsInput {
  currency: string;
  value: number | number[] | null;
  displayValue: number;
  isRange: boolean;
  locale: Locale;
}

/**
 * Parts to draw: `format` with the currency code, `shortFormat` with the symbol for
 * narrow cells. IRR in Persian is drawn in toman (see `Money/toman.ts`).
 */
export const getMoneyCellParts = ({
  currency,
  value,
  displayValue,
  isRange,
  locale,
}: MoneyCellPartsInput): {
  format: Intl.NumberFormatPart[];
  shortFormat: Intl.NumberFormatPart[];
} | null => {
  const range: [number, number] | null =
    isRange && Array.isArray(value) ? [value[0], value[1]] : null;

  if (isTomanDisplay(currency, locale)) {
    const parts = formatTomanToParts(range ?? displayValue);

    return { format: parts, shortFormat: parts };
  }

  const codeFormatter = new Intl.NumberFormat(locale, {
    style: "currency",
    currencyDisplay: "code",
    currency,
  });
  const symbolFormatter = new Intl.NumberFormat(locale, {
    style: "currency",
    currencyDisplay: "symbol",
    currency,
  });

  if (!("formatRangeToParts" in codeFormatter)) {
    return null;
  }

  return {
    format: range
      ? (codeFormatter.formatRangeToParts(range[0], range[1]) as Intl.NumberFormatPart[])
      : codeFormatter.formatToParts(displayValue),
    shortFormat: range
      ? (symbolFormatter.formatRangeToParts(range[0], range[1]) as Intl.NumberFormatPart[])
      : symbolFormatter.formatToParts(displayValue),
  };
};

export const moneyCellRenderer = (locale: Locale): CustomRenderer<MoneyCell> => ({
  kind: GridCellKind.Custom,
  isMatch: (c): c is MoneyCell => (c.data as any).kind === "money-cell",
  draw: (args, cell) => {
    const { ctx, theme, rect } = args;
    const { currency, value, hasBreakdown } = cell.data;
    const isRange = Array.isArray(value);
    const displayValue = isRange ? value[0] : value;

    if (!hasDiscountValue(displayValue) || !currency) {
      return true;
    }

    const parts = getMoneyCellParts({ currency, value, displayValue, isRange, locale });

    if (!parts) {
      return true;
    }

    const { format, shortFormat } = parts;

    // TODO: replace with macaw-ui theme font weight values
    ctx.font = `550 ${theme.baseFontStyle} ${theme.fontFamily}`;

    const w = ctx.measureText(format.map(x => x.value).join(""));
    const isHugging = w.width > rect.width - theme.cellHorizontalPadding * 2;

    let drawingPosition = rect.x + rect.width - theme.cellHorizontalPadding;
    const y = rect.y + rect.height / 2 + getMiddleCenterBias(ctx, theme);
    const displayFormat = isHugging ? shortFormat : format;

    for (const item of joinNumberParts(displayFormat).reverse()) {
      ctx.textAlign = "right";

      if (item.type === "currency" && item.value.length > 2) {
        ctx.fillStyle = theme.textLight;
      } else {
        ctx.fillStyle = theme.textDark;
      }

      if (item.type === "currency" && item.value.length > 2 && !isHugging) {
        ctx.save();
        drawCurrency(ctx, theme, rect, item.value);
        ctx.restore();
      } else {
        ctx.fillText(item.value, drawingPosition, y);

        const textWidth = ctx.measureText(item.value).width;

        drawingPosition -= textWidth;
      }
    }

    if (hasBreakdown) {
      drawBreakdownMarker(ctx, theme, rect);
    }

    return true;
  },
  provideEditor: () => ({
    editor: MoneyCellEdit,
    disablePadding: true,
    deletedValue: cell => ({
      ...cell,
      copyData: "",
      data: {
        ...cell.data,
        value: null,
      },
    }),
  }),
  onPaste: (value, data) => ({
    ...data,
    value: parseFloat(value),
  }),
});
