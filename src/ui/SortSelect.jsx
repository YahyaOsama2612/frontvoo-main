import React from "react";
import { useTranslation } from "react-i18next";
import "../translation/i18n";

/** options: [["column", "Label"], ...]. translate=false keeps admin screens in English. */
const SortSelect = ({ value, onChange, options, translate = false }) => {
  const { t } = useTranslation();
  const label = (text) => (translate ? t(text) : text);

  return (
    <select
      aria-label={label("Sort By")}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="text-[14px] h-10 border border-one rounded-[8px] px-2 bg-white outline-none w-full sm:w-auto"
    >
      <option value="">{label("Sort By")}</option>
      {options.flatMap(([column, text]) =>
        ["asc", "desc"].map((dir) => (
          <option key={`${column}:${dir}`} value={`${column}:${dir}`}>
            {label(text)} {dir === "asc" ? "↑" : "↓"}
          </option>
        )),
      )}
    </select>
  );
};

export default SortSelect;
