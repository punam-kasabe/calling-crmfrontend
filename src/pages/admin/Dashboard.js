import Sidebar from "../../components/Sidebar";
import "../../styles/dashboard.css";

import { useNavigate } from "react-router-dom";

import {
  useEffect,
  useState,
  useMemo,
  useCallback,
} from "react";

import axios from "axios";

import {
  Pie,
  Bar,
} from "react-chartjs-2";

import CountUp from "react-countup";

import {
  Users,
  UserPlus,
  ThumbsUp,
  CalendarCheck,
  CheckCircle2,
  Clock3,
  XCircle,
  Phone,
  RefreshCw,
  Bell,
  ChevronDown,
  BarChart3,
  Trophy,
  PieChart,
  Activity,
  CalendarDays,
  ArrowUpRight,
  TrendingUp,
  UserCheck,
  Building2,
} from "lucide-react";

import "chart.js/auto";

const API =
  "https://calling-crm-backend-7w52.onrender.com/api";

export default function Dashboard() {
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(true);

  const toggleSidebar = () => {
    setIsOpen((prev) => !prev);
  };

  /* =========================================================
     USER
  ========================================================= */

  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user")) || {};
    } catch {
      return {};
    }
  }, []);

  /* =========================================================
     STATES
  ========================================================= */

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
    receptionEntries: 0,
  });

  /* =========================================================
     FETCH DASHBOARD
  ========================================================= */

 const fetchDashboard = useCallback(async () => {
  if (!user?.email || !user?.role) {
    setLoading(false);
    return;
  }

  try {
    const res = await axios.get(
      `${API}/dashboard-full`,
      {
        params: {
          email: user.email,
          role: user.role,
        },
        timeout: 30000,
      }
    );

    const data = res.data || {};

    setDashboard({
      total: Number(data.total || 0),
      new: Number(data.new || 0),
      interested: Number(data.interested || 0),
      booked: Number(data.booked || 0),
      not_interested: Number(
        data.not_interested || 0
      ),
      pending: Number(data.pending || 0),

      statusData:
        Array.isArray(data.statusData)
          ? data.statusData
          : [],

      executives:
        Array.isArray(data.executives)
          ? data.executives
          : [],

      assignments:
        Array.isArray(data.assignments)
          ? data.assignments
          : [],

      leaderboard:
        Array.isArray(data.leaderboard)
          ? data.leaderboard
          : [],

      bookingPerformance:
        Array.isArray(
          data.bookingPerformance
        )
          ? data.bookingPerformance
          : [],

      followups:
        Array.isArray(data.followups)
          ? data.followups
          : [],

      missedFollowups:
        Array.isArray(
          data.missedFollowups
        )
          ? data.missedFollowups
          : [],

      projects:
        Array.isArray(data.projects)
          ? data.projects
          : [],

      sources:
        Array.isArray(data.sources)
          ? data.sources
          : [],

      revenue:
        Array.isArray(data.revenue)
          ? data.revenue
          : [],

      activities:
        Array.isArray(data.activities)
          ? data.activities
          : [],

      weekly:
        Array.isArray(data.weekly)
          ? data.weekly
          : [],

      todayVisitList:
        Array.isArray(
          data.todayVisitList
        )
          ? data.todayVisitList
          : [],

      receptionEntries:
        Number(
          data.receptionEntries || 0
        ),
    });
  } catch (err) {
    console.error(
      "Dashboard Error ❌",
      err
    );

    setDashboard((prev) => ({
      ...prev,
    }));
  } finally {
    setLoading(false);
  }
}, [user]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  /* =========================================================
     HELPERS
  ========================================================= */

  const getName = (name) => {
    if (!name) return "-";

    return name.includes("@")
      ? name.split("@")[0]
      : name;
  };

  const formatDate = () => {
    return new Date().toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  };

  const formatNumber = (value) => {
    return Number(value || 0).toLocaleString(
      "en-IN"
    );
  };

  /* =========================================================
     TOTAL SITE VISITS
  ========================================================= */

  const totalSiteVisits = useMemo(() => {
    if (dashboard?.executives?.length) {
      return dashboard.executives.reduce(
        (sum, item) =>
          sum +
          Number(item.siteVisits || 0),
        0
      );
    }

    return 0;
  }, [dashboard.executives]);

  /* =========================================================
     ACTIVE EXECUTIVES
  ========================================================= */

  const activeExecutives = useMemo(() => {
    return (
      dashboard.executives?.filter(
        (e) =>
          e?.name &&
          e.name.trim() !== ""
      ).length || 0
    );
  }, [dashboard.executives]);

  /* =========================================================
     STATUS CHART
  ========================================================= */

  const statusChartData = useMemo(() => {
    const data =
      dashboard.statusData || [];

    if (!data.length) {
      return {
        labels: ["No Data"],
        datasets: [
          {
            data: [1],
            backgroundColor: [
              "#e9edf5",
            ],
            borderWidth: 0,
          },
        ],
      };
    }

    return {
      labels: data.map(
        (item) =>
          item.name ||
          item.status ||
          item.label ||
          "-"
      ),

      datasets: [
        {
          data: data.map(
            (item) =>
              Number(
                item.count ??
                  item.total ??
                  item.value ??
                  0
              )
          ),

          backgroundColor: [
            "#18b978",
            "#f5a623",
            "#7b61ff",
            "#ef4f81",
            "#aeb7c8",
            "#42a5f5",
            "#c23a62",
          ],

          borderWidth: 3,
          borderColor: "#ffffff",
        },
      ],
    };
  }, [dashboard.statusData]);

  /* =========================================================
     BOOKING CHART
  ========================================================= */

  const bookingChartData = useMemo(() => {
    const data =
      dashboard.bookingPerformance ||
      [];

    return {
      labels: data.map(
        (item) =>
          getName(item.name)
      ),

      datasets: [
        {
          label: "Bookings",

          data: data.map(
            (item) =>
              Number(
                item.count || 0
              )
          ),

          backgroundColor:
            "#b10432",

          borderRadius: 7,
          barThickness: 22,
        },
      ],
    };
  }, [
    dashboard.bookingPerformance,
  ]);

  /* =========================================================
     KPI CARDS
  ========================================================= */

  const cards = [
    {
      title: "Total Leads",
      value: dashboard.total,
      icon: Users,
      cls: "kpi-red",
      change: "12%",
      route:
        "/reports/total-leads",
    },

    {
      title: "New Leads",
      value: dashboard.new,
      icon: UserPlus,
      cls: "kpi-pink",
      change: "8%",
      route:
        "/reports/new-leads",
    },

    {
      title: "Interested",
      value:
        dashboard.interested,
      icon: ThumbsUp,
      cls: "kpi-green",
      change: "15%",
      route:
        "/reports/status/interested",
    },

    {
      title: "Site Visits",
      value:
        totalSiteVisits,
      icon: CalendarCheck,
      cls: "kpi-blue",
      change: "0%",
      route:
        "/visit-entries",
    },

    {
      title: "Booked",
      value:
        dashboard.booked,
      icon: CheckCircle2,
      cls: "kpi-orange",
      change: "20%",
      route:
        "/reports/status/booked",
    },

    {
      title: "Pending",
      value:
        dashboard.pending,
      icon: Clock3,
      cls: "kpi-purple",
      change: "5%",
      route:
        "/reports/status/new",
    },

    {
      title: "Not Interested",
      value:
        dashboard.not_interested,
      icon: XCircle,
      cls: "kpi-pink-dark",
      change: "10%",
      route:
        "/reports/status/not-interested",
    },

    {
      title: "Reception Entries",
      value:
        dashboard.receptionEntries,
      icon: Phone,
      cls: "kpi-indigo",
      change: "0%",
      route:
        "/visit-entries",
    },
  ];

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <div className="dashboard-page">

      {/* =====================================================
          SIDEBAR
      ===================================================== */}

      <Sidebar
        isOpen={isOpen}
        toggleSidebar={toggleSidebar}
      />

      {/* =====================================================
          MAIN CONTAINER
      ===================================================== */}

      <div
        className={`dashboard-container ${
          isOpen
            ? "sidebar-open"
            : "sidebar-close"
        }`}
      >

        <div className="dashboard-content">

          {loading ? (

            /* =================================================
               LOADING
            ================================================= */

            <div className="dashboard-loading">

              <div className="loading-spinner"></div>

              <h5>
                Loading Dashboard...
              </h5>

              <p>
                Fetching latest CRM
                performance
              </p>

            </div>

          ) : (

            <>

              {/* =================================================
                  TOP HEADER
              ================================================= */}

              <div className="dashboard-header">

                <div className="dashboard-title">

                  <div className="title-line"></div>

                  <div>

                    <h1>
                      Calling CRM
                      Dashboard
                    </h1>

                    <p>
                      Track. Manage.
                      Convert.
                    </p>

                  </div>

                </div>

                <div className="dashboard-header-right">

                  <div className="date-box">

                    <CalendarDays
                      size={17}
                    />

                    <span>
                      {formatDate()}
                    </span>

                    <ChevronDown
                      size={15}
                    />

                  </div>

                  <button
                    type="button"
                    className="refresh-dashboard-btn"
                    onClick={
                      fetchDashboard
                    }
                    title="Refresh Dashboard"
                  >
                    <RefreshCw
                      size={17}
                    />
                  </button>

                  <div className="notification-box">

                    <Bell
                      size={18}
                    />

                    <span className="notification-count">
                      3
                    </span>

                  </div>

                  <div className="profile-box">

                    <div className="profile-avatar">

                      {(
                        user?.name ||
                        user?.email ||
                        "A"
                      )
                        .charAt(0)
                        .toUpperCase()}

                    </div>

                    <div className="profile-name">

                      {user?.name ||
                        getName(
                          user?.email
                        ) ||
                        "Admin"}

                    </div>

                    <ChevronDown
                      size={15}
                    />

                  </div>

                </div>

              </div>

              {/* =================================================
                  KPI CARDS
              ================================================= */}

              <div className="kpi-grid">

                {cards.map(
                  (item) => {

                    const Icon =
                      item.icon;

                    return (
                      <div
                        key={
                          item.title
                        }
                        className={`kpi-card ${item.cls}`}
                        onClick={() =>
                          navigate(
                            item.route
                          )
                        }
                      >

                        <div className="kpi-top">

                          <div className="kpi-icon">

                            <Icon
                              size={20}
                              strokeWidth={
                                2.2
                              }
                            />

                          </div>

                          <div className="kpi-title">
                            {
                              item.title
                            }
                          </div>

                          <ArrowUpRight
                            size={17}
                            className="kpi-arrow"
                          />

                        </div>

                        <div className="kpi-value">

                          <CountUp
                            end={Number(
                              item.value ||
                                0
                            )}
                            duration={1}
                            separator=","
                          />

                        </div>

                        <div className="kpi-change">

                          <TrendingUp
                            size={14}
                          />

                          <span>
                            {item.change}
                          </span>

                          <small>
                            vs last period
                          </small>

                        </div>

                        <div className="kpi-decoration">
                          ▁▃▅▇
                        </div>

                      </div>
                    );
                  }
                )}

              </div>

              {/* =================================================
                  EXECUTIVE PERFORMANCE + TEAM LEADERBOARD
              ================================================= */}

              <div className="dashboard-two-column">

                {/* EXECUTIVE PERFORMANCE */}

                <div className="modern-card executive-card">

                  <div className="section-header">

                    <div className="section-title">

                      <span className="section-icon">
                        <BarChart3
                          size={19}
                        />
                      </span>

                      <div>

                        <h2>
                          Executive
                          Performance
                        </h2>

                        <p>
                          Executive-wise
                          lead
                          performance
                        </p>

                      </div>

                    </div>

                    <button
                      className="view-all-btn"
                      onClick={() =>
                        navigate(
                          "/reports"
                        )
                      }
                    >
                      View All
                      <ArrowUpRight
                        size={15}
                      />
                    </button>

                  </div>

                  <div className="performance-table-wrapper">

                    <table className="performance-table">

                      <thead>

                        <tr>
                          <th>
                            Executive
                          </th>

                          <th>
                            Today
                          </th>

                          <th>
                            Total
                          </th>

                          <th>
                            Interested
                          </th>

                          <th>
                            Visits
                          </th>

                          <th>
                            Booked
                          </th>

                          <th>
                            Pending
                          </th>
                        </tr>

                      </thead>

                      <tbody>

                        {dashboard
                          .executives
                          ?.filter(
                            (e) =>
                              e?.name &&
                              e.name.trim() !== ""
                          )
                          .length >
                        0 ? (

                          dashboard.executives
                            .filter(
                              (e) =>
                                e?.name &&
                                e.name.trim() !== ""
                            )
                            .map(
                              (
                                e,
                                i
                              ) => (

                                <tr
                                  key={
                                    e._id ||
                                    e.email ||
                                    i
                                  }
                                >

                                  <td>

                                    <div className="executive-cell">

                                      <div className="executive-avatar">

                                        {getName(
                                          e.name
                                        )
                                          .charAt(
                                            0
                                          )
                                          .toUpperCase()}

                                      </div>

                                      <span className="executive-name">

                                        {getName(
                                          e.name
                                        )}

                                      </span>

                                    </div>

                                  </td>

                                  <td>
                                    {formatNumber(
                                      e.todayAssigned
                                    )}
                                  </td>

                                  <td>
                                    {formatNumber(
                                      e.total
                                    )}
                                  </td>

                                  <td>
                                    {formatNumber(
                                      e.interested
                                    )}
                                  </td>

                                  <td>
                                    {formatNumber(
                                      e.siteVisits
                                    )}
                                  </td>

                                  <td>

                                    <span className="booked-value">

                                      {formatNumber(
                                        e.booked
                                      )}

                                    </span>

                                  </td>

                                  <td>

                                    <span
                                      className={
                                        Number(
                                          e.pending ||
                                            0
                                        ) > 0
                                          ? "pending-value"
                                          : "normal-value"
                                      }
                                    >

                                      {formatNumber(
                                        e.pending
                                      )}

                                    </span>

                                  </td>

                                </tr>
                              )
                            )

                        ) : (

                          <tr>

                            <td
                              colSpan={7}
                              className="empty-cell"
                            >
                              No Executive
                              Data
                            </td>

                          </tr>

                        )}

                      </tbody>

                    </table>

                  </div>

                </div>

                {/* TEAM LEADERBOARD */}

                <div className="modern-card leaderboard-card">

                  <div className="section-header">

                    <div className="section-title">

                      <span className="section-icon trophy-icon">
                        <Trophy
                          size={19}
                        />
                      </span>

                      <div>

                        <h2>
                          Team
                          Leaderboard
                        </h2>

                        <p>
                          Top performing
                          executives
                        </p>

                      </div>

                    </div>

                  </div>

                  <div className="leaderboard-list">

                    {dashboard
                      .leaderboard
                      ?.length >
                    0 ? (

                      dashboard.leaderboard
                        .slice(
                          0,
                          5
                        )
                        .map(
                          (
                            l,
                            index
                          ) => {

                            const topCount =
                              Number(
                                dashboard
                                  .leaderboard?.[0]
                                  ?.count ||
                                  0
                              );

                            const currentCount =
                              Number(
                                l.count ||
                                  0
                              );

                            const progress =
                              topCount
                                ? Math.min(
                                    100,
                                    (currentCount /
                                      topCount) *
                                      100
                                  )
                                : 0;

                            return (
                              <div
                                className={`leader-item ${
                                  index ===
                                  0
                                    ? "leader-first"
                                    : ""
                                }`}
                                key={
                                  l._id ||
                                  l.email ||
                                  index
                                }
                              >

                                <div className="rank">
                                  {index + 1}
                                </div>

                                <div className="leader-avatar">

                                  {getName(
                                    l.name
                                  )
                                    .charAt(
                                      0
                                    )
                                    .toUpperCase()}

                                </div>

                                <div className="leader-name">
                                  {getName(
                                    l.name
                                  )}
                                </div>

                                <div className="leader-progress">

                                  <div
                                    className="leader-progress-fill"
                                    style={{
                                      width: `${progress}%`,
                                    }}
                                  />

                                </div>

                                <strong>
                                  {formatNumber(
                                    l.count
                                  )}
                                </strong>

                              </div>
                            );
                          }
                        )

                    ) : (

                      <div className="empty-leaderboard">
                        No Leaderboard
                        Data
                      </div>

                    )}

                  </div>

                </div>

              </div>

              {/* =================================================
                  ANALYTICS GRID
              ================================================= */}

              <div className="analytics-grid">

                {/* STATUS DISTRIBUTION */}

                <div className="modern-card analytics-card">

                  <div className="section-header">

                    <div className="section-title">

                      <span className="section-icon">
                        <PieChart
                          size={19}
                        />
                      </span>

                      <div>

                        <h2>
                          Lead Status
                          Distribution
                        </h2>

                        <p>
                          Current lead
                          status overview
                        </p>

                      </div>

                    </div>

                  </div>

                  <div className="donut-wrapper">

                    <div className="donut-chart">

                      <Pie
                        data={
                          statusChartData
                        }
                        options={{
                          responsive:
                            true,

                          maintainAspectRatio:
                            false,

                          cutout:
                            "68%",

                          plugins: {
                            legend: {
                              display:
                                false,
                            },
                          },
                        }}
                      />

                      <div className="donut-center">

                        <strong>
                          {formatNumber(
                            dashboard.total
                          )}
                        </strong>

                        <span>
                          Total Leads
                        </span>

                      </div>

                    </div>

                    <div className="status-legend">

                      {(dashboard.statusData || [])
                        .slice(
                          0,
                          5
                        )
                        .map(
                          (
                            item,
                            index
                          ) => {

                            const dotColors =
                              [
                                "#18b978",
                                "#f5a623",
                                "#7b61ff",
                                "#ef4f81",
                                "#aeb7c8",
                              ];

                            return (
                              <div
                                className="status-row"
                                key={
                                  index
                                }
                              >

                                <span
                                  className="status-dot"
                                  style={{
                                    background:
                                      dotColors[
                                        index
                                      ],
                                  }}
                                />

                                <span>

                                  {item.name ||
                                    item.status ||
                                    item.label ||
                                    "-"}

                                </span>

                                <strong>

                                  {formatNumber(
                                    item.count ??
                                      item.total ??
                                      item.value ??
                                      0
                                  )}

                                </strong>

                              </div>
                            );
                          }
                        )}

                    </div>

                  </div>

                </div>

                {/* BOOKING PERFORMANCE */}

                <div className="modern-card analytics-card booking-card">

                  <div className="section-header">

                    <div className="section-title">

                      <span className="section-icon">
                        <BarChart3
                          size={19}
                        />
                      </span>

                      <div>

                        <h2>
                          Executive
                          Booking
                          Performance
                        </h2>

                        <p>
                          Booking
                          comparison by
                          executive
                        </p>

                      </div>

                    </div>

                  </div>

                  <div className="bar-chart-wrapper">

                    {dashboard
                      .bookingPerformance
                      ?.length >
                    0 ? (

                      <Bar
                        data={
                          bookingChartData
                        }
                        options={{
                          responsive:
                            true,

                          maintainAspectRatio:
                            false,

                          plugins: {
                            legend: {
                              display:
                                false,
                            },
                          },

                          scales: {
                            x: {
                              grid: {
                                display:
                                  false,
                              },

                              ticks: {
                                maxRotation:
                                  0,

                                minRotation:
                                  0,

                                autoSkip:
                                  true,
                              },
                            },

                            y: {
                              beginAtZero:
                                true,

                              ticks: {
                                precision:
                                  0,
                              },
                            },
                          },
                        }}
                      />

                    ) : (

                      <div className="empty-chart">
                        No Booking
                        Data
                      </div>

                    )}

                  </div>

                </div>

                {/* RECENT ACTIVITY */}

                <div className="modern-card analytics-card activity-card">

                  <div className="section-header">

                    <div className="section-title">

                      <span className="section-icon">
                        <Activity
                          size={19}
                        />
                      </span>

                      <div>

                        <h2>
                          Recent
                          Activity
                        </h2>

                        <p>
                          Latest CRM
                          updates
                        </p>

                      </div>

                    </div>

                    <button
                      className="view-all-btn"
                      onClick={() =>
                        navigate(
                          "/reports"
                        )
                      }
                    >
                      View All
                      <ArrowUpRight
                        size={15}
                      />
                    </button>

                  </div>

                  <div className="activity-list">

                    {dashboard
                      .activities
                      ?.length >
                    0 ? (

                      dashboard.activities
                        .slice(
                          0,
                          5
                        )
                        .map(
                          (
                            a,
                            i
                          ) => (

                            <div
                              className="activity-item"
                              key={
                                a._id ||
                                i
                              }
                            >

                              <div className="activity-icon">

                                {i % 2 ===
                                0 ? (
                                  <Phone
                                    size={
                                      16
                                    }
                                  />
                                ) : (
                                  <CheckCircle2
                                    size={
                                      16
                                    }
                                  />
                                )}

                              </div>

                              <div className="activity-content">

                                <strong>
                                  {a.user ||
                                    "System"}
                                </strong>

                                <span>
                                  {a.message ||
                                    "-"}
                                </span>

                              </div>

                              <div className="activity-time">

                                {a.time ||
                                  a.createdAt ||
                                  "Today"}

                              </div>

                            </div>
                          )
                        )

                    ) : (

                      <div className="empty-activity">
                        No Activities
                        Found
                      </div>

                    )}

                  </div>

                </div>

              </div>

              {/* =================================================
                  TODAY'S VISITS
              ================================================= */}

              <div className="modern-card visits-card">

                <div className="section-header">

                  <div className="section-title">

                    <span className="section-icon">
                      <CalendarDays
                        size={19}
                      />
                    </span>

                    <div>

                      <h2>
                        Today's Visits
                      </h2>

                      <p>
                        Scheduled site
                        visits for today
                      </p>

                    </div>

                  </div>

                  <span className="visit-count">

                    {dashboard
                      .todayVisitList
                      ?.length ||
                      0}{" "}
                    Visits

                  </span>

                </div>

                <div className="visits-table-wrapper">

                  <table className="visits-table">

                    <thead>

                      <tr>

                        <th>
                          Sr No
                        </th>

                        <th>
                          Client
                        </th>

                        <th>
                          Mobile
                        </th>

                        <th>
                          Project
                        </th>

                        <th>
                          Manager
                        </th>

                        <th>
                          Visit Date
                        </th>

                        <th>
                          Status
                        </th>

                      </tr>

                    </thead>

                    <tbody>

                      {dashboard
                        .todayVisitList
                        ?.length >
                      0 ? (

                        dashboard.todayVisitList.map(
                          (
                            visit,
                            index
                          ) => (

                            <tr
                              key={
                                visit._id ||
                                index
                              }
                            >

                              <td>
                                {index +
                                  1}
                              </td>

                              <td>

                                <strong>
                                  {
                                    visit.clientName
                                  }
                                </strong>

                              </td>

                              <td>
                                {
                                  visit.mobile
                                }
                              </td>

                              <td>
                                {
                                  visit.project
                                }
                              </td>

                              <td>
                                {
                                  visit.assigned_manager ||
                                  "-"
                                }
                              </td>

                              <td>

                                {visit.visitDate
                                  ? new Date(
                                      visit.visitDate
                                    ).toLocaleString(
                                      "en-IN"
                                    )
                                  : "-"}

                              </td>

                              <td>

                                <span className="visit-status">
                                  {
                                    visit.visitStatus
                                  }
                                </span>

                              </td>

                            </tr>

                          )
                        )

                      ) : (

                        <tr>

                          <td
                            colSpan={7}
                            className="empty-cell"
                          >
                            No Visits
                            Today
                          </td>

                        </tr>

                      )}

                    </tbody>

                  </table>

                </div>

              </div>

              {/* =================================================
                  BOTTOM SUMMARY
              ================================================= */}

              <div className="bottom-summary">

                <div className="mini-stat">

                  <div className="mini-stat-icon">
                    <CalendarCheck
                      size={17}
                    />
                  </div>

                  <div>

                    <span>
                      Today's Visits
                    </span>

                    <strong>
                      {dashboard
                        .todayVisitList
                        ?.length ||
                        0}
                    </strong>

                  </div>

                </div>

                <div className="mini-stat">

                  <div className="mini-stat-icon">
                    <Clock3
                      size={17}
                    />
                  </div>

                  <div>

                    <span>
                      Missed
                      Follow-ups
                    </span>

                    <strong>
                      {dashboard
                        .missedFollowups
                        ?.length ||
                        0}
                    </strong>

                  </div>

                </div>

                <div className="mini-stat">

                  <div className="mini-stat-icon">
                    <Building2
                      size={17}
                    />
                  </div>

                  <div>

                    <span>
                      Projects
                    </span>

                    <strong>
                      {dashboard
                        .projects
                        ?.length ||
                        0}
                    </strong>

                  </div>

                </div>

                <div className="mini-stat">

                  <div className="mini-stat-icon">
                    <UserCheck
                      size={17}
                    />
                  </div>

                  <div>

                    <span>
                      Active
                      Executives
                    </span>

                    <strong>
                      {activeExecutives}
                    </strong>

                  </div>

                </div>

              </div>

            </>

          )}

        </div>

      </div>

    </div>
  );
}