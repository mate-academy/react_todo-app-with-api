/* eslint-disable jsx-a11y/label-has-associated-control */
import classNames from 'classnames';
import type { Todo } from '../types/Todo';
import { useEffect, useState } from 'react';

type Props = {
  todo: Todo;
  isLoading: boolean;
  isEdited?: boolean;
  onDelete?: (todoId: number) => void;
  onToggle?: (todoId: number) => void;
  onEdit?: (todoId: number, title: string) => void;
  onEditReset?: () => void;
};

export default function TodoItem({
  todo,
  isLoading,
  isEdited,
  onDelete,
  onToggle,
  onEdit,
  onEditReset,
}: Props) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedTitle, setEditedTitle] = useState(todo.title);

  const handleSubmitEdit = () => {
    if (editedTitle === todo.title) {
      setEditedTitle(todo.title);
      setIsEditing(false);

      return;
    }

    if (editedTitle.trim().length === 0) {
      onDelete?.(todo.id);

      return;
    }

    onEdit?.(todo.id, editedTitle.trim());
  };

  useEffect(() => {
    if (isEdited) {
      setIsEditing(false);
      onEditReset?.();
    }
  }, [isEdited, onEditReset]);

  return (
    <div
      data-cy="Todo"
      className={classNames('todo', {
        completed: todo.completed,
      })}
    >
      <label className="todo__status-label">
        <input
          data-cy="TodoStatus"
          type="checkbox"
          className="todo__status"
          checked={todo?.completed}
          onChange={() => onToggle?.(todo.id)}
        />
      </label>

      {isEditing ? (
        <input
          data-cy="TodoTitleField"
          className="todo__title"
          value={editedTitle}
          onChange={event => {
            setEditedTitle(event.target.value);
          }}
          autoFocus
          onBlur={handleSubmitEdit}
          onKeyDown={event => {
            if (event.key === 'Enter') {
              handleSubmitEdit();
            }

            if (event.key === 'Escape') {
              setEditedTitle(todo.title);
              setIsEditing(false);
            }
          }}
        />
      ) : (
        <span
          data-cy="TodoTitle"
          className="todo__title"
          onDoubleClick={() => setIsEditing(true)}
        >
          {todo.title}
        </span>
      )}

      {onDelete && !isEditing && (
        <button
          type="button"
          className="todo__remove"
          data-cy="TodoDelete"
          onClick={() => onDelete(todo.id)}
        >
          ×
        </button>
      )}

      <div
        data-cy="TodoLoader"
        className={classNames('modal overlay', {
          'is-active': isLoading,
        })}
      >
        <div className="modal-background has-background-white-ter" />
        <div className="loader" />
      </div>
    </div>
  );
}
