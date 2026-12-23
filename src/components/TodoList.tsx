import { addTodo, deleteTodo, toggleTodo } from "@/app/actions";
import type { Todo } from "@/lib/store";

/** Per-event checklist. Plain forms + server actions, so it works without client JS. */
export default function TodoList({ eventId, todos }: { eventId: string; todos: Todo[] }) {
  const done = todos.filter((t) => t.done).length;
  return (
    <section aria-labelledby="todo-h" className="card p-5 sm:p-6">
      <div className="mb-3 flex items-baseline justify-between">
        <h2 id="todo-h" className="eyebrow text-muted">To-do</h2>
        {todos.length > 0 && <span className="text-sm tabular-nums text-muted">{done}/{todos.length} done</span>}
      </div>
      {todos.length > 0 && (
        <ul className="mb-3 flex flex-col divide-y divide-line">
          {todos.map((t) => (
            <li key={t.id} className="flex items-center gap-3 py-2">
              <form action={toggleTodo.bind(null, eventId, t.id, !t.done)}>
                <button
                  type="submit"
                  role="checkbox"
                  aria-checked={t.done}
                  aria-label={t.text}
                  className={`flex size-5 items-center justify-center rounded-md border ${t.done ? "border-accent bg-accent text-[#14110b]" : "border-line hover:border-accent"}`}
                >
                  {t.done && <svg aria-hidden width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="m3 8.5 3 3 7-7" /></svg>}
                </button>
              </form>
              <span className={`min-w-0 flex-1 break-words text-[15px] ${t.done ? "text-muted line-through" : ""}`}>{t.text}</span>
              <form action={deleteTodo.bind(null, eventId, t.id)}>
                <button type="submit" aria-label={`Delete “${t.text}”`} className="rounded-md p-1 text-muted hover:text-danger">
                  <svg aria-hidden width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="m4 4 8 8M12 4l-8 8" /></svg>
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}
      <form action={addTodo.bind(null, eventId)} className="flex gap-2">
        <label className="flex-1">
          <span className="sr-only">New to-do</span>
          <input name="text" required maxLength={200} placeholder="Add a to-do…" className="field" autoComplete="off" />
        </label>
        <button type="submit" className="btn btn-primary">Add</button>
      </form>
    </section>
  );
}
