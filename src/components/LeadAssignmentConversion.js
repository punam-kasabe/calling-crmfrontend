import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const LeadAssignmentConversion = ({ data = [] }) => {
  return (
    <div className="assignment-conversion-card">

      <div className="assignment-conversion-header">
        <div>
          <h3>Lead Assignment vs Conversion</h3>
          <p>
            Executive-wise assigned leads, bookings and conversion performance
          </p>
        </div>
      </div>

      {/* CHART */}
      <div className="assignment-chart">
        <ResponsiveContainer width="100%" height={300}>
          <BarChart
            data={data}
            margin={{
              top: 10,
              right: 20,
              left: 0,
              bottom: 10,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" />

            <XAxis
              dataKey="name"
              tick={{ fontSize: 12 }}
            />

            <YAxis />

            <Tooltip
              formatter={(value, name) => {
                if (name === "Conversion") {
                  return [`${value}%`, name];
                }

                return [value, name];
              }}
            />

            <Legend />

            <Bar
              dataKey="leads"
              name="Leads"
              fill="#4e9fe6"
              radius={[5, 5, 0, 0]}
            />

            <Bar
              dataKey="bookings"
              name="Bookings"
              fill="#ff416c"
              radius={[5, 5, 0, 0]}
            />

            <Bar
              dataKey="conversion"
              name="Conversion %"
              fill="#f5b942"
              radius={[5, 5, 0, 0]}
            />

          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* TABLE */}
      <div className="assignment-table-wrapper">

        <table className="assignment-table">

          <thead>
            <tr>
              <th>Executive</th>
              <th>Leads</th>
              <th>Bookings</th>
              <th>Conversion</th>
            </tr>
          </thead>

          <tbody>

            {data.length > 0 ? (
              data.map((item, index) => (
                <tr key={index}>

                  <td>
                    <div className="executive-name">
                      <span className="rank">
                        {index + 1}
                      </span>

                      {item.name}
                    </div>
                  </td>

                  <td>{item.leads}</td>

                  <td>{item.bookings}</td>

                  <td>
                    <span
                      className={
                        item.conversion >= 1
                          ? "conversion-high"
                          : item.conversion >= 0.5
                          ? "conversion-medium"
                          : "conversion-low"
                      }
                    >
                      {item.conversion}%
                    </span>
                  </td>

                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="no-data">
                  No performance data available
                </td>
              </tr>
            )}

          </tbody>

        </table>

      </div>

    </div>
  );
};

export default LeadAssignmentConversion;