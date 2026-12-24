import React from "react";
import { useTranslation } from "react-i18next";
import "../translation/i18n";

const TEXT_FIELDS = [
  ["about", "About"],
  ["bio", "Bio"],
  ["history", "History"],
  ["past_events", "PastEvents"],
  ["working_on_projects", "WorkingOnProjects"],
];

/** Read-only public profile. translate=false keeps admin screens in English. */
const OrgProfileDetails = ({ data, translate = false }) => {
  const { t, i18n } = useTranslation();
  const label = translate ? t : i18n.getFixedT("en");
  const website = data?.website || "";

  return (
    <div className="grid md:grid-cols-2 gap-4 my-5">
      <div className="bg-white border rounded-xl p-4">
        <p className="text-sm text-gray-500">{label("EstablishedDate")}</p>
        <p className="font-medium text-one">
          {data?.established_date?.slice(0, 10) || "—"}
        </p>
      </div>
      <div className="bg-white border rounded-xl p-4">
        <p className="text-sm text-gray-500">{label("Website")}</p>
        {/^https?:\/\//i.test(website) ? (
          <a
            href={website}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-blue-600 underline break-all"
          >
            {website}
          </a>
        ) : (
          <p className="font-medium text-one break-all">{website || "—"}</p>
        )}
      </div>
      {TEXT_FIELDS.map(([key, name]) => (
        <div key={key} className="bg-white border rounded-xl p-4 md:col-span-2">
          <p className="text-sm text-gray-500">{label(name)}</p>
          <p className="text-gray-700 whitespace-pre-wrap break-words">
            {data?.[key] || "—"}
          </p>
        </div>
      ))}
    </div>
  );
};

export default OrgProfileDetails;
