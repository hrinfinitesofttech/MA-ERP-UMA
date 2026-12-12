import { apiClient } from '../api/client';

/** Everything the native screens read. Same endpoints and rules as the web ERP. */
export const shellApi = {
  me: () => apiClient.get('/auth/me/').then((r) => r.data),
  myDashboard: () => apiClient.get('/hr/employee-dashboard/').then((r) => r.data),
  projectsSummary: () => apiClient.get('/projects/dashboard-summary/').then((r) => r.data),
  approvals: () => apiClient.get('/approvals-inbox/').then((r) => r.data as { is_approver?: boolean; items: any[] }),
  decide: (path: string, body: object) => apiClient.post(path, body).then((r) => r.data),
  notifications: () =>
    apiClient.get('/notifications/').then((r) => {
      const d = r.data;
      return (Array.isArray(d) ? d : d?.results || []) as any[];
    }),
  markRead: (id: string) => apiClient.post(`/notifications/${id}/mark-read/`),
  markAllRead: () => apiClient.post('/notifications/mark-all-read/'),
};

/** A readable message from any failed request. */
export function errorText(e: any): string {
  if (!e?.response) return 'No connection to the server. Check the internet and try again.';
  const d = e.response.data;
  if (typeof d === 'string') return d.slice(0, 200);
  return String(d?.detail || d?.error || d?.message || d?.non_field_errors?.[0] || 'Something went wrong.');
}
