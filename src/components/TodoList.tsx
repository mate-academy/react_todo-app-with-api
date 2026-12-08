import type { Todo } from '../types/Todo';
import TodoItem from './TodoItem';

type Props = {
  todos: Todo[];
  isEdited: boolean;
  onDelete: (todoId: number) => void;
  isDeleting: (todoId: number) => boolean;
  isUpdating: (todoId: number) => boolean;
  onToggle: (todoId: number) => void;
  onEdit?: (todoId: number, title: string) => void;
  onEditReset: () => void;
  tempTodo: Todo | null;
};

export default function TodoList({
  todos,
  isEdited,
  onDelete,
  isDeleting,
  isUpdating,
  onToggle,
  onEdit,
  onEditReset,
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
          isEdited={isEdited}
          onEditReset={onEditReset}
        />
      ))}

      {tempTodo && <TodoItem todo={tempTodo} isLoading={true} />}
    </section>
  );
}
