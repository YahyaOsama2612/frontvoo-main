import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { CiSearch } from "react-icons/ci";
import Swal from "sweetalert2";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../translation/i18n";
import api from "../Api/axios";
import useList from "../Hooks/useList";
import SortSelect from "../ui/SortSelect";
import Loader from "../ui/Loader";
import ErrorPage from "../ui/ErrorPage";
import { apiError } from "./fileToDataUrl";

const inputClass =
  "w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-one";

/** base: "/admin" or "/orgnization" */
const AnnouncementsPage = ({ base }) => {
  const isAdmin = base === "/admin";
  const { t, i18n } = useTranslation();
  const tr = (en, ar) => (!isAdmin && i18n.language === "ar" ? ar : en);

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("created_at:desc");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [audience, setAudience] = useState("users");
  const [sending, setSending] = useState(false);
  const { rows, loading, error, reload } = useList(
    `${base}/announcements`,
    "announcements",
    { search, sort },
  );

  const audiences = {
    users: tr("Volunteers", "المتطوعين"),
    organizations: tr("Organizations", "المنظمات"),
    all: tr("Everyone", "الكل"),
  };
  const target = isAdmin
    ? audiences[audience]
    : tr("your volunteers", "متطوعي منظمتك");

  const send = async (e) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) {
      toast.error(tr("Title and message are required", "العنوان والرسالة مطلوبان"));
      return;
    }
    // a notification cannot be recalled, so confirm first
    const answer = await Swal.fire({
      title: tr(`Send to ${target}?`, `إرسال إلى ${target}؟`),
      text: title.trim(),
      icon: "question",
      showCancelButton: true,
      confirmButtonText: tr("Send", "إرسال"),
      cancelButtonText: tr("Cancel", "إلغاء"),
    });
    if (!answer.isConfirmed) return;

    setSending(true);
    try {
      await api.post(`${base}/announcements/add`, {
        title: title.trim(),
        body: body.trim(),
        audience: isAdmin ? audience : "users",
      });
      toast.success(tr("Announcement sent", "تم إرسال الإعلان"));
      setTitle("");
      setBody("");
      reload();
    } catch (err) {
      toast.error(apiError(err, tr("Could not send", "تعذر الإرسال")));
    } finally {
      setSending(false);
    }
  };

  if (loading) return <Loader />;
  if (error) return <ErrorPage onRetry={reload} />;

  return (
    <div className="w-full">
      <ToastContainer />
      <h2 className="text-2xl font-semibold text-three mb-4">
        {tr("Announcements", "الإعلانات")}
      </h2>

      <form
        onSubmit={send}
        className="bg-white rounded-2xl shadow-sm border p-5 mb-6 space-y-3"
      >
        <input
          className={inputClass}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={tr("Title", "العنوان")}
        />
        <textarea
          className={inputClass}
          rows={3}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder={tr("Message", "الرسالة")}
        />
        <div className="flex flex-wrap items-center gap-3">
          {isAdmin ? (
            <label className="text-sm text-gray-700">
              Audience{" "}
              <select
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                className="h-10 border border-one rounded-lg px-2"
              >
                {Object.entries(audiences).map(([value, text]) => (
                  <option key={value} value={value}>
                    {text}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <span className="text-sm text-gray-500">
              {tr("Goes to your organization's volunteers", "يصل إلى متطوعي منظمتك")}
            </span>
          )}
          <button
            disabled={sending}
            className="px-6 py-2 bg-one text-white rounded-lg disabled:opacity-60"
          >
            {tr("Send notification", "إرسال الإشعار")}
          </button>
        </div>
      </form>

      <div className="flex flex-wrap gap-2 mb-4">
        <label className="relative">
          <CiSearch className="absolute left-2 top-3 text-three" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("Search")}
            className="h-10 border-2 border-two rounded-lg pl-8"
          />
        </label>
        <SortSelect
          value={sort}
          onChange={setSort}
          translate={!isAdmin}
          options={[
            ["created_at", "Date"],
            ["title", "Title"],
          ]}
        />
      </div>

      <ul className="space-y-3">
        {rows.length === 0 && (
          <li className="text-center text-gray-500 py-8">
            {tr("No announcements yet", "لا توجد إعلانات")}
          </li>
        )}
        {rows.map((item) => (
          <li key={item.id} className="bg-white border rounded-xl p-4">
            <div className="flex justify-between flex-wrap gap-2">
              <h3 className="font-semibold text-one">{item.title}</h3>
              <span className="text-xs text-gray-400">
                {item.created_at?.slice(0, 10)}
              </span>
            </div>
            <p className="text-sm text-gray-600 whitespace-pre-wrap break-words mt-1">
              {item.body}
            </p>
            {isAdmin && (
              <span className="inline-block mt-2 text-xs bg-four text-three rounded-full px-3 py-1">
                {audiences[item.audience] || item.audience}
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default AnnouncementsPage;
