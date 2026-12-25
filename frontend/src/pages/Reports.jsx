
import { useEffect, useState } from "react";
import api from "../services/api";
import {
  FileBarChart,
  Download,
  TrendingUp,
  IndianRupee,
  ShoppingCart,
  Package,
  ArrowUpRight,
  FileSpreadsheet,
  Pill,
  AlertTriangle,
  CheckCircle,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const money = (value) =>
  "₹" + Number(value).toLocaleString("en-IN");

export default function Reports() {
  const [period, setPeriod] = useState("12m");
  const [activeTab, setActiveTab] = useState("Sales");
  const [report, setReport] = useState(null);
  const [loadedPeriod, setLoadedPeriod] = useState(null);
  const [error, setError] = useState("");
  const loading = loadedPeriod !== period;

  useEffect(() => {
    let active = true;

    api.get("/reports", { params: { period } })
      .then(({ data }) => {
        if (active) {
          setReport(data.data);
          setError("");
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoadedPeriod(period);
      });

    return () => {
      active = false;
    };
  }, [period]);

  const summary = report?.summary || {
    revenue: 0,
    orders: 0,
    averageOrder: 0,
    totalMedicines: 0,
    lowStock: 0,
  };
  const trend = report?.trend || [];
  const sales = report?.sales || [];
  const medicines = report?.topMedicines || [];
  const inventory = report?.inventory || [];

  const exportCSV = () => {
    const headers = ["Invoice", "Customer", "Medicine", "Amount", "Date", "Status"];
    const rows = sales.map((item) => [
      item.id,
      item.customer,
      item.medicine,
      item.amount,
      new Date(item.date).toISOString(),
      item.status,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `pharmapro-sales-report-${period}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const stats = [
    {
      title: "Total Revenue",
      value: money(summary.revenue),
      change: "Selected period",
      icon: IndianRupee,
      color: "blue",
      up: true,
    },
    {
      title: "Total Orders",
      value: summary.orders.toLocaleString("en-IN"),
      change: "Completed sales",
      icon: ShoppingCart,
      color: "violet",
      up: true,
    },
    {
      title: "Average Order",
      value: money(summary.averageOrder),
      change: "Per completed sale",
      icon: TrendingUp,
      color: "emerald",
      up: true,
    },
    {
      title: "Total Medicines",
      value: summary.totalMedicines.toLocaleString("en-IN"),
      change: `${summary.lowStock} low stock`,
      icon: Package,
      color: "orange",
      up: false,
    },
  ];

  const tabs = ["Sales", "Medicines", "Inventory"];

  return (
    <div className="space-y-6 pb-8">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <FileBarChart size={16} />
            Analytics / Reports
          </div>
          <h1 className="mt-2 text-2xl font-bold text-slate-800">
            Reports & Analytics
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Track your pharmacy performance and business growth.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 outline-none"
          >
            <option value="7d">7 Days</option>
            <option value="30d">30 Days</option>
            <option value="90d">90 Days</option>
            <option value="12m">12 Months</option>
          </select>

          <button
            onClick={exportCSV}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-100 transition hover:bg-blue-700"
          >
            <Download size={17} />
            Export CSV
          </button>
        </div>
      </div>

      {error && (
        <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          Could not load reports: {error}
        </p>
      )}

      {loading && (
        <p className="rounded-xl bg-white px-4 py-3 text-sm text-slate-500">
          Loading report data…
        </p>
      )}

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item, index) => {
          const Icon = item.icon;
          const colors = {
            blue: "bg-blue-50 text-blue-600",
            violet: "bg-violet-50 text-violet-600",
            emerald: "bg-emerald-50 text-emerald-600",
            orange: "bg-orange-50 text-orange-600",
          };

          return (
            <div
              key={index}
              className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className={`rounded-xl p-3 ${colors[item.color]}`}>
                  <Icon size={21} />
                </div>
                <span className="flex items-center gap-1 text-xs font-semibold text-emerald-600">
                  {item.up ? <ArrowUpRight size={15} /> : null}
                  {item.change}
                </span>
              </div>

              <p className="mt-5 text-sm text-slate-500">{item.title}</p>
              <h2 className="mt-1 text-2xl font-bold text-slate-800">
                {item.value}
              </h2>
            </div>
          );
        })}
      </div>

      {/* Revenue chart */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm xl:col-span-2">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-bold text-slate-800">Revenue Analytics</h2>
              <p className="mt-1 text-xs text-slate-400">
                Revenue performance for selected period
              </p>
            </div>
            <span className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-600">
              {period === "12m" ? "12 Months" : period === "90d" ? "90 Days" : period === "30d" ? "30 Days" : "7 Days"}
            </span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend}>
                <defs>
                  <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2563eb" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#eef2f7" strokeDasharray="4 4" vertical={false} />
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: "#94a3b8", fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: "#94a3b8", fontSize: 12 }} tickFormatter={(value) => value >= 1000 ? `₹${(value / 1000).toFixed(value % 1000 === 0 ? 0 : 1)}k` : `₹${value}`} />
                <Tooltip formatter={(value) => money(value)} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#2563eb"
                  strokeWidth={3}
                  fill="url(#revenueGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Inventory pie chart */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <h2 className="font-bold text-slate-800">Inventory Overview</h2>
          <p className="mt-1 text-xs text-slate-400">
            Current stock distribution
          </p>

          <div className="relative mt-3 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={inventory}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={65}
                  outerRadius={90}
                  paddingAngle={4}
                >
                  {inventory.map((item) => (
                    <Cell key={item.name} fill={item.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-bold text-slate-800">{summary.totalMedicines}</span>
              <span className="text-xs text-slate-400">Medicines</span>
            </div>
          </div>

          <div className="space-y-3">
            {inventory.map((item) => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  {item.name}
                </div>
                <span className="text-sm font-bold text-slate-700">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="font-bold text-slate-800">Detailed Reports</h2>
            <p className="mt-1 text-xs text-slate-400">
              View detailed business performance
            </p>
          </div>

          <div className="flex rounded-xl bg-slate-100 p-1">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                  activeTab === tab
                    ? "bg-white text-blue-600 shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="p-5">
          {activeTab === "Sales" && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs uppercase text-slate-400">
                    <th className="pb-4 font-semibold">Invoice</th>
                    <th className="pb-4 font-semibold">Customer</th>
                    <th className="pb-4 font-semibold">Medicine</th>
                    <th className="pb-4 font-semibold">Date</th>
                    <th className="pb-4 font-semibold">Amount</th>
                    <th className="pb-4 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {sales.map((item) => (
                    <tr key={item.id} className="border-b border-slate-50">
                      <td className="py-4 font-semibold text-blue-600">{item.id}</td>
                      <td className="py-4 font-medium text-slate-700">{item.customer}</td>
                      <td className="py-4 text-slate-500">{item.medicine}</td>
                      <td className="py-4 text-slate-500">{new Date(item.date).toLocaleDateString()}</td>
                      <td className="py-4 font-bold text-slate-800">{money(item.amount)}</td>
                      <td className="py-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          item.status === "Completed"
                            ? "bg-emerald-50 text-emerald-600"
                            : "bg-amber-50 text-amber-600"
                        }`}>
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === "Medicines" && (
            <div className="space-y-4">
              {medicines.map((item) => (
                <div key={item.name} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-4">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
                      <Pill size={19} />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-700">{item.name}</p>
                      <p className="text-xs text-slate-400">{item.sold} units sold</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-slate-800">{money(item.revenue)}</p>
                    <p className="text-xs text-slate-400">Revenue</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === "Inventory" && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {inventory.map((item) => (
                <div key={item.name} className="rounded-xl bg-slate-50 p-5">
                  <div className="flex items-center gap-2 text-slate-500">
                    {item.name === "In Stock" ? (
                      <CheckCircle size={18} />
                    ) : (
                      <AlertTriangle size={18} />
                    )}
                    <span className="text-sm">{item.name}</span>
                  </div>
                  <p className="mt-3 text-3xl font-bold text-slate-800">{item.value}</p>
                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${summary.totalMedicines ? (item.value / summary.totalMedicines) * 100 : 0}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom note */}
      <div className="flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50 p-4">
        <FileSpreadsheet className="mt-0.5 text-blue-600" size={20} />
        <div>
          <p className="text-sm font-semibold text-blue-800">
            Report export available
          </p>
          <p className="mt-1 text-xs leading-5 text-blue-600">
            Export the latest 100 completed sales in the selected period as a CSV file.
          </p>
        </div>
      </div>
    </div>
  );
}
