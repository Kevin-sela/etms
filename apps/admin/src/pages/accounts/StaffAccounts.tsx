/**
 * A-10 Staff accounts and roles (tab of "Tariffs and accounts"). UC-18 · ACCESS.
 * Design: designs/v2/Staff accounts & roles (UC-18).png
 * The permission matrix mirrors docs/ACCESS.md §2 — change both together.
 * TODO(api): GET /admin/staff · PATCH /admin/staff/:id · invite endpoint (propose in BACKEND.md).
 */
import { StatusPill, InviteIcon, Tick } from '@etms/web-ui';
import { PageHeader } from '../../layout/Shell.tsx';
import { permissionMatrix, staff } from '../../mocks.ts';
import { AccountsTabs } from './AccountsTabs.tsx';

export function StaffAccounts() {
  return (
    <>
      <PageHeader
        crumb={<span>Tariffs & accounts · UC-18</span>}
        title="Staff accounts and roles"
        actions={
          <button type="button" className="btn btn--primary">
            <InviteIcon size={18} /> Invite staff
          </button>
        }
      />
      <AccountsTabs />
      <section className="card" aria-label="Staff" style={{ overflow: 'hidden' }}>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Role</th>
                <th scope="col">Lane</th>
                <th scope="col">2-step</th>
                <th scope="col">Status</th>
                <th scope="col" className="r">
                  Edit
                </th>
              </tr>
            </thead>
            <tbody>
              {staff.map((s) => (
                <tr key={s.name}>
                  <td>
                    <strong style={{ display: 'block' }}>{s.name}</strong>
                    <span className="muted">{s.sub}</span>
                  </td>
                  <td>{s.role}</td>
                  <td className={s.lane === 'All' || s.lane === '—' ? 'muted' : undefined}>{s.lane}</td>
                  <td>
                    {s.twoStep === 'On' ? (
                      <span className="text-ok" style={{ fontWeight: 600 }}>
                        ✓ On
                      </span>
                    ) : (
                      <span className="muted">{s.twoStep}</span>
                    )}
                  </td>
                  <td>
                    <StatusPill status={s.status} icon={false} className="pill--plain">
                      {s.word}
                    </StatusPill>
                  </td>
                  <td className="r">
                    <button type="button" className="btn btn--link" aria-label={`Edit ${s.name}`}>
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <h2 className="card-title" style={{ fontSize: 22 }}>
        What each role can do
      </h2>
      <section className="card" aria-label="Permissions by role" style={{ overflow: 'hidden' }}>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Permission</th>
                <th scope="col" className="c">
                  Attendant
                </th>
                <th scope="col" className="c">
                  Finance / audit
                </th>
                <th scope="col" className="c">
                  Administrator
                </th>
              </tr>
            </thead>
            <tbody>
              {permissionMatrix.map((p) => (
                <tr key={p.perm}>
                  <td>{p.perm}</td>
                  <td className="c">
                    <Tick on={p.attendant} label="Attendant" />
                  </td>
                  <td className="c">
                    <Tick on={p.finance} label="Finance / audit" />
                  </td>
                  <td className="c">
                    <Tick on={p.admin} label="Administrator" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
