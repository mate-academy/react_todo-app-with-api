/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable jsx-a11y/control-has-associated-label */
import { Todo as TodoType } from '../types/Todo';
import { Todo } from './Todo';

type Props = {
  todos: TodoType[];
  onDelete: (id: number) => Promise<void>;
  onStatusChange: (todo: TodoType) => void;
  onUpdate: (todoId: number, title: string) => Promise<void>;
  deletingTodoIds: number[];
  updatingTodoIds: number[];
  tempTodoId: number | null;
};

export const TodoList: React.FC<Props> = ({
  todos,
  onDelete,
  onStatusChange,
  onUpdate,
  deletingTodoIds,
  updatingTodoIds,
  tempTodoId,
}) => {
  return (
    <section className="todoapp__main" data-cy="TodoList">
      {todos.map(todo => (
        <Todo
          key={todo.id}
          todo={todo}
          isTemp={todo.id === tempTodoId}
          onDelete={onDelete}
          onStatusChange={onStatusChange}
          onUpdate={onUpdate}
          deletingTodoIds={deletingTodoIds}
          updatingTodoIds={updatingTodoIds}
        />
      ))}
    </section>
  );
};
