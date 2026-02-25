'use client'

import { Task } from '@/lib/types'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Calendar, GripVertical, Pencil, Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'

const priorityConfig = {
  low:    { label: '低', class: 'bg-slate-100 text-slate-600' },
  medium: { label: '中', class: 'bg-amber-100 text-amber-700' },
  high:   { label: '高', class: 'bg-red-100 text-red-600' },
}

const statusConfig = {
  todo:        { label: 'Todo',  class: 'bg-slate-100 text-slate-600' },
  in_progress: { label: '進行中', class: 'bg-blue-100 text-blue-700' },
  done:        { label: '完了',  class: 'bg-green-100 text-green-700' },
}

interface TaskCardProps {
  task: Task
  onEdit: (task: Task) => void
  onDelete: (id: string) => void
}

export function TaskCard({ task, onEdit, onDelete }: TaskCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: task.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const isOverdue =
    task.due_date && task.status !== 'done' && new Date(task.due_date) < new Date()

  return (
    <Card
      ref={setNodeRef}
      style={style}
      className={cn(
        'group select-none',
        isDragging && 'opacity-50 shadow-lg ring-2 ring-indigo-400',
        task.status === 'done' && 'opacity-60'
      )}
    >
      <CardContent className="p-3">
        <div className="flex items-start gap-2">
          {/* ドラッグハンドル */}
          <button
            {...attributes}
            {...listeners}
            className="mt-0.5 cursor-grab text-slate-300 hover:text-slate-500 active:cursor-grabbing shrink-0"
          >
            <GripVertical className="w-4 h-4" />
          </button>

          <div className="flex-1 min-w-0">
            {/* タイトル */}
            <p className={cn(
              'font-medium text-sm text-slate-800 break-words',
              task.status === 'done' && 'line-through text-slate-400'
            )}>
              {task.title}
            </p>

            {/* 詳細 */}
            {task.description && (
              <p className="text-xs text-slate-500 mt-1 line-clamp-2">{task.description}</p>
            )}

            {/* バッジ群 */}
            <div className="flex flex-wrap gap-1 mt-2">
              <Badge className={cn('text-xs px-1.5 py-0', statusConfig[task.status].class)}>
                {statusConfig[task.status].label}
              </Badge>
              <Badge className={cn('text-xs px-1.5 py-0', priorityConfig[task.priority].class)}>
                {priorityConfig[task.priority].label}
              </Badge>
              {task.category && (
                <Badge className="text-xs px-1.5 py-0 bg-indigo-100 text-indigo-700">
                  {task.category}
                </Badge>
              )}
            </div>

            {/* 期日 */}
            {task.due_date && (
              <div className={cn(
                'flex items-center gap-1 mt-2 text-xs',
                isOverdue ? 'text-red-500' : 'text-slate-400'
              )}>
                <Calendar className="w-3 h-3" />
                <span>{new Date(task.due_date).toLocaleDateString('ja-JP')}</span>
                {isOverdue && <span className="font-medium">（期限超過）</span>}
              </div>
            )}
          </div>

          {/* アクションボタン（hover時表示） */}
          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
            <Button
              size="icon"
              variant="ghost"
              className="h-6 w-6"
              onClick={() => onEdit(task)}
            >
              <Pencil className="w-3 h-3" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="h-6 w-6 text-red-400 hover:text-red-600"
              onClick={() => onDelete(task.id)}
            >
              <Trash2 className="w-3 h-3" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
