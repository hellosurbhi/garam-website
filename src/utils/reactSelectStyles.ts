import type { CSSObjectWithLabel, GroupBase, StylesConfig } from "react-select";

type SelectOptionBase = { value: string; label: string };
type BaseStyles<Option extends SelectOptionBase> = StylesConfig<
  Option,
  boolean,
  GroupBase<Option>
>;

/** Compact pill-shaped selects for the admin filter bar. */
export function adminSelectStyles<
  Option extends SelectOptionBase,
>(): BaseStyles<Option> {
  return {
    control: (base: CSSObjectWithLabel) => ({
      ...base,
      borderRadius: "100px",
      border: "1px solid var(--border)",
      background: "#fff",
      fontFamily: "var(--font-body)",
      fontSize: "13px",
      minHeight: "34px",
      boxShadow: "none",
      cursor: "pointer",
      "&:hover": { borderColor: "var(--border)" },
    }),
    placeholder: (base: CSSObjectWithLabel) => ({
      ...base,
      color: "var(--text-light)",
    }),
    option: (base: CSSObjectWithLabel, state) => ({
      ...base,
      fontFamily: "var(--font-body)",
      fontSize: "13px",
      color: "var(--text)",
      background: state.isSelected
        ? "rgba(0, 0, 0, 0.06)"
        : state.isFocused
          ? "rgba(0, 0, 0, 0.03)"
          : "transparent",
      cursor: "pointer",
    }),
    multiValue: (base: CSSObjectWithLabel) => ({
      ...base,
      borderRadius: "100px",
      background: "var(--cream)",
    }),
    multiValueLabel: (base: CSSObjectWithLabel) => ({
      ...base,
      fontFamily: "var(--font-body)",
      fontSize: "12px",
      color: "var(--text)",
    }),
    menu: (base: CSSObjectWithLabel) => ({
      ...base,
      zIndex: 10,
    }),
  };
}

/** Full-size form selects matching the Apply page design. */
export function formSelectStyles<
  Option extends SelectOptionBase,
>(): BaseStyles<Option> {
  return {
    control: (base: CSSObjectWithLabel, state) => ({
      ...base,
      borderRadius: "12px",
      border: `1px solid ${state.isFocused ? "#DC2626" : "rgba(0, 0, 0, 0.1)"}`,
      boxShadow: state.isFocused ? "0 0 0 3px rgba(220, 38, 38, 0.1)" : "none",
      fontFamily: "var(--font-body)",
      fontSize: "16px",
      background: "#fff",
      padding: "6px 4px",
      minHeight: "48px",
      cursor: "pointer",
      transition: "border-color 0.2s, box-shadow 0.2s",
      "&:hover": {
        borderColor: state.isFocused ? "#DC2626" : "rgba(0, 0, 0, 0.15)",
      },
    }),
    option: (base: CSSObjectWithLabel, state) => ({
      ...base,
      fontFamily: "var(--font-body)",
      fontSize: "16px",
      background: state.isSelected
        ? "rgba(220, 38, 38, 0.15)"
        : state.isFocused
          ? "rgba(220, 38, 38, 0.08)"
          : "transparent",
      color: "var(--charcoal)",
      cursor: "pointer",
      "&:active": { background: "rgba(220, 38, 38, 0.2)" },
    }),
    placeholder: (base: CSSObjectWithLabel) => ({
      ...base,
      color: "rgba(61, 53, 50, 0.35)",
    }),
    singleValue: (base: CSSObjectWithLabel) => ({
      ...base,
      color: "var(--charcoal)",
    }),
    menu: (base: CSSObjectWithLabel) => ({
      ...base,
      background: "#fff",
      borderRadius: "12px",
      boxShadow: "0 4px 20px rgba(0, 0, 0, 0.12)",
      overflow: "hidden",
      zIndex: 10,
    }),
    menuList: (base: CSSObjectWithLabel) => ({
      ...base,
      padding: "4px 0",
    }),
    input: (base: CSSObjectWithLabel) => ({
      ...base,
      fontFamily: "var(--font-body)",
      fontSize: "16px",
      color: "var(--charcoal)",
    }),
    indicatorSeparator: () => ({ display: "none" }) as CSSObjectWithLabel,
    dropdownIndicator: (base: CSSObjectWithLabel) => ({
      ...base,
      color: "rgba(0, 0, 0, 0.3)",
      "&:hover": { color: "var(--charcoal)" },
    }),
  };
}
