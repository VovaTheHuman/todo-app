import { flushSync } from 'react-dom'
import { useRef, useState } from 'react'
import TaskForm from './TaskForm'
import TaskItem from './TaskItem'
import { loadTasks, saveTasks } from './storage'

const filters = {
  all: ['All', 'No tasks yet', 'Add a task above to get started.'],
  active: ['Active', 'No active tasks', 'Add a task or reopen one from Completed.'],
  completed: ['Completed', 'No completed tasks', 'Check off a task and it will appear here.'],
}
const editNotice = 'Save or cancel your current edit before editing another task.'

export default function App() {
  const [stored, setStored] = useState(loadTasks)
  const [saved, setSaved] = useState(stored !== null)
  const [title, setTitle] = useState('')
  const [filter, setFilter] = useState('all')
  const [draft, setDraft] = useState(null)
  const [notice, setNotice] = useState(false)
  const [message, setMessage] = useState('')
  const selectedFilter = useRef(null)
  const returnButton = useRef(null)
  const list = useRef(null)
  const tasks = stored ?? []
  const completed = tasks.filter(task => task.done).length
  const visible = tasks.filter(task => filter === 'all' || task.done === (filter === 'completed'))

  function commit(next, announcement) {
    setStored(next)
    setSaved(stored !== null && saveTasks(next))
    setMessage(announcement)
  }

  function add(text) {
    const task = { id: crypto.randomUUID(), title: text, done: false }
    commit([...tasks, task], filter === 'completed' ? 'Task added. Find it under Active.' : 'Task added.')
    setTitle('')
  }

  function update(task, changes, announcement) {
    commit(tasks.map(item => item.id === task.id ? { ...item, ...changes } : item), announcement)
  }

  function startEdit(task) {
    if (!draft) {
      setDraft(task)
      return
    }
    flushSync(() => setNotice(true))
    setMessage(editNotice)
    const target = list.current.querySelector('#edit-title') ?? returnButton.current
    target.focus()
  }

  function finishEdit(index) {
    flushSync(() => {
      setDraft(null)
      setNotice(false)
    })
    list.current.children[index]?.querySelector('.edit')?.focus()
  }

  return (
    <main>
      <header className="overview">
        <h1>To Do</h1>
        <div className="progress">
          <div className="progress-text">
            <span id="remaining">{tasks.length - completed} remaining</span>
            <span>{completed} of {tasks.length} done</span>
          </div>
          <progress aria-label="Task completion" value={completed} max={tasks.length || 1} />
        </div>
      </header>
      <div className="card">
        <TaskForm value={title} onChange={setTitle} onSave={add} />
        <section className="list-panel" aria-labelledby="tasks-heading">
          <header className="list-header">
            <h2 id="tasks-heading">Tasks</h2>
            <div className="filters" role="group" aria-label="Filter tasks">
              {Object.entries(filters).map(([key, [label]]) => (
                <button key={key} data-filter={key} aria-pressed={filter === key}
                  ref={filter === key ? selectedFilter : null}
                  onClick={() => setFilter(key)}>{label}</button>
              ))}
            </div>
          </header>
          <div id="edit-notice" className="edit-notice" hidden={!notice}>
            <p>{editNotice}</p>
            <button ref={returnButton} id="return-to-edit" onClick={() => {
              flushSync(() => setFilter('all'))
              list.current.querySelector('#edit-title')?.focus()
            }}>Return to edit</button>
          </div>
          <ul id="tasks" ref={list} aria-label="Tasks">
            {visible.map((task, index) => draft?.id === task.id ? (
              <li key={task.id} className="task">
                <TaskForm value={draft.title} onChange={text => setDraft({ ...draft, title: text })}
                  onCancel={() => finishEdit(index)}
                  onSave={text => {
                    update(task, { title: text }, 'Task updated.')
                    finishEdit(index)
                  }} />
              </li>
            ) : (
              <TaskItem key={task.id} task={task} onEdit={() => startEdit(task)}
                onToggle={() => {
                  update(task, { done: !task.done }, task.done ? 'Task reopened.' : 'Task completed.')
                  if (filter !== 'all') selectedFilter.current.focus()
                }}
                onDelete={() => {
                  commit(tasks.filter(item => item.id !== task.id), 'Task deleted.')
                  selectedFilter.current.focus()
                }} />
            ))}
          </ul>
          {!visible.length && <div className="empty">
            <strong id="empty-title">{filters[filter][1]}</strong>
            <p>{filters[filter][2]}</p>
          </div>}
        </section>
      </div>
      <p id="storage-info" className={saved ? 'storage-info' : 'storage-info warning'} role="status">
        {saved ? 'Tasks are saved in this browser.' : 'Saving is unavailable. Changes may be lost on reload.'}
      </p>
      <p id="announcement" className="sr-only" role="status">{message}</p>
    </main>
  )
}
