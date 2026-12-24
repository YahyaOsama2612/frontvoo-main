import React from "react";
import { useTranslation } from "react-i18next";
import "../translation/i18n";

const StatusSelect = ({ value, onChange, options, allLabel, translate = false }) => {
  const { t } = useTranslation();
  const label = (text) => (translate ? t(text) : text);

  return (
    <select
      aria-label={label("Status")}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="text-[14px] h-10 border border-one rounded-[8px] px-2 bg-white outline-none"
    >
      {allLabel && <option value="">{label(allLabel)}</option>}
      {options.map(([val, text]) => (
        <option key={val} value={val}>
          {label(text)}
        </option>
      ))}
    </select>
  );
};

export default StatusSelect;
