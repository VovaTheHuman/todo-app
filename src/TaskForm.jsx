import { useRef, useState } from 'react'

export default function TaskForm({ value, onChange, onSave, onCancel }) {
  const [error, setError] = useState(false)
  const input = useRef(null)
  const editing = Boolean(onCancel)
  const fieldId = editing ? 'edit-title' : 'new-title'
  const errorId = editing ? 'edit-error' : 'add-error'

  function submit(event) {
    event.preventDefault()
    const title = value.trim()
    if (!title) {
      setError(true)
      input.current.focus()
      return
    }
    onSave(title)
    if (!editing) input.current.focus()
  }

  return (
    <form id={editing ? undefined : 'add-form'} className={editing ? 'edit-form' : 'composer'}
      onSubmit={submit} noValidate>
      <label htmlFor={fieldId}>{editing ? 'Edit task' : 'New task'}</label>
      <div className={editing ? undefined : 'form-line'}>
        <input ref={input} id={fieldId} type="text" required autoComplete="off"
          autoFocus={editing} placeholder="What needs doing?" value={value}
          aria-invalid={error} aria-describedby={errorId}
          onChange={event => {
            setError(false)
            onChange(event.target.value)
          }}
          onKeyDown={event => {
            if (event.key === 'Escape' && !event.nativeEvent.isComposing) onCancel?.()
          }} />
        {!editing && <button className="primary" type="submit">Add task</button>}
      </div>
      <p id={errorId} className="field-error" role="alert" hidden={!error}>
        {error && 'Enter a task title.'}
      </p>
      {editing && <div className="edit-actions">
        <button className="primary" type="submit">Save</button>
        <button className="cancel" type="button" onClick={onCancel}>Cancel</button>
      </div>}
    </form>
  )
}
