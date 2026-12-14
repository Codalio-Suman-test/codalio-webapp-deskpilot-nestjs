import "./styles.css";
import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import CustomerPortal from "./pages/CustomerPortal";
import Landing from "./pages/Landing";
import CustomerTickets from "./pages/CustomerTickets";
import CustomerNewTicket from "./pages/CustomerNewTicket";
import CustomerTicketDetail from "./pages/CustomerTicketDetail";
import AgentTicketQueue from "./pages/AgentTicketQueue";
import AgentTicketDetail from "./pages/AgentTicketDetail";
import AgentWorkspace from "./pages/AgentWorkspace";
import AdminOverview from "./pages/AdminOverview";
import AdminAnalytics from "./pages/AdminAnalytics";
import AdminCategories from "./pages/AdminCategories";
import AdminUsers from "./pages/AdminUsers";
import AdminSystemHealth from "./pages/AdminSystemHealth";
import ApiHealthMonitor from "./pages/ApiHealthMonitor";
import ApiEventsStream from "./pages/ApiEventsStream";
import ApiExplorer from "./pages/ApiExplorer";
import ApiTicketsEndpoint from "./pages/ApiTicketsEndpoint";

function App() {
  return (
    <BrowserRouter>

      <Routes>
        <Route element={<Layout />}>
                <Route path="/login" element={<Login />} />
      <Route path="/portal" element={<CustomerPortal />} />
      <Route path="/" element={<Landing />} />
      <Route path="/portal/tickets" element={<CustomerTickets />} />
      <Route path="/portal/tickets/new" element={<CustomerNewTicket />} />
      <Route path="/portal/tickets/:id" element={<CustomerTicketDetail />} />
      <Route path="/agent/tickets" element={<AgentTicketQueue />} />
      <Route path="/agent/tickets/:id" element={<AgentTicketDetail />} />
      <Route path="/agent" element={<AgentWorkspace />} />
      <Route path="/admin" element={<AdminOverview />} />
      <Route path="/admin/analytics" element={<AdminAnalytics />} />
      <Route path="/admin/categories" element={<AdminCategories />} />
      <Route path="/admin/users" element={<AdminUsers />} />
      <Route path="/admin/system-health" element={<AdminSystemHealth />} />
      <Route path="/api/health" element={<ApiHealthMonitor />} />
      <Route path="/api/events" element={<ApiEventsStream />} />
      <Route path="/api" element={<ApiExplorer />} />
      <Route path="/api/tickets" element={<ApiTicketsEndpoint />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
