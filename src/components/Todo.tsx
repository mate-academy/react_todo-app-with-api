/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable jsx-a11y/control-has-associated-label */
import { useEffect, useRef, useState } from 'react';
import classNames from 'classnames';
import { Todo as TodoType } from '../types/Todo';

type Props = {
  todo: TodoType;
  isTemp: boolean;
  onDelete: (id: number) => Promise<void>;
  onStatusChange: (todo: TodoType) => void;
  onUpdate: (todoId: number, title: string) => Promise<void>;
  deletingTodoIds: number[];
  updatingTodoIds: number[];
};

export const Todo: React.FC<Props> = ({
  todo,
  isTemp,
  onDelete,
  onStatusChange,
  onUpdate,
  deletingTodoIds,
  updatingTodoIds,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedTitle, setEditedTitle] = useState(todo.title);

  const editField = useRef<HTMLInputElement>(null);
  const isSubmitting = useRef(false);

  const isDeleting = deletingTodoIds.includes(todo.id);
  const isUpdating = updatingTodoIds.includes(todo.id);
  const isBusy = isTemp || isDeleting || isUpdating;

  useEffect(() => {
    if (isEditing) {
      editField.current?.focus();
    }
  }, [isEditing]);

  const handleEdit = () => {
    if (isBusy) {
      return;
    }

    setEditedTitle(todo.title);
    isSubmitting.current = false;
    setIsEditing(true);
  };

  const handleSave = (value = editedTitle) => {
    if (isSubmitting.current) {
      return;
    }

    const trimmedTitle = value.trim();

    if (!trimmedTitle) {
      isSubmitting.current = true;

      onDelete(todo.id)
        .then(() => {
          setIsEditing(false);
        })
        .catch(() => {
          isSubmitting.current = false;
        });

      return;
    }

    if (trimmedTitle === todo.title) {
      isSubmitting.current = true;
      setIsEditing(false);

      return;
    }

    isSubmitting.current = true;
    onUpdate(todo.id, trimmedTitle)
      .then(() => {
        setIsEditing(false);
      })
      .catch(() => {
        isSubmitting.current = false;
      });
  };

  const handleCancel = () => {
    isSubmitting.current = true;
    setEditedTitle(todo.title);
    setIsEditing(false);
  };

  const handleKeyUp = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      handleCancel();
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      handleSave();
    }
  };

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
          checked={todo.completed}
          onChange={() => onStatusChange(todo)}
          disabled={isBusy || isEditing}
        />
      </label>

      {isEditing ? (
        <form
          onSubmit={event => {
            event.preventDefault();
            handleSave();
          }}
        >
          <input
            ref={editField}
            data-cy="TodoTitleField"
            type="text"
            className="todo__title-field"
            value={editedTitle}
            onChange={event => setEditedTitle(event.target.value)}
            onBlur={event => handleSave(event.currentTarget.value)}
            onKeyDown={handleKeyDown}
            onKeyUp={handleKeyUp}
          />
        </form>
      ) : (
        <>
          <span
            data-cy="TodoTitle"
            className="todo__title"
            onDoubleClick={handleEdit}
          >
            {todo.title}
          </span>

          <button
            type="button"
            className="todo__remove"
            data-cy="TodoDelete"
            onClick={() => onDelete(todo.id)}
            disabled={isBusy}
          >
            ×
          </button>
        </>
      )}

      <div
        data-cy="TodoLoader"
        className={classNames('modal overlay', {
          'is-active': isBusy,
        })}
      >
        <div className="modal-background has-background-white-ter" />
        <div className="loader" />
      </div>
    </div>
  );
};
