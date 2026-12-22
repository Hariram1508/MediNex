
import { useMemo, useState } from "react";
import {
  FileBarChart,
  Download,
  TrendingUp,
  IndianRupee,
  ShoppingCart,
  Package,
  CalendarDays,
  ArrowUpRight,
  ArrowDownRight,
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
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const monthlyData = [
  { month: "Jan", revenue: 32000, orders: 120 },
  { month: "Feb", revenue: 42000, orders: 145 },
  { month: "Mar", revenue: 38000, orders: 130 },
  { month: "Apr", revenue: 51000, orders: 175 },
  { month: "May", revenue: 47000, orders: 160 },
  { month: "Jun", revenue: 62000, orders: 195 },
  { month: "Jul", revenue: 55000, orders: 180 },
  { month: "Aug", revenue: 68000, orders: 220 },
  { month: "Sep", revenue: 59000, orders: 190 },
  { month: "Oct", revenue: 74000, orders: 245 },
  { month: "Nov", revenue: 81000, orders: 270 },
  { month: "Dec", revenue: 87450, orders: 295 },
];

const sales = [
  { id: "INV-1024", customer: "Ramesh Kumar", medicine: "Crocin 650", amount: 230, date: "2026-12-22", status: "Completed" },
  { id: "INV-1023", customer: "Priya Sharma", medicine: "Dolo 650", amount: 180, date: "2026-12-21", status: "Completed" },
  { id: "INV-1022", customer: "Arun Kumar", medicine: "Calpol 650", amount: 260, date: "2026-12-20", status: "Pending" },
  { id: "INV-1021", customer: "Divya S", medicine: "ORS Powder", amount: 140, date: "2026-12-19", status: "Completed" },
  { id: "INV-1020", customer: "Karthik R", medicine: "Azithromycin", amount: 320, date: "2026-12-18", status: "Completed" },
];

const medicines = [
  { name: "Crocin 650", sold: 450, revenue: 56250 },
  { name: "Dolo 650", sold: 380, revenue: 41800 },
  { name: "Calpol 650", sold: 320, revenue: 31360 },
  { name: "ORS Powder", sold: 290, revenue: 10150 },
  { name: "Azithromycin", sold: 210, revenue: 42000 },
];

const inventory = [
  { name: "In Stock", value: 220, color: "#10b981" },
  { name: "Low Stock", value: 12, color: "#f59e0b" },
  { name: "Out of Stock", value: 16, color: "#ef4444" },
];

const money = (value) =>
  "₹" + Number(value).toLocaleString("en-IN");

export default function Reports() {
  const [period, setPeriod] = useState("12 Months");
  const [activeTab, setActiveTab] = useState("Sales");

  const filteredData = useMemo(() => {
    if (period === "7 Days") return monthlyData.slice(-1);
    if (period === "30 Days") return monthlyData.slice(-2);
    if (period === "90 Days") return monthlyData.slice(-3);
    return monthlyData;
  }, [period]);

  const totalRevenue = filteredData.reduce(
    (sum, item) => sum + item.revenue,
    0
  );

  const totalOrders = filteredData.reduce(
    (sum, item) => sum + item.orders,
    0
  );

  const exportCSV = () => {
    const headers = ["Invoice", "Customer", "Medicine", "Amount", "Date", "Status"];
    const rows = sales.map((item) => [
      item.id,
      item.customer,
      item.medicine,
      item.amount,
      item.date,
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
    link.download = "pharmapro-sales-report.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const stats = [
    {
      title: "Total Revenue",
      value: money(totalRevenue),
      change: "+12.8%",
      icon: IndianRupee,
      color: "blue",
      up: true,
    },
    {
      title: "Total Orders",
      value: totalOrders.toLocaleString("en-IN"),
      change: "+8.4%",
      icon: ShoppingCart,
      color: "violet",
      up: true,
    },
    {
      title: "Average Order",
      value: money(totalOrders ? totalRevenue / totalOrders : 0),
      change: "+4.2%",
      icon: TrendingUp,
      color: "emerald",
      up: true,
    },
    {
      title: "Total Medicines",
      value: "248",
      change: "12 low stock",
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
            <option>7 Days</option>
            <option>30 Days</option>
            <option>90 Days</option>
            <option>12 Months</option>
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
              {period}
            </span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={filteredData}>
                <defs>
                  <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2563eb" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#eef2f7" strokeDasharray="4 4" vertical={false} />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#94a3b8", fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: "#94a3b8", fontSize: 12 }} tickFormatter={(value) => `₹${value / 1000}k`} />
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
              <span className="text-3xl font-bold text-slate-800">248</span>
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
                      <td className="py-4 text-slate-500">{item.date}</td>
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
              {medicines.map((item, index) => (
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
                        width: `${(item.value / 248) * 100}%`,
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
            Export the sales table as a CSV file to open in Microsoft Excel or Google Sheets.
          </p>
        </div>
      </div>
    </div>
  );
}
