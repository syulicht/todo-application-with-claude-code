export type Priority = 'low' | 'medium' | 'high'
export type Status = 'todo' | 'in_progress' | 'done'

export interface Task {
  id: string
  user_id: string
  title: string
  description: string | null
  status: Status
  priority: Priority
  category: string | null
  due_date: string | null
  position: number
  created_at: string
  updated_at: string
}

export interface TaskFormData {
  title: string
  description: string
  status: Status
  priority: Priority
  category: string
  due_date: string
}
