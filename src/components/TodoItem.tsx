/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable jsx-a11y/control-has-associated-label */

import React from 'react';
import { Todo } from '../types/Todo';

type Props = {
  todo: Todo;
  isProcessing: boolean;
  isEditing: boolean;
  editTitle: string;
  isTemporary?: boolean;
  onToggle: (todo: Todo, status: boolean) => void;
  onDelete: (id: number) => void;
  onStartEditing: (todo: Todo) => void;
  onCancelEditing: () => void;
  onSaveEditing: (todo: Todo) => void;
  onEditTitleChange: (title: string) => void;
};

export const TodoItem: React.FC<Props> = ({
  todo,
  isProcessing,
  isEditing,
  editTitle,
  isTemporary = false,
  onToggle,
  onDelete,
  onStartEditing,
  onCancelEditing,
  onSaveEditing,
  onEditTitleChange,
}) => {
  return (
    <div data-cy="Todo" className={todo.completed ? 'todo completed' : 'todo'}>
      <label className="todo__status-label">
        <input
          data-cy="TodoStatus"
          type="checkbox"
          className="todo__status"
          checked={todo.completed}
          readOnly={isTemporary}
          disabled={!isTemporary && isProcessing}
          onChange={
            isTemporary ? undefined : () => onToggle(todo, !todo.completed)
          }
        />
      </label>

      {isEditing && !isTemporary ? (
        <form
          onSubmit={event => {
            event.preventDefault();
            onSaveEditing(todo);
          }}
        >
          <input
            data-cy="TodoTitleField"
            type="text"
            className="todo__title-field"
            value={editTitle}
            onChange={event => onEditTitleChange(event.target.value)}
            onBlur={() => onSaveEditing(todo)}
            onKeyUp={event => {
              if (event.key === 'Escape') {
                onCancelEditing();
              }
            }}
            autoFocus
          />
        </form>
      ) : (
        <>
          <span
            data-cy="TodoTitle"
            className="todo__title"
            onDoubleClick={isTemporary ? undefined : () => onStartEditing(todo)}
          >
            {todo.title}
          </span>

          <button
            type="button"
            className="todo__remove"
            data-cy="TodoDelete"
            onClick={() => onDelete(todo.id)}
            disabled={isProcessing || isTemporary}
          >
            ×
          </button>
        </>
      )}

      <div
        data-cy="TodoLoader"
        className={`modal overlay ${
          isProcessing || isTemporary ? 'is-active' : ''
        }`}
      >
        <div className="modal-background has-background-white-ter" />
        <div className="loader" />
      </div>
    </div>
  );
};
