import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { TaskBoard } from '@/components/tasks/TaskBoard'
import { Task } from '@/lib/types'
import { CheckSquare, LogOut } from 'lucide-react'
import { Button } from '@/components/ui/button'

async function signOut() {
  'use server'
  const { createClient } = await import('@/lib/supabase/server')
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}

export default async function HomePage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: tasks } = await supabase
    .from('tasks')
    .select('*')
    .eq('user_id', user.id)
    .order('position', { ascending: true })

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* ヘッダー */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckSquare className="w-6 h-6 text-indigo-600" />
            <span className="text-lg font-bold text-slate-800">TaskFlow</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-500 hidden sm:block">{user.email}</span>
            <form action={signOut}>
              <Button variant="ghost" size="sm" type="submit" className="gap-1">
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">ログアウト</span>
              </Button>
            </form>
          </div>
        </div>
      </header>

      {/* メインコンテンツ */}
      <main className="max-w-3xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-800">マイタスク</h1>
          <p className="text-slate-500 text-sm mt-1">タスクを管理して生産性を上げましょう</p>
        </div>
        <TaskBoard initialTasks={(tasks as Task[]) ?? []} userId={user.id} />
      </main>
    </div>
  )
}
