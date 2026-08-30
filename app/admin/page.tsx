import AdminDashboardClient from './AdminDashboardClient';

// API key is read on the server and passed to the client for WebSocket authentication.
// In this exercise setup, it is intentionally kept simple for real-time dashboard access.
const API_KEY = process.env.API_KEY || '';

export default function AdminDashboardPage() {
  return <AdminDashboardClient wsApiKey={API_KEY} />;
}
