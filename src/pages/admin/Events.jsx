import React, { useEffect, useState } from "react";
import { CiSearch, CiEdit } from "react-icons/ci";
import { FaPlus } from "react-icons/fa6";
import { useNavigate } from "react-router-dom";
import filter from "../../assets/filter.svg";
import Swal from "sweetalert2";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { RiDeleteBin6Line } from "react-icons/ri";
import ReusableTable from "../../ui/ReusableTable";
import useCrud from "../../Hooks/useCrud";
import Loader from "../../ui/Loader";
import ErrorPage from "../../ui/ErrorPage";
import api from "../../Api/axios";import useList from "../../Hooks/useList";
import SortSelect from "../../ui/SortSelect";

const Events = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("");
  const [sort, setSort] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedDate, setSelectedDate] = useState("");
  const list = useList("/admin/event", "events", {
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
  const [selectedIds, setSelectedIds] = useState([]);

  const handleChange = (e) => {
    setSelectedFilter(e.target.value);
  };

  const handleDelete = async (userId, userName) => {
    const result = await Swal.fire({
      title: `Are you sure you want to delete ${userName}?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes",
      cancelButtonText: "No",
    });

    if (result.isConfirmed) {
      try {
        // Direct API call to handle the specific /delete/ route
        await api.delete(`/admin/event/delete/${userId}`);

        // Refresh the list after deletion
        read();

        Swal.fire(
          "Deleted!",
          `${userName} has been deleted successfully.`,
          "success",
        );
      } catch (error) {
        Swal.fire(
          "Error!",
          `There was an error while deleting ${userName}.`,
          "error",
        );
      }
    } else {
      Swal.fire("Cancelled", `${userName} was not deleted.`, "info");
    }
  };
  const handleEdit = (id) => {
    navigate("/admin/addevents", { state: { sendData: id } });
  };

  const handleChangedata = (e) => {
    setSelectedDate(e.target.value);
  };

  const filteredData = list.rows.filter(
    (item) => !selectedDate || item.date === selectedDate,
  );

  const cheose = ["Filter", "name", "date", "start_time", "location"];
  const labelMap = {
    Filter: "Filter",
    name: "event",
    date: "date",
    start_time: "time(start)",
    location: "location",
  };

  const rowsPerPage = 10;
  const pageCount = Math.ceil(filteredData.length / rowsPerPage);

  const paginatedData = filteredData.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage,
  );

  const handleBulkDelete = async () => {
    if (!selectedIds.length) return;

    const result = await Swal.fire({
      title: `Are you sure you want to delete ${selectedIds.length} event?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes",
      cancelButtonText: "No",
    });

    if (!result.isConfirmed) return;

    try {
      await api.delete("/admin/event/deleteGroup", {
        data: {
          ids: selectedIds,
        },
      });

      toast.success("Selected events deleted successfully");

      setSelectedIds([]); // reset selection
      setCurrentPage(1); // reset pagination
      read(); // refresh data
    } catch (err) {
      toast.error("Error deleting selected events");
    }
  };
  const columns = [
    {
      header: "S/N",
      render: (row, i) => (currentPage - 1) * rowsPerPage + i + 1,
    },
    {
      header: "Event",
      render: (row) => row?.name,
    },
    {
      header: "Date",
      render: (row) => row?.date,
    },
    {
      header: "Start Time",
      render: (row) => row?.start_time ?? "N/A",
    },
    {
      header: "End Time",
      render: (row) => row?.end_time ?? "N/A",
    },
    {
      header: "Details",
      render: (row) => (
        <button
          className="underline  text-blue-600 hover:text-blue-800"
          onClick={() =>
            navigate("/admin/eventDetalis", {
              state: { sendData: row.id },
            })
          }
        >
          Details
        </button>
      ),
    },
    {
      header: "Operation",
      render: (row) => (
        <button
          className="underline  text-blue-600 hover:text-blue-800"
          onClick={() =>
            navigate("/admin/operation", {
              state: { sendData: row.id },
            })
          }
        >
          Operation
        </button>
      ),
    },
    {
      header: "Location",
      render: (row) => row?.location,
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
              setSelectedIds(paginatedData.map((item) => item.id));
            } else {
              setSelectedIds([]);
            }
          }}
        />
      ),
      render: (row) => (
        <input
          type="checkbox"
          checked={selectedIds.includes(row.id)}
          onChange={(e) => {
            if (e.target.checked) {
              setSelectedIds((prev) => [...prev, row.id]);
            } else {
              setSelectedIds((prev) => prev.filter((id) => id !== row.id));
            }
          }}
        />
      ),
    },
    {
      header: "Action",
      render: (row) => (
        <div className="flex items-center">
          <CiEdit
            className="w-[24px] h-[24px] text-six cursor-pointer hover:text-blue-500 transition"
            onClick={() => handleEdit(row.id)}
          />
          <RiDeleteBin6Line
            className="w-[24px] h-[24px] ml-2 text-five cursor-pointer hover:text-red-600 transition"
            onClick={() => handleDelete(row.id, row.name)}
          />
        </div>
      ),
    },
  ];
  if (loading) {
    return <Loader />;
  }

  if (error) {
    return <ErrorPage onRetry={read} />;
  }
  return (
    <div className="w-full">
      {/* Top Controls */}
      <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
        {/* Search */}
        <div className="relative w-full md:w-auto">
          <input
            placeholder="Search"
            className="w-full md:min-w-[250px] h-10 lg:h-[48px] border-2 border-two rounded-[8px] pl-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <CiSearch className="w-4 h-4 md:w-6 text-three font-medium absolute left-2 top-3 md:h-6" />
        </div>

        {/* Date */}
        <input
          type="date"
          value={selectedDate}
          onChange={handleChangedata}
          className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        {/* Sort */}
        <SortSelect
          value={sort}
          onChange={setSort}
          options={[["date", "Date"], ["start_time", "Start Time"], ["name", "Name"], ["status", "Status"], ["created_at", "Created"]]}
        />

        {/* Right Controls */}
        <div className="flex flex-wrap gap-2 items-center">
          {/* Filter */}
          <div className="flex items-center bg-three py-1 px-2 rounded-[8px] gap-1 h-10">
            <img src={filter} className="w-4 h-4 md:w-6 md:h-6" />

            <select
              value={selectedFilter}
              onChange={handleChange}
              style={{
                appearance: "none",
                WebkitAppearance: "none",
                MozAppearance: "none",
                backgroundImage: "none",
              }}
              className="w-16 md:w-20 text-[12px] md:text-[16px] bg-one text-white outline-none"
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

          {/* Add Button */}
          <button
            onClick={() => navigate("/admin/addevents")}
            className="flex justify-center items-center bg-white border-one border py-1 px-3 rounded-[8px] gap-1 hover:bg-gray-50 transition"
          >
            <FaPlus className="text-one w-4 h-4 md:w-6 md:h-6" />
            <span className="text-[16px] md:text-[18px] font-medium text-one">
              Add
            </span>
          </button>
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedIds.length > 0 && (
        <div className="flex gap-2 mb-4">
          <button
            className="bg-one/80 text-white px-4 py-2 rounded"
            onClick={handleBulkDelete}
          >
            Delete Selected
          </button>
        </div>
      )}

      {/* TABLE WRAPPER → FIX OVERFLOW */}
      <div className="w-full overflow-x-auto">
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

export default Events;
