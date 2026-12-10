/** Receipts tab — the crossings list filtered to tolls; each row opens WF-03. UC-10. */
import { CrossingsList } from '../../src/ui/CrossingsList';

export default function Receipts() {
  return <CrossingsList title="Receipts" initial="TOLLS" />;
}
