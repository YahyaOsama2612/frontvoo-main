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
import { apiError, fileToDataUrl } from "./fileToDataUrl";

const EMPTY = { id: null, name: "", content: "", image: "", preview: "" };
const inputClass =
  "w-full border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-one";

/** base: "/admin" or "/orgnization" */
const NewsPage = ({ base }) => {
  const isAdmin = base === "/admin";
  const { t, i18n } = useTranslation();
  const tr = (en, ar) => (!isAdmin && i18n.language === "ar" ? ar : en);

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("post_date:desc");
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const { rows, loading, error, reload } = useList(`${base}/news`, "news_feeds", {
    search,
    sort,
  });

  const set = (changes) => setForm((f) => ({ ...f, ...changes }));

  const pickImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error(tr("Please choose an image file", "اختر ملف صورة"));
      return;
    }
    const url = await fileToDataUrl(file);
    set({ image: url, preview: url });
  };

  const save = async (e) => {
    e.preventDefault();
    if (!form.content.trim()) {
      toast.error(tr("Content is required", "المحتوى مطلوب"));
      return;
    }
    const body = { content: form.content.trim() };
    if (form.name.trim()) body.name = form.name.trim();
    if (form.image) body.image = form.image; // only a newly chosen image
    setSaving(true);
    try {
      if (form.id) {
        await api.put(`${base}/news/update/${form.id}`, body);
      } else {
        await api.post(`${base}/news/add`, { video: "", ...body });
      }
      toast.success(tr("News saved", "تم حفظ الخبر"));
      setForm(null);
      reload();
    } catch (err) {
      toast.error(apiError(err, tr("Could not save", "تعذر الحفظ")));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (item) => {
    const answer = await Swal.fire({
      title: tr("Delete this news post?", "حذف هذا الخبر؟"),
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: tr("Delete", "حذف"),
      cancelButtonText: tr("Cancel", "إلغاء"),
    });
    if (!answer.isConfirmed) return;
    try {
      await api.delete(`${base}/news/delete/${item.id}`);
      reload();
    } catch (err) {
      toast.error(apiError(err, tr("Could not delete", "تعذر الحذف")));
    }
  };

  if (loading) return <Loader />;
  if (error) return <ErrorPage onRetry={reload} />;

  return (
    <div className="w-full">
      <ToastContainer />
      <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
        <h2 className="text-2xl font-semibold text-three">
          {tr("News", "الأخبار")}
        </h2>
        <div className="flex flex-wrap gap-2 items-center">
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
              ["post_date", "Date"],
              ["name", "Name"],
            ]}
          />
          <button
            onClick={() => setForm(EMPTY)}
            className="h-10 px-4 bg-one text-white rounded-lg"
          >
            + {tr("Add news", "إضافة خبر")}
          </button>
        </div>
      </div>

      {form && (
        <form
          onSubmit={save}
          className="bg-white rounded-2xl shadow-sm border p-5 mb-5 space-y-3"
        >
          <input
            className={inputClass}
            value={form.name}
            onChange={(e) => set({ name: e.target.value })}
            placeholder={tr("Publisher name", "اسم الناشر")}
          />
          <textarea
            className={inputClass}
            rows={4}
            value={form.content}
            onChange={(e) => set({ content: e.target.value })}
            placeholder={tr("Content", "المحتوى")}
          />
          <input type="file" accept="image/*" onChange={pickImage} />
          {form.preview && (
            <img src={form.preview} alt="" className="h-32 rounded-lg" />
          )}
          <div className="flex gap-2">
            <button
              disabled={saving}
              className="px-6 py-2 bg-one text-white rounded-lg disabled:opacity-60"
            >
              {form.id ? tr("Save", "حفظ") : tr("Publish", "نشر")}
            </button>
            <button
              type="button"
              onClick={() => setForm(null)}
              className="px-6 py-2 bg-gray-100 rounded-lg"
            >
              {tr("Cancel", "إلغاء")}
            </button>
          </div>
        </form>
      )}

      {rows.length === 0 ? (
        <p className="text-center text-gray-500 py-10">
          {tr("No news yet", "لا توجد أخبار")}
        </p>
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {rows.map((item) => (
            <article
              key={item.id}
              className="bg-white border rounded-2xl overflow-hidden flex flex-col"
            >
              {item.image_link && (
                <img
                  src={item.image_link}
                  alt=""
                  className="h-44 w-full object-cover"
                />
              )}
              <div className="p-4 flex-1 flex flex-col gap-2">
                <h3 className="font-semibold text-one">{item.name}</h3>
                <p className="text-sm text-gray-600 whitespace-pre-wrap break-words">
                  {item.content}
                </p>
                <span className="text-xs text-gray-400 mt-auto">
                  {item.post_date?.slice(0, 10)}
                </span>
                <div className="flex gap-4 text-sm">
                  <button
                    className="text-blue-600 underline"
                    onClick={() => {
                      setForm({
                        ...EMPTY,
                        id: item.id,
                        name: item.name || "",
                        content: item.content || "",
                        preview: item.image_link || "",
                      });
                      document.querySelector("main")?.scrollTo(0, 0);
                    }}
                  >
                    {tr("Edit", "تعديل")}
                  </button>
                  <button className="text-five underline" onClick={() => remove(item)}>
                    {tr("Delete", "حذف")}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default NewsPage;
