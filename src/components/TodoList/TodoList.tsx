import { memo } from 'react';
import { Todo } from '../Todo/Todo';
import { Todo as TodoType } from '../../types/Todo';

type Props = {
  todos: TodoType[];
  tempTodo: TodoType | null;
  deleteTodo: (id: number) => Promise<boolean>;
  isLoading: boolean;
  deletedIds: number[];
  handleTodoStatus: (todo: TodoType, newStatus: boolean) => void;
  updatingTodosIds: number[];
  handleTodoTitle: (todo: TodoType, title: string) => Promise<boolean>;
};

export const TodoList = memo(function TodoList({
  todos,
  tempTodo,
  isLoading,
  deleteTodo,
  deletedIds,
  handleTodoStatus,
  updatingTodosIds,
  handleTodoTitle,
}: Props) {
  return (
    <section className="todoapp__main" data-cy="TodoList">
      {todos.map(todo => (
        <Todo
          handleTodoTitle={handleTodoTitle}
          handleTodoStatus={handleTodoStatus}
          deletedIds={deletedIds}
          deleteTodo={deleteTodo}
          key={todo.id}
          todo={todo}
          isLoading={isLoading && todo.id === 0}
          updatingTodosIds={updatingTodosIds}
        />
      ))}
      {tempTodo && (
        <Todo
          handleTodoTitle={handleTodoTitle}
          todo={tempTodo}
          isLoading
          deletedIds={deletedIds}
          deleteTodo={deleteTodo}
          handleTodoStatus={handleTodoStatus}
          updatingTodosIds={updatingTodosIds}
        />
      )}
    </section>
  );
});
