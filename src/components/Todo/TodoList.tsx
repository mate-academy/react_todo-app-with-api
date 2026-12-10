import React from 'react';
import { Todo } from '../../types/Todo';
import { TodoItem } from '../TodoItem/TodoItem';
import { TodoChanges } from '../../api/todos';

type Props = {
  todos: Todo[];
  deletingTodoIds: number[];
  onDelete: (todoId: number) => void;
  updatingTodoIds: number[];
  onUpdate: (todoId: number, changes: TodoChanges) => Promise<void>;
};

export const TodoList: React.FC<Props> = ({
  todos,
  deletingTodoIds,
  updatingTodoIds,
  onDelete,
  onUpdate,
}) => {
  return (
    <section className="todoapp__main" data-cy="TodoList">
      {todos.map(todo => (
        <TodoItem
          key={todo.id}
          todo={todo}
          isProcessed={
            deletingTodoIds.includes(todo.id) ||
            updatingTodoIds.includes(todo.id)
          }
          onDelete={onDelete}
          onUpdate={onUpdate}
        />
      ))}
    </section>
  );
};
