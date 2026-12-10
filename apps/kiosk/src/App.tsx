/**
 * Lane kiosk (A3). Routes:
 *   /            → A-08 Shift start (badge + PIN + lane checks)
 *   /lane        → WF-04 Lane kiosk (manual payment)
 *   /lane/exception → WF-04 with WF-05 Exception alert open
 *   /lane/override  → WF-04 with WF-06 Gate override open
 * Screens run on mock data in ./mocks.ts. Spec: docs/SCREENS.md §Kiosk.
 */
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary, OfflineBanner } from '@etms/web-ui';
import { Lane } from './screens/Lane.tsx';
import { ShiftStart } from './screens/ShiftStart.tsx';

export function App() {
  return (
    <BrowserRouter>
      {/* Lane keeps working offline (cached tariffs, queued events); the attendant must see that it is offline. */}
      <OfflineBanner lastUpdated="10:41" />
      <ErrorBoundary>
        <Routes>
          <Route path="/" element={<ShiftStart />} />
          <Route path="/lane" element={<Lane />} />
          <Route path="/lane/exception" element={<Lane initialDialog="exception" />} />
          <Route path="/lane/override" element={<Lane initialDialog="override" />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </ErrorBoundary>
    </BrowserRouter>
  );
}
