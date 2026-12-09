import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../api/client'
import Icon from '../../components/Icon'
import { showToast } from '../../components/Interactions'
import { EmptyState, ErrorState, Loading } from '../../components/States'
import { AdminHeader, StatusBadge } from '../../components/admin/ui'
import { useApi } from '../../hooks/useApi'
import { TYPE_META, eventRange, formatDate } from '../../lib/format'

/** Every starred blog, event and meetup: what “From our journey” on the home page shows. */
export default function StarredAdmin() {
  const res = useApi('/api/admin/starred')
  const [busy, setBusy] = useState(null)

  const unstar = async (item) => {
    setBusy(item.id)
    try {
      await api.post(`/api/admin/content/${item.type}/${item.id}/star`, { starred: false })
      // Unstarred items leave this list (and the home page) straight away.
      res.setData(res.data.filter((i) => i.id !== item.id))
      showToast(`Removed “${item.title}” from the home page.`)
    } catch (err) {
      showToast(err.message)
    } finally {
      setBusy(null)
    }
  }

  return (
    <>
      <AdminHeader eyebrow="Content" title="Starred" />
      <div className="admin-body">
        <p className="sub">
          Starred items appear in “From our journey” on the home page, newest first. Drafts and archived items stay
          hidden there until they are published. Star more from the Meetups, Events or Blogs lists.
        </p>

        {res.loading ? <Loading /> : res.error ? <ErrorState error={res.error} onRetry={res.reload} /> : res.data.length === 0 ? (
          <EmptyState title="Nothing is starred yet" glyph="★">
            <p>Use the ★ button in the Meetups, Events or Blogs lists to show an item on the home page.</p>
          </EmptyState>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">Title</th>
                  <th scope="col">Type</th>
                  <th scope="col">Status</th>
                  <th scope="col">When</th>
                  <th scope="col" className="actions-col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {res.data.map((item) => (
                  <tr key={item.id}>
                    <td className="title-cell">
                      <Link to={`/admin/content/${item.type}/${item.id}`}>{item.title}</Link>
                      {item.status !== 'published' && <div className="sub">Not on the home page until published</div>}
                    </td>
                    <td>{TYPE_META[item.type]?.label}</td>
                    <td><StatusBadge status={item.status} /></td>
                    <td className="sub">{item.event ? eventRange(item.event) : formatDate(item.published_at) || '—'}</td>
                    <td>
                      <div className="row-actions">
                        <Link className="btn btn-outline btn-sm" to={`/admin/content/${item.type}/${item.id}`} aria-label={`Edit “${item.title}”`} title="Edit"><Icon name="edit" /></Link>
                        <button type="button" className="btn btn-ghost btn-sm star-toggle is-starred" disabled={busy === item.id}
                          onClick={() => unstar(item)} aria-label={`Unstar “${item.title}”`} title="Unstar: remove from the home page">
                          <Icon name="star" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  )
}
