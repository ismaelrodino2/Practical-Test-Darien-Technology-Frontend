// Admin dashboard page - Server Component

import AdminDashboardClient from './AdminDashboardClient';

// Server-side API key (not exposed to client bundle)
const API_KEY = process.env.API_KEY || '';

export default function AdminDashboardPage() {
  return <AdminDashboardClient wsApiKey={API_KEY} />;
}
