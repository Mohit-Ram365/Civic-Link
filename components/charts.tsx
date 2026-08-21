"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

const colors = ["#2563eb", "#10b981", "#f59e0b", "#ef4444", "#7c3aed"];

export function AnalyticsChart({ type, data }: { type: string; data: Array<Record<string, number | string>> }) {
  if (type.includes("Pie") || type.includes("Donut")) {
    return (
      <ResponsiveContainer width="100%" height={280}>
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius={type.includes("Donut") ? 62 : 0} outerRadius={96} paddingAngle={3}>
            {data.map((_, i) => <Cell key={i} fill={colors[i % colors.length]} />)}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    );
  }
  if (type.includes("Radar")) {
    return (
      <ResponsiveContainer width="100%" height={280}>
        <RadarChart data={data}>
          <PolarGrid />
          <PolarAngleAxis dataKey="name" />
          <Radar dataKey="value" fill="#2563eb" fillOpacity={0.32} stroke="#2563eb" />
          <Tooltip />
        </RadarChart>
      </ResponsiveContainer>
    );
  }
  if (type.includes("Scatter")) {
    return (
      <ResponsiveContainer width="100%" height={280}>
        <ScatterChart>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="x" />
          <YAxis dataKey="value" />
          <Scatter data={data} fill="#2563eb" />
          <Tooltip />
        </ScatterChart>
      </ResponsiveContainer>
    );
  }
  if (type.includes("Area")) {
    return (
      <ResponsiveContainer width="100%" height={280}>
        <AreaChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Area type="monotone" dataKey="value" stroke="#2563eb" fill="#bfdbfe" />
        </AreaChart>
      </ResponsiveContainer>
    );
  }
  if (type.includes("Line") || type.includes("Timeline")) {
    return (
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Line type="monotone" dataKey="value" stroke="#2563eb" strokeWidth={3} dot={{ r: 4 }} />
        </LineChart>
      </ResponsiveContainer>
    );
  }
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} layout={type.includes("Horizontal") ? "vertical" : "horizontal"}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis type={type.includes("Horizontal") ? "number" : "category"} dataKey={type.includes("Horizontal") ? undefined : "name"} />
        <YAxis type={type.includes("Horizontal") ? "category" : "number"} dataKey={type.includes("Horizontal") ? "name" : undefined} />
        <Tooltip />
        <Bar dataKey="value" fill="#2563eb" radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
