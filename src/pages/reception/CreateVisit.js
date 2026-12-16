
import { useEffect,  useRef, useState } from "react";
import axios from "axios";
import Sidebar from "../../components/Sidebar";
import "../../styles/createvisit.css";

const API = "https://calling-crm-backend-7w52.onrender.com/api";

// =========================================================
// REUSABLE MULTI SELECT
// =========================================================


// =========================================================
// REUSABLE MULTI SELECT - CLOSE ON OUTSIDE CLICK
// =========================================================

function MultiSelect({
  label,
  options = [],
  value = [],
  onChange,
  placeholder = "Select Users",
  disabled = false
}) {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  const safeValue = Array.isArray(value) ? value : [];

  const selectedNames = options
    .filter((item) => safeValue.includes(item.value))
    .map((item) => item.label);

  // CLOSE DROPDOWN WHEN CLICKING OUTSIDE
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("touchstart", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("touchstart", handleOutsideClick);
    };
  }, []);

  const toggleValue = (selectedValue) => {
    if (safeValue.includes(selectedValue)) {
      onChange(
        safeValue.filter((item) => item !== selectedValue)
      );
    } else {
      onChange([...safeValue, selectedValue]);
    }
  };

  return (
    <div className="form-group">
      <label>{label}</label>

      <div
        className="visit-multiselect"
        ref={dropdownRef}
      >
        <button
          type="button"
          className="visit-multiselect-trigger"
          disabled={disabled}
          onClick={() => setOpen((prev) => !prev)}
        >
          <span>
            {selectedNames.length > 0
              ? selectedNames.join(", ")
              : placeholder}
          </span>

          <span>{open ? "▲" : "▼"}</span>
        </button>

        {open && !disabled && (
          <div className="visit-multiselect-options">
            {options.length > 0 ? (
              options.map((item) => (
                <label
                  key={item.value}
                  className="visit-checkbox-option"
                >
                  <input
                    type="checkbox"
                    checked={safeValue.includes(item.value)}
                    onChange={() => toggleValue(item.value)}
                  />

                  <span>{item.label}</span>
                </label>
              ))
            ) : (
              <p className="visit-no-users">
                No Users Available
              </p>
            )}
          </div>
        )}
      </div>

      {selectedNames.length > 0 && (
        <div className="visit-selected-count">
          {selectedNames.length} selected
        </div>
      )}
    </div>
  );
}

// =========================================================
// CREATE VISIT
// =========================================================

export default function CreateVisit() {
  const [isOpen, setIsOpen] = useState(true);
  const [loading, setLoading] = useState(false);

  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [usersError, setUsersError] = useState("");

  const [form, setForm] = useState({
    visitDate: "",
    clientName: "",
    mobile: "",
    clientType: "",
    project: "",

    calling_by: [],
    attended_by: [],
    site_visit_by: [],
    closing_by: [],

    remark: "",
    regarding: ""
  });

  // =========================================================
  // FETCH USERS FROM MONGODB
  // =========================================================

  useEffect(() => {
    let mounted = true;

    const fetchUsers = async () => {
      try {
        setUsersLoading(true);
        setUsersError("");

        const token = localStorage.getItem("token");

        if (!token) {
          throw new Error(
            "Login token not found. Please login again."
          );
        }

        const response = await axios.get(
          `${API}/all-users`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        console.log("ALL USERS RESPONSE:", response.data);

        const userList = Array.isArray(response.data)
          ? response.data
          : Array.isArray(response.data?.users)
            ? response.data.users
            : [];

        const uniqueUsers = [];
        const seenEmails = new Set();

        userList.forEach((user) => {
          if (!user || !user.email) return;

          const email = String(user.email)
            .trim()
            .toLowerCase();

          if (!email || seenEmails.has(email)) return;

          seenEmails.add(email);

          uniqueUsers.push({
            ...user,
            email,
            name: user.name || email
          });
        });

        console.log("MONGODB USERS:", uniqueUsers);

        if (mounted) {
          setUsers(uniqueUsers);

          if (uniqueUsers.length === 0) {
            setUsersError(
              "No users found in MongoDB."
            );
          }
        }
      } catch (error) {
        console.error(
          "FETCH USERS ERROR:",
          error.response?.status,
          error.response?.data || error.message
        );

        if (mounted) {
          setUsers([]);

          setUsersError(
            error.response?.data?.message ||
            error.message ||
            "Unable to fetch users."
          );
        }
      } finally {
        if (mounted) {
          setUsersLoading(false);
        }
      }
    };

    fetchUsers();

    return () => {
      mounted = false;
    };
  }, []);

  // =========================================================
  // ALL FOUR DROPDOWNS FROM SAME MONGODB USER LIST
  // =========================================================

  const mongoUserOptions = users.map((user) => ({
    label: user.name || user.email,
    value: user.email
  }));

 
const callingOptions = mongoUserOptions;
// Database users + manually added Attending names
const extraAttendingOptions = [
  { label: "Nilesh Sir", value: "Nilesh Sir" },
  { label: "Javed (Legal)", value: "Javed (Legal)" },
  { label: "Ranjana (Legal)", value: "Ranjana (Legal)" }
];

const attendingOptions = [
  ...mongoUserOptions,
  ...extraAttendingOptions
].filter(
  (item, index, self) =>
    index === self.findIndex(
      (option) =>
        option.value.toLowerCase() === item.value.toLowerCase()
    )
);
const extraSiteVisitOptions = [
  { label: "Omi", value: "Omi" },
  { label: "Sushant Mokal", value: "Sushant Mokal" },
  { label: "Mahendra", value: "Mahendra" },
  { label: "Sheshnath Sir", value: "Sheshnath Sir" },
  { label: "Vishal Joshi", value: "Vishal Joshi" }
];

const siteVisitOptions = [
  ...mongoUserOptions,
  ...extraSiteVisitOptions
].filter(
  (item, index, self) =>
    index === self.findIndex(
      (option) =>
        option.value.toLowerCase() === item.value.toLowerCase()
    )
);

const closingOptions = mongoUserOptions;

  // =========================================================
  // INPUT CHANGE
  // =========================================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  // =========================================================
  // RESET FORM
  // =========================================================

  const resetForm = () => {
    setForm({
      visitDate: "",
      clientName: "",
      mobile: "",
      clientType: "",
      project: "",

      calling_by: [],
      attended_by: [],
      site_visit_by: [],
      closing_by: [],

      remark: "",
      regarding: ""
    });
  };

  // =========================================================
  // SUBMIT VISIT
  // =========================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    if (!form.clientName.trim() || !form.mobile.trim()) {
      alert("Client Name and Mobile are required.");
      return;
    }

    if (!form.clientType) {
      alert("Please select Client Type.");
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error(
          "Login token not found. Please login again."
        );
      }

      const payload = {
        ...form,

        visitDate: form.visitDate || "",
        clientName: form.clientName.trim(),
        mobile: form.mobile.trim(),

        // Keep exact selected Client Type
        clientType: form.clientType,

        project: form.project,

        // All four fields contain MongoDB user emails
        calling_by: form.calling_by,
        attended_by: form.attended_by,
        site_visit_by: form.site_visit_by,
        closing_by: form.closing_by,

        remark: form.remark,
        regarding: form.regarding,

        visitStatus: "VISIT_DONE",
        status: "Visit Done"
      };

      console.log("CREATE VISIT PAYLOAD:", payload);

      const response = await axios.post(
        `${API}/create-visit`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      console.log("VISIT CREATED:", response.data);

      alert("Visit Created Successfully!");

      resetForm();

    } catch (err) {
      console.error(
        "CREATE VISIT ERROR:",
        err.response?.data || err
      );

      alert(
        err.response?.data?.message ||
        err.message ||
        "Error Creating Visit"
      );
    } finally {
      setLoading(false);
    }
  };

  // =========================================================
  // RENDER
  // =========================================================

  return (
    <div className="layout">
      <Sidebar
        isOpen={isOpen}
        toggleSidebar={() => setIsOpen((prev) => !prev)}
      />

      <div
        className={`main-content ${
          isOpen ? "expanded" : "collapsed"
        }`}
      >
        <div className="create-visit-page">
          <div className="create-visit-card">

            {/* HEADER */}

            <div className="visit-header">
              <h1>Create Visit</h1>
              <p>
                Add client visit and executive details
              </p>
            </div>

            <form
              className="create-visit-form"
              onSubmit={handleSubmit}
            >
              <div className="form-section-title">
                Client Information
              </div>

              {/* VISIT DATE */}

              <div className="form-group">
                <label>Visit Date</label>

                <input
                  type="date"
                  name="visitDate"
                  value={form.visitDate}
                  onChange={handleChange}
                />
              </div>

              {/* CLIENT NAME */}

              <div className="form-group">
                <label>Client Name</label>

                <input
                  type="text"
                  name="clientName"
                  placeholder="Enter Client Name"
                  value={form.clientName}
                  onChange={handleChange}
                />
              </div>

              {/* MOBILE */}

              <div className="form-group">
                <label>Mobile Number</label>

                <input
                  type="tel"
                  name="mobile"
                  placeholder="Enter 10 Digit Mobile Number"
                  value={form.mobile}
                  onChange={(e) => {
                    const value = e.target.value
                      .replace(/\D/g, "")
                      .slice(0, 10);

                    setForm((prev) => ({
                      ...prev,
                      mobile: value
                    }));
                  }}
                />
              </div>

              {/* CLIENT TYPE */}

              <div className="form-group">
                <label>Client Type</label>

                <select
                  name="clientType"
                  value={form.clientType}
                  onChange={handleChange}
                >
                  <option value="">
                    Select Client Type
                  </option>

                  <option value="New">New</option>
                  <option value="Old">Old</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* PROJECT */}

              <div className="form-group">
                <label>Interested Project</label>

                <select
                  name="project"
                  value={form.project}
                  onChange={handleChange}
                >
                  <option value="">
                    Select Project
                  </option>

                  <option value="99villa">99villa</option>
                  <option value="Karjat">Karjat</option>
                  <option value="Alibaug Plot">Alibaug</option>
                  <option value="Pen">Pen</option>
                  <option value="MahaMumbai">MahaMumbai</option>
                  <option value="Mumbai 3.0">Mumbai 3.0</option>
                </select>
              </div>

              {/* EXECUTIVE INFORMATION */}

              <div className="form-section-title">
                Executive Assignment
              </div>

              {/* CALLING BY */}

              <MultiSelect
                label="Calling By"
                options={callingOptions}
                value={form.calling_by}
                onChange={(value) =>
                  setForm((prev) => ({
                    ...prev,
                    calling_by: value
                  }))
                }
                placeholder={
                  usersLoading
                    ? "Loading Users..."
                    : "Select Calling Executives"
                }
                disabled={usersLoading || !!usersError}
              />

              {/* ATTENDING BY */}

              <MultiSelect
                label="Attending By"
                options={attendingOptions}
                value={form.attended_by}
                onChange={(value) =>
                  setForm((prev) => ({
                    ...prev,
                    attended_by: value
                  }))
                }
                placeholder={
                  usersLoading
                    ? "Loading Users..."
                    : "Select Attending Users"
                }
                disabled={usersLoading || !!usersError}
              />

              {/* SITE VISIT BY */}

              <MultiSelect
                label="Site Visit By"
                options={siteVisitOptions}
                value={form.site_visit_by}
                onChange={(value) =>
                  setForm((prev) => ({
                    ...prev,
                    site_visit_by: value
                  }))
                }
                placeholder={
                  usersLoading
                    ? "Loading Users..."
                    : "Select Site Visit Executives"
                }
               disabled={usersLoading}
              />

              {/* CLOSING BY */}

              <MultiSelect
                label="Closing By"
                options={closingOptions}
                value={form.closing_by}
                onChange={(value) =>
                  setForm((prev) => ({
                    ...prev,
                    closing_by: value
                  }))
                }
                placeholder={
                  usersLoading
                    ? "Loading Users..."
                    : "Select Closing Users"
                }
                disabled={usersLoading || !!usersError}
              />

              {usersError && (
                <p
                  style={{
                    color: "red",
                    fontSize: "13px"
                  }}
                >
                  Users Loading Error: {usersError}
                </p>
              )}

              {/* ADDITIONAL INFORMATION */}

              <div className="form-section-title">
                Additional Information
              </div>

              {/* REMARK */}

              <div className="form-group">
                <label>Remark</label>

                <textarea
                  name="remark"
                  rows="4"
                  placeholder="Enter Visit Remark"
                  value={form.remark}
                  onChange={handleChange}
                />
              </div>

              {/* REGARDING */}

              <div className="form-group">
                <label>Regarding</label>

                <input
                  type="text"
                  name="regarding"
                  placeholder="Enter Regarding"
                  value={form.regarding}
                  onChange={handleChange}
                />
              </div>

              {/* BUTTONS */}

              <div className="visit-form-actions">
                <button
                  type="button"
                  className="visit-reset-btn"
                  onClick={resetForm}
                  disabled={loading}
                >
                  Reset
                </button>

                <button
                  type="submit"
                  className="save-btn"
                  disabled={loading || usersLoading}
                >
                  {loading ? "Saving..." : "Save Visit"}
                </button>
              </div>

            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
