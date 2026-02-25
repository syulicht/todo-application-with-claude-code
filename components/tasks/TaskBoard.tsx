'use client'

import { useState, useCallback, useMemo } from 'react'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable'
import { Task, TaskFormData, Status, Priority } from '@/lib/types'
import { TaskCard } from './TaskCard'
import { TaskForm } from './TaskForm'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Plus, Search } from 'lucide-react'
import { toast } from 'sonner'
import { createClient } from '@/lib/supabase/client'

interface TaskBoardProps {
  initialTasks: Task[]
  userId: string
}

export function TaskBoard({ initialTasks, userId }: TaskBoardProps) {
  const [tasks, setTasks] = useState<Task[]>(initialTasks)
  const [formOpen, setFormOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState<Status | 'all'>('all')
  const [filterPriority, setFilterPriority] = useState<Priority | 'all'>('all')

  const supabase = createClient()

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  // フィルタ & 検索
  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      if (filterStatus !== 'all' && t.status !== filterStatus) return false
      if (filterPriority !== 'all' && t.priority !== filterPriority) return false
      if (search && !t.title.toLowerCase().includes(search.toLowerCase())) return false
      return true
    })
  }, [tasks, filterStatus, filterPriority, search])

  // タスク作成
  const handleCreate = useCallback(async (data: TaskFormData) => {
    const maxPosition = tasks.length > 0 ? Math.max(...tasks.map((t) => t.position)) + 1 : 0
    const { data: created, error } = await supabase
      .from('tasks')
      .insert({ ...data, user_id: userId, position: maxPosition })
      .select()
      .single()

    if (error) { toast.error('作成に失敗しました'); return }
    setTasks((prev) => [...prev, created])
    toast.success('タスクを作成しました')
  }, [tasks, userId, supabase])

  // タスク更新
  const handleUpdate = useCallback(async (data: TaskFormData) => {
    if (!editingTask) return
    const { data: updated, error } = await supabase
      .from('tasks')
      .update({ ...data, updated_at: new Date().toISOString() })
      .eq('id', editingTask.id)
      .select()
      .single()

    if (error) { toast.error('更新に失敗しました'); return }
    setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)))
    toast.success('タスクを更新しました')
    setEditingTask(null)
  }, [editingTask, supabase])

  // タスク削除
  const handleDelete = useCallback(async (id: string) => {
    const { error } = await supabase.from('tasks').delete().eq('id', id)
    if (error) { toast.error('削除に失敗しました'); return }
    setTasks((prev) => prev.filter((t) => t.id !== id))
    toast.success('タスクを削除しました')
  }, [supabase])

  // ドラッグ&ドロップ並び替え
  const handleDragEnd = useCallback(async (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return

    const oldIndex = tasks.findIndex((t) => t.id === active.id)
    const newIndex = tasks.findIndex((t) => t.id === over.id)
    const reordered = arrayMove(tasks, oldIndex, newIndex).map((t, i) => ({
      ...t,
      position: i,
    }))

    setTasks(reordered)

    // DBに位置を一括保存
    await Promise.all(
      reordered.map((t) =>
        supabase.from('tasks').update({ position: t.position }).eq('id', t.id)
      )
    )
  }, [tasks, supabase])

  const stats = useMemo(() => ({
    todo: tasks.filter((t) => t.status === 'todo').length,
    in_progress: tasks.filter((t) => t.status === 'in_progress').length,
    done: tasks.filter((t) => t.status === 'done').length,
  }), [tasks])

  return (
    <div className="space-y-6">
      {/* サマリーカード */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Todo', count: stats.todo, color: 'bg-slate-50 border-slate-200' },
          { label: '進行中', count: stats.in_progress, color: 'bg-blue-50 border-blue-200' },
          { label: '完了', count: stats.done, color: 'bg-green-50 border-green-200' },
        ].map(({ label, count, color }) => (
          <div key={label} className={`rounded-lg border p-4 ${color}`}>
            <p className="text-sm text-slate-500">{label}</p>
            <p className="text-2xl font-bold text-slate-800">{count}</p>
          </div>
        ))}
      </div>

      {/* 検索 & フィルタ */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            placeholder="タスクを検索..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        <Select value={filterStatus} onValueChange={(v) => setFilterStatus(v as Status | 'all')}>
          <SelectTrigger className="w-36">
            <SelectValue placeholder="ステータス" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">すべて</SelectItem>
            <SelectItem value="todo">Todo</SelectItem>
            <SelectItem value="in_progress">進行中</SelectItem>
            <SelectItem value="done">完了</SelectItem>
          </SelectContent>
        </Select>

        <Select value={filterPriority} onValueChange={(v) => setFilterPriority(v as Priority | 'all')}>
          <SelectTrigger className="w-36">
            <SelectValue placeholder="優先度" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">すべての優先度</SelectItem>
            <SelectItem value="high">高</SelectItem>
            <SelectItem value="medium">中</SelectItem>
            <SelectItem value="low">低</SelectItem>
          </SelectContent>
        </Select>

        <Button onClick={() => { setEditingTask(null); setFormOpen(true) }} className="gap-2">
          <Plus className="w-4 h-4" />
          タスクを追加
        </Button>
      </div>

      {/* タスクリスト（D&D） */}
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext
          items={filteredTasks.map((t) => t.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-2">
            {filteredTasks.length === 0 ? (
              <div className="text-center py-16 text-slate-400">
                <p className="text-lg">タスクがありません</p>
                <p className="text-sm mt-1">「タスクを追加」ボタンから作成してください</p>
              </div>
            ) : (
              filteredTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onEdit={(t) => { setEditingTask(t); setFormOpen(true) }}
                  onDelete={handleDelete}
                />
              ))
            )}
          </div>
        </SortableContext>
      </DndContext>

      {/* タスクフォームダイアログ */}
      <TaskForm
        open={formOpen}
        onClose={() => { setFormOpen(false); setEditingTask(null) }}
        onSubmit={editingTask ? handleUpdate : handleCreate}
        initialData={editingTask}
      />
    </div>
  )
}
