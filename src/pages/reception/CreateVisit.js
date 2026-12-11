
import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../../components/Sidebar";
import "../../styles/createvisit.css";

const API = "https://calling-crm-backend-7w52.onrender.com/api";

const executivesList = [
  "Vrushali",
  "Manisha",
  "Jyoti",
  "Nirali",
  "Shirisha",
  "Rakhi",
  "Harsh",
  "Patham",
  "Siddhesh",
  "Yash",
  "Chaitanya",
  "Avdhut"
];

const siteVisitExecutives = [
  { name: "Harsh", email: "harsh@zaminwale.com" },
  { name: "Siddhesh", email: "siddhesh@zaminwale.com" },
  { name: "Chaitanya", email: "chaitanya@zaminwale.com" },
  { name: "Yash", email: "yash@zaminwale.com" },
  { name: "Sushant", email: "sushant@zaminwale.com" },
  { name: "Omi", email: "omi@zaminwale.com" }
];

// =========================================================
// REUSABLE MULTI SELECT
// =========================================================

function MultiSelect({
  label,
  options,
  value,
  onChange,
  placeholder = "Select Users"
}) {
  const [open, setOpen] = useState(false);

  const selectedNames = options
    .filter((item) => value.includes(item.value))
    .map((item) => item.label);

  const toggleValue = (selectedValue) => {
    if (value.includes(selectedValue)) {
      onChange(
        value.filter((item) => item !== selectedValue)
      );
    } else {
      onChange([...value, selectedValue]);
    }
  };

  return (
    <div className="form-group">
      <label>{label}</label>

      <div className="visit-multiselect">
        <button
          type="button"
          className="visit-multiselect-trigger"
          onClick={() => setOpen(!open)}
        >
          <span>
            {selectedNames.length > 0
              ? selectedNames.join(", ")
              : placeholder}
          </span>

          <span>{open ? "▲" : "▼"}</span>
        </button>

        {open && (
          <div className="visit-multiselect-options">
            {options.length > 0 ? (
              options.map((item) => (
                <label
                  key={item.value}
                  className="visit-checkbox-option"
                >
                  <input
                    type="checkbox"
                    checked={value.includes(item.value)}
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

  const [form, setForm] = useState({
    visitDate: "",
    clientName: "",
    mobile: "",
    clientType: "New",
    project: "",

    calling_by: [],
    attended_by: [],
    site_visit_by: [],
    closing_by: [],

    remark: "",
    regarding: ""
  });

  // =========================================================
  // FETCH USERS
  // =========================================================

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await axios.get(
          `${API}/all-users`,
          {
            headers: {
              Authorization:
                `Bearer ${localStorage.getItem("token")}`
            }
          }
        );

        setUsers(
          Array.isArray(res.data) ? res.data : []
        );
      } catch (err) {
        console.error("Users Fetch Error:", err);
      }
    };

    fetchUsers();
  }, []);

  // =========================================================
  // INPUT CHANGE
  // =========================================================

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  // =========================================================
  // USER OPTIONS
  // =========================================================

  const callingOptions = executivesList.map((name) => ({
    label: name,
    value: name
  }));

  const attendingOptions = users.map((user) => ({
    label: user.name || user.email,
    value: user.email
  }));

  const closingOptions = users
    .filter((user) => user.role === "executive")
    .map((user) => ({
      label: user.name || user.email,
      value: user.email
    }));

  const siteVisitOptions = siteVisitExecutives.map((user) => ({
    label: user.name,
    value: user.email
  }));

  // =========================================================
  // RESET FORM
  // =========================================================

  const resetForm = () => {
    setForm({
      visitDate: "",
      clientName: "",
      mobile: "",
      clientType: "New",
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
  // SUBMIT
  // =========================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.clientName.trim()) {
      alert("Please enter Client Name");
      return;
    }

    if (!/^[0-9]{10}$/.test(form.mobile)) {
      alert("Please enter valid 10 digit Mobile Number");
      return;
    }

    if (!form.visitDate) {
      alert("Please select Visit Date");
      return;
    }

    if (!form.project) {
      alert("Please select Interested Project");
      return;
    }

    if (form.site_visit_by.length === 0) {
      alert("Please select Site Visit By Executive");
      return;
    }

    setLoading(true);

    try {
      const payload = {
        ...form,

        site_visit_by: form.site_visit_by,

        visitStatus: "VISIT_DONE",
        status: "Visit Done"
      };

      await axios.post(
        `${API}/create-visit`,
        payload,
        {
          headers: {
            Authorization:
              `Bearer ${localStorage.getItem("token")}`
          }
        }
      );

      alert("Visit Created Successfully!");
      resetForm();
    } catch (err) {
      console.error(
        "Create Visit Error:",
        err.response?.data || err
      );

      alert(
        err.response?.data?.message ||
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
                  required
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
                  required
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
                  required
                />
              </div>

              {/* CLIENT TYPE */}

              <div className="form-group">
                <label>Client Type</label>

                <select
                  name="clientType"
                  value={form.clientType}
                  onChange={handleChange}
                  required
                >
                  <option value="New">New</option>
                  <option value="Old">Old</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* INTERESTED PROJECT */}

              <div className="form-group">
                <label>Interested Project</label>

                <select
                  name="project"
                  value={form.project}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Project</option>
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
                placeholder="Select Calling Executives"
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
                placeholder="Select Attending Users"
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
                placeholder="Select Site Visit Executives"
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
                placeholder="Select Closing Executives"
              />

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

              {/* REGARDING - AFTER REMARK */}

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
                  disabled={loading}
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
