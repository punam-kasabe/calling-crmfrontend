import { useEffect, useState, useCallback, useMemo } from "react";
import axios from "axios";
import Select from "react-select";
import Sidebar from "../components/Sidebar";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Swal from "sweetalert2";
import "../styles/pipeline.css";
import {
  Pencil,
  Trash2,
  Phone
} from "lucide-react";
const API = "https://calling-crm-backend-7w52.onrender.com/api";


export default function Pipeline() {

  const [isOpen, setIsOpen] = useState(true);
  const toggleSidebar = () => setIsOpen(!isOpen);
  const [leads, setLeads] = useState([]);
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalLeadsCount, setTotalLeadsCount] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [selectedLead, setSelectedLead] = useState(null);
  const [selectedLeads, setSelectedLeads] = useState([]);
  const [showAdvancedSearch, setShowAdvancedSearch] = useState(false);
  const [projects, setProjects] = useState([]);
  const [campaignNames, setCampaignNames] = useState([]);


  useEffect(() => {
  console.log("PROJECTS STATE =", projects);
  }, [projects]);

const [statsData, setStatsData] = useState({
  totalLeads: 0,
  createdLeadsCount: 0,
  hotLeads: 0,
  newLeads: 0,
  bookedLeads: 0,
  inactiveLeads: 0,
  todayFollowups: 0,
  backlog: 0
});


 const [filters, setFilters] = useState({
  status: [],
  assigned: "",
  closingExecutive: "",
  project: "",
  campaignName: "",
  createdFrom: "",
  createdTo: ""
});
 
  const user = useMemo(() => {
    return JSON.parse(localStorage.getItem("user")) || {};
  }, []);

 

const closingExecutives = [
  ...new Set(
    leads
      .map((l) => l.assigned_manager)
      .filter(Boolean)
  )
];


const statusOptions = [
  { value: "New", label: "New" },
  { value: "Interested", label: "Interested" },
  { value: "Ringing", label: "Ringing" },
  { value: "Call Back", label: "Call Back" },
  { value: "Call Cut", label: "Call Cut" },
  { value: "Booked", label: "Booked" },
  { value: "Not Interested", label: "Not Interested" },
  { value: "Switched Off", label: "Switched Off" },
  { value: "Site Visit", label: "Site Visit" }
   ];


/* =========================================
   FETCH ROLE-WISE CAMPAIGN NAMES
========================================= */

const fetchCampaignNames = useCallback(async () => {
  try {
    const res = await axios.post(
      `${API}/campaign-names`,
      {
        email: user.email,
        role: user.role
      }
    );

    setCampaignNames(res.data.data || []);

    console.log("ROLE WISE CAMPAIGN NAMES =", res.data.data);

  } catch (error) {
    console.error(
      "CAMPAIGN FETCH ERROR =",
      error.response?.data || error.message
    );
  }
}, [user]);


  /* ================= FETCH ================= */
  const fetchLeads = useCallback(async () => {
    console.log("FILTERS SENT =", filters);
    try {
      const res = await axios.post(`${API}/filter-leads`, {
        email: user.email,
        role: user.role,
        page,
        filters,
        search
      });

      setLeads(res.data.data || []);
     console.log("PIPELINE LEADS =", res.data.data);

console.log(
  "CAMPAIGN NAMES =",
  (res.data.data || []).map((lead) => ({
    name: lead.name,
    campaign: lead.meta_campaign_name
  }))
);
      setTotalPages(res.data.totalPages || 1);

  setStatsData({
  totalLeads: res.data.totalAllLeads || 0,

  // ⭐ Selected Created From -> Created To count
  createdLeadsCount:
    res.data.createdLeadsCount || 0,

  hotLeads: res.data.hotLeads || 0,
  newLeads: res.data.newLeads || 0,
  bookedLeads: res.data.bookedLeads || 0,
  inactiveLeads: res.data.inactiveLeads || 0,
  todayFollowups: res.data.todayFollowups || 0,
  backlog: res.data.backlog || 0
});

setTotalLeadsCount(
  res.data.totalAllLeads || 0
);

    } catch (err) {
      console.error("Fetch Leads Error:", err);
      setLeads([]);
    }
}, [user, page, filters, search]);

  useEffect(() => {
  fetchLeads();
  fetchCampaignNames();
 
  const fetchProjects = async () => {
  try {
    const res = await axios.get(
      "https://calling-crm-backend-7w52.onrender.com/api/projects"
    );

    setProjects(res.data.data || []);

  } catch (err) {

    console.log("Projects Error", err);

  }
};
fetchProjects();

  const token = localStorage.getItem("token");

  if (!token) {
    console.log("❌ No Token Found");
    return;
  }


 axios
  .get(`${API}/all-users`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
  .then((res) => {

    console.log("ALL USERS RESPONSE =", res.data);

    // Handle different API response structures
    const usersData = Array.isArray(res.data)
      ? res.data
      : Array.isArray(res.data.data)
      ? res.data.data
      : Array.isArray(res.data.users)
      ? res.data.users
      : [];

    console.log("TOTAL USERS =", usersData.length);

    console.log("EXECUTIVE USERS =", usersData.filter(
      (u) =>
        String(u.role || "")
          .trim()
          .toLowerCase() === "executive"
    ));

    setUsers(usersData);

  })
  .catch((err) => {

    console.error(
      "ALL USERS API ERROR =",
      err.response?.data || err.message
    );

    setUsers([]);

  });


}, [fetchLeads, fetchCampaignNames]);


  /* ================= DELETE ================= */
  const handleDelete = async (id) => {

  const result = await Swal.fire({
    title: "Are you sure?",
    text: "Delete permanently?",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Yes, Delete",
    cancelButtonText: "Cancel",
    confirmButtonColor: "#dc3545"
  });

  if (!result.isConfirmed) return;

  try {

    const token = localStorage.getItem("token");

    if (!token) {
      toast.error("Login token not found ❌");
      return;
    }

    console.log("Deleting Lead ID =", id);
    console.log("Token exists =", !!token);

    const res = await axios.delete(
      `${API}/delete-lead/${id}`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    console.log("DELETE RESPONSE =", res.data);

    toast.success("Lead Deleted Successfully ✅");

    // remove deleted lead immediately from UI
    setLeads((prev) =>
      prev.filter((lead) => lead._id !== id)
    );

    // remove from selected list
    setSelectedLeads((prev) =>
      prev.filter((leadId) => leadId !== id)
    );

    // refresh database data
    fetchLeads();

  } catch (err) {

    console.error("DELETE LEAD ERROR =", err);

    console.error(
      "DELETE RESPONSE =",
      err.response?.data
    );

    console.error(
      "DELETE STATUS =",
      err.response?.status
    );

    if (err.response?.status === 401) {
      toast.error("Unauthorized ❌ Please login again");
    }
    else if (err.response?.status === 403) {
      toast.error("You don't have permission to delete leads ❌");
    }
    else if (err.response?.status === 404) {
      toast.error("Lead not found ❌");
    }
    else {
      toast.error(
        err.response?.data?.message ||
        "Delete Failed ❌"
      );
    }

  }

};

/* ================= SELECT LEAD ================= */

const handleSelectLead = (id) => {
  setSelectedLeads((prev) => {
    if (prev.includes(id)) {
      return prev.filter((leadId) => leadId !== id);
    }

    return [...prev, id];
  });
};


/* ================= MULTIPLE DELETE ================= */

const handleMultipleDelete = async () => {
  if (selectedLeads.length === 0) {
    toast.warning("Please select at least one lead ❗");
    return;
  }

  const result = await Swal.fire({
    title: "Are you sure?",
    text: `Delete ${selectedLeads.length} selected leads permanently?`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Yes, Delete",
    cancelButtonText: "Cancel",
    confirmButtonColor: "#dc3545"
  });

  if (!result.isConfirmed) return;

  try {
    const token = localStorage.getItem("token");

    if (!token) {
      toast.error("Login token not found ❌");
      return;
    }

    await Promise.all(
      selectedLeads.map((id) =>
        axios.delete(
          `${API}/delete-lead/${id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )
      )
    );

    setLeads((prev) =>
      prev.filter(
        (lead) => !selectedLeads.includes(lead._id)
      )
    );

    setSelectedLeads([]);

    await fetchLeads();

    toast.success("Selected Leads Deleted Successfully ✅");

  } catch (err) {
    console.error("MULTIPLE DELETE ERROR =", err);
    console.error(
      "RESPONSE =",
      err.response?.data
    );

    if (err.response?.status === 401) {
      toast.error("Unauthorized ❌ Please login again");
    } else if (err.response?.status === 403) {
      toast.error(
        "You don't have permission to delete leads ❌"
      );
    } else {
      toast.error(
        err.response?.data?.message ||
        "Multiple Delete Failed ❌"
      );
    }
  }
};

  /* ================= UPDATE ================= */
 const handleUpdate = async () => {

  const selectedUser = users.find(
    (u) => u.email === selectedLead.assigned_to
  );

  selectedLead.assigned_to_email =
    selectedUser?.email || "";

  try {

    await axios.put(
      `${API}/update-lead/${selectedLead._id}`,
      selectedLead
    );

    toast.success("Updated Successfully ✅");
    setShowModal(false);
    fetchLeads();

  } catch {

    toast.error("Update Failed ❌");

  }
};

 /* ================= EXPORT EXCEL ================= */

const handleExport = async () => {
  try {
    toast.info("Preparing Excel Export...");

    const token = localStorage.getItem("token");

    const response = await axios.post(
      `${API}/export-leads`,
      {
        email: user.email,
        role: user.role,
        filters,
        search,

        // Export support
        includeCampaignName: true,
        includeSource: true
      },
      {
        responseType: "blob",
        headers: token
          ? {
              Authorization: `Bearer ${token}`
            }
          : {},
      }
    );

    const blob = response.data;

    if (
      !blob ||
      blob.size === 0 ||
      blob.type.includes("application/json")
    ) {
      const errorText = blob
        ? await blob.text()
        : "";

      console.error(
        "EXPORT ERROR RESPONSE:",
        errorText
      );

      toast.error(
        "Excel export failed. Check backend response."
      );

      return;
    }

    const url =
      window.URL.createObjectURL(blob);

    const link =
      document.createElement("a");

    link.href = url;

    link.download =
      "Pipeline_Leads.xlsx";

    document.body.appendChild(link);

    link.click();

    link.remove();

    window.URL.revokeObjectURL(url);

    toast.success(
      "Excel Exported Successfully!"
    );

  } catch (error) {
    console.error(
      "EXPORT ERROR:",
      error
    );
    console.error(
      "EXPORT STATUS:",
      error.response?.status
    );
    if (
      error.response?.data instanceof Blob
    ) {
      console.error(
        "EXPORT ERROR BODY:",
        await error.response.data.text()
      );
    }
    toast.error(
      error.response?.data?.message ||
      "Excel Export Failed"
    );
  }
};

  /* ================= CARDS ================= */
const stats = {
  totalLeads: statsData.totalLeads,
   // ⭐ CRM Created Leads
  createdLeadsCount:
    statsData.createdLeadsCount,
  todayFollowups: statsData.todayFollowups,
  backlog: statsData.backlog,
  hot: statsData.hotLeads,
  newLeads: statsData.newLeads,
  booked: statsData.bookedLeads,
  inactive: statsData.inactiveLeads,

};
  return (
    <div className="d-flex">

      <Sidebar isOpen={isOpen} toggleSidebar={toggleSidebar} />

      <div
  style={{
    marginLeft: isOpen ? "240px" : "70px",
    marginTop: "60px",
    width: "100%",
    padding: "20px",

    /* 🔥 SCROLL FIX */
    height: "calc(100vh - 60px)",
    overflowY: "auto",
    overflowX: "hidden",
  }}
>

        <h4>Pipeline</h4>
   <h6 className="total-count">
  Total Leads: {totalLeadsCount}
</h6>
        {/* 🔥 CARDS */}
       <div className="stats-wrapper"
  style={{
    display: "flex",
    gap: "15px",
    flexWrap: "nowrap",
    overflowX: "auto",
  }}
>
          {[
  { title: "Total Leads", value: stats.totalLeads, color: "#007bff" },
    
  { title: "Today's Follow-ups", value: stats.todayFollowups, color: "#007bff" },

  { title: "Backlogs", value: stats.backlog, color: "#007bff" },

  { title: "Hot Leads", value: stats.hot, color: "#007bff" },

  { title: "New Leads", value: stats.newLeads, color: "#17a2b8" },

  { title: "Booked Leads", value: stats.booked, color: "#28a745" },

  { title: "Not Interested", value: stats.inactive, color: "#ffc107" },
 

].map((card, i) => (

<div
  className="stats-card"
  key={card.title}
  style={{
    background: card.color,
    flex: "1",
    minWidth: "170px",
  }}
>         

 <div className="card text-white shadow-sm"
                style={{ background: card.color, borderRadius: "10px", padding: "10px" }}>
                <div className="text-center">
                  <h6 style={{ fontSize: "13px" }}>{card.title}</h6>
                  <h4>{card.value}</h4>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* SEARCH */}
       <div className="card search-card mb-3">
            <input
            className="form-control"
            placeholder="Search leads..."
            value={search}
onChange={(e) => {
  setSearch(e.target.value);
  setPage(1);
}}          />
        </div>

 {showAdvancedSearch && (

<div className="advanced-search-card">

  <div className="row g-2">




    {/* STATUS */}

    <div className="col-md-2">

     <Select
  isMulti
  options={statusOptions}
  closeMenuOnSelect={false}
  value={filters.status}
  onChange={(selected) =>
    setFilters({
      ...filters,
      status: selected || []
    })
  }
  placeholder="Select Status"
/>

    </div>


 {/* ASSIGNED TO */}

<div className="col-md-2">

  <Select
    isMulti
    closeMenuOnSelect={false}
    placeholder="Assigned To"

    options={(users || [])
      .filter((u) =>
        String(u.role || "")
          .trim()
          .toLowerCase() === "executive"
      )
      .map((u) => ({
        value: u.email,
        label: u.name
      }))
      .filter((u) => u.value && u.label)
    }

    value={filters.assigned || []}

    onChange={(selected) =>
      setFilters({
        ...filters,
        assigned: selected || []
      })
    }

  />

</div>


    {/* CLOSING EXECUTIVE */}

    <div className="col-md-2">

      <select
        className="form-select"
        value={filters.closingExecutive}
        onChange={(e) =>
          setFilters({
            ...filters,
            closingExecutive: e.target.value
          })
        }
      >

        <option value="">
          Closing Executive
        </option>

        {closingExecutives.map((u, i) => (

          <option
            key={i}
            value={u}
          >
            {u}
          </option>

        ))}

      </select>

    </div>

    {/* PROJECT */}

    <div className="col-md-2">

      <select
        className="form-select"
        value={filters.project}
        onChange={(e) =>
          setFilters({
            ...filters,
            project: e.target.value
          })
        }
      >

      <option value="">
  All Projects
</option>

{projects.map((project) => (
  <option
    key={project._id}
    value={project.name}
  >
    {project.name}
  </option>
))}
      </select>

    </div>

    {/* CAMPAIGN NAME */}

<div className="col-md-2">

  <select
    className="form-select"
    value={filters.campaignName}
    onChange={(e) =>
      setFilters({
        ...filters,
        campaignName: e.target.value
      })
    }
  >

    <option value="">
      All Campaigns
    </option>

    {campaignNames.map((campaign, index) => (

      <option
        key={index}
        value={campaign}
      >
        {campaign}
      </option>

    ))}

  </select>

</div>

    {/* CREATED DATE FROM */}

    <div className="col-md-2">

      <input
        type="date"
        className="form-control"
        value={filters.createdFrom}
        onChange={(e) =>
          setFilters({
            ...filters,
            createdFrom: e.target.value
          })
        }
      />

    </div>

    {/* CREATED DATE TO */}

    <div className="col-md-2">

      <input
        type="date"
        className="form-control"
        value={filters.createdTo}
        onChange={(e) =>
          setFilters({
            ...filters,
            createdTo: e.target.value
          })
        }
      />

    </div>

    {/* RESET */}

    <div className="col-md-2">

      <button
        className="btn btn-secondary w-100"
        onClick={() =>
       setFilters({
  status: [],
  assigned: "",
  closingExecutive: "",
  project: "",
  campaignName: "",
  createdFrom: "",
  createdTo: ""
})
        }
      >
        Reset
      </button>

    </div>

  </div>

</div>

)}

        {/* TABLE */}
       <div className="table-card">    
  <div className="d-flex justify-content-between align-items-center mb-3">
<button
  className="btn btn-dark me-2"
  onClick={() =>
    setShowAdvancedSearch(!showAdvancedSearch)
  }
>

  Advanced Search
</button>
  <h5>Leads List</h5>

  <div className="d-flex">

    <button
      className="btn btn-primary"
      onClick={() => {
        console.log("New Lead Clicked");
      }}
    >
      + New Lead
    </button>

    <button
      className="btn btn-success ms-2"
      onClick={handleExport}
    >
      Export Excel
    </button>

    {user.role === "admin" && (
      <button
        className="btn btn-danger ms-2"
        onClick={handleMultipleDelete}
      >
        Delete Selected
      </button>
    )}

  </div>

</div>

          
          <table className="table table-hover">
            <thead className="table-dark">
  <tr>

    {user.role === "admin" && (
      <th>

        <input
          type="checkbox"

          checked={
  leads.length > 0 &&
  leads.every((l) => selectedLeads.includes(l._id))
}
          onChange={(e) => {

            if (e.target.checked) {
  setSelectedLeads(leads.map((l) => l._id));
} else {
  setSelectedLeads([]);
}
          }}
        />

      </th>
    )}

                <th>Name</th>
                <th>Mobile</th>
                <th>Source</th> 
                <th>Assigned</th>
                <th>Closing Officer</th>
                <th>Status</th>
                <th>Project</th>
            
                <th>Campaign Name</th>
                 <th>Remark</th>
                <th>Created Date</th>
                <th>Next Call</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
             {leads.length > 0 ? (
  leads.map((l) => (
<tr key={l._id}>

  {user.role === "admin" && (
    <td>

      <input
        type="checkbox"

        checked={selectedLeads.includes(l._id)}

        onChange={() =>
          handleSelectLead(l._id)
        }
      />

    </td>
  )}          
        
            <td>{l.name}</td>
                    <td>{l.phone}</td>
                    
    <td>{l.source || "-"}</td>
     <td>{l.assigned_to || "-"}</td>

     <td>
  <span className="badge bg-dark">
    {l.assigned_manager || "-"}
  </span>
</td>


<td>
  <span className="badge bg-info">
    {l.status}
  </span>
</td>

     <td>{l.project || "-"}</td>
  
     <td>
  {l.meta_campaign_name || "-"}
</td>


<td className="remark-cell">
  <div className="remark-content">

    {[
      l.remark,
      l.executive_remark,
      l.attending_remark,
      l.description,
      ...(l.followups || []).map(f => f.note)
    ]
      .filter(Boolean)
      .join(" | ") || "-"}

  </div>
</td>

<td>
  {l.createdAt
    ? new Date(l.createdAt).toLocaleString("en-IN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true
      })
    : "-"}
</td>

<td>
  {l.next_call_date
    ? new Date(l.next_call_date)
        .toLocaleDateString("en-GB")
    : "-"}
</td>

  <td>
  <div
    style={{
      display: "flex",
      gap: "10px",
      alignItems: "center"
    }}
  >

    {/* CALL */}

    <a
      href={`tel:${l.phone}`}
      className="action-icon call-icon"
      title="Call"
    >
      <Phone size={18} />
    </a>

    {/* EDIT */}

    <button
      className="action-icon edit-icon"

      title="Edit"

      onClick={() => {

        setSelectedLead({ ...l });

        setShowModal(true);

      }}
    >

      <Pencil size={18} />
    </button>

    {/* DELETE */}

    <button
      className="action-icon delete-icon"

      title="Delete"

      onClick={() =>
        handleDelete(l._id)
      }
    >
      <Trash2 size={18} />
    </button>

  </div>

</td>
                  </tr>
                ))
              ) : (
                <tr>
          <td colSpan="14" className="text-center">
                      ❌ No Leads Found
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          {/* PAGINATION */}
        <div className="pagination-wrapper d-flex justify-content-between">
            <button className="btn btn-outline-primary"
              disabled={page === 1}
              onClick={() => setPage(p => p - 1)}>
              Prev
            </button>

            <span>Page {page} / {totalPages}</span>

            <button className="btn btn-outline-primary"
              disabled={page === totalPages}
              onClick={() => setPage(p => p + 1)}>
              Next
            </button>
          </div>
        </div>

      </div>

      {/* EDIT MODAL */}
      {showModal && selectedLead && (
        <div className="modal fade show d-block" style={{ background: "#00000088" }}>
          <div className="modal-dialog">
            <div className="modal-content p-3">

              <h5>Edit Lead</h5>

              <input className="form-control mb-2"
                value={selectedLead.name}
                onChange={(e) =>
                  setSelectedLead({ ...selectedLead, name: e.target.value })
                } />

              <input className="form-control mb-2"
                value={selectedLead.phone}
                onChange={(e) =>
                  setSelectedLead({ ...selectedLead, phone: e.target.value })
                } />


<textarea
  className="form-control mb-2"
  rows="3"
  placeholder="Remark"
  value={selectedLead.remark || ""}
  onChange={(e) =>
    setSelectedLead({
      ...selectedLead,
      remark: e.target.value
    })
  }
/>


               <select
  className="form-select mb-2"
  value={selectedLead.assigned_to || ""}
  onChange={(e) =>
    setSelectedLead({
      ...selectedLead,
      assigned_to: e.target.value
    })
  }
>
  <option value="">
    Select Executive
  </option>

  {users
    .filter((u) => u.role === "executive")
    .map((u) => (
      <option
        key={u._id}
        value={u.email}
      >
        {u.name}
      </option>
    ))}
       </select>


              <select className="form-select mb-2"
                value={selectedLead.status}
                onChange={(e) =>
                  setSelectedLead({ ...selectedLead, status: e.target.value })
                }>
                <option>New</option>
                <option>Interested</option>
                <option>Booked</option>
                <option>Not Interested</option>
              </select>

              <input type="date" className="form-control mb-3"
            value={
               selectedLead.next_call_date
               ? new Date(selectedLead.next_call_date)
                 .toISOString()
                    .split("T")[0]
                   : ""
                }      
                          onChange={(e) =>
                  setSelectedLead({ ...selectedLead, next_call_date: e.target.value })
                } />

              <div className="d-flex justify-content-end">
                <button className="btn btn-secondary me-2"
                  onClick={() => setShowModal(false)}>
                  Cancel
                </button>

                <button className="btn btn-success"
                  onClick={handleUpdate}>
                  Save
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

      <ToastContainer />
    </div>
  );
}
