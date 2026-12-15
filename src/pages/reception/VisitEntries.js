
import { useEffect, useState } from "react";
import axios from "axios";
import * as XLSX from "xlsx";
import Sidebar from "../../components/Sidebar";
import "../../styles/visitentries.css";

const API = "https://calling-crm-backend-7w52.onrender.com/api";

export default function VisitEntries() {
  const [isOpen, setIsOpen] = useState(true);
  const [visits, setVisits] = useState([]);
  const [searchMobile, setSearchMobile] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showEditModal, setShowEditModal] = useState(false);
  const [users, setUsers] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const entriesPerPage = 30;
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [clientTypeFilter, setClientTypeFilter] = useState("All");
  const [editVisit, setEditVisit] = useState({
    _id: "",
    clientName: "",
    mobile: "",
    project: "",
    visitDate: "",
    clientType: "New",
    department: "",
    source: "",
    status: "New",
    assigned_to: "",
    attendedManager: "",
    calling_by: [],
    attended_by: [],
    site_visit_by: "",
    closing_by: "",
    visitStatus: "IN_OFFICE",
    bookingStatus: "PENDING",
    remark: ""
  });

  /* =========================================================
     USER VALUE NORMALIZATION
     Supports email, name and MongoDB ID
  ========================================================= */

  const findUser = (value) => {
    if (!value) return null;

    if (typeof value === "object") {
      if (value.email) return findUser(value.email);
      if (value.name) return findUser(value.name);
      if (value._id) return findUser(String(value._id));
      return null;
    }

    const searchValue = String(value).trim().toLowerCase();

    return users.find((u) =>
      String(u.email || "").trim().toLowerCase() === searchValue ||
      String(u.name || "").trim().toLowerCase() === searchValue ||
      String(u._id || "") === String(value)
    ) || null;
  };

  const getExecutiveName = (value) => {
    if (!value) return "-";

    if (Array.isArray(value)) {
      const names = value
        .map((item) => getExecutiveName(item))
        .filter((item) => item && item !== "-");

      return names.length ? names.join(", ") : "-";
    }

    if (typeof value === "object") {
      if (value.name) return value.name;
      if (value.email) return getExecutiveName(value.email);
      if (value._id) return getExecutiveName(String(value._id));
      return "-";
    }

    const user = findUser(value);
    return user?.name || String(value);
  };

  // Existing old records may contain names instead of emails.
  // Convert matched names/IDs to email for edit dropdowns.
  const normalizeUserValue = (value) => {
    if (!value) return "";

    if (typeof value === "object") {
      if (value.email) return normalizeUserValue(value.email);
      if (value.name) return normalizeUserValue(value.name);
      if (value._id) return normalizeUserValue(String(value._id));
      return "";
    }

    const user = findUser(value);
    return user?.email || String(value);
  };

  const normalizeUserArray = (value) => {
    if (!value) return [];

    const values = Array.isArray(value) ? value : [value];

    return values
      .map((item) => normalizeUserValue(item))
      .filter(Boolean);
  };

  /* =========================================================
     FETCH DATA
  ========================================================= */

  useEffect(() => {
    fetchVisits();
    fetchUsers();
  }, []);

  const fetchVisits = async () => {
    try {
      const res = await axios.get(`${API}/visits`);
      setVisits(Array.isArray(res.data) ? res.data : []);
      setCurrentPage(1);
    } catch (err) {
      console.log("FETCH VISITS ERROR:", err);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await axios.get(`${API}/all-users`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`
        }
      });

      const userList = Array.isArray(res.data)
        ? res.data
        : Array.isArray(res.data?.users)
          ? res.data.users
          : [];

      setUsers(userList);
    } catch (err) {
      console.log("FETCH USERS ERROR:", err);
    }
  };

  /* =========================================================
     EDIT VISIT
  ========================================================= */

  const handleEdit = (visit) => {
    setEditVisit({
      _id: visit._id || "",

      clientName:
        visit.clientName ||
        visit.name ||
        "",

      mobile:
        visit.mobile ||
        visit.phone ||
        "",

      project: visit.project || "",

      visitDate: visit.visitDate
        ? new Date(visit.visitDate).toISOString().split("T")[0]
        : "",

      clientType: visit.clientType || "New",
      department: visit.department || "",
      source: visit.source || "",
      status: visit.status || "New",

      assigned_to: normalizeUserValue(
        visit.assigned_to ||
        visit.assigned_to_email ||
        ""
      ),

      attendedManager:
        visit.attendedManager?._id ||
        visit.attendedManager ||
        "",

      calling_by: normalizeUserArray(visit.calling_by),
      attended_by: normalizeUserArray(visit.attended_by),

      site_visit_by: normalizeUserValue(
        visit.site_visit_by ||
        visit.siteVisitBy?.email ||
        visit.siteVisitBy?.name ||
        visit.site_visit_by_name ||
        ""
      ),

      closing_by: normalizeUserValue(
        visit.closing_by ||
        visit.closingExecutive ||
        visit.closingBy ||
        visit.closing_by_name ||
        ""
      ),

      visitStatus: visit.visitStatus || "IN_OFFICE",
      bookingStatus: visit.bookingStatus || "PENDING",
      remark: visit.remark || ""
    });

    setShowEditModal(true);
  };

  /* =========================================================
     HANDLE CHANGE
  ========================================================= */

  const handleChange = (e) => {
    const { name, value } = e.target;

    setEditVisit((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleCallingByChange = (e) => {
    const values = Array.from(
      e.target.selectedOptions,
      (option) => option.value
    );

    setEditVisit((prev) => ({
      ...prev,
      calling_by: values
    }));
  };

  const handleAttendedByChange = (e) => {
    const values = Array.from(
      e.target.selectedOptions,
      (option) => option.value
    );

    setEditVisit((prev) => ({
      ...prev,
      attended_by: values
    }));
  };

  /* =========================================================
     UPDATE VISIT
  ========================================================= */

  const updateVisit = async () => {
    try {
      const payload = {
        clientName: editVisit.clientName,
        mobile: editVisit.mobile,
        project: editVisit.project,
        visitDate: editVisit.visitDate,
        clientType: editVisit.clientType,
        department: editVisit.department,
        source: editVisit.source,
        status: editVisit.status,
        assigned_to: editVisit.assigned_to,

        calling_by: normalizeUserArray(editVisit.calling_by),
        attended_by: normalizeUserArray(editVisit.attended_by),

        site_visit_by: normalizeUserValue(editVisit.site_visit_by),
        closing_by: normalizeUserValue(editVisit.closing_by),

        visitStatus: editVisit.visitStatus,
        bookingStatus: editVisit.bookingStatus,
        remark: editVisit.remark,

        attendedManager:
          editVisit.attendedManager?._id ||
          editVisit.attendedManager ||
          ""
      };

      console.log("UPDATE VISIT PAYLOAD:", payload);

      await axios.put(
        `${API}/update-visit/${editVisit._id}`,
        payload
      );

      alert("Visit Updated Successfully");
      setShowEditModal(false);
      fetchVisits();
    } catch (err) {
      console.log("UPDATE VISIT ERROR:", err);

      alert(
        err.response?.data?.message ||
        "Visit Update Failed"
      );
    }
  };

  /* =========================================================
     SEARCH
  ========================================================= */

  const handleSearchChange = async (e) => {
    const value = e.target.value;
    setSearchMobile(value);

    if (value.trim().length < 2) {
      setSuggestions([]);
      return;
    }

    try {
      const res = await axios.get(
        `${API}/search-suggestions/${encodeURIComponent(value)}`
      );

      setSuggestions(res.data || []);
    } catch (err) {
      console.log("SEARCH SUGGESTIONS ERROR:", err);
    }
  };

  const searchVisit = async (value = "") => {
    const search = (value || searchMobile).trim();

    if (!search) {
      fetchVisits();
      return;
    }

    try {
      const res = await axios.get(
        `${API}/search-client-details/${encodeURIComponent(search)}`
      );

      setVisits(res.data ? [res.data] : []);
      setCurrentPage(1);
      setSuggestions([]);
    } catch (err) {
      alert("Client Not Found");
    }
  };

/* =========================================================
   DATE FILTER + CLIENT TYPE COUNTS
========================================================= */

const dateFilteredVisits = visits.filter((v) => {
  const visitDateValue =
    v.visitDate || v.createdAt || v.created_date;

  if (!visitDateValue) return false;

  const visitDate = new Date(visitDateValue);

  if (isNaN(visitDate.getTime())) return false;

  if (startDate) {
    const start = new Date(startDate);
    start.setHours(0, 0, 0, 0);

    if (visitDate < start) return false;
  }

  if (endDate) {
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);

    if (visitDate > end) return false;
  }

  return true;
});

// DATE FILTER नुसार COUNTS
const totalCount = dateFilteredVisits.length;

const newCount = dateFilteredVisits.filter(
  (v) => v.clientType === "New"
).length;

const oldCount = dateFilteredVisits.filter(
  (v) => v.clientType === "Old"
).length;

const otherCount = dateFilteredVisits.filter(
  (v) => v.clientType === "Other"
).length;

// SELECTED CLIENT TYPE नुसार TABLE FILTER
const filteredVisits = dateFilteredVisits.filter((v) => {
  if (clientTypeFilter === "All") return true;

  return v.clientType === clientTypeFilter;
});




  /* =========================================================
     PAGINATION
  ========================================================= */

  const totalPages = Math.ceil(
    filteredVisits.length / entriesPerPage
  );

  const startIndex = (currentPage - 1) * entriesPerPage;

  const currentVisits = filteredVisits.slice(
    startIndex,
    startIndex + entriesPerPage
  );

  /* =========================================================
     EXPORT EXCEL
  ========================================================= */

const exportToExcel = () => {
  if (!filteredVisits.length) {
    alert("No filtered visit entries available to export.");
    return;
  }

  const excelData = filteredVisits.map((v, index) => ({
    "Sr No": index + 1,
    "Client Name": v.clientName || v.name || "-",
    "Mobile": v.mobile || v.phone || "-",
    "Project": v.project || "-",
    "Client Type": v.clientType || "New",

    "Calling By": getExecutiveName(
      v.calling_by || v.assignedTo || v.assigned_to
    ),

    "Attending": getExecutiveName(v.attended_by),

    "Site Visit By": getExecutiveName(
      v.site_visit_by ||
      v.siteVisitBy ||
      v.site_visit_by_name ||
      v.siteVisitByName
    ),

    "Closing By": getExecutiveName(
      v.closing_by ||
      v.closingExecutive ||
      v.closingBy ||
      v.closing_by_name ||
      v.closingExecutiveName
    ),

    "Remark": v.remark || "-",

    "Visit Date": v.visitDate
      ? new Date(v.visitDate).toLocaleDateString("en-GB")
      : "-",

    "Created Date": v.createdAt || v.created_date
      ? new Date(v.createdAt || v.created_date).toLocaleDateString("en-GB")
      : "-"
  }));

  const worksheet = XLSX.utils.json_to_sheet(excelData);
  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(
    workbook,
    worksheet,
    "Filtered Visits"
  );

  worksheet["!cols"] = [
    { wch: 8 },
    { wch: 28 },
    { wch: 15 },
    { wch: 18 },
    { wch: 15 },
    { wch: 25 },
    { wch: 25 },
    { wch: 25 },
    { wch: 25 },
    { wch: 40 },
    { wch: 15 },
    { wch: 15 }
  ];

  const fileName = `Visit_Entries_Filtered_${new Date()
    .toISOString()
    .split("T")[0]}.xlsx`;

  XLSX.writeFile(workbook, fileName);
};

  /* =========================================================
     EXECUTIVE DROPDOWN OPTIONS
  ========================================================= */
/* =========================================================
   ALL USERS DROPDOWN OPTIONS
========================================================= */

const selectableUsers = users.filter(
  (u) => u.name && u.email
);
  /* =========================================================
     RETURN
  ========================================================= */

  return (
    <div className="layout">
      <Sidebar
        isOpen={isOpen}
        toggleSidebar={() => setIsOpen(!isOpen)}
      />

      <div className={`main-content ${isOpen ? "shifted" : "full"}`}>
        <div className="reception-page">

          {/* HEADER */}
          <div className="visit-header">
            <h1>Visit Entries</h1>

            <button
              className="export-excel-btn"
              onClick={exportToExcel}
            >
              📊 Export Excel
            </button>
          </div>

      
{/* VISIT ENTRY COUNT CARDS */}

<div className="visit-count-cards">

  <div
    className={`visit-count-card ${clientTypeFilter === "All" ? "active" : ""}`}
    onClick={() => {
      setClientTypeFilter("All");
      setCurrentPage(1);
    }}
  >
    <span>Total Entries</span>
    <strong>{totalCount}</strong>
  </div>

  <div
    className={`visit-count-card new ${clientTypeFilter === "New" ? "active" : ""}`}
    onClick={() => {
      setClientTypeFilter("New");
      setCurrentPage(1);
    }}
  >
    <span>New Clients</span>
    <strong>{newCount}</strong>
  </div>

  <div
    className={`visit-count-card old ${clientTypeFilter === "Old" ? "active" : ""}`}
    onClick={() => {
      setClientTypeFilter("Old");
      setCurrentPage(1);
    }}
  >
    <span>Old Clients</span>
    <strong>{oldCount}</strong>
  </div>

  <div
    className={`visit-count-card other ${clientTypeFilter === "Other" ? "active" : ""}`}
    onClick={() => {
      setClientTypeFilter("Other");
      setCurrentPage(1);
    }}
  >
    <span>Other</span>
    <strong>{otherCount}</strong>
  </div>

</div>


          {/* DATE FILTER */}
          <div className="date-filter-area">
            <div className="date-filter-group">
              <label>Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>

            <div className="date-filter-group">
              <label>End Date</label>
              <input
                type="date"
                value={endDate}
                min={startDate || undefined}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>

            <button
              className="date-reset-btn"
              onClick={() => {
                setStartDate("");
                setEndDate("");
                setCurrentPage(1);
              }}
            >
              Clear Date
            </button>
          </div>

          {/* SEARCH */}
          <div className="search-area">
            <div className="search-box">
              <input
                type="text"
                placeholder="Search by Mobile or Client Name"
                value={searchMobile}
                onChange={handleSearchChange}
                onKeyDown={(e) => {
                  if (e.key === "Enter") searchVisit();
                }}
              />

              {suggestions.length > 0 && (
                <div className="search-suggestions">
                  {suggestions.map((item) => (
                    <div
                      key={item._id}
                      className="suggestion-item"
                      onClick={() => {
                        setSearchMobile(item.name);
                        setSuggestions([]);
                        searchVisit(item.phone || item.name);
                      }}
                    >
                      <div className="s-name">{item.name}</div>
                      <div className="s-phone">{item.phone}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button className="search-btn" onClick={() => searchVisit()}>
              Search
            </button>

            <button
              className="reset-btn"
              onClick={() => {
                setSearchMobile("");
                setSuggestions([]);
                setStartDate("");
                setEndDate("");
                setCurrentPage(1);
                fetchVisits();
              }}
            >
              Reset
            </button>
          </div>

          {/* VISIT TABLE */}
          <table className="visit-table">
            <thead>
              <tr>
                <th>Client</th>
                <th>Mobile</th>
                <th>Project</th>
                <th>Client Type</th>
                <th>Calling By</th>
                <th>Attending</th>
                <th>Site Visit By</th>
                <th>Closing By</th>
                <th>Remark</th>
                <th>Visit Date</th>
                <th>Created Date</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {currentVisits.length > 0 ? (
                currentVisits.map((v) => (
                  <tr key={v._id}>
                    <td>{v.clientName || v.name || "-"}</td>

                    <td>{v.mobile || v.phone || "-"}</td>

                    <td>{v.project || "-"}</td>

                    <td>
                      {v.clientType === "Old"
                        ? "🟠 Old Client"
                        : v.clientType === "New"
                          ? "🟢 New Client"
                          : v.clientType === "Other"
                            ? "Other"
                            : "-"}
                    </td>

                    {/* CALLING BY */}
                    <td>
                      {getExecutiveName(
                        v.calling_by ||
                        v.assignedTo ||
                        v.assigned_to ||
                        v.assigned_to_email
                      )}
                    </td>

                    {/* ATTENDING BY */}
                    <td>
                      {getExecutiveName(v.attended_by)}
                    </td>

                    {/* SITE VISIT BY */}
                    <td>
                      {getExecutiveName(
                        v.site_visit_by ||
                        v.siteVisitBy ||
                        v.site_visit_by_name ||
                        v.siteVisitByName
                      )}
                    </td>

                    {/* CLOSING BY */}
                    <td>
                      {getExecutiveName(
                        v.closing_by ||
                        v.closingExecutive ||
                        v.closingBy ||
                        v.closing_by_name ||
                        v.closingExecutiveName
                      )}
                    </td>

                    <td className="remark-cell">
                      {v.remark || "-"}
                    </td>

                    <td>
                      {v.visitDate
                        ? new Date(v.visitDate).toLocaleDateString("en-GB")
                        : "-"}
                    </td>

                    <td>
                      {v.createdAt || v.created_date
                        ? new Date(
                            v.createdAt || v.created_date
                          ).toLocaleDateString("en-GB")
                        : "-"}
                    </td>

                    <td>
                      <button
                        className="edit-btn"
                        onClick={() => handleEdit(v)}
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="12" style={{ textAlign: "center" }}>
                    No Entries Found
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          {/* PAGINATION */}
          {totalPages > 1 && (
            <div className="pagination">
              <button
                className="pagination-btn"
                onClick={() =>
                  setCurrentPage((prev) => Math.max(1, prev - 1))
                }
                disabled={currentPage === 1}
              >
                Previous
              </button>

              <span className="pagination-info">
                Page {currentPage} of {totalPages}
              </span>

              <button
                className="pagination-btn"
                onClick={() =>
                  setCurrentPage((prev) =>
                    Math.min(totalPages, prev + 1)
                  )
                }
                disabled={currentPage === totalPages}
              >
                Next
              </button>
            </div>
          )}

          {/* EDIT MODAL */}
          {showEditModal && (
            <div className="modal-overlay">
              <div className="edit-modal">
                <h2>Edit Visit</h2>

                <div className="modal-form">

                  {/* CLIENT NAME */}
                  <div className="form-group">
                    <label>Client Name</label>
                    <input
                      name="clientName"
                      value={editVisit.clientName || ""}
                      readOnly
                    />
                  </div>

                  {/* MOBILE */}
                  <div className="form-group">
                    <label>Mobile</label>
                    <input
                      name="mobile"
                      value={editVisit.mobile || ""}
                      readOnly
                    />
                  </div>

                  {/* PROJECT */}
                  <div className="form-group">
                    <label>Project</label>
                    <select
                      name="project"
                      value={editVisit.project || ""}
                      onChange={handleChange}
                    >
                      <option value="">Select Project</option>
                      <option value="99villa">99villa</option>
                      <option value="Karjat">Karjat</option>
                      <option value="Alibaug Plot">Alibaug</option>
                      <option value="Pen">Pen</option>
                      <option value="MahaMumbai">MahaMumbai</option>
                    </select>
                  </div>

                  {/* CLIENT TYPE */}
                  <div className="form-group">
                    <label>Client Type</label>
                    <select
                      name="clientType"
                      value={editVisit.clientType || "New"}
                      onChange={handleChange}
                    >
                      <option value="New">New Client</option>
                      <option value="Old">Old Client</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  {/* VISIT DATE */}
                  <div className="form-group">
                    <label>Visit Date</label>
                    <input
                      type="date"
                      name="visitDate"
                      value={editVisit.visitDate || ""}
                      onChange={handleChange}
                    />
                  </div>

                  {/* DEPARTMENT */}
                  <div className="form-group">
                    <label>Department</label>
                    <select
                      name="department"
                      value={editVisit.department || ""}
                      onChange={handleChange}
                    >
                      <option value="">Select Department</option>
                      <option value="Sales & Marketing">Sales & Marketing</option>
                      <option value="HR/Admin">HR/Admin</option>
                      <option value="TeleCaller">TeleCaller</option>
                      <option value="Aasma Ma'am">Aasma Ma'am</option>
                      <option value="Nilesh Sir">Nilesh Sir</option>
                    </select>
                  </div>

                  {/* SOURCE */}
                  <div className="form-group">
                    <label>Source</label>
                    <select
                      name="source"
                      value={editVisit.source || ""}
                      onChange={handleChange}
                    >
                      <option value="">Select Source</option>
                      <option value="Facebook">Facebook</option>
                      <option value="Instagram">Instagram</option>
                      <option value="Google Ads">Google Ads</option>
                      <option value="99acres">99acres</option>
                      <option value="MagicBricks">MagicBricks</option>
                      <option value="Housing">Housing</option>
                      <option value="Website">Website</option>
                      <option value="WhatsApp">WhatsApp</option>
                      <option value="JustDial">JustDial</option>
                      <option value="Reference">Reference</option>
                      <option value="Hoarding">Hoarding</option>
                      <option value="Newspaper">Newspaper</option>
                      <option value="Walk-In">Walk-In</option>
                      <option value="Call Center">Call Center</option>
                      <option value="Property Expo">Property Expo</option>
                      <option value="YouTube">YouTube</option>
                    </select>
                  </div>

                  {/* ASSIGN TO */}
                  <div className="form-group">
                    <label>Assign To</label>
                    <select
                      name="assigned_to"
                      value={editVisit.assigned_to || ""}
                      onChange={handleChange}
                    >
                      <option value="">Select Executive</option>
                 {selectableUsers.map((u) => (
                        <option key={u._id} value={u.email}>
                          {u.name}
                        </option>
                      ))}
                    </select>
                  </div>


                  {/* CALLING BY */}
<div className="form-group">
  <label>Calling By</label>

  <select
    multiple
    value={editVisit.calling_by}
    onChange={handleCallingByChange}
    style={{ minHeight: "120px" }}
  >
    {selectableUsers.map((u) => (
      <option key={u._id} value={u.email}>
        {u.name}
      </option>
    ))}
  </select>
</div>


                 {/* ATTENDED BY */}
<div className="form-group">
  <label>Attended By</label>
   
  <select
    multiple
    value={editVisit.attended_by}
    onChange={handleAttendedByChange}
    style={{ minHeight: "120px" }}
  >
    {selectableUsers.map((u) => (
      <option key={u._id} value={u.email}>
        {u.name}
      </option>
    ))}
  </select>
</div>

                 {/* SITE VISIT BY */}
<div className="form-group">
  <label>Site Visit By</label>

  <select
    name="site_visit_by"
    value={editVisit.site_visit_by || ""}
    onChange={handleChange}
  >
    <option value="">Select Site Visit User</option>

    {selectableUsers.map((u) => (
      <option key={u._id} value={u.email}>
        {u.name}
      </option>
    ))}
  </select>
</div>

                 {/* CLOSING BY */}
<div className="form-group">
  <label>Closing By</label>

  <select
    name="closing_by"
    value={editVisit.closing_by || ""}
    onChange={handleChange}
  >
    <option value="">Select Closing User</option>

    {selectableUsers.map((u) => (
      <option key={u._id} value={u.email}>
        {u.name}
      </option>
    ))}
  </select>
</div>

                  {/* ASSIGNED MANAGER */}
                  <div className="form-group">
                    <label>Assigned Manager</label>
                    <select
                      name="attendedManager"
                      value={
                        editVisit.attendedManager?._id ||
                        editVisit.attendedManager ||
                        ""
                      }
                      onChange={handleChange}
                    >
                      <option value="">Select Manager</option>
                      {users
                        .filter(
                          (u) =>
                            u.role === "manager" ||
                            u.role === "executive"
                        )
                        .map((u) => (
                          <option key={u._id} value={u._id}>
                            {u.name}
                          </option>
                        ))}
                    </select>
                  </div>

                  {/* LEAD STATUS */}
                  <div className="form-group">
                    <label>Lead Status</label>
                    <select
                      name="status"
                      value={editVisit.status || "New"}
                      onChange={handleChange}
                    >
                      <option value="New">New</option>
                      <option value="Fresh">Fresh</option>
                      <option value="Interested">Interested</option>
                      <option value="Followup">Followup</option>
                      <option value="Not Interested">Not Interested</option>
                      <option value="Visit Done">Visit Done</option>
                      <option value="Booked">Booked</option>
                    </select>
                  </div>

                  {/* VISIT STATUS */}
                  <div className="form-group full-width">
                    <label>Visit Status</label>
                    <select
                      name="visitStatus"
                      value={editVisit.visitStatus || "IN_OFFICE"}
                      onChange={handleChange}
                    >
                      <option value="IN_OFFICE">In Office</option>
                      <option value="VISIT_PENDING">Site Visit Pending</option>
                      <option value="VISIT_DONE">Site Visit Done</option>
                      <option value="DECISION_PENDING">Decision Pending</option>
                      <option value="FOLLOWUP">Follow Up</option>
                      <option value="BOOKED">Booked</option>
                      <option value="NOT_BOOKED">Not Booked</option>
                      <option value="CANCELLED">Cancelled</option>
                    </select>
                  </div>

                  {/* BOOKING STATUS */}
                  <div className="form-group full-width">
                    <label>Booking Status</label>
                    <select
                      name="bookingStatus"
                      value={editVisit.bookingStatus || "PENDING"}
                      onChange={handleChange}
                    >
                      <option value="PENDING">Pending</option>
                      <option value="DECISION_PENDING">Decision Pending</option>
                      <option value="NEGOTIATION">Negotiation</option>
                      <option value="BOOKED">Booked</option>
                      <option value="TOKEN_RECEIVED">Token Received</option>
                      <option value="LOAN_PROCESS">Loan Process</option>
                      <option value="REGISTRATION_PENDING">Registration Pending</option>
                      <option value="REGISTERED">Registered</option>
                      <option value="NOT_BOOKED">Not Booked</option>
                      <option value="CANCELLED">Cancelled</option>
                    </select>
                  </div>

                  {/* REMARK */}
                  <div className="form-group full-width">
                    <label>Remark</label>
                    <textarea
                      name="remark"
                      value={editVisit.remark || ""}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                {/* MODAL BUTTONS */}
                <div className="modal-buttons">
                  <button
                    className="save-btn"
                    onClick={updateVisit}
                  >
                    Save
                  </button>

                  <button
                    className="cancel-btn"
                    onClick={() => setShowEditModal(false)}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
