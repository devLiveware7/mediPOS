import { useState } from "react";
import {
  Activity, LayoutDashboard, Pill, Tags, Package, ShoppingCart,
  Receipt, Truck, ChartNoAxesCombined, Users, Settings, Search,
  Bell, Menu, TrendingUp, TrendingDown, AlertTriangle, CalendarDays,
  IndianRupee, ClipboardList, RotateCcw, ShieldCheck, X
} from "lucide-react";
import {
  BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from "recharts";
import "./App.css";
import Inventory from "./pages/inventory/Inventory";
import Expiry from "./pages/inventory/Expiry";
import Categories from "./pages/medicines/Categories";
import Medicines from "./pages/medicines/Medicines";
import POS from "./pages/pos/POS";

const navigation = [
  { title: "Dashboard", icon: LayoutDashboard },
  { title: "Point of Sale", icon: ShoppingCart },
  { title: "Medicines", icon: Pill },
  { title: "Categories", icon: Tags },
  { title: "Inventory", icon: Package },
  { title: "Expiry Management", icon: AlertTriangle },
  { title: "Purchases", icon: Receipt },
  { title: "Suppliers", icon: Truck },
  { title: "Sales", icon: IndianRupee },
  { title: "Sales Returns", icon: RotateCcw },
  { title: "Reports", icon: ChartNoAxesCombined },
  { title: "Customers", icon: Users },
  { title: "Users & Roles", icon: ShieldCheck },
  { title: "Expenses", icon: ClipboardList },
  { title: "Settings", icon: Settings },
];

const salesData = [
  { day: "Mon", sales: 12500 },
  { day: "Tue", sales: 18000 },
  { day: "Wed", sales: 14500 },
  { day: "Thu", sales: 22000 },
  { day: "Fri", sales: 19000 },
  { day: "Sat", sales: 28000 },
  { day: "Sun", sales: 24000 },
];

const medicines = [
  { name: "Panadol 500mg", batch: "PAN-2026-01", stock: 12, expiry: "Dec 2026", status: "Low Stock" },
  { name: "Augmentin 625mg", batch: "AUG-2026-02", stock: 8, expiry: "Jan 2027", status: "Low Stock" },
  { name: "Brufen 400mg", batch: "BRU-2026-03", stock: 5, expiry: "Feb 2027", status: "Critical" },
];

const transactions = [
  { id: "INV-1001", customer: "Walk-in Customer", amount: 2450, time: "10:32 AM" },
  { id: "INV-1002", customer: "Ahmed Khan", amount: 1800, time: "11:15 AM" },
  { id: "INV-1003", customer: "Walk-in Customer", amount: 3250, time: "12:05 PM" },
  { id: "INV-1004", customer: "Ali Medical", amount: 950, time: "01:20 PM" },
];

const formatPKR = (amount: number) =>
  "Rs. " + amount.toLocaleString("en-PK");

function Sidebar({ active, onNavigate, mobileOpen, onClose }: any) {
  return (
    <>
      {mobileOpen && <div className="sidebar-overlay" onClick={onClose} />}
      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon"><Activity size={25} /></div>
          <div>
            <h2>MediPOS</h2>
            <span>PHARMACY MANAGEMENT</span>
          </div>
          <button className="close-sidebar" onClick={onClose}><X size={20}/></button>
        </div>

        <div className="menu-label">MAIN MENU</div>

        <nav className="sidebar-nav">
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.title}
                onClick={() => { onNavigate(item.title); onClose(); }}
                className={`nav-item ${active === item.title ? "active" : ""}`}
              >
                <Icon size={19} />
                <span>{item.title}</span>
                {item.title === "Inventory" && <span className="nav-count">3</span>}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="store-card">
            <div className="store-avatar">M</div>
            <div>
              <strong>Medical Store</strong>
              <small>Administrator</small>
            </div>
          </div>
          <small className="version">MediPOS Desktop v1.0.0</small>
        </div>
      </aside>
    </>
  );
}

function Header({ title, onMenu }: any) {
  return (
    <header className="header">
      <div className="header-left">
        <button className="icon-button menu-toggle" onClick={onMenu}>
          <Menu size={21}/>
        </button>
        <div>
          <h3>{title}</h3>
          <p>Medical Store Management System</p>
        </div>
      </div>

      <div className="header-actions">
        <div className="search-box">
          <Search size={17}/>
          <input placeholder="Search medicines, sales..." />
        </div>
        <button className="icon-button notification">
          <Bell size={20}/><i/>
        </button>
        <div className="profile">
          <div className="profile-avatar">AD</div>
          <div>
            <strong>Admin</strong>
            <small>Administrator</small>
          </div>
        </div>
      </div>
    </header>
  );
}

function StatCard({ title, value, change, positive, icon: Icon, color }: any) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{title}</span>
        <div className={`stat-icon ${color}`}><Icon size={20}/></div>
      </div>
      <h2>{value}</h2>
      <div className="stat-footer">
        <span className={positive ? "positive" : "negative"}>
          {positive ? <TrendingUp size={14}/> : <TrendingDown size={14}/>}
          {change}
        </span>
        <span>vs last month</span>
      </div>
    </div>
  );
}

function Dashboard() {
  return (
    <main className="dashboard">
      <div className="page-heading">
        <div>
          <h1>Store Overview</h1>
          <p>Monitor your pharmacy performance and inventory.</p>
        </div>
        <button className="date-button">
          <CalendarDays size={17}/> Today's Overview
        </button>
      </div>

      <section className="stats-grid">
        <StatCard title="Today's Sales" value="Rs. 48,250" change="+12.5%" positive icon={IndianRupee} color="blue"/>
        <StatCard title="Today's Profit" value="Rs. 12,840" change="+8.2%" positive icon={TrendingUp} color="green"/>
        <StatCard title="Total Medicines" value="1,248" change="+24 new" positive icon={Pill} color="purple"/>
        <StatCard title="Low Stock Items" value="18" change="5 critical" positive={false} icon={AlertTriangle} color="orange"/>
      </section>

      <section className="content-grid">
        <div className="panel sales-panel">
          <div className="panel-heading">
            <div><h3>Sales Overview</h3><p>Your weekly sales performance</p></div>
            <select defaultValue="week">
              <option value="week">This Week</option>
              <option value="month">This Month</option>
            </select>
          </div>
          <div className="chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salesData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f5"/>
                <XAxis dataKey="day" axisLine={false} tickLine={false}/>
                <Tooltip formatter={(value: any) => [formatPKR(Number(value)), "Sales"]}/>
                <Bar dataKey="sales" fill="#2563eb" radius={[6,6,0,0]} barSize={30}/>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="panel alerts-panel">
          <div className="panel-heading">
            <div><h3>Expiry Alerts</h3><p>Medicines nearing expiry</p></div>
            <span className="alert-badge">6 Alerts</span>
          </div>
          {[
            ["Disprin 300mg", "15 days left"],
            ["Calpol Syrup", "28 days left"],
            ["Vitamin C 500mg", "45 days left"]
          ].map(([name, days]) => (
            <div className="expiry-item" key={name}>
              <div className="expiry-icon"><AlertTriangle size={18}/></div>
              <div><strong>{name}</strong><small>{days}</small></div>
            </div>
          ))}
          <button className="view-all">View all expiry alerts →</button>
        </div>
      </section>

      <section className="content-grid bottom-grid">
        <div className="panel">
          <div className="panel-heading">
            <div><h3>Low Stock Medicines</h3><p>Items requiring restocking</p></div>
            <button className="text-button">View Inventory →</button>
          </div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>MEDICINE</th><th>BATCH</th><th>STOCK</th><th>EXPIRY</th><th>STATUS</th></tr></thead>
              <tbody>
                {medicines.map(item => (
                  <tr key={item.batch}>
                    <td><strong>{item.name}</strong></td>
                    <td>{item.batch}</td>
                    <td><strong>{item.stock}</strong></td>
                    <td>{item.expiry}</td>
                    <td><span className={`status ${item.status === "Critical" ? "critical" : "low"}`}>{item.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="panel">
          <div className="panel-heading">
            <div><h3>Recent Sales</h3><p>Latest transactions</p></div>
            <button className="text-button">View all →</button>
          </div>
          <div className="transactions">
            {transactions.map(item => (
              <div className="transaction" key={item.id}>
                <div className="transaction-icon"><Receipt size={17}/></div>
                <div className="transaction-info">
                  <strong>{item.customer}</strong>
                  <small>{item.id} · {item.time}</small>
                </div>
                <div className="transaction-amount">
                  <strong>{formatPKR(item.amount)}</strong>
                  <small className="paid">Paid</small>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="footer">
        © 2026 MediPOS · Medical Store Management System
        <span>Currency: PKR</span>
      </footer>
    </main>
  );
}

function Placeholder({ title }: { title: string }) {
  const item = navigation.find(n => n.title === title);
  const Icon = item?.icon ?? Package;

  return (
    <main className="placeholder-page">
      <div className="placeholder-icon"><Icon size={34}/></div>
      <h1>{title}</h1>
      <p>This module will be implemented in the next development steps.</p>
      <span>MediPOS Management System</span>
    </main>
  );
}

export default function App() {
  const [active, setActive] = useState("Dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="app-shell">
      <Sidebar active={active} onNavigate={setActive} mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)}/>
      <div className="main-area">
        <Header title={active} onMenu={() => setMobileOpen(true)}/>
        {active === "Dashboard" ? <Dashboard/> : active === "Point of Sale" ? <POS/> : active === "Medicines" ? <Medicines/> : active === "Categories" ? <Categories/> : active === "Inventory" ? <Inventory/> : active === "Expiry Management" ? <Expiry/> : <Placeholder title={active}/> }
      </div>
    </div>
  );
}
