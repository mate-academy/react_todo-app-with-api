import type { Todo } from '../types/Todo';
import TodoItem from './TodoItem';

type Props = {
  todos: Todo[];
  onDelete: (todoId: number) => void;
  isDeleting: (todoId: number) => boolean;
  isUpdating: (todoId: number) => boolean;
  onToggle: (todoId: number) => void;
  onEdit?: (todoId: number, title: string) => Promise<void>;
  tempTodo: Todo | null;
};

export default function TodoList({
  todos,
  onDelete,
  isDeleting,
  isUpdating,
  onToggle,
  onEdit,
  tempTodo,
}: Props) {
  return (
    <section className="todoapp__main" data-cy="TodoList">
      {todos.map(todo => (
        <TodoItem
          todo={todo}
          key={todo.id}
          isLoading={isDeleting(todo.id) || isUpdating(todo.id)}
          onDelete={onDelete}
          onToggle={onToggle}
          onEdit={onEdit}
        />
      ))}

      {tempTodo && <TodoItem todo={tempTodo} isLoading={true} />}
    </section>
  );
}
