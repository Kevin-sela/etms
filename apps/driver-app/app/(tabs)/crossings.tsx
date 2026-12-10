/**
 * A-04 Crossings & receipts history. UC-03, UC-10. Design: designs/v2/Crossings & receipts history.png
 * TODO(api): GET /me/crossings?month=&type= (cursor pagination).
 */
import { CrossingsList } from '../../src/ui/CrossingsList';

export default function Crossings() {
  return <CrossingsList title="Crossings" />;
}
