import React, { useEffect, useRef, useState } from 'react';
import { Todo } from '../types/Todo';

type Props = {
  todo: Todo;
  isProcessing: boolean;
  onToggle: (todo: Todo) => void;
  onDelete: (id: number) => Promise<boolean>;
  onRename: (id: number, title: string) => Promise<boolean>;
};

export const TodoItem: React.FC<Props> = ({
  todo,
  isProcessing,
  onToggle,
  onDelete,
  onRename,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');

  const editInputRef = useRef<HTMLInputElement>(null);
  const isSaving = useRef(false);
  const isCancelled = useRef(false);

  const isTemp = todo.id === 0;

  useEffect(() => {
    if (isEditing) {
      editInputRef.current?.focus();
    }
  }, [isEditing]);

  const startEditing = () => {
    isSaving.current = false;
    isCancelled.current = false;
    setEditTitle(todo.title);
    setIsEditing(true);
  };

  const saveTitle = () => {
    if (isSaving.current || isCancelled.current) {
      return;
    }

    const trimmedTitle = editTitle.trim();

    if (trimmedTitle === todo.title) {
      setIsEditing(false);

      return;
    }

    isSaving.current = true;

    const request = trimmedTitle
      ? onRename(todo.id, trimmedTitle)
      : onDelete(todo.id);

    request.then(isSuccess => {
      if (isSuccess) {
        setIsEditing(false);
      } else {
        isSaving.current = false;
      }
    });
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    saveTitle();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      isCancelled.current = true;
      setIsEditing(false);
    }
  };

  return (
    <div data-cy="Todo" className={`todo ${todo.completed ? 'completed' : ''}`}>
      <label
        className="todo__status-label"
        htmlFor={`todo-${todo.id}`}
        aria-label="Toggle todo status"
      >
        <input
          id={`todo-${todo.id}`}
          data-cy="TodoStatus"
          type="checkbox"
          className="todo__status"
          checked={todo.completed}
          onChange={() => onToggle(todo)}
          disabled={isProcessing || isTemp || isEditing}
        />
      </label>

      {isEditing ? (
        <form onSubmit={handleSubmit}>
          <input
            ref={editInputRef}
            data-cy="TodoTitleField"
            className="todo__title-field"
            type="text"
            value={editTitle}
            onChange={event => setEditTitle(event.target.value)}
            onBlur={saveTitle}
            onKeyDown={handleKeyDown}
          />
        </form>
      ) : (
        <>
          <span
            data-cy="TodoTitle"
            className="todo__title"
            onDoubleClick={startEditing}
          >
            {todo.title}
          </span>

          <button
            type="button"
            className="todo__remove"
            data-cy="TodoDelete"
            onClick={() => onDelete(todo.id)}
            disabled={isProcessing}
          >
            ×
          </button>
        </>
      )}

      <div
        data-cy="TodoLoader"
        className={`modal overlay ${
          isTemp || isProcessing ? 'is-active' : 'is-hidden'
        }`}
      >
        <div className="modal-background has-background-white-ter" />
        <div className="loader" />
      </div>
    </div>
  );
};
