const key = 'todo.standalone.tasks.v1'

export function loadTasks() {
  try {
    const tasks = JSON.parse(localStorage.getItem(key) ?? '[]')
    const ids = new Set()
    for (const task of tasks) {
      if (typeof task.id !== 'string' || ids.has(task.id) ||
          typeof task.title !== 'string' || !task.title.trim() ||
          typeof task.done !== 'boolean') return null
      ids.add(task.id)
    }
    return Array.isArray(tasks) ? tasks : null
  } catch {
    return null
  }
}

export function saveTasks(tasks) {
  try {
    localStorage.setItem(key, JSON.stringify(tasks))
    return true
  } catch {
    return false
  }
}
