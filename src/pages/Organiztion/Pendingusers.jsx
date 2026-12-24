import React, { useEffect, useState } from "react";
import { CiSearch, CiEdit } from "react-icons/ci";
import { useNavigate } from "react-router-dom";
import filter from "../../assets/filter.svg";
import Swal from "sweetalert2";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import axios from "axios";
import { RiDeleteBin6Line } from "react-icons/ri";
import { useTranslation } from "react-i18next";
import Loader from "../../ui/Loader";
import ReusableTable from "../../ui/ReusableTable";
import useList from "../../Hooks/useList";
import SortSelect from "../../ui/SortSelect";
import StatusSelect from "../../ui/StatusSelect";
import api from "../../Api/axios";

const Pendingusers = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("");
  const [sort, setSort] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [status, setStatus] = useState("pending");
  const list = useList("/orgnization/bnyadm", "data", {
    search: searchQuery,
    sort,
    field: selectedFilter,
    status,
  });
  const { loading, error } = list;
  const read = list.reload;
  useEffect(() => {
    setCurrentPage(1);
    setSelectedIds([]);
  }, [searchQuery, selectedFilter, sort, status]);
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [selectedIds, setSelectedIds] = useState([]);


  const handleChange = (e) => {
    setSelectedFilter(e.target.value);
  };

  const filteredData = list.rows;

  const accept = (id, userName) => {
    const token = localStorage.getItem("token");

    Swal.fire({
      title: `Are you sure you want to accept ${userName}?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Yes",
      cancelButtonText: "No",
    }).then((result) => {
      if (result.isConfirmed) {
        axios
          .put(
            `https://backndVoo.voo-hub.com/api/orgnization/bnyadm/accept/${id}`,
            {},
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            },
          )
          .then(() => {
            read();
            Swal.fire("Accepted!", `${userName} has been accepted.`, "success");
          })
          .catch(() => {
            Swal.fire("Error!", `Failed to accept ${userName}.`, "error");
          });
      } else {
        Swal.fire("Cancelled", `The request was not accepted.`, "info");
      }
    });
  };

  const reject = (id, userName) => {
    const token = localStorage.getItem("token");

    Swal.fire({
      title: `Are you sure you want to reject ${userName}?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes",
      cancelButtonText: "No",
    }).then((result) => {
      if (result.isConfirmed) {
        axios
          .put(
            `https://backndVoo.voo-hub.com/api/orgnization/bnyadm/reject/${id}`,
            {},
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            },
          )
          .then(() => {
            read();
            Swal.fire("Rejected!", `${userName} has been rejected.`, "success");
          })
          .catch(() => {
            Swal.fire("Error!", `Failed to reject ${userName}.`, "error");
          });
      } else {
        Swal.fire("Cancelled", `The request was not rejected.`, "info");
      }
    });
  };

  const rowsPerPage = 10;
  const pageCount = Math.ceil(filteredData.length / rowsPerPage);
  const paginatedData = filteredData.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage,
  );

  const cheose = [
    "Filter",
    "user.name",
    "orgnization.name",
    "user.email",
    "status",
  ];
  const labelMap = {
    Filter: t("Filter"),
    "user.name": t("User"),
    "orgnization.name": t("Orgnization"),
    "user.email": t("Email"),
    status: t("Status"),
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
        .post("/orgnization/bnyadm/bulk", { ids: selectedIds, action })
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
      render: (row, i) => (currentPage - 1) * rowsPerPage + i + 1,
    },
    {
      header: t("User"),
      render: (row) => (
        <div>
          <div>{row?.user?.name || "N/A"}</div>
          <div className="text-xs">{row?.user?.email}</div>
        </div>
      ),
    },
    {
      header: t("Organization"),
      render: (row) => row?.orgnization?.name || "N/A",
    },
    {
      header: t("Status"),
      render: (row) => row.status || "N/A",
    },
    {
      header: t("Accept"),
      render: (row) => (
        <button onClick={() => accept(row.id, row?.user?.name)}>Accept</button>
      ),
    },
    {
      header: t("Reject"),
      render: (row) => (
        <button onClick={() => reject(row.id, row?.user?.name)}>Reject</button>
      ),
    },
    {
      header: (
        <input
          type="checkbox"
          aria-label="Select all"
          checked={
            paginatedData.length > 0 &&
            paginatedData.every((row) => selectedIds.includes(row.id))
          }
          onChange={(e) =>
            setSelectedIds(
              e.target.checked ? paginatedData.map((row) => row.id) : [],
            )
          }
        />
      ),
      render: (row) => (
        <input
          type="checkbox"
          aria-label="Select row"
          checked={selectedIds.includes(row.id)}
          onChange={(e) =>
            setSelectedIds((prev) =>
              e.target.checked
                ? [...prev, row.id]
                : prev.filter((id) => id !== row.id),
            )
          }
        />
      ),
    },
    {
      header: t("Details"),
      render: (row) => (
        <button
          className="underline  text-blue-600 hover:text-blue-800"
          onClick={() =>
            navigate("/organizeation/pendingusersDetaklis", {
              state: { sendData: row.id },
            })
          }
        >
          {t("Details")}
        </button>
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

        <SortSelect
          value={sort}
          onChange={setSort}
          options={[["created_at", "Created"], ["status", "Status"]]}
          translate
        />
        <StatusSelect
          value={status}
          onChange={setStatus}
          options={[["pending", "StatusPending"], ["accepted", "StatusAccepted"], ["rejected", "StatusRejected"]]}
          translate
        />

        {/* FILTER */}
        <div className="flex items-center bg-three py-1 px-2 rounded-[8px] gap-1 h-10 w-full sm:w-auto">
          <img src={filter} className="w-4 h-4 md:w-6 md:h-6" />

          <select
            style={{
              appearance: "none",
              WebkitAppearance: "none",
              MozAppearance: "none",
              backgroundImage: "none",
            }}
            value={selectedFilter}
            onChange={handleChange}
            className="w-full sm:w-24 text-[16px] bg-one text-white outline-none rounded-[8px] px-2"
          >
            {cheose.map((option, index) => (
              <option
                key={index}
                value={option}
                className="text-black bg-white"
              >
                {labelMap[option] || option}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* BULK ACTIONS */}
      {selectedIds.length > 0 && (
        <div className="flex flex-wrap gap-2 items-center my-4">
          <span className="text-sm text-gray-600">{selectedIds.length} ✓</span>
          <button
            className="bg-green-600 text-white px-4 py-2 rounded hover:opacity-90"
            onClick={() => handleBulkAction("accept", t("AcceptSelected"))}
          >
            {t("AcceptSelected")}
          </button>
          <button
            className="bg-five text-white px-4 py-2 rounded hover:opacity-90"
            onClick={() => handleBulkAction("reject", t("RejectSelected"))}
          >
            {t("RejectSelected")}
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
export default Pendingusers;
