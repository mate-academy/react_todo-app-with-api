
import React from 'react';
import { Todo } from '../types/Todo';
import { TodoItem } from './TodoItem';

type Props = {
  todos: Todo[];
  pendingTodoId: number | null;
  pendingDeleteIds: number[];
  pendingUpdateIds: number[];
  editingId: number | null;
  editTitle: string;
  onToggle: (todo: Todo) => void;
  onDelete: (todoId: number) => void;
  onStartEdit: (todo: Todo) => void;
  onSaveEdit: (todo: Todo) => void;
  onEditTitleChange: (title: string) => void;
  onEditKey: (event: React.KeyboardEvent<HTMLInputElement>) => void;
};

export const TodoList: React.FC<Props> = ({
  todos,
  pendingTodoId,
  pendingDeleteIds,
  pendingUpdateIds,
  editingId,
  editTitle,
  onToggle,
  onDelete,
  onStartEdit,
  onSaveEdit,
  onEditTitleChange,
  onEditKey,
}) => {
  return (
    <section className="todoapp__main" data-cy="TodoList">
      {todos.map(todo => {
        const isLoading =
          todo.id === pendingTodoId ||
          pendingDeleteIds.includes(todo.id) ||
          pendingUpdateIds.includes(todo.id);

        return (
          <TodoItem
            key={todo.id}
            todo={todo}
            isLoading={isLoading}
            isEditing={editingId === todo.id}
            editTitle={editTitle}
            onToggle={onToggle}
            onDelete={onDelete}
            onStartEdit={onStartEdit}
            onSaveEdit={onSaveEdit}
            onEditTitleChange={onEditTitleChange}
            onEditKey={onEditKey}
          />
        );
      })}
    </section>
  );
};
