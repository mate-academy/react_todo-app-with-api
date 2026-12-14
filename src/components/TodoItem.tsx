import React, { useEffect, useRef, useState } from 'react';
import classNames from 'classnames';
import { Todo } from '../types/Todo';

type Props = {
  todo: Todo;
  isLoading?: boolean;
  onDelete?: (todoId: number) => Promise<boolean>;
  onToggle?: (todo: Todo) => void;
  onRename?: (todo: Todo, title: string) => Promise<boolean>;
};

export const TodoItem: React.FC<Props> = ({
  todo,
  isLoading = false,
  onDelete,
  onToggle,
  onRename,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(todo.title);
  const editField = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing) {
      editField.current?.focus();
    }
  }, [isEditing]);

  const startEditing = () => {
    setTitle(todo.title);
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setTitle(todo.title);
    setIsEditing(false);
  };

  const saveTitle = () => {
    if (isLoading) {
      return;
    }

    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      onDelete?.(todo.id)?.then(success => {
        if (success) {
          setIsEditing(false);
        }
      });

      return;
    }

    if (trimmedTitle === todo.title) {
      setIsEditing(false);

      return;
    }

    onRename?.(todo, trimmedTitle).then(success => {
      if (success) {
        setIsEditing(false);
      }
    });
  };

  const handleKeyUp = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      cancelEditing();
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      saveTitle();
    }
  };

  return (
    <div
      className={classNames('todo', {
        completed: todo.completed,
      })}
      data-cy="Todo"
    >
      <label
        className="todo__status-label"
        htmlFor={`todo-status-${todo.id}`}
      >
        <input
          id={`todo-status-${todo.id}`}
          type="checkbox"
          className="todo__status"
          checked={todo.completed}
          onChange={() => onToggle?.(todo)}
          data-cy="TodoStatus"
        />
        <span className="visually-hidden">
          Mark todo as completed
        </span>
      </label>

      {isEditing ? (
        <form
          onSubmit={event => {
            event.preventDefault();
            saveTitle();
          }}
        >
          <input
            ref={editField}
            type="text"
            className="todo__title-field"
            value={title}
            onChange={event => setTitle(event.target.value)}
            onBlur={saveTitle}
            onKeyDown={handleKeyDown}
            onKeyUp={handleKeyUp}
            data-cy="TodoTitleField"
          />
        </form>
      ) : (
        <span
          className="todo__title"
          onDoubleClick={startEditing}
          data-cy="TodoTitle"
        >
          {todo.title}
        </span>
      )}

      {!isEditing && onDelete && (
        <button
          type="button"
          className="todo__remove"
          onClick={() => onDelete(todo.id)}
          aria-label="Delete todo"
          data-cy="TodoDelete"
        >
          ×
        </button>
      )}

      <div
        className={classNames('modal overlay', {
          'is-active': isLoading,
        })}
        data-cy="TodoLoader"
      >
        <div className="modal-background has-background-white-ter" />
        <div className="loader" />
      </div>
    </div>
  );
};
