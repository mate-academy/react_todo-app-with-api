import React from 'react';
import { Todo } from '../types/Todo';
import { TodoItem } from './TodoItem';

type Props = {
  todos: Todo[];
  tempTodo: Todo | null;
  processingIds: number[];
  editingId: number | null;
  editTitle: string;
  onToggle: (todo: Todo, status: boolean) => void;
  onDelete: (id: number) => void;
  onStartEditing: (todo: Todo) => void;
  onCancelEditing: () => void;
  onSaveEditing: (todo: Todo) => void;
  onEditTitleChange: (title: string) => void;
};

export const TodoList: React.FC<Props> = ({
  todos,
  tempTodo,
  processingIds,
  editingId,
  editTitle,
  onToggle,
  onDelete,
  onStartEditing,
  onCancelEditing,
  onSaveEditing,
  onEditTitleChange,
}) => {
  return (
    <section className="todoapp__main" data-cy="TodoList">
      {todos.map(todo => (
        <TodoItem
          key={todo.id}
          todo={todo}
          isProcessing={processingIds.includes(todo.id)}
          isEditing={editingId === todo.id}
          editTitle={editTitle}
          onToggle={onToggle}
          onDelete={onDelete}
          onStartEditing={onStartEditing}
          onCancelEditing={onCancelEditing}
          onSaveEditing={onSaveEditing}
          onEditTitleChange={onEditTitleChange}
        />
      ))}

      {tempTodo && (
        <TodoItem
          todo={tempTodo}
          isTemporary
          isProcessing
          isEditing={false}
          editTitle=""
          onToggle={onToggle}
          onDelete={onDelete}
          onStartEditing={onStartEditing}
          onCancelEditing={onCancelEditing}
          onSaveEditing={onSaveEditing}
          onEditTitleChange={onEditTitleChange}
        />
      )}
    </section>
  );
};
