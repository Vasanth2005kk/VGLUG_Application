import { useEffect, useState } from 'react'
import { api } from '../../api/client'
import Icon from '../../components/Icon'
import { showToast } from '../../components/Interactions'
import { ErrorState, Loading } from '../../components/States'
import { MediaField } from '../../components/admin/MediaPicker'
import { AdminHeader, Checkbox, FormNotice, TextField, useUnsavedChanges } from '../../components/admin/ui'

let keySeq = 0
const toForm = (list) => list.map((s) => ({ ...s, _key: `s${keySeq++}` }))
const payload = (list) => ({
  sponsors: list.map((s) => ({
    name: s.name, url: s.url, description: s.description, logo_media_id: s.logo?.id ?? null, is_visible: s.is_visible,
  })),
})

function move(list, i, dir) {
  const next = [...list]
  const j = i + dir
  if (j < 0 || j >= next.length) return list
  ;[next[i], next[j]] = [next[j], next[i]]
  return next
}

/** CSR sponsors shown on the home page, in this order. Saved together with one button. */
export default function SponsorsAdmin() {
  const [load, setLoad] = useState({ loading: true })
  const [list, setList] = useState(null)
  const [saved, setSaved] = useState('')
  const [busy, setBusy] = useState(false)
  const [errors, setErrors] = useState({})
  const [notice, setNotice] = useState({})

  const accept = (data) => {
    setList(toForm(data))
    setSaved(JSON.stringify(payload(data)))
  }

  useEffect(() => {
    api.get('/api/admin/sponsors').then((r) => { accept(r.data); setLoad({}) }).catch((error) => setLoad({ error }))
  }, [])

  const dirty = list && JSON.stringify(payload(list)) !== saved
  useUnsavedChanges(Boolean(dirty) && !busy)

  const header = <AdminHeader eyebrow="Content" title="Sponsors" />
  if (load.loading) return <>{header}<div className="admin-body"><Loading /></div></>
  if (load.error) return <>{header}<div className="admin-body"><ErrorState error={load.error} /></div></>

  const update = (i, patch) => setList((l) => l.map((s, j) => (j === i ? { ...s, ...patch } : s)))
  const add = () => setList((l) => [...l, { _key: `s${keySeq++}`, name: '', url: '', description: '', logo: null, is_visible: true }])

  const save = async (e) => {
    e.preventDefault()
    setBusy(true)
    setNotice({})
    try {
      const res = await api.put('/api/admin/sponsors', payload(list))
      accept(res.data)
      setErrors({})
      setNotice({ success: 'Sponsors saved. Changes are live on the home page.' })
      showToast('Sponsors saved.')
    } catch (err) {
      setErrors(err.fields || {})
      setNotice({ error: err })
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <AdminHeader eyebrow="Content" title="Sponsors" actions={
        <button type="button" className="btn" onClick={add}><Icon name="plus" /> Add sponsor</button>
      } />
      <form className="admin-body" onSubmit={save} noValidate>
        <FormNotice error={notice.error} success={notice.success} />
        <p className="muted">
          Shown in “CSR Sponsors” on the home page, in this order. The section is hidden while no sponsor is visible.
        </p>
        {list.length === 0 && (
          <div className="panel"><div className="panel-body">
            <p className="muted">No sponsors yet.</p>
            <button type="button" className="btn btn-outline btn-sm" onClick={add}><Icon name="plus" /> Add the first sponsor</button>
          </div></div>
        )}
        {list.map((s, i) => (
          <div className="panel" key={s._key}>
            <div className="panel-head">
              <h2>{s.name.trim() || `Sponsor ${i + 1}`}{!s.is_visible && <span className="muted"> · hidden</span>}</h2>
              <div className="row-actions">
                <button type="button" className="btn btn-ghost btn-sm btn-icon" aria-label="Move up" disabled={i === 0} onClick={() => setList(move(list, i, -1))}><Icon name="up" /></button>
                <button type="button" className="btn btn-ghost btn-sm btn-icon" aria-label="Move down" disabled={i === list.length - 1} onClick={() => setList(move(list, i, 1))}><Icon name="down" /></button>
                <button type="button" className="btn btn-ghost btn-sm btn-icon" aria-label={`Remove ${s.name || 'this sponsor'}`} onClick={() => setList(list.filter((_, j) => j !== i))}><Icon name="trash" /></button>
              </div>
            </div>
            <div className="panel-body form-grid two">
              <MediaField label="Logo" media={s.logo} onChange={(m) => update(i, { logo: m })} category="sponsors"
                error={errors[`sponsors.${i}.logo_media_id`]} hint="A logo on a transparent or white background works best." />
              <div>
                <TextField label="Name" required value={s.name} onChange={(v) => update(i, { name: v })} maxLength={120} error={errors[`sponsors.${i}.name`]} />
                <TextField label="Website (optional)" type="url" placeholder="https://" value={s.url} onChange={(v) => update(i, { url: v })} maxLength={500} error={errors[`sponsors.${i}.url`]} />
                <TextField label="Short note (optional)" value={s.description} onChange={(v) => update(i, { description: v })} maxLength={300}
                  hint="e.g. what they support: “Free Tech Training 2025”." />
                <Checkbox label="Show on the home page" checked={s.is_visible} onChange={(v) => update(i, { is_visible: v })} />
              </div>
            </div>
          </div>
        ))}
        <div className="save-bar">
          <span className={`status${dirty ? ' dirty' : ''}`}>{busy ? 'Saving…' : dirty ? '● Unsaved changes' : 'All changes saved'}</span>
          <div className="buttons"><button className="btn" type="submit" disabled={busy || !dirty}>Save sponsors</button></div>
        </div>
      </form>
    </>
  )
}
