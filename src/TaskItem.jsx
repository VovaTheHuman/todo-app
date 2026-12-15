export default function TaskItem({ task, onToggle, onEdit, onDelete }) {
  return (
    <li className={task.done ? 'task done' : 'task'}>
      <label className="check-label">
        <input type="checkbox" checked={task.done} onChange={onToggle} />
        <span className="task-title">{task.title}</span>
      </label>
      <div className="task-actions">
        <button className="edit" aria-label={'Edit ' + task.title} onClick={onEdit}>Edit</button>
        <button className="delete" aria-label={'Delete ' + task.title} onClick={onDelete}>Delete</button>
      </div>
    </li>
  )
}
