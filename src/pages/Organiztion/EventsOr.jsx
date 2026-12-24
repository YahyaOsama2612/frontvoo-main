import React, { useEffect, useState } from "react";
import { CiSearch, CiEdit } from "react-icons/ci";
import { FaPlus } from "react-icons/fa6";
import { useNavigate } from "react-router-dom";
import filter from "../../assets/filter.svg";
import Swal from "sweetalert2";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import axios from "axios";
import { RiDeleteBin6Line } from "react-icons/ri";
import { useTranslation } from "react-i18next";
import ReusableTable from "../../ui/ReusableTable";
import Loader from "../../ui/Loader";
import useList from "../../Hooks/useList";
import SortSelect from "../../ui/SortSelect";

const EventsOr = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("");
  const [sort, setSort] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedDate, setSelectedDate] = useState("");
  const list = useList("/ornization/event", "events", {
    search: searchQuery,
    sort,
    field: selectedFilter,
    serverFields: ["name", "location", "description", "status"],
  });
  const { loading, error } = list;
  const read = list.reload;
  useEffect(() => {
    setCurrentPage(1);
    setSelectedIds([]);
  }, [searchQuery, selectedFilter, sort, selectedDate]);
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === "ar";
  const [selectedIds, setSelectedIds] = useState([]);
  const handleChange = (e) => {
    setSelectedFilter(e.target.value);
  };

  const handleDelete = (userId, userName) => {
    const token = localStorage.getItem("token");

    Swal.fire({
      title: `Are you sure you want to delete ${userName}?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes",
      cancelButtonText: "No",
    }).then((result) => {
      if (result.isConfirmed) {
        axios
          .delete(
            `https://backndVoo.voo-hub.com/api/ornization/event/delete/${userId}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            },
          )
          .then(() => {
            read();
            Swal.fire(
              "Deleted!",
              `${userName} has been deleted successfully.`,
              "success",
            );
          })
          .catch(() => {
            Swal.fire(
              "Error!",
              `There was an error while deleting ${userName}.`,
              "error",
            );
          });
      } else {
        Swal.fire("Cancelled", `${userName} was not deleted.`, "info");
      }
    });
  };
  const handleEdit = (id) => {
    navigate("/organizeation/addeventsor", { state: { sendData: id } });
  };


  const handleChangedata = (e) => {
    setSelectedDate(e.target.value); // value هي بصيغة YYYY-MM-DD
  };

  const filteredData = list.rows.filter(
    (item) => !selectedDate || item.date === selectedDate,
  );
  const cheose = ["Filter", "name", "date", "start_time", "location"];
  const labelMap = {
    Filter: t("Filter"),
    name: t("Events"),
    date: t("date"),
    start_time: t("start"),
    location: t("location"),
  };


  const rowsPerPage = 10;
  const pageCount = Math.ceil(filteredData.length / rowsPerPage);

  const paginatedData = filteredData.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage,
  );

  const handleBulkDelete = () => {
    const token = localStorage.getItem("token");

    Swal.fire({
      title: `Are you sure you want to delete ${selectedIds.length} events?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes",
    }).then((result) => {
      if (result.isConfirmed) {
        axios
          .delete(
            "https://backndVoo.voo-hub.com/api/ornization/event/deleteGroup",
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
              data: {
                ids: selectedIds,
              },
            },
          )
          .then(() => {
            toast.success("Selected event deleted successfully");
            setSelectedIds([]);
            read();
          })
          .catch(() => toast.error("Error deleting some event"));
      }
    });
  };
  const columns = [
    {
      header: t("S/N"),
      render: (_, i) => (currentPage - 1) * rowsPerPage + i + 1,
    },
    {
      header: t("Events"),
      render: (row) => row.name,
    },
    {
      header: t("date"),
      render: (row) => row.date,
    },
    {
      header: t("start"),
      render: (row) => row.start_time || "N/A",
    },
    {
      header: t("end"),
      render: (row) => row.end_time || "N/A",
    },
    {
      header: t("Details"),
      render: (row) => (
        <button
          className=" underline  text-blue-600 hover:text-blue-800"
          onClick={() =>
            navigate("/organizeation/eventsdetails", {
              state: { sendData: row.id },
            })
          }
        >
          {t("Details")}
        </button>
      ),
    },
    {
      header: t("Operation"),
      render: (row) => (
        <button
          className="underline   text-blue-600 hover:text-blue-800"
          onClick={() =>
            navigate("/organizeation/OperationOr", {
              state: { sendData: row.id },
            })
          }
        >
          {t("Operation")}
        </button>
      ),
    },
    {
      header: t("location"),
      render: (row) => row.location,
    },
    {
      header: (
        <input
          type="checkbox"
          checked={
            selectedIds.length === paginatedData.length &&
            paginatedData.length > 0
          }
          onChange={(e) => {
            if (e.target.checked) {
              setSelectedIds(paginatedData.map((i) => i.id));
            } else setSelectedIds([]);
          }}
        />
      ),
      render: (row) => (
        <input
          type="checkbox"
          checked={selectedIds.includes(row.id)}
          onChange={(e) => {
            if (e.target.checked) {
              setSelectedIds((p) => [...p, row.id]);
            } else {
              setSelectedIds((p) => p.filter((id) => id !== row.id));
            }
          }}
        />
      ),
    },
    {
      header: t("Action"),
      render: (row) => (
        <div className="flex items-center">
          <CiEdit
            className="w-[22px] h-[22px] text-six cursor-pointer"
            onClick={() => handleEdit(row.id)}
          />
          <RiDeleteBin6Line
            className="w-[22px] h-[22px] ml-2 text-red-500 cursor-pointer"
            onClick={() => handleDelete(row.id, row.name)}
          />
        </div>
      ),
    },
  ];
  if (loading) {
    return <Loader />;
  }
  return (
    <div className="w-full">
      {/* TOP BAR */}
      <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-4 mb-6">
        {/* SEARCH */}
        <div className="relative w-full lg:w-[30%]">
          <input
            placeholder={t("Search")}
            className="w-full h-10 lg:h-[48px] border-2 border-two rounded-[8px] pl-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <CiSearch className="w-4 h-4 md:w-6 text-three absolute left-2 top-3" />
        </div>

        {/* RIGHT CONTROLS */}
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto justify-start lg:justify-end">
          {/* DATE */}
          <input
            type="date"
            value={selectedDate}
            onChange={handleChangedata}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm w-full sm:w-auto"
          />

          {/* SORT */}
          <SortSelect
          value={sort}
          onChange={setSort}
          options={[["date", "date"], ["start_time", "start"], ["name", "Name"], ["status", "Status"]]}
          translate
        />

          {/* FILTER */}
          <div className="flex items-center bg-three py-1 px-2 rounded-[8px] gap-1 h-10 w-full sm:w-auto">
            <img src={filter} className="w-4 h-4 md:w-6 md:h-6" />

            <select
              value={selectedFilter}
              onChange={handleChange}
              className="w-full sm:w-24 text-[16px] bg-transparent text-white outline-none"
              style={{ appearance: "none" }}
            >
              {cheose.map((option, index) => (
                <option key={index} value={option} className="text-black">
                  {labelMap[option] || option}
                </option>
              ))}
            </select>
          </div>

          {/* ADD BUTTON */}
          <button
            onClick={() => navigate("/organizeation/addeventsor")}
            className="flex items-center justify-center gap-1 h-10 bg-white border-one border px-3 rounded-[8px] w-full sm:w-auto"
          >
            <FaPlus className="text-one w-4 h-4" />
            <span className="text-[16px] font-medium text-one">
              {isArabic ? "أضافة" : "Add"}
            </span>
          </button>
        </div>
      </div>

      {/* BULK DELETE */}
      {selectedIds.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          <button
            className="bg-one/80 text-white px-4 py-2 rounded"
            onClick={handleBulkDelete}
          >
            {t("DeleteSelected")}
          </button>
        </div>
      )}

      {/* TABLE */}
      <div className="w-full overflow-x-auto">
        <ReusableTable
          columns={columns}
          data={paginatedData}
          currentPage={currentPage}
          pageCount={pageCount}
          onPageChange={setCurrentPage}
        />
      </div>

      <ToastContainer />
    </div>
  );
};

export default EventsOr;
