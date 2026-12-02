import Sidebar from "../../components/Sidebar";
import "../../styles/dashboard.css";
import { useNavigate } from "react-router-dom";
import { useEffect, useState, useMemo, useCallback } from "react";
import axios from "axios";
import {
  Pie,
 
} from "react-chartjs-2";
import CountUp from "react-countup";
import "chart.js/auto";

const API = "https://calling-crm-backend-7w52.onrender.com/api";

export default function Dashboard() {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(true);
  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  /* =========================================
     USER
  ========================================= */
  
  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user")) || {};
    } catch {
      return {};
    }
  }, []);

  /* =========================================
     STATES
  ========================================= */

  const [loading, setLoading] = useState(true);

  const [dashboard, setDashboard] = useState({
    total: 0,
    new: 0,
    interested: 0,
    booked: 0,
    not_interested: 0,
    pending: 0,
    statusData: [],
    executives: [],
    assignments: [],
    leaderboard: [],
    bookingPerformance: [],
    followups: [],
    missedFollowups: [],
    projects: [],
    sources: [],
    revenue: [],
    activities: [],
    weekly: [],
    todayVisitList: [],
    receptionEntries: 0
  });


  /* =========================================
     FETCH DASHBOARD
  ========================================= */

  const fetchDashboard = useCallback(async () => {

    try {

      if (!user?.email || !user?.role) {
        setLoading(false);
        return;
      }

      setLoading(true);

      const res = await axios.get(
        `${API}/dashboard-full`,
        {
          params: {
            email: user.email,
            role: user.role
          }
        }
      );

      setDashboard(res.data || {});

    } catch (err) {

      console.log("Dashboard Error ❌", err);

    } finally {

      setLoading(false);

    }

  }, [user]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

 
  /* =========================================
     UI
  ========================================= */

  return (

    <div className="dashboard-page">

      {/* =========================================
         SIDEBAR
      ========================================= */}

      <Sidebar
        isOpen={isOpen}
        toggleSidebar={toggleSidebar}
      />

      {/* =========================================
         MAIN CONTAINER
      ========================================= */}

      <div
  className={`dashboard-container ${
    isOpen ? "sidebar-open" : "sidebar-close"
  }`}
>
      <div className="dashboard-content">

        {/* =========================================
           LOADING
        ========================================= */}

        {loading ? (

          <div className="loading-box">
            <h5>Loading Dashboard...</h5>
          </div>

        ) : (

          <>

            {/* =========================================
               ROW 1 — SUMMARY CARDS
            ========================================= */}

            <div className="cards-grid">

              {[
                {
                  title: "Total Leads",
                  value: dashboard.total,
                  cls: "card-blue"
                },

                {
                  title: "New Leads",
                  value: dashboard.new,
                  cls: "card-blue"
                },

                {
                  title: "Interested",
                  value: dashboard.interested,
                  cls: "card-green"
                },

                {
                  title: "Booked",
                  value: dashboard.booked,
                  cls: "card-green"
                },

                {
                  title: "Pending",
                  value: dashboard.pending,
                  cls: "card-yellow"
                },

                {
                  title: "Not Interested",
                  value: dashboard.not_interested,
                  cls: "card-red"
                },
                
{
  title: "Reception Entries",
  value: dashboard.receptionEntries,
  cls: "card-purple"
}
               
              ].map((item) => (

                <div
  key={item.title}
  className={`compact-card ${item.cls}`}
  style={{ cursor: "pointer" }}

  onClick={() => {

  console.log("Clicked:", item.title);

  if (item.title === "Total Leads") {
    navigate("/reports/total-leads");
  }

  else if (item.title === "New Leads") {
    navigate("/reports/new-leads");
  }

  else if (item.title === "Interested") {
  navigate("/reports/status/interested");
}

else if (item.title === "Booked") {
  navigate("/reports/status/booked");
}

else if (item.title === "Pending") {
  navigate("/reports/status/new");
}

else if (item.title === "Not Interested") {
  navigate("/reports/status/not-interested");
}
else if (item.title === "Reception Entries") {
  navigate("/visit-entries");
}

}}
>

                  <h6>{item.title}</h6>

                  <h3>
                    <CountUp
                      end={item.value || 0}
                      duration={1}
                    />
                  </h3>

                </div>

              ))}

            </div>

           
            {/* =========================================
               ROW 3 — EXECUTIVE PERFORMANCE
            ========================================= */}

            <div className="chart-card mt-4">

              <h5>Executive Performance</h5>

              <div className="table-responsive">

                <table className="table table-bordered">

                  <thead>

                    <tr>

                      <th>Name</th>
                      
                      <th>Today's Assigned</th>

                      <th>Total Leads</th>

                      <th>Interested</th>
                      <th>Site Visits</th>
                      <th>Booked</th>
                     
                      <th>Pending</th>

                    </tr>

                  </thead>

                  <tbody>

                  {dashboard.executives?.length > 0 ? (

  dashboard.executives
    .filter(
      (e) =>
        e.name &&
        e.name.trim() !== ""
    )
    .map((e, i) => (

      <tr key={i}>

                        <td>
  {(e.name || "").includes("@")
    ? e.name.split("@")[0]
    : e.name || "-"}
</td>

                          <td>{e.todayAssigned}</td>

                          <td>{e.total}</td>

                          <td>{e.interested}</td>
                          <td>{e.siteVisits || 0}</td>
                          <td>{e.booked}</td>

                          <td>{e.pending}</td>

                        </tr>

                      ))

                    ) : (

                      <tr>
                        <td colSpan="7" align="center">
                          No Executive Data
                        </td>
                      </tr>

                    )}

                  </tbody>

                </table>

              </div>

            </div>

            {/* =========================================
               ROW 4
            ========================================= */}

            <div className="dashboard-row mt-4">


            {/* LEAD ASSIGNMENT VS CONVERSION */}

          <div className="chart-half">

          <div className="chart-card">

    <h5>Lead Assignment vs Conversion</h5>
    <div
     style={{
    fontSize: "12px",
    color: "#888",
    marginBottom: "12px"
    }}
      >
  Executive-wise assigned leads, bookings and conversion performance
</div>

 <div className="assignment-conversion-table">

  <table className="table table-bordered assignment-table">

        <thead>

          <tr>

            <th>Executive</th>

            <th>Leads</th>

            <th>Bookings</th>

            <th>Conversion</th>

          </tr>

        </thead>

        <tbody>

          {dashboard.executives?.length > 0 ? (

            dashboard.executives

              .filter(
                (e) =>
                  e.name &&
                  e.name.trim() !== ""
              )

              .map((e, i) => {

                const leads = Number(e.total || 0);

                const bookings = Number(e.booked || 0);

                const conversion =
                  leads > 0
                    ? ((bookings / leads) * 100).toFixed(2)
                    : "0.00";

                return (

                  <tr key={i}>

                    <td>

                      {e.name?.includes("@")
                        ? e.name.split("@")[0]
                        : e.name}

                    </td>

                    <td>

                      {leads}

                    </td>

                    <td>

                      {bookings}

                    </td>

                    <td>

                      <span
                        style={{
                          fontWeight: "600",
                          color:
                            Number(conversion) >= 1
                              ? "#198754"
                              : Number(conversion) >= 0.5
                              ? "#b77900"
                              : "#d6334c"
                        }}
                      >

                        {conversion}%

                      </span>

                    </td>

                  </tr>

                );

              })

          ) : (

            <tr>

              <td
                colSpan="4"
                align="center"
              >

                No Executive Data

              </td>

            </tr>

          )}

        </tbody>

      </table>

    </div>

  </div>

</div>

              {/* LEADERBOARD */}

              <div className="chart-half">

                <div className="chart-card">

                  <h5>Team Leaderboard</h5>

                  <div className="leaderboard-list">

                    {dashboard.leaderboard?.length > 0 ? (

                      dashboard.leaderboard.map((l, index) => (

                        <div
                          className="leader-item"
                          key={index}
                        >

                          <span>
                           {index + 1} {

  l.name?.includes("@")
    ? l.name.split("@")[0]
    : l.name || "-"

}
                          </span>

                          <strong>
                            {l.count}
                          </strong>

                        </div>

                      ))

                    ) : (

                      <p>No Leaderboard Data</p>

                    )}

                  </div>

                </div>

              </div>

            </div>

       {/* =========================================
   ROW 5 — EXECUTIVE BOOKING PERFORMANCE
========================================= */}

<div className="dashboard-row mt-4">

  <div className="chart-half">

    <div className="chart-card">

      <h5>
        Executive Booking Performance
      </h5>

      <div
        style={{
          height: "350px",
          display: "flex",
          justifyContent: "center",
          alignItems: "center"
        }}
      >

        {dashboard.bookingPerformance?.length > 0 ? (

          <Pie
            data={{
              labels:
                dashboard.bookingPerformance.map(
                  (item) =>
                    item.name?.includes("@")
                      ? item.name.split("@")[0]
                      : item.name
                ),

              datasets: [
                {
                  data:
                    dashboard.bookingPerformance.map(
                      (item) =>
                        item.count
                    )
                }
              ]
            }}

            options={{
              responsive: true,

              maintainAspectRatio: false,

              plugins: {

                legend: {
                  position: "right"
                },

                tooltip: {

                  callbacks: {

                    label: function (context) {

                      const value =
                        context.raw || 0;

                      return ` Bookings: ${value}`;

                    }

                  }

                }

              }
            }}

          />

        ) : (

          <p>
            No Booking Data
          </p>

        )}

      </div>

    </div>

  </div>

</div>
           
{/* =========================================
   TODAY'S VISITS
========================================= */}

<div className="chart-card mt-4">

  <h5>Today's Visits</h5>

  <div className="table-responsive">

    <table className="table table-bordered">

      <thead>

        <tr>

          <th>Sr No</th>

          <th>Client</th>

          <th>Mobile</th>

          <th>Project</th>

          <th>Manager</th>

          <th>Visit Date</th>

          <th>Status</th>

        </tr>

      </thead>

      <tbody>

        {dashboard.todayVisitList?.length > 0 ? (

          dashboard.todayVisitList.map((visit, index) => (

            <tr key={visit._id}>

              <td>{index + 1}</td>

              <td>{visit.clientName}</td>

              <td>{visit.mobile}</td>

              <td>{visit.project}</td>

              <td>{visit.assigned_manager || "-"}</td>

              <td>

                {visit.visitDate
                  ? new Date(
                      visit.visitDate
                    ).toLocaleString("en-IN")
                  : "-"}

              </td>

              <td>

                <span className="badge bg-success">

                  {visit.visitStatus}

                </span>

              </td>

            </tr>

          ))

        ) : (

          <tr>

            <td
              colSpan="7"
              align="center"
            >

              No Visits Today

            </td>

          </tr>

        )}

      </tbody>

    </table>

         </div>

          </div>
            {/* =========================================
               ROW 8 — RECENT ACTIVITIES
            ========================================= */}

            <div className="chart-card mt-4">

              <h5>Recent Activities</h5>

              <div className="activity-list">

                {dashboard.activities?.length > 0 ? (

                  dashboard.activities.map((a, i) => (

                    <div
                      className="activity-item"
                      key={i}
                    >

                      <strong>
                        {a.user}
                      </strong>

                      <span>
                        {a.message}
                      </span>

                    </div>

                  ))

                ) : (

                  <p>No Activities Found</p>

                )}

              </div>

            </div>

          </>

        )}

      </div>

    </div>
    </div>
  );
}