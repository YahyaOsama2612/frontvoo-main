import React, { useEffect, useState } from "react";
import { CiSearch, CiEdit } from "react-icons/ci";
import { FaPlus } from "react-icons/fa6";
import filter from "../../assets/filter.svg";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import axios from "axios";
import { RiDeleteBin6Line } from "react-icons/ri";
import { useTranslation } from "react-i18next";
import ReusableTable from "../../ui/ReusableTable";
import Swal from "sweetalert2";
import Loader from "../../ui/Loader";
import useList from "../../Hooks/useList";
import SortSelect from "../../ui/SortSelect";
import StatusSelect from "../../ui/StatusSelect";
import api from "../../Api/axios";

const RequestsOr = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("");
  const [sort, setSort] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [status, setStatus] = useState("pending");
  const list = useList("/orgnization/request", "requests", {
    search: searchQuery,
    sort,
    field: selectedFilter,
    status,
    sortValue: (row, column) =>
      column === "date" || column === "start_time"
        ? (row.event || row.task)?.[column]
        : row[column],
  });
  const { loading, error } = list;
  const read = list.reload;
  useEffect(() => {
    setCurrentPage(1);
    setSelectedIds([]);
  }, [searchQuery, selectedFilter, sort, status]);
  const { t } = useTranslation();
  const [selectedIds, setSelectedIds] = useState([]);


  const handleChange = (e) => {
    setSelectedFilter(e.target.value);
  };

  const filteredData = list.rows;

  const cheose = [
    "Filter",
    "request_type",
    "user.email",
    "task.name",
    "event.name",
    "orgnization.name",
  ];
  const labelMap = {
    Filter: t("Filter"),
    request_type: t("Type"),
    "user.email": t("Email"),
    "task.name": t("Task"),
    "event.name": t("Event"),
    "orgnization.name": t("Orgnization"),
  };
  const rowsPerPage = 10;
  const pageCount = Math.ceil(filteredData.length / rowsPerPage);

  const paginatedData = filteredData.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage,
  );

  const handleAccept = (id) => {
    const token = localStorage.getItem("token");
    axios
      .put(
        `https://backndVoo.voo-hub.com/api/orgnization/request/accept/${id}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      )
      .then(() => {
        toast.success("Request accepted successfully");
        read(); // Force re-render to update the table
      })
      .catch(() => {
        toast.error("Error accepting request");
      });
  };

  const handleReject = (id) => {
    const token = localStorage.getItem("token");
    axios
      .put(
        `https://backndVoo.voo-hub.com/api/orgnization/request/reject/${id}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      )
      .then(() => {
        toast.success("Request rejected successfully");
        read(); // Force re-render to update the table
      })
      .catch(() => {
        toast.error("Error rejecting request");
      });
  };

  const handleBulkAction = (action, label) => {
    Swal.fire({
      title: `${label} ${selectedIds.length} selected request(s)?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes",
    }).then((result) => {
      if (!result.isConfirmed) return;
      api
        .post("/orgnization/request/bulk", { ids: selectedIds, action })
        .then(() => {
          read();
          setSelectedIds([]);
          toast.success("Bulk action completed");
        })
        .catch((err) =>
          toast.error(err.response?.data?.message || "Bulk action failed"),
        );
    });
  };
  const columns = [
    {
      header: t("S/N"),
      render: (_, index) => (currentPage - 1) * rowsPerPage + index + 1,
    },
    {
      header: t("Type"),
      accessor: "request_type",
      render: (item) => item?.request_type,
    },
    {
      header: t("User"),
      render: (item) => (
        <div className="flex flex-col gap-0.5">
          <span className="text-[12px]">{item?.user?.name}</span>
          <span className="text-[10px]">{item?.user?.email}</span>
        </div>
      ),
    },
    {
      header: t("Event/Task"),
      render: (item) =>
        item?.event?.name ? item?.event?.name : item?.task?.name,
    },
    {
      header: t("Date"),
      render: (item) => item?.event?.date || item?.task?.date,
    },
    {
      header: t("Time"),
      render: (item) => item?.event?.start_time || item?.task?.start_time,
    },
    {
      header: t("Organization"),
      render: (item) => item?.orgnization?.name,
    },
    {
      header: t("Status"),
      render: (item) => (
        <span className="bg-eight rounded-circle px-2 py-1 text-three">
          {item?.status ?? "N/A"}
        </span>
      ),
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
            } else {
              setSelectedIds([]);
            }
          }}
        />
      ),
      render: (item) => (
        <input
          type="checkbox"
          checked={selectedIds.includes(item.id)}
          onChange={(e) => {
            if (e.target.checked) {
              setSelectedIds((prev) => [...prev, item.id]);
            } else {
              setSelectedIds((prev) => prev.filter((id) => id !== item.id));
            }
          }}
        />
      ),
    },
    {
      header: t("Action"),
      render: (item) => (
        <select
          className="text-white bg-one px-4 py-2 rounded-md text-[12px]"
          onChange={(e) => {
            if (e.target.value === "accept") handleAccept(item.id);
            if (e.target.value === "reject") handleReject(item.id);
          }}
          defaultValue=""
        >
          <option value="" disabled>
            Select
          </option>
          <option value="accept">Accept</option>
          <option value="reject">Reject</option>
        </select>
      ),
    },
  ];
  if (loading) {
    return <Loader />;
  }
  return (
    <div className="w-full">
      {/* Top Controls */}
      <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
        {/* Search */}
        <div className="relative w-full md:w-auto">
          <input
            placeholder={t("Search")}
            className="w-full md:min-w-[250px] h-10 lg:h-[48px] border-2 border-two rounded-[8px] pl-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <CiSearch className="w-4 h-4 md:w-6 text-three font-medium absolute left-2 top-3 md:top-3" />
        </div>

        {/* Right Controls */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {/* Sort */}
          <SortSelect
          value={sort}
          onChange={setSort}
          options={[["created_at", "Created"], ["date", "date"], ["start_time", "start"], ["status", "Status"]]}
          translate
        />
        <StatusSelect
          value={status}
          onChange={setStatus}
          options={[["pending", "StatusPending"], ["accepted", "StatusAccepted"], ["rejected", "StatusRejected"], ["attend", "StatusAttend"], ["lost", "StatusLost"]]}
          translate
        />

          {/* Filter */}
          <button className="flex justify-center items-center bg-three py-1 px-2 rounded-[8px] gap-1 h-10">
            <img src={filter} className="w-4 h-4 md:w-6 md:h-6" />

            <select
              style={{
                appearance: "none",
                WebkitAppearance: "none",
                MozAppearance: "none",
                paddingRight: "20px",
                backgroundImage: "none",
              }}
              value={selectedFilter}
              onChange={handleChange}
              className="w-24 md:w-20 text-[14px] md:text-[16px] h-9 text-white bg-one px-1 rounded-[8px] outline-none"
            >
              {cheose.map((option, index) => (
                <option key={index} value={option}>
                  {labelMap[option] || option}
                </option>
              ))}
            </select>
          </button>
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedIds.length > 0 && (
        <div className="flex flex-wrap gap-2 items-center my-4">
          <span className="text-sm text-gray-600">{selectedIds.length} ✓</span>
          <button
            className="bg-green-600 text-white px-4 py-2 rounded hover:opacity-90"
            onClick={() => handleBulkAction("accepted", t("AcceptSelected"))}
          >
            {t("AcceptSelected")}
          </button>
          <button
            className="bg-one text-white px-4 py-2 rounded hover:opacity-90"
            onClick={() => handleBulkAction("rejected", t("RejectSelected"))}
          >
            {t("RejectSelected")}
          </button>
          <button
            className="bg-nine text-white px-4 py-2 rounded hover:opacity-90"
            onClick={() => handleBulkAction("attend", t("MarkAttended"))}
          >
            {t("MarkAttended")}
          </button>
          <button
            className="bg-five text-white px-4 py-2 rounded hover:opacity-90"
            onClick={() => handleBulkAction("lost", t("MarkLost"))}
          >
            {t("MarkLost")}
          </button>
        </div>
      )}

      {/* Table */}
      <div className="mt-6 w-full overflow-x-auto">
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

export default RequestsOr;
