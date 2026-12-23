import {
  useEffect,
  useState,
  useCallback,
  useMemo
} from "react";

import axios from "axios";
import Select from "react-select";
import Sidebar from "../../components/Sidebar";
import {
  FaPhoneAlt,
  FaWhatsapp,
  FaEdit
} from "react-icons/fa";
import "../../styles/myleads.css";
const API =

  "https://calling-crm-backend-7w52.onrender.com/api";

  /* ================= WHATSAPP MESSAGE ================= */

const WHATSAPP_MESSAGE = `Hello,

Greetings from Zaminwale Pvt. Ltd.!

Thank you for your interest in our project.

We are happy to assist you with all the details regarding the project. Please feel free to contact us if you have any questions or would like to schedule a site visit.

Best Regards,
Team Zaminwale`;


/* ================= WHATSAPP NUMBER ================= */

const getWhatsAppNumber = (phone) => {
  let number = String(phone || "").replace(/\D/g, "");

  if (number.length === 10) {
    number = "91" + number;
  } else if (number.length === 11 && number.startsWith("0")) {
    number = "91" + number.slice(1);
  }

  return number;
};

export default function MyLeads() {

  const [isOpen, setIsOpen] =
    useState(true);

  const toggleSidebar = () =>
    setIsOpen(!isOpen);

  const [leads, setLeads] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [search, setSearch] =
    useState("");

 const [statusFilter, setStatusFilter] = useState([]);

 const [editStatus, setEditStatus] = useState("");


  const [selectedLead,
    setSelectedLead] =
    useState(null);

  const [showModal,
    setShowModal] =
    useState(false);

    const [showCustomerDetails, setShowCustomerDetails] = useState(false);


const [showBookingModal,
setShowBookingModal] =
useState(false);

const [bookingData,
setBookingData] =
useState({

unitNo:"",
bookingAmount:""

});

  const [showAdvancedSearch, setShowAdvancedSearch] =
    useState(false);
  
 
const [subSourceFilter, setSubSourceFilter] = useState("");
const [assignedFilter, setAssignedFilter] = useState("");
const [fromDateFilter, setFromDateFilter] = useState("");
const [toDateFilter, setToDateFilter] = useState("");
const [lastActivityFrom, setLastActivityFrom] = useState("");
const [lastActivityTo, setLastActivityTo] = useState("");
const [nextCallFrom, setNextCallFrom] = useState("");
const [nextCallTo, setNextCallTo] = useState("");
const [descriptionFilter, setDescriptionFilter] = useState("");
const [selectedProjects, setSelectedProjects] = useState(null);
const [selectedSources, setSelectedSources] = useState([]);
const [selectedDepartments, setSelectedDepartments] = useState([]);
const [selectedExecutives, setSelectedExecutives] = useState([]);
const [selectedCities, setSelectedCities] = useState([]);


const [callModal, setCallModal] = useState(false);

const [activeCall, setActiveCall] = useState(null);

const [callStartTime, setCallStartTime] = useState(null);
const [callDuration, setCallDuration] = useState("");


/* ================= PAGINATION ================= */

const [currentPage, setCurrentPage] = useState(1);
const leadsPerPage = 10;

     /* ================= NEW LEAD MODAL ================= */

     
  const [newLead, setNewLead] = useState({
  name: "",
  phone: "",
  email: "",
  executive_email: "",
  project: "",
  status: "New",
  source: "",
  subSource: "",
  city: "",
  assignedTo: "",
  assigned_to_email: "",
  closingExecutive: "",
  next_call_date: "",
  department: "",
  description: "",
  deadReason: "",
  deadSubReason: "",
  bookingDate: "",
});

/* ================= DROPDOWNS ================= */


const projectOptions = [
  "99villa.",
  "99 villa plot.",
  "Affordable life",
  "Alibaug Plot.",
  "Gudipadwa plot in 5 Lacs.",
  "Khopoli-pali Road plots",
  "Mahamumbai",
  "Mahamumbai 3.0",
  "Mahamumbai Phase 2",
  "Panvel (99Villa)",
  "THANE...( VIRENDRAA)",
  "Thane",
   "Pen"
];

const statusOptions = [

  "New",

  "Ringing",

  "Connected",

  "Interested",

  "Old Booking From Old Data",

  "Old Site Visit",

  "Very Interested",

  "Out of Service",

  "Not Interested",

  "Call Cut",

  "Busy",

  "Call Back",

  "Switched Off",

  "Number Not Reachable",

  "Wrong Number",

  "Invalid Number",

  "Duplicate Lead",

  "Follow Up",

  "Follow Up Done",

  "Meeting Scheduled",
  "Interview Scheduled",
  "Interview Done",
  "Site Visit Planned",

  "Site Visit Done",

  "Office Visit",

  "Negotiation",

  "Payment Pending",

  "Booked",

  "Already Booked But 7/12 Pending",

  "Documents Pending",

  "Other Property Booked",

  "Token Received",

  "Cancelled",


  "Future Prospect",

  "No Response"

];

const deadReasonOptions = [
  "Budget Issue",
  "Location Issue",
  "Other",
];

const sourceOptions = [
  "Website",
  "99 Acres",
  "Facebook",
  "Google",
  "Hoarding",
  "Microsites",
  "Virtual call",
  "Vishal Sir Leads",
  "Chatbot",
  "Reference",
  "Old client"
];

const departmentOptions = [
  "Sales/Marketing",
  "HR/Admin",
  "Aasma Madam",
  "Nilesh Sir",
  "Telecaller"
];


const sourceDropdownOptions = sourceOptions.map((item) => ({
  value: item,
  label: item
}));

const departmentDropdownOptions = departmentOptions.map((item) => ({
  value: item,
  label: item
}));

const executiveDropdownOptions = [
  ...new Set(
    leads
      .map((l) => l.closingExecutive)
      .filter(Boolean)
  )
].map((item) => ({
  value: item,
  label: item
}));

const cityDropdownOptions = [
  ...new Set(
    leads
      .map((l) => l.city)
      .filter(Boolean)
  )
].map((item) => ({
  value: item,
  label: item
}));


  /* ================= USER ================= */

   const user = useMemo(() => {

    return JSON.parse(
      localStorage.getItem("user")
    ) || {};

  }, []);

  const isJaved =
  user?.email?.toLowerCase() === "javed@zaminwale.com";
  
/* ================= NEW LEAD MODAL ================= */

  const [showNewLeadModal, setShowNewLeadModal] =
  useState(false);


  /* ================= FETCH LEADS ================= */

  const fetchMyLeads =
    useCallback(async () => {

      try {

        if (!user?.email) {

          setLoading(false);

          return;

        }

        const res =
          await axios.get(

            `${API}/my-leads`,

            {
              params: {
                email: user.email
              }
            }

          );

        setLeads(res.data || []);

      }

      catch (err) {

        console.error(
          "Error fetching leads",
          err
        );

      }

      finally {

        setLoading(false);

      }

    }, [user]);


  /* ================= FETCH EXECUTIVES ================= */

useEffect(() => {

  fetchMyLeads();

}, [fetchMyLeads]);


 /* ================= UPDATE STATUS ================= */

const updateStatus = async (leadId, status) => {
  try {
    const currentUser =
      JSON.parse(localStorage.getItem("user")) || {};

    if (!leadId) {
      alert("Lead ID missing ❌");
      return;
    }

    if (!status) {
      alert("Please select status ❌");
      return;
    }

    console.log("Updating Status:", {
      leadId,
      status,
      executive_email: currentUser.email
    });

    const res = await axios.put(
      `${API}/update-status/${leadId}`,
      {
        status: status,
        executive_email: currentUser.email
      }
    );

    console.log("Status Update Response:", res.data);

    /* Update UI immediately */
    setLeads((prev) =>
      prev.map((lead) =>
        lead._id === leadId
          ? {
              ...lead,
              status: status,
              updatedAt: new Date().toISOString()
            }
          : lead
      )
    );

    /* Refresh from MongoDB */
    await fetchMyLeads();

  } catch (err) {

    console.error(
      "Status update failed:",
      err
    );

    console.error(
      "Backend response:",
      err.response?.data
    );

    alert(
      err.response?.data?.message ||
      err.response?.data?.error ||
      "Status update failed ❌"
    );
  }
};


   /* ================= UPDATE LEAD ================= */

  const handleUpdateLead =
    async () => {

      try {

  const updatedData = {
  executive_email:
  selectedLead.executive_email ||
  user.email,
  name: selectedLead.name,
  phone: selectedLead.phone,
  email: selectedLead.email,

  assignedTo:
  selectedLead.assignedTo,

   assigned_to_email:
   selectedLead.assigned_to_email,

   assigned_to:
   selectedLead.assigned_to_email,

   closingExecutive:
   selectedLead.closingExecutive,

   status:
    selectedLead.status,

  source:
    selectedLead.source,

  subSource:
    selectedLead.subSource,

  city:
    selectedLead.city,

  project:
    selectedLead.project,

  next_call_date:
    selectedLead.next_call_date,

  description:
    selectedLead.description,

  department:
    selectedLead.department,

  deadReason:
    selectedLead.deadReason,

  deadSubReason:
    selectedLead.deadSubReason,

  bookingDate:
    selectedLead.bookingDate
};

      await axios.put(
      `${API}/update-lead/${selectedLead._id}`,
      updatedData
      );

        setLeads((prev) =>

          prev.map((lead) =>

            lead._id ===
            selectedLead._id

              ? selectedLead

              : lead

          )

        );

       setShowModal(false);
setEditStatus("");

fetchMyLeads();

alert(
  "Lead Updated ✅"
);
      }

      catch (err) {

        console.error(err);

        alert(
          "Update Failed ❌"
        );

      }

    };

 const startCall = async (lead) => {
  setActiveCall(lead);
  setCallStartTime(new Date());
  setCallDuration("0 sec");

  window.location.href = `tel:${lead.phone}`;

  setTimeout(() => {
    setCallModal(true);
  }, 3000);
};

useEffect(() => {

  let interval;

  if (callModal && callStartTime) {

    interval = setInterval(() => {

      const seconds = Math.floor(
        (new Date() - callStartTime) / 1000
      );

      setCallDuration(`${seconds} sec`);

    }, 1000);

  }

  return () => clearInterval(interval);

}, [callModal, callStartTime]);

  const handleCreateBooking =
async()=>{

try{

await axios.post(

`${API}/create-booking`,

{

leadId:
selectedLead._id,

clientName:
selectedLead.name,

phone:
selectedLead.phone,

project:
selectedLead.project,

executive:
selectedLead.closingExecutive,

attendingOfficer:
selectedLead.assignedTo,

unitNo:
bookingData.unitNo,

bookingAmount:
bookingData.bookingAmount

}

);

alert(
"Booking Added ✅"
);

setShowBookingModal(false);

setBookingData({

unitNo:"",
bookingAmount:""

});

fetchMyLeads();

}catch(err){

console.log(err);

alert(
"Booking Failed ❌"
);

}

};
/* ================= ADD NEW LEAD ================= */

const handleAddNewLead = async () => {

  if (
    !newLead.name ||
    !newLead.phone ||
    !newLead.project
  ) {

    alert(
      "Please fill required fields ❌"
    );

    return;
  }

  try {

    const res = await axios.post(
      `${API}/add-lead`,
      newLead
    );

    /* ================= ADD DIRECTLY IN TABLE ================= */

    const createdLead =
      res.data?.lead || res.data;

    setLeads((prev) => [
      createdLead,
      ...prev
    ]);

    alert(
      "Lead Added Successfully ✅"
    );

    setShowNewLeadModal(false);

    /* ================= RESET FORM ================= */

    setNewLead({
  name: "",
  phone: "",
  email: "",
  project: "",
  status: "",
  source: "",
  subSource: "",
  city: "",
  assignedTo: "",
  assigned_to_email: "",
  closingExecutive: "",
  next_call_date: "",
  department: "",
  description: "",
  deadReason: "",
  deadSubReason: "",
  bookingDate: "",
});
  }

  catch (err) {

    console.error(err);

    alert(
      "Failed To Add Lead ❌"
    );

  }

};
  /* ================= RESET PAGE ON FILTER CHANGE ================= */

useEffect(() => {

  setCurrentPage(1);

}, [
  search,
  statusFilter,
  selectedProjects,
  selectedSources,
  selectedExecutives,
  selectedCities,
  selectedDepartments,
  subSourceFilter,
  assignedFilter,
  fromDateFilter,
  toDateFilter,
  lastActivityFrom,
  lastActivityTo,
  nextCallFrom,
  nextCallTo,
  descriptionFilter
]);
  /* ================= FILTER ================= */

  const filteredLeads =
    useMemo(() => {

      return leads.filter(
        (lead) => {

          const matchesSearch =

           `${lead.name || ""}
            ${lead.phone || ""}
            ${lead.project || ""}
            ${lead.source || ""}
            ${lead.closingExecutive || ""}`
                    
              .toLowerCase()

              .includes(
                search.toLowerCase()
              );



     const matchesStatus =
  statusFilter.length === 0
    ? true
    : statusFilter.includes(lead.status);


const matchesProject =
  selectedProjects
    ? selectedProjects.value === lead.project ||
      selectedProjects.label === lead.project
    : true;

const matchesSource =
  selectedSources.length > 0
    ? selectedSources.some(
        (s) => s.value === lead.source
      )
    : true;

const matchesExecutive =
  selectedExecutives.length > 0
    ? selectedExecutives.some(
        (e) =>
          e.value === lead.closingExecutive
      )
    : true;

const matchesCity =
  selectedCities.length > 0
    ? selectedCities.some(
        (c) => c.value === lead.city
      )
    : true;

const matchesDepartment =
  selectedDepartments.length > 0
    ? selectedDepartments.some(
        (d) => d.value === lead.department
      )
    : true;


const matchesAssigned =
  assignedFilter
    ? lead.assignedTo
        ?.toLowerCase()
        .includes(
          assignedFilter.toLowerCase()
        )
    : true;

const matchesDescription =
  descriptionFilter
    ? lead.description
        ?.toLowerCase()
        .includes(
          descriptionFilter.toLowerCase()
        )
    : true;


const createdDate =
  lead.createdAt
    ? new Date(lead.createdAt)
        .toISOString()
        .split("T")[0]
    : "";

const matchesFromDate =
  fromDateFilter
    ? createdDate >= fromDateFilter
    : true;

const matchesToDate =
  toDateFilter
    ? createdDate <= toDateFilter
    : true;

const lastActivityValue =
  lead.last_activity_date ||
  lead.updatedAt ||
  lead.createdAt ||
  "";

const lastActivityDate =
  lastActivityValue
    ? new Date(lastActivityValue)
        .toISOString()
        .split("T")[0]
    : "";


const matchesLastActivityFrom =
  lastActivityFrom
    ? lastActivityDate >= lastActivityFrom
    : true;

const matchesLastActivityTo =
  lastActivityTo
    ? lastActivityDate <= lastActivityTo
    : true;

const matchesSubSource =
  subSourceFilter
    ? lead.subSource
        ?.toLowerCase()
        .includes(
          subSourceFilter.toLowerCase()
        )
    : true;


const nextCallDate =
  lead.next_call_date
    ? new Date(lead.next_call_date)
        .toISOString()
        .split("T")[0]
    : "";

const matchesNextCallFrom =
  nextCallFrom
    ? nextCallDate >= nextCallFrom
    : true;

const matchesNextCallTo =
  nextCallTo
    ? nextCallDate <= nextCallTo
    : true;
return (
  matchesSearch &&
  matchesStatus &&
  matchesProject &&
  matchesSource &&
  matchesExecutive &&
  matchesSubSource &&
  matchesCity &&
  matchesDepartment &&
  matchesAssigned &&
  matchesDescription &&
  matchesFromDate &&
  matchesToDate &&
  matchesLastActivityFrom &&
  matchesLastActivityTo &&
  matchesNextCallFrom &&
  matchesNextCallTo
);
        }
      );

    }, [


  leads,
  search,
  statusFilter,
  assignedFilter,
  subSourceFilter,
  fromDateFilter,
  toDateFilter,
  nextCallFrom,
  nextCallTo,
  lastActivityFrom,
  lastActivityTo,
  descriptionFilter,
  selectedProjects,
  selectedSources,
  selectedExecutives,
  selectedCities,
  selectedDepartments
 ]);

/* ================= PAGINATION LOGIC ================= */

const totalPages = Math.ceil(
  filteredLeads.length / leadsPerPage
);

const indexOfLastLead =
  currentPage * leadsPerPage;

const indexOfFirstLead =
  indexOfLastLead - leadsPerPage;

const currentLeads =
  filteredLeads.slice(
    indexOfFirstLead,
    indexOfLastLead
  );

/* ================= PAGE CHANGE ================= */

const handleNextPage = () => {

  if (currentPage < totalPages) {

    setCurrentPage(currentPage + 1);

  }

};

const handlePrevPage = () => {

  if (currentPage > 1) {

    setCurrentPage(currentPage - 1);

  }

};


 /* ================= MONTHLY STATS ================= */

/* ================= FILTERED STATS ================= */

const stats = useMemo(() => {

  return {

    total: filteredLeads.length,

    new: filteredLeads.filter(
      (l) => l.status === "New"
    ).length,

    interested: filteredLeads.filter(
      (l) =>
        l.status === "Interested" ||
        l.status === "Very Interested"
    ).length,

    booked: filteredLeads.filter(
      (l) => l.status === "Booked"
    ).length,

    followup: filteredLeads.filter(
      (l) => l.status === "Follow Up"
    ).length,

    notInterested: filteredLeads.filter(
      (l) => l.status === "Not Interested"
    ).length,

    siteVisitDone: filteredLeads.filter(
      (l) => l.status === "Site Visit Done"
    ).length,

  };

}, [filteredLeads]); 


/* ================= CARD CLICK FILTER ================= */
const handleCardClick = (status) => {

  if (status === "TOTAL") {

    setStatusFilter([]);

  } else if (status === "Interested") {

    setStatusFilter([
      "Interested",
      "Very Interested"
    ]);

  } else {

    setStatusFilter([status]);

  }
  setCurrentPage(1);
};


 return (

    <div className="layout">

      <Sidebar
        isOpen={isOpen}
        toggleSidebar={
          toggleSidebar
        }
      />

      <div
        className={`main-content ${
          isOpen
            ? "shifted"
            : "full"
        }`}
      >
{/* ================= WALKING SANTA ================= */}

<div className="santa-walker">
  <img
    src="/santa-walk.gif"
    alt="Santa Walking With Gift"
  />
</div>
        {/* ================= HEADER ================= */}

        <div className="page-header">

          <h2>
            My Leads
          </h2>

          <p>

            Total Leads :

            <strong>
              {" "}
              {leads.length}
            </strong>

          </p>

        </div>

       {/* ================= SMALL STATS ================= */}

<div className="stats-grid">

  <div
  className={`stats-card ${
    statusFilter.length === 0
      ? "active-card"
      : ""
  }`}
  onClick={() => handleCardClick("TOTAL")}
>

    <h5>Total</h5>
    <p>{stats.total}</p>
  </div>


  <div
    className={`stats-card new ${statusFilter.includes("New") ? "active-card" : ""}`}
    onClick={() => handleCardClick("New")}
  >
    <h5>New</h5>
    <p>{stats.new}</p>
  </div>

  <div
    className={`stats-card interested ${statusFilter.includes("Interested") ? "active-card" : ""}`}
    onClick={() => handleCardClick("Interested")}
  >
    <h5>Interested</h5>
    <p>{stats.interested}</p>
  </div>

  <div
    className={`stats-card booked ${statusFilter.includes("Booked") ? "active-card" : ""}`}
    onClick={() => handleCardClick("Booked")}
  >
    <h5>Booked</h5>
    <p>{stats.booked}</p>
  </div>

  <div
    className={`stats-card followup ${statusFilter.includes("Follow Up") ? "active-card" : ""}`}
    onClick={() => handleCardClick("Follow Up")}
  >
    <h5>Followup</h5>
    <p>{stats.followup}</p>
  </div>

  <div
    className={`stats-card not ${statusFilter.includes("Not Interested") ? "active-card" : ""}`}
    onClick={() => handleCardClick("Not Interested")}
  >
    <h5>Not Interested</h5>
    <p>{stats.notInterested}</p>
  </div>

  <div
    className={`stats-card sitevisit ${statusFilter.includes("Site Visit Done") ? "active-card" : ""}`}
    onClick={() => handleCardClick("Site Visit Done")}
  >
    <h5>Site Visit Done</h5>
    <p>{stats.siteVisitDone}</p>
  </div>

</div>


         {/* ================= SINGLE SEARCH ================= */}

         <div className="filter-bar">

        <input
         type="text"
         placeholder="Type to search"
         value={search}
         onChange={(e) =>
        setSearch(e.target.value)
       }
         className="global-search"
       />

       </div>
       
{/* ================= ACTION BUTTONS ================= */}

<div className="top-actions">

  <button
    className="advanced-btn"

    onClick={() =>
      setShowAdvancedSearch(
        !showAdvancedSearch
      )
    }
  >

    Advanced Search

  </button>
    
<button
  className="newlead-btn"

  onClick={() => {

 setNewLead((prev) => ({
  ...prev,

  assignedTo:
    user?.name ||
    user?.username ||
    "",

  assigned_to_email:
    user?.email || "",

    executive_email:
  user?.email || "",

  closingExecutive:
    user?.name ||
    user?.username ||
    ""
}));

  setShowNewLeadModal(true);

}}
>

  + New Lead

</button>

  <button
    className="export-btn"

    onClick={() => {

      const csvRows = [];

      const headers = [

"Name",
"Mobile",

"Assigned To",

"Assigned Email",

"Closing Executive",

"Status",

"Project",

"Description",

"Next Call Date",

"Sub Source",

"Created At"

];

      csvRows.push(headers.join(","));

      filteredLeads.forEach((lead) => {

       const row = [

  `"${lead.name || ""}"`,
  `"${lead.phone || ""}"`,
  `"${lead.assignedTo || ""}"`,
  `"${lead.assigned_to_email || ""}"`,
  `"${lead.closingExecutive || ""}"`,
  `"${lead.status || ""}"`,
  `"${lead.project || ""}"`,
  `"${lead.description || ""}"`,
  `"${
  lead.next_call_date
    ? lead.next_call_date.split("T")[0]
    : ""
}"`,
  `"${lead.subSource || ""}"`,
  `"${lead.createdAt || ""}"`

];

        csvRows.push(row.join(","));

      });

      const blob = new Blob(
        [csvRows.join("\n")],
        { type: "text/csv" }
      );

      const url =
        window.URL.createObjectURL(blob);

      const a =
        document.createElement("a");

      a.href = url;

      a.download =
        "my-leads.csv";

      a.click();

    }}
  >

    Export CSV

  </button>

       </div>
       {showAdvancedSearch && (

  <div className="advanced-search-box">

    <div className="multi-filter">
  <label>Project</label>

  <Select
    options={[
       { value: "Mahamumbai", label: "Mahamumbai" },
      { value: "6975", label: "Mahamumbai Phase 2" },
      { value: "7142", label: "Thane (Nitesh)" },
      { value: "6674", label: "Panvel (99Villa)" },      
      { value: "6673", label: "Thane (Virendra)" },
      { value: "7517", label: "Affordable life" },
      { value: "7514", label: "99villa." },
      { value: "7670", label: "99 villa plot." },
      { value: "7743", label: "MAHAMUMBAI" },
      { value: "7747", label: "Khopoli-pali Road plots" },
      { value: "7843", label: "ANJALI ZAMIN." },
      { value: "7876", label: "Sheetal THANE." },
      { value: "7898", label: "THANE...( VIRENDRA)" },
      { value: "7899", label: "Alibaug Plot." },
      { value: "7871", label: "Sheetal Campaign." },
      { value: "7912", label: "Maha-Mumbaai" },
      { value: "7929", label: "THANE...( VIRENDRAA)" },
      { value: "7941", label: "Gudipadwa plot in 5 Lacs." },
      { value: "Pen", label: "Pen" },
    ]}

    isSearchable
    isClearable

    value={selectedProjects}

    onChange={(selected) =>
      setSelectedProjects(selected)
    }

    placeholder="Search Project..."

    styles={{
      control: (base) => ({
        ...base,
        minHeight: "45px",
        borderRadius: "10px"
      }),
      menu: (base) => ({
        ...base,
        zIndex: 9999
      })
    }}
  />
</div>


   <div className="multi-filter">
  <label>Source</label>

  <Select
    options={sourceDropdownOptions}
    isMulti
    closeMenuOnSelect={false}
    hideSelectedOptions={false}
    value={selectedSources}
    onChange={setSelectedSources}
    placeholder="Select Source"
  />
</div>

    <input
      type="text"
      placeholder="Search Sub Source..."
      value={subSourceFilter}
      onChange={(e) =>
        setSubSourceFilter(e.target.value)
      }
    />

   <div className="multi-filter">
  <label>City</label>

  <Select
    options={cityDropdownOptions}
    isMulti
    closeMenuOnSelect={false}
    hideSelectedOptions={false}
    value={selectedCities}
    onChange={setSelectedCities}
    placeholder="Select City"
  />
</div>


<div className="multi-filter">
  <label>Executive</label>

  <Select
    options={executiveDropdownOptions}
    isMulti
    closeMenuOnSelect={false}
    hideSelectedOptions={false}
    value={selectedExecutives}
    onChange={setSelectedExecutives}
    placeholder="Select Executive"
  />
</div>

    <div className="multi-filter">
  <label>Department</label>

  <Select
    options={departmentDropdownOptions}
    isMulti
    closeMenuOnSelect={false}
    hideSelectedOptions={false}
    value={selectedDepartments}
    onChange={setSelectedDepartments}
    placeholder="Select Department"
  />
</div>

    <input
      type="text"
      placeholder="Assigned To..."
      value={assignedFilter}
      onChange={(e) =>
        setAssignedFilter(e.target.value)
      }
    />



<div className="multi-filter">
  <label>Status</label>

  <Select
    options={statusOptions.map((status) => ({
      value: status,
      label: status
    }))}
    isMulti
    closeMenuOnSelect={false}
    hideSelectedOptions={false}
    isSearchable
    isClearable
    value={statusFilter.map((status) => ({
      value: status,
      label: status
    }))}
    onChange={(selected) => {
      setStatusFilter(
        selected
          ? selected.map((item) => item.value)
          : []
      );
    }}
    placeholder="Select Status..."
    styles={{
      control: (base) => ({
        ...base,
        minHeight: "45px",
        borderRadius: "10px"
      }),

      menu: (base) => ({
        ...base,
        zIndex: 9999
      }),

      multiValue: (base) => ({
        ...base,
        borderRadius: "6px"
      })
    }}
  />
</div>




    {/* CREATED DATE */}

    <div className="date-group">
      <label>
        Created Date From
      </label>

      <input
        type="date"
        value={fromDateFilter}
        onChange={(e) =>
          setFromDateFilter(e.target.value)
        }
      />
    </div>

    <div className="date-group">
      <label>
        Created Date To
      </label>

      <input
        type="date"
        value={toDateFilter}
        onChange={(e) =>
          setToDateFilter(e.target.value)
        }
      />
    </div>

    {/* LAST ACTIVITY DATE */}

<div className="date-group">
  <label>
    Last Activity Date From
  </label>

  <input
    type="date"
    value={lastActivityFrom}
    onChange={(e) =>
      setLastActivityFrom(e.target.value)
    }
  />
</div>

<div className="date-group">
  <label>
    Last Activity Date To
  </label>

  <input
    type="date"
    value={lastActivityTo}
    onChange={(e) =>
      setLastActivityTo(e.target.value)
    }
  />
</div>

    {/* NEXT CALL DATE */}

    <div className="date-group">
      <label>
        Next Call Date From
      </label>

      <input
        type="date"
        value={nextCallFrom}
        onChange={(e) =>
          setNextCallFrom(e.target.value)
        }
      />
    </div>

    <div className="date-group">
      <label>
        Next Call Date To
      </label>

      <input
        type="date"
        value={nextCallTo}
        onChange={(e) =>
          setNextCallTo(e.target.value)
        }
      />
    </div>

    <input
      type="text"
      placeholder="Description..."
      value={descriptionFilter}
      onChange={(e) =>
        setDescriptionFilter(e.target.value)
      }
    />

   <button
  className="clear-filter-btn"
  onClick={() => {

setSubSourceFilter("");
setAssignedFilter("");
setStatusFilter([]);
setFromDateFilter("");
setToDateFilter("");
setLastActivityFrom("");
setLastActivityTo("");
setNextCallFrom("");
setNextCallTo("");
setDescriptionFilter("");
setSelectedProjects(null);
setSelectedSources([]);
setSelectedDepartments([]);
setSelectedExecutives([]);
setSelectedCities([]);
  }}
>

  Clear Filters
</button>

  </div>

)}


        {/* ================= CONTENT ================= */}

        {loading ? (

          <div className="loader">

            Loading leads...

          </div>

        ) : filteredLeads.length ===
          0 ? (

          <div className="empty-state">

            No leads found.

          </div>

        ) : (

      <div className="table-wrapper">
         <table className="leads-table">
              <thead>

                <tr>

                  <th>Sr No</th>

                  <th>Name</th>

                  <th>Call / Mobile</th>

                  <th>Assigned To</th>     

                  <th>Assigned To</th>

{isJaved && (
  <>
    <th>Attending By</th>
    <th>Closing By</th>
  </>
)}

<th>Status</th>             

                  <th>Status</th>



                  <th>Source</th>

                  <th>Project</th>
                  <th>Campaign Name</th>
                <th style={{ minWidth: "260px", width: "260px" }}>
  Description
</th>
             
                  <th>Next Call Date</th>

            
                  <th>Created At</th>
                  <th>Last Activity</th>
                  <th>Update Status</th>
                  

                  <th>Action</th>

                </tr>
              </thead>
              <tbody>

                {currentLeads.map(

                  (
                    lead,
                    index
                  ) => (

                    <tr
                      key={
                        lead._id
                      }
                    >

                      <td>
                       {indexOfFirstLead + index + 1}
                      </td>

                      <td>
  <button
    className="lead-name-link"
    onClick={() => {
      setSelectedLead(lead);
      setShowCustomerDetails(true);
    }}
  >
    {lead.name || "-"}
  </button>
</td>
                      <td>
                        {lead.phone || "-"}
                      </td>

               <td>
  {lead.assignedTo
    ? lead.assignedTo
    : lead.assigned_to_email
    ? lead.assigned_to_email
    : "-"}
</td>      

{isJaved && (
  <>
    <td>
      {lead.attended_by ||
       lead.attendedManager ||
       lead.attendingOfficer ||
       "-"}
    </td>

    <td>
      {lead.closing_by ||
       lead.closingExecutive ||
       "-"}
    </td>
  </>
)}
                     <td>

  <span
    className={`status-badge ${lead.status
      ?.toLowerCase()
      .replace(/\s+/g, "-")}`}
  >
    {lead.status || "New"}
  </span>

</td>

<td>
  {lead.source || "-"}
</td>

<td>
  {lead.project || "-"}
</td>

<td>
  {lead.meta_campaign_name || "-"}
</td>

                     <td className="description-cell">
                     {lead.description || "-"}
                     </td>

                         
                     <td>
                {lead.next_call_date
                ? lead.next_call_date.split("T")[0]
                   : "-"}
                     </td>

                     

                     <td>
  {lead.createdAt
    ? new Date(lead.createdAt).toLocaleString()
    : "-"
  }
</td>

<td>
  {lead.updatedAt
    ? new Date(lead.updatedAt).toLocaleString()
    : "-"
  }
</td>

<td>

<select
  className="status-select"
  value={lead.status || "New"}
  onChange={async (e) => {

    const value = e.target.value;

    setLeads((prev) =>
      prev.map((l) =>
        l._id === lead._id
          ? {
              ...l,
              status: value
            }
          : l
      )
    );

    await updateStatus(
      lead._id,
      value
    );
  }}
>

{statusOptions.map((status, i) => (
  <option
    key={i}
    value={status}
  >
    {status}
  </option>
))}

</select>

</td>

                      {/* ACTIONS */}

                      <td>

                      <div className="action-buttons">

  {/* CALL ICON */}

  <button
  className="call-btn icon-btn"
  title="Call"
  onClick={() => startCall(lead)}
>
  <FaPhoneAlt />
</button>

{/* WHATSAPP ICON */}

<a
  href={`https://wa.me/${getWhatsAppNumber(lead.phone)}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`}
  target="_blank"
  rel="noreferrer"
  className="whatsapp-btn icon-btn"
  title="WhatsApp"
>
  <FaWhatsapp />
</a>

  {/* EDIT ICON */}

  <button
    className="edit-btn icon-btn"

    title="Edit"

   onClick={() => {

  setSelectedLead({

    ...lead,

    executive_email:
      lead.executive_email ||
      user.email,

    assignedTo:
      lead.assignedTo || "",

    assigned_to_email:
      lead.assigned_to_email ||
      user.email ||
      "",

    next_call_date:
      lead.next_call_date
        ? lead.next_call_date.split("T")[0]
        : ""

  });

  setEditStatus(
    lead.status || "New"
  );

  setShowModal(true);

}}
  >
    <FaEdit />
  </button>
{lead.status === "Booked" && (

<button
className="booking-btn"

onClick={()=>{

setSelectedLead(lead);

setShowBookingModal(true);

}}
>

Booking

</button>

)}
</div>

                      </td>

                    </tr>

                  )

                )}

              </tbody>

            </table>

  {/* ================= PAGINATION ================= */}

<div className="pagination">

  <button
    onClick={handlePrevPage}
    disabled={currentPage === 1}
    className="page-btn"
  >
    Previous
  </button>

  <span className="page-info">
  Page {currentPage} of {totalPages || 1}
  </span>

  <button
    onClick={handleNextPage}
   disabled={
  currentPage === totalPages ||
  totalPages === 0
}
    className="page-btn"
  >
    Next
  </button>

</div>


          </div>

        )}

      </div>

     {/* ================= NEW LEAD MODAL ================= */}

{showNewLeadModal && (

  <div className="modal-overlay">

    <div className="modal-box large-modal">

      <h2>Add New Lead</h2>

      <div className="lead-form-grid">

        <input
          type="text"
          placeholder="Name"
          value={newLead.name}
          onChange={(e) =>
            setNewLead({
              ...newLead,
              name: e.target.value
            })
          }
        />

        <input
          type="text"
          placeholder="Mobile"
          value={newLead.phone}
          onChange={(e) =>
            setNewLead({
              ...newLead,
              phone: e.target.value
            })
          }
        />

        <input
          type="email"
          placeholder="Primary Email"
          value={newLead.email}
          onChange={(e) =>
            setNewLead({
              ...newLead,
              email: e.target.value
            })
          }
        />

        <select
          value={newLead.project}
          onChange={(e) =>
            setNewLead({
              ...newLead,
              project: e.target.value
            })
          }
        >

          <option value="">
            Please Select Project
          </option>

          {projectOptions.map((p, i) => (
            <option key={i} value={p}>
              {p}
            </option>
          ))}

        </select>

        <select
          value={newLead.status}
          onChange={(e) =>
            setNewLead({
              ...newLead,
              status: e.target.value
            })
          }
        >

          <option value="">
            Lead Status
          </option>

          {statusOptions.map((s, i) => (
            <option key={i} value={s}>
              {s}


              
            </option>
          ))}

        </select>

        <input
          type="date"
          value={newLead.next_call_date}
          onChange={(e) =>
            setNewLead({
              ...newLead,
              next_call_date:
                e.target.value
            })
          }
        />

           <select
         value={newLead.source}
        onChange={(e) =>
        setNewLead({
        ...newLead,
         source: e.target.value
         })
           }
           >
           <option value="">
              Select Source
          </option>

           {sourceOptions.map((source, i) => (
            <option
              key={i}
            value={source}
             >
            {source}
            </option>
                ))}
             </select>

        <input
          type="text"
          placeholder="Sub Source"
          value={newLead.subSource}
          onChange={(e) =>
            setNewLead({
              ...newLead,
              subSource: e.target.value
            })
          }
        />

        <input
          type="text"
          placeholder="City"
          value={newLead.city}
          onChange={(e) =>
            setNewLead({
              ...newLead,
              city: e.target.value
            })
          }
        />

        <input
          type="text"
          placeholder="Assign To"
          value={newLead.assignedTo}
          onChange={(e) =>
            setNewLead({
              ...newLead,
              assignedTo: e.target.value
            })
          }
        />

        <input
          type="text"
          placeholder="Closing Executive"
          value={newLead.closingExecutive}
          onChange={(e) =>
            setNewLead({
              ...newLead,
              closingExecutive:
                e.target.value
            })
          }
        />

        <select
  value={newLead.department}
  onChange={(e) =>
    setNewLead({
      ...newLead,
      department: e.target.value
    })
  }
>
  <option value="">
    Please Select Department
  </option>

  {departmentOptions.map((dept, i) => (
    <option
      key={i}
      value={dept}
    >
      {dept}
    </option>
  ))}
</select>

      </div>

      {/* DEAD REASON */}

      {newLead.status ===
        "Not Interested" && (

        <div className="lead-form-grid">

          <select
            value={newLead.deadReason}
            onChange={(e) =>
              setNewLead({
                ...newLead,
                deadReason:
                  e.target.value
              })
            }
          >

            <option value="">
              Dead Reason
            </option>

            {deadReasonOptions.map((d, i) => (
              <option key={i} value={d}>
                {d}
              </option>
            ))}

          </select>

          <input
            type="text"
            placeholder="Dead Sub Reason"
            value={newLead.deadSubReason}
            onChange={(e) =>
              setNewLead({
                ...newLead,
                deadSubReason:
                  e.target.value
              })
            }
          />

        </div>

      )}

      {/* BOOKING */}

      {newLead.status ===
        "Booked" && (

        <div className="lead-form-grid">

          <input
            type="date"
            value={newLead.bookingDate}
            onChange={(e) =>
              setNewLead({
                ...newLead,
                bookingDate:
                  e.target.value
              })
            }
          />

          <input type="file" />

        </div>

      )}

      <textarea
        placeholder="Comment"
        rows="4"
        value={newLead.description}
        onChange={(e) =>
          setNewLead({
            ...newLead,
            description:
              e.target.value
          })
        }
      />

      <div className="modal-actions">

        <button
          className="cancel-btn"
          onClick={() =>
            setShowNewLeadModal(false)
          }
        >
          Cancel
        </button>

        <button
          className="save-btn"
          onClick={handleAddNewLead}
        >
          Save Lead
        </button>

      </div>

    </div>

  </div>

)}
    
     {/* ================= EDIT MODAL ================= */}

    {showModal && selectedLead && (

  <div className="modal-overlay">

    <div className="modal-box large-modal">

      <h2>Edit Lead</h2>

      <div className="lead-form-grid">
      


        {/* STATUS */}

       <div className="multi-filter">
  <label>Status</label>

  <Select
    options={statusOptions.map((status) => ({
      value: status,
      label: status
    }))}

    isSearchable
    isClearable

    value={
      editStatus
        ? {
            value: editStatus,
            label: editStatus
          }
        : null
    }

    onChange={(selected) => {

      const value =
        selected?.value || "";

      setEditStatus(value);

      setSelectedLead((prev) => ({
        ...prev,
        status: value
      }));

    }}

    placeholder="Select Status..."

    styles={{
      control: (base) => ({
        ...base,
        minHeight: "45px",
        borderRadius: "10px"
      }),

      menu: (base) => ({
        ...base,
        zIndex: 9999
      })
    }}
  />
</div>

        {/* PROJECT */}

        <div>
          <label>Project</label>

          <select
            value={
              selectedLead.project || ""
            }

            onChange={(e) =>

              setSelectedLead({

                ...selectedLead,

                project:
                  e.target.value

              })

            }
          >

            <option value="">
              Select Project
            </option>

            {projectOptions.map((project, i) => (

              <option
                key={i}
                value={project}
              >
                {project}
              </option>

            ))}

          </select>
        </div>


      {/* SOURCE */}

<div>
  <label>Source</label>

  <select
    value={
      selectedLead.source || ""
    }

    onChange={(e) =>

      setSelectedLead({

        ...selectedLead,

        source:
          e.target.value

      })

    }
  >

    <option value="">
      Select Source
    </option>

    {sourceOptions.map((source, i) => (

      <option
        key={i}
        value={source}
      >
        {source}
      </option>

    ))}

        </select>
       </div>

        {/* DEPARTMENT */}

<div>
  <label>Department</label>

  <select
    value={
      selectedLead.department || ""
    }

    onChange={(e) =>

      setSelectedLead({

        ...selectedLead,

        department:
          e.target.value

      })

    }
  >

    <option value="">
      Please Select Department
    </option>

    {departmentOptions.map((dept, i) => (

      <option
        key={i}
        value={dept}
      >
        {dept}
      </option>

    ))}

  </select>
</div>



        {/* NEXT CALL DATE */}

        <div>
          <label>Next Call Date</label>

          <input
            type="date"

            value={
              selectedLead.next_call_date || ""
            }

            onChange={(e) =>

              setSelectedLead({

                ...selectedLead,

                next_call_date:
                  e.target.value

              })

            }
          />
        </div>

      </div>

      {/* COMMENT */}

      <textarea
        placeholder="Comment"
        rows="4"

        value={
          selectedLead.description || ""
        }

        onChange={(e) =>

          setSelectedLead({

            ...selectedLead,

            description:
              e.target.value

          })

        }
      />


      {/* BUTTONS */}



      <div className="modal-actions">

       <button
  className="cancel-btn"
  onClick={() => {

    setShowModal(false);
    setEditStatus("");

  }}
>
  Cancel
</button>



        <button
          className="save-btn"

          onClick={handleUpdateLead}
        >
          Save
        </button>

      </div>

    </div>

  </div>

)}

{showBookingModal && (

<div className="modal-overlay">

<div className="modal-box">

<h3>Add Booking</h3>

<input
type="text"
placeholder="Unit No"

value={bookingData.unitNo}

onChange={(e)=>

setBookingData({

...bookingData,

unitNo:e.target.value

})

}
/>

<input
type="number"
placeholder="Booking Amount"

value={bookingData.bookingAmount}

onChange={(e)=>

setBookingData({

...bookingData,

bookingAmount:e.target.value

})

}
/>

<div className="modal-actions">

<button
className="cancel-btn"

onClick={()=>{

setShowBookingModal(false);

}}
>

Cancel

</button>

<button
className="save-btn"

onClick={handleCreateBooking}
>

Save Booking

</button>

</div>

</div>

</div>

)}


{/* ================= CALL POPUP ================= */}

{callModal && activeCall && (

  <div className="modal-overlay">

    <div className="modal-box call-popup">

      <div className="call-popup-header">
        <div className="call-icon-circle">
          <FaPhoneAlt />
        </div>

        <div>
          <h3>Call In Progress</h3>
          <p>Customer call is active</p>
        </div>
      </div>

      <div className="call-details">

        <div className="call-detail-row">
          <span>Name</span>
          <strong>
            {activeCall.name || "-"}
          </strong>
        </div>

        <div className="call-detail-row">
          <span>Phone</span>
          <strong>
            {activeCall.phone || "-"}
          </strong>
        </div>

        <div className="call-detail-row">
          <span>Duration</span>
          <strong>
            {callDuration || "0 sec"}
          </strong>
        </div>

      </div>

      <div className="modal-actions">

        <button
          className="cancel-btn"
          onClick={() => {

            setCallModal(false);
            setCallDuration("");
            setCallStartTime(null);
            setActiveCall(null);

          }}
        >
          Close
        </button>

      </div>

    </div>

  </div>

)}


{/* ================= CUSTOMER DETAILS ================= */}

{showCustomerDetails && selectedLead && (
  <div className="modal-overlay">
    <div className="modal-box customer-details-modal">
      <div className="customer-details-header">
        <div>
          <h2>
            {selectedLead.name || "Customer Details"}
          </h2>
          <p>
            Customer Lead Details
          </p>
        </div>
        <button
          className="customer-close-btn"
          onClick={() => {
            setShowCustomerDetails(false);
            setSelectedLead(null);
          }}
        >
          ×
        </button>
      </div>


      {/* ================= CUSTOMER BASIC DETAILS ================= */}

      <div className="customer-info-grid">
        <div className="customer-info-item">
          <label>Name</label>
          <strong>
            {selectedLead.name || "-"}
          </strong>
        </div>

        <div className="customer-info-item">
          <label>Mobile</label>
          <strong>
            {selectedLead.phone || "-"}
          </strong>
        </div>

        <div className="customer-info-item">
          <label>Email</label>
          <strong>
            {selectedLead.email || "-"}
          </strong>
        </div>

        <div className="customer-info-item">
          <label>Project</label>
          <strong>
            {selectedLead.project || "-"}
          </strong>
        </div>

        <div className="customer-info-item">
          <label>Status</label>

          <span
            className={`status-badge ${
              selectedLead.status
                ?.toLowerCase()
                .replace(/\s+/g, "-")
            }`}
          >
            {selectedLead.status || "-"}
          </span>

        </div>

        <div className="customer-info-item">
          <label>Source</label>
          <strong>
            {selectedLead.source || "-"}
          </strong>
        </div>

        <div className="customer-info-item">
          <label>Sub Source</label>
          <strong>
            {selectedLead.subSource || "-"}
          </strong>
        </div>

        <div className="customer-info-item">
          <label>Assigned To</label>
          <strong>
            {selectedLead.assignedTo ||
              selectedLead.assigned_to_email ||
              "-"}
          </strong>
        </div>


          {isJaved && (
  <>
    <div className="customer-info-item">
      <label>Attending By</label>
      <strong>
        {selectedLead.attended_by ||
         selectedLead.attendedManager ||
         selectedLead.attendingOfficer ||
         "-"}
      </strong>
    </div>

    <div className="customer-info-item">
      <label>Closing By</label>
      <strong>
        {selectedLead.closing_by ||
         selectedLead.closingExecutive ||
         "-"}
      </strong>
    </div>
  </>
)}
        <div className="customer-info-item">
          <label>Closing Executive</label>
          <strong>
            {selectedLead.closingExecutive || "-"}
          </strong>
        </div>

        <div className="customer-info-item">
          <label>Department</label>
          <strong>
            {selectedLead.department || "-"}
          </strong>
        </div>

        <div className="customer-info-item">
          <label>City</label>
          <strong>
            {selectedLead.city || "-"}
          </strong>
        </div>

        <div className="customer-info-item">
          <label>Next Call Date</label>
          <strong>
            {selectedLead.next_call_date
              ? new Date(
                  selectedLead.next_call_date
                ).toLocaleDateString()
              : "-"}
          </strong>
        </div>

        <div className="customer-info-item">
          <label>Created At</label>
          <strong>
            {selectedLead.createdAt
              ? new Date(
                  selectedLead.createdAt
                ).toLocaleString()
              : "-"}
          </strong>
        </div>

        <div className="customer-info-item">
          <label>Last Updated</label>
          <strong>
            {selectedLead.updatedAt
              ? new Date(
                  selectedLead.updatedAt
                ).toLocaleString()
              : "-"}
          </strong>
        </div>

      </div>



      {/* ================= DESCRIPTION ================= */}

      <div className="customer-description">

        <label>Description / Comment</label>

        <div>
          {selectedLead.description || "-"}
        </div>

      </div>
      {/* ================= META DETAILS ================= */}

      <div className="customer-section">

        <h3>Campaign Details</h3>

        <div className="customer-info-grid">

          <div className="customer-info-item">
            <label>Campaign Name</label>
            <strong>
              {selectedLead.meta_campaign_name || "-"}
            </strong>
          </div>

          <div className="customer-info-item">
            <label>Campaign ID</label>
            <strong>
              {selectedLead.meta_campaign_id || "-"}
            </strong>
          </div>

          <div className="customer-info-item">
            <label>Ad Name</label>
            <strong>
              {selectedLead.ad_name || "-"}
            </strong>
          </div>

          <div className="customer-info-item">
            <label>Ad ID</label>
            <strong>
              {selectedLead.ad_id || "-"}
            </strong>
          </div>

          <div className="customer-info-item">
            <label>Facebook Page</label>
            <strong>
              {selectedLead.meta_page_name || "-"}
            </strong>
          </div>

        </div>

      </div>


      {/* ================= UPDATE HISTORY ================= */}

      <div className="customer-section">

        <h3>Update History</h3>

        <div className="history-empty">

          Update history will appear here.

        </div>

      </div>


      <div className="modal-actions">

        <button
          className="cancel-btn"
          onClick={() => {
            setShowCustomerDetails(false);
            setSelectedLead(null);
          }}
        >
          Close
        </button>

      </div>

    </div>

  </div>

)}
    </div>

  );

}

