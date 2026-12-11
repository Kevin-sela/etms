/**
 * Driver web app (A1 registered driver, A2 unregistered driver). Responsive: sidebar on desktop,
 * top bar + bottom tabs on phones. Same design system as the admin console (docs/DESIGN.md).
 * Routes (spec: docs/SCREENS.md §Driver):
 *   /sign-in A-01 · /sign-in/code A-02 · /sign-up A-03 · /sign-up/vehicle WF-01 · /sign-up/review WF-01b
 *   / WF-02 Home · /crossings A-04 · /receipts A-04 (tolls) · /receipts/:id WF-03
 *   /top-up WF-02a · /top-up/done WF-02b · /account A-05 · /notice/:caseId A-06 (public, no account)
 * All screens run on mock data in ./mocks.ts until the API is wired (TODO(api) in each page).
 */
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Shell } from './layout/Shell.tsx';
import { SignUpProvider } from './signup.tsx';
import { Account } from './pages/Account.tsx';
import { Crossings } from './pages/Crossings.tsx';
import { Home } from './pages/Home.tsx';
import { Notice } from './pages/Notice.tsx';
import { Receipt } from './pages/Receipt.tsx';
import { SignIn } from './pages/SignIn.tsx';
import { SignUpAccount, SignUpReview, SignUpVehicle } from './pages/SignUp.tsx';
import { TopUp } from './pages/TopUp.tsx';
import { TopUpDone } from './pages/TopUpDone.tsx';
import { VerifyCode } from './pages/VerifyCode.tsx';

export function App() {
  return (
    <BrowserRouter>
      <SignUpProvider>
        <Routes>
          <Route path="/sign-in" element={<SignIn />} />
          <Route path="/sign-in/code" element={<VerifyCode />} />
          <Route path="/sign-up" element={<SignUpAccount />} />
          <Route path="/sign-up/vehicle" element={<SignUpVehicle />} />
          <Route path="/sign-up/review" element={<SignUpReview />} />
          <Route path="/notice/:caseId" element={<Notice />} />
          <Route path="/notice" element={<Navigate to="/notice/EX-2026-00931" replace />} />
          <Route element={<Shell />}>
            <Route index element={<Home />} />
            <Route path="crossings" element={<Crossings title="Crossings" />} />
            <Route path="receipts" element={<Crossings title="Receipts" initial="TOLLS" />} />
            <Route path="receipts/:id" element={<Receipt />} />
            <Route path="top-up" element={<TopUp />} />
            <Route path="top-up/done" element={<TopUpDone />} />
            <Route path="account" element={<Account />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </SignUpProvider>
    </BrowserRouter>
  );
}
