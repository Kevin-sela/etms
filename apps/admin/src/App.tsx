/**
 * Admin console (A4). Routes (spec: docs/SCREENS.md §Admin):
 *   /sign-in A-07 · / Overview · /lanes WF-07 · /lanes/:laneId WF-07a · /exceptions A-09
 *   /reports WF-08 · /accounts WF-09 · /accounts/drivers · /accounts/staff A-10 · /audit A-11
 * All screens run on mock data in ./mocks.ts until the API is wired (TODO(api) in each page).
 */
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Shell } from './layout/Shell.tsx';
import { AuditLog } from './pages/AuditLog.tsx';
import { Exceptions } from './pages/Exceptions.tsx';
import { LaneDetail } from './pages/LaneDetail.tsx';
import { LaneMonitor } from './pages/LaneMonitor.tsx';
import { Overview } from './pages/Overview.tsx';
import { Reports } from './pages/Reports.tsx';
import { SignIn } from './pages/SignIn.tsx';
import { DriverAccounts } from './pages/accounts/DriverAccounts.tsx';
import { StaffAccounts } from './pages/accounts/StaffAccounts.tsx';
import { Tariffs } from './pages/accounts/Tariffs.tsx';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/sign-in" element={<SignIn />} />
        <Route element={<Shell />}>
          <Route index element={<Overview />} />
          <Route path="lanes" element={<LaneMonitor />} />
          <Route path="lanes/:laneId" element={<LaneDetail />} />
          <Route path="exceptions" element={<Exceptions />} />
          <Route path="reports" element={<Reports />} />
          <Route path="accounts" element={<Tariffs />} />
          <Route path="accounts/drivers" element={<DriverAccounts />} />
          <Route path="accounts/staff" element={<StaffAccounts />} />
          <Route path="audit" element={<AuditLog />} />
          <Route path="tariffs" element={<Navigate to="/accounts" replace />} />
          <Route path="staff" element={<Navigate to="/accounts/staff" replace />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
