import React, { useEffect, useState } from "react";
import { CiSearch, CiEdit } from "react-icons/ci";
import { useNavigate } from "react-router-dom";
import filter from "../../assets/filter.svg";
import Swal from "sweetalert2";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import axios from "axios";
import { RiDeleteBin6Line } from "react-icons/ri";
import ReusableTable from "../../ui/ReusableTable";
import Loader from "../../ui/Loader";
import useList from "../../Hooks/useList";
import SortSelect from "../../ui/SortSelect";
import StatusSelect from "../../ui/StatusSelect";
import api from "../../Api/axios";

const Requests = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [active, setActive] = useState("task"); // task or event
  const [selectedFilter, setSelectedFilter] = useState("");
  const [sort, setSort] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [status, setStatus] = useState("");
  const list = useList("/admin/request", "requests", {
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
  }, [searchQuery, selectedFilter, sort, status, active]);
  const [selectedIds, setSelectedIds] = useState([]);
  const navigate = useNavigate();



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
            `https://backndVoo.voo-hub.com/api/admin/request/delete/${userId}`,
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
            `https://backndVoo.voo-hub.com/api/admin/request/accept/${id}`,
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
            `https://backndVoo.voo-hub.com/api/admin/request/reject/${id}`,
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

  const cheose = [
    "Filter",
    "user.name",
    "user.email",
    "task.name",
    "event.name",
    "orgnization.name",
  ];
  const labelMap = {
    Filter: "Filter",
    "user.name": "user",
    "user.email": "email",
    "task.name": "task",
    "event.name": "event",
    "orgnization.name": "Organization",
  };

  const rowsPerPage = 10;

  const filteredByType = filteredData.filter(
    (item) => item.request_type === active,
  );
  const pageCount = Math.ceil(filteredByType.length / rowsPerPage);
  const paginatedData = filteredByType.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage,
  );

  const handleBulkAction = (action, label) => {
    Swal.fire({
      title: `${label} ${selectedIds.length} selected request(s)?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes",
    }).then((result) => {
      if (!result.isConfirmed) return;
      api
        .post("/admin/request/bulk", { ids: selectedIds, action })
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
      header: "S/N",
      render: (row, i) => (currentPage - 1) * rowsPerPage + i + 1,
    },
    {
      header: "Type",
      render: (row) => row.request_type,
    },
    {
      header: "User",
      render: (row) => (
        <div className="flex flex-col">
          <span>{row?.user?.name}</span>
          <span className="text-gray-400">{row?.user?.email}</span>
        </div>
      ),
    },
    {
      header: active === "task" ? "Task" : "Event",
      render: (row) => (active === "task" ? row?.task?.name : row?.event?.name),
    },
    {
      header: "Date",
      render: (row) => (active === "task" ? row?.task?.date : row?.event?.date),
    },
    {
      header: "Time",
      render: (row) =>
        active === "task" ? row?.task?.start_time : row?.event?.start_time,
    },
    {
      header: "Organization",
      render: (row) => row?.orgnization?.name,
    },
    {
      header: "Action",
      render: (row) => (
        <select
          className="border px-2 py-1 bg-one text-white"
          onChange={(e) => {
            if (e.target.value === "accept") accept(row.id);
            if (e.target.value === "reject") reject(row.id);
          }}
        >
          <option value="">Select</option>
          <option value="accept">Accept</option>
          <option value="reject">Reject</option>
        </select>
      ),
    },
    {
      header: "Details",
      render: (row) => (
        <button
          className="underline  text-blue-600 hover:text-blue-800"
          onClick={() =>
            navigate("/admin/requestsdetails", {
              state: { sendData: row.id },
            })
          }
        >
          Details
        </button>
      ),
    },
    {
      header: "Delete",
      render: (row) => (
        <RiDeleteBin6Line
          className="cursor-pointer"
          onClick={() => handleDelete(row.id, row.request_type)}
        />
      ),
    },
  ];
  if (loading) {
    return <Loader />;
  }
  return (
    <div>
      <div className="flex justify-between items-center flex-wrap gap-3">
        {/* Search */}
        <div className="relative items-center">
          <input
            placeholder="Search"
            className="min-w-[50%] h-10 lg:h-[48px] border-2 border-two rounded-[8px] pl-10"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
            }}
          />
          <CiSearch className="w-4 h-4 md:w-6 text-three font-medium absolute left-2 top-3 md:h-6" />
        </div>

        {/* Sort */}
        <SortSelect
          value={sort}
          onChange={setSort}
          options={[["created_at", "Created"], ["date", "Date"], ["start_time", "Start Time"], ["status", "Status"]]}
        />
        <StatusSelect
          value={status}
          onChange={setStatus}
          options={[["pending", "Pending"], ["accepted", "Accepted"], ["rejected", "Rejected"], ["attend", "Attend"], ["lost", "Lost"]]}
          allLabel="All statuses"
        />

        {/* Toggle Task / Event */}
        <div className="flex justify-center items-center gap-2">
          <button
            onClick={() => {
              setActive("task");
              setCurrentPage(1);
            }}
            className={`w-32 h-10 rounded ${
              active === "task"
                ? "bg-one text-white"
                : "bg-white text-black border border-one"
            }`}
          >
            Task
          </button>

          <button
            onClick={() => {
              setActive("event");
              setCurrentPage(1);
            }}
            className={`w-32 h-10 rounded ${
              active === "event"
                ? "bg-one text-white"
                : "bg-white text-black border border-one"
            }`}
          >
            Event
          </button>
        </div>

        {/* Filter */}
        <div className="flex gap-2">
          <button className="flex justify-center items-center bg-three py-1 px-2 rounded-[8px] gap-1">
            <img src={filter} className="text-white w-4 h-4 md:w-6 md:h-6" />
            <select
              value={selectedFilter}
              onChange={handleChange}
              className="flex justify-center w-20 text-[16px] items-center h-9 text-white bg-one py-1 px-1 rounded-[8px]"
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

      {/* Bulk actions */}
      {selectedIds.length > 0 && (
        <div className="flex flex-wrap gap-2 items-center my-4">
          <span className="text-sm text-gray-600">{selectedIds.length} ✓</span>
          <button
            className="bg-green-600 text-white px-4 py-2 rounded hover:opacity-90"
            onClick={() => handleBulkAction("accepted", "Accept Selected")}
          >
            Accept Selected
          </button>
          <button
            className="bg-one text-white px-4 py-2 rounded hover:opacity-90"
            onClick={() => handleBulkAction("rejected", "Reject Selected")}
          >
            Reject Selected
          </button>
          <button
            className="bg-five text-white px-4 py-2 rounded hover:opacity-90"
            onClick={() => handleBulkAction("delete", "Delete Selected")}
          >
            Delete Selected
          </button>
        </div>
      )}

      {/* Table */}
      <div className="mt-6">
        <ReusableTable
          columns={columns}
          data={paginatedData}
          currentPage={currentPage}
          pageCount={pageCount}
          onPageChange={setCurrentPage}
          forceEnglishTitle={true}
        />
      </div>

      <ToastContainer />
    </div>
  );
};

export default Requests;
