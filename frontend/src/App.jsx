
import { useEffect, useState } from "react";
import axios from "axios";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line
} from "recharts";
import {
  LayoutDashboard, ShoppingBag, IndianRupee, Clock3,
  TrendingUp, RefreshCw, Search, ChevronLeft, ChevronRight
} from "lucide-react";
import "./App.css";

const API_URL = "http://127.0.0.1:5000";
const COLORS = ["#2563eb", "#0d9488", "#f59e0b", "#8b5cf6"];

function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [chartMode, setChartMode] = useState("revenue");

  const [filters, setFilters] = useState({
    start_date: "",
    end_date: "",
    category: "",
    status: ""
  });

  const fetchAnalytics = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await axios.get(`${API_URL}/analytics/summary`, {
        params: {
          ...filters,
          page,
          limit: 5
        }
      });

      setData(response.data);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to connect to the backend. Please check whether Flask is running and data is ingested."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [page, filters]);

  const updateFilter = (key, value) => {
    setPage(1);
    setFilters((previous) => ({
      ...previous,
      [key]: value
    }));
  };

  const summary = data?.summary;
  const orders = data?.orders || [];
  const pagination = data?.pagination;

  // Category revenue data
  const categoryData = Object.entries(
    summary?.category_revenue || {}
  ).map(([name, value]) => ({
    name,
    value
  }));

  // Revenue trend data
  const revenueData = Object.entries(
    summary?.revenue_trend || {}
  ).map(([date, revenue]) => ({
    date,
    revenue
  }));

  // Daily order count data
  const orderCountData = Object.entries(
    summary?.order_count_trend || {}
  ).map(([date, orders]) => ({
    date,
    orders
  }));

  // Delivery performance data
  const deliveryData = Object.entries(
    summary?.delivery_performance || {}
  ).map(([name, value]) => ({
    name,
    value
  }));

  // Currency formatter
  const formatCurrency = (value) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(value || 0);

  // Selected chart data
  const selectedChartData =
    chartMode === "revenue" ? revenueData : orderCountData;

  return (
    <div className="app-shell">

      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <LayoutDashboard size={23} />
          </div>

          <div>
            <h2>Order<span>Flow</span></h2>
            <p>Analytics Platform</p>
          </div>
        </div>

        <div className="nav-label">WORKSPACE</div>

        <div className="nav-item active">
          <LayoutDashboard size={19} />
          <span>Dashboard</span>
        </div>

        <div className="sidebar-bottom">
          <div className="status-dot"></div>
          <div>
            <strong>System Status</strong>
            <p>Analytics workspace</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">

        {/* Header */}
        <header className="topbar">
          <div>
            <p className="breadcrumb">Workspace / Overview</p>
            <h1>Order Analytics</h1>
            <p className="subtitle">
              Monitor your orders, revenue and delivery performance.
            </p>
          </div>

          <button className="refresh-btn" onClick={fetchAnalytics}>
            <RefreshCw size={16} />
            Refresh
          </button>
        </header>

        {/* Filters */}
        <section className="filter-panel">

          <div className="filter-heading">
            <div>
              <Search size={18} />
              <strong>Filter analytics</strong>
            </div>

            <button
              className="clear-btn"
              onClick={() => {
                setPage(1);
                setFilters({
                  start_date: "",
                  end_date: "",
                  category: "",
                  status: ""
                });
              }}
            >
              Clear filters
            </button>
          </div>

          <div className="filter-grid">

            <label>
              Start date
              <input
                type="date"
                value={filters.start_date}
                onChange={(e) =>
                  updateFilter("start_date", e.target.value)
                }
              />
            </label>

            <label>
              End date
              <input
                type="date"
                value={filters.end_date}
                onChange={(e) =>
                  updateFilter("end_date", e.target.value)
                }
              />
            </label>

            <label>
              Category
              <select
                value={filters.category}
                onChange={(e) =>
                  updateFilter("category", e.target.value)
                }
              >
                <option value="">All categories</option>
                <option value="Electronics">Electronics</option>
                <option value="Furniture">Furniture</option>
              </select>
            </label>

            <label>
              Delivery status
              <select
                value={filters.status}
                onChange={(e) =>
                  updateFilter("status", e.target.value)
                }
              >
                <option value="">All statuses</option>
                <option value="Delivered">Delivered</option>
                <option value="Delayed">Delayed</option>
              </select>
            </label>

          </div>
        </section>

        {/* Loading */}
        {loading && (
          <div className="message-box">
            Loading analytics data...
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="error-box">
            <strong>Something went wrong</strong>
            <p>{error}</p>
            <button onClick={fetchAnalytics}>
              Try again
            </button>
          </div>
        )}

        {/* Dashboard */}
        {!loading && !error && summary && (
          <>

            {/* KPI Cards */}
            <section className="kpi-grid">

              <div className="kpi-card">
                <div className="kpi-top">
                  <span>Total Orders</span>
                  <div className="kpi-icon blue">
                    <ShoppingBag size={20} />
                  </div>
                </div>

                <h2>{summary.total_orders}</h2>
                <p>Orders in selected results</p>
              </div>

              <div className="kpi-card">
                <div className="kpi-top">
                  <span>Total Revenue</span>
                  <div className="kpi-icon green">
                    <IndianRupee size={20} />
                  </div>
                </div>

                <h2>{formatCurrency(summary.total_revenue)}</h2>
                <p>Revenue in INR</p>
              </div>

              <div className="kpi-card">
                <div className="kpi-top">
                  <span>Delayed Orders</span>
                  <div className="kpi-icon orange">
                    <Clock3 size={20} />
                  </div>
                </div>

                <h2>{summary.delayed_orders}</h2>
                <p>Orders marked as delayed</p>
              </div>

              <div className="kpi-card">
                <div className="kpi-top">
                  <span>Total Products</span>
                  <div className="kpi-icon purple">
                    <TrendingUp size={20} />
                  </div>
                </div>

                <h2>{summary.total_products}</h2>
                <p>Products in selected category</p>
              </div>

            </section>

            {/* Charts */}
            <section className="charts-grid">

              {/* Revenue / Orders Chart */}
              <div className="panel chart-panel">

                <div className="panel-heading">
                  <div>
                    <h3>
                      {chartMode === "revenue"
                        ? "Revenue Trend"
                        : "Daily Orders Trend"}
                    </h3>

                    <p>
                      {chartMode === "revenue"
                        ? "Daily order revenue"
                        : "Number of orders per day"}
                    </p>
                  </div>

                  <select
                    value={chartMode}
                    onChange={(e) => setChartMode(e.target.value)}
                  >
                    <option value="revenue">Revenue</option>
                    <option value="orders">Orders</option>
                  </select>
                </div>

                <ResponsiveContainer width="100%" height={260}>
                  <LineChart data={selectedChartData}>

                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                    />

                    <XAxis dataKey="date" />

                    <YAxis allowDecimals={false} />

                    <Tooltip
                      formatter={(value) =>
                        chartMode === "revenue"
                          ? formatCurrency(value)
                          : [`${value} orders`, "Orders"]
                      }
                    />

                    <Line
                      type="monotone"
                      dataKey={
                        chartMode === "revenue"
                          ? "revenue"
                          : "orders"
                      }
                      stroke="#2563eb"
                      strokeWidth={3}
                      dot={{ r: 5 }}
                    />

                  </LineChart>
                </ResponsiveContainer>

                {chartMode === "orders" &&
                  orderCountData.length === 0 && (
                    <p className="chart-note">
                      No daily order-count data available.
                    </p>
                  )}

              </div>

              {/* Category Revenue */}
              <div className="panel chart-panel">

                <div className="panel-heading">
                  <div>
                    <h3>Category Revenue</h3>
                    <p>Revenue by product category</p>
                  </div>
                </div>

                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={categoryData}>

                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                    />

                    <XAxis dataKey="name" />
                    <YAxis />

                    <Tooltip
                      formatter={(value) => formatCurrency(value)}
                    />

                    <Bar
                      dataKey="value"
                      fill="#2563eb"
                      radius={[6, 6, 0, 0]}
                    />

                  </BarChart>
                </ResponsiveContainer>

              </div>

              {/* Delivery Performance */}
              <div className="panel chart-panel delivery-panel">

                <div className="panel-heading">
                  <div>
                    <h3>Delivery Performance</h3>
                    <p>Delivered vs delayed orders</p>
                  </div>
                </div>

                <div className="pie-layout">

                  <ResponsiveContainer width="100%" height={230}>
                    <PieChart>

                      <Pie
                        data={deliveryData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={82}
                        innerRadius={52}
                        paddingAngle={4}
                      >
                        {deliveryData.map((entry, index) => (
                          <Cell
                            key={entry.name}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Pie>

                      <Tooltip />

                    </PieChart>
                  </ResponsiveContainer>

                  <div className="legend">
                    {deliveryData.map((item, index) => (
                      <div key={item.name}>
                        <span
                          style={{
                            background: COLORS[index % COLORS.length]
                          }}
                        ></span>

                        {item.name}
                        <strong>{item.value}</strong>
                      </div>
                    ))}
                  </div>

                </div>
              </div>

              {/* Currency Conversion */}
              <div className="panel currency-panel">

                <div className="currency-icon">
                  <IndianRupee size={21} />
                </div>

                <div>
                  <p>Revenue converted to USD</p>

                  <h2>
                    {summary.currency_conversion?.status === "success"
                      ? `$${summary.currency_conversion.converted_revenue}`
                      : "Unavailable"}
                  </h2>

                  <span>
                    {summary.currency_conversion?.status === "success"
                      ? `Exchange rate date: ${summary.currency_conversion.rate_date}`
                      : "Currency service is unavailable"}
                  </span>
                </div>

              </div>

            </section>

            {/* Orders Table */}
            <section className="panel orders-panel">

              <div className="panel-heading">
                <div>
                  <h3>Recent Orders</h3>
                  <p>Order details from your analytics data</p>
                </div>

                <span className="record-count">
                  {pagination?.total_records || 0} records
                </span>
              </div>

              <div className="table-wrap">

                <table>
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Order Date</th>
                      <th>Amount</th>
                      <th>Delivery Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {orders.length > 0 ? (
                      orders.map((order) => (
                        <tr key={order.order_id}>

                          <td className="order-id">
                            #{order.order_id}
                          </td>

                          <td>
                            {order.customer?.name || "Unknown"}
                          </td>

                          <td>{order.order_date}</td>

                          <td>
                            {formatCurrency(order.total_amount)}
                          </td>

                          <td>
                            <span
                              className={`status-badge ${
                                order.delivery_status?.toLowerCase() === "delayed"
                                  ? "delayed"
                                  : order.delivery_status?.toLowerCase() === "delivered"
                                  ? "delivered"
                                  : ""
                              }`}
                            >
                              {order.delivery_status}
                            </span>
                          </td>

                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="5" className="empty-row">
                          No orders found for these filters.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>

              </div>

              {/* Pagination */}
              <div className="pagination">

                <span>
                  Page {pagination?.current_page || 1} of{" "}
                  {pagination?.total_pages || 1}
                </span>

                <div>

                  <button
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    <ChevronLeft size={17} />
                    Previous
                  </button>

                  <button
                    disabled={
                      !pagination ||
                      page >= pagination.total_pages
                    }
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next
                    <ChevronRight size={17} />
                  </button>

                </div>
              </div>

            </section>

          </>
        )}

        <footer>
          OrderFlow Analytics · Built with React and Flask
        </footer>

      </main>
    </div>
  );
}

export default App;
