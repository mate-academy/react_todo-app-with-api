/* eslint-disable jsx-a11y/label-has-associated-control */
import React, { useEffect, useRef, useState } from 'react';
import cn from 'classnames';
import { Todo } from '../types/Todo';
import { TodoUpdate } from '../types/TodoUpdate';

interface Props {
  todo: Todo;
  isLoading: boolean;
  onDelete: (todoId: number) => Promise<boolean>;
  onUpdate: (todoId: number, data: TodoUpdate) => Promise<boolean>;
}

export const TodoItem: React.FC<Props> = ({
  todo,
  isLoading,
  onDelete,
  onUpdate,
}) => {
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [editedTitle, setEditedTitle] = useState<string>(todo.title);

  const titleField = useRef<HTMLInputElement>(null);
  const isCancelled = useRef<boolean>(false);

  useEffect(() => {
    if (isEditing) {
      titleField.current?.focus();
    }
  }, [isEditing]);

  const startEditing = (): void => {
    isCancelled.current = false;
    setEditedTitle(todo.title);
    setIsEditing(true);
  };

  const cancelEditing = (): void => {
    isCancelled.current = true;
    setEditedTitle(todo.title);
    setIsEditing(false);
  };

  const saveTitle = (): void => {
    if (isCancelled.current || isLoading) {
      return;
    }

    const trimmedTitle: string = editedTitle.trim();

    if (trimmedTitle === todo.title) {
      setIsEditing(false);

      return;
    }

    if (trimmedTitle === '') {
      onDelete(todo.id);

      return;
    }

    onUpdate(todo.id, { title: trimmedTitle }).then((isSuccess: boolean) => {
      if (isSuccess) {
        setIsEditing(false);
      }
    });
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    saveTitle();
  };

  const handleKeyUp = (event: React.KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === 'Escape') {
      cancelEditing();
    }
  };

  return (
    <div data-cy="Todo" className={cn('todo', { completed: todo.completed })}>
      <label className="todo__status-label">
        <input
          data-cy="TodoStatus"
          type="checkbox"
          className="todo__status"
          checked={todo.completed}
          onChange={() => onUpdate(todo.id, { completed: !todo.completed })}
        />
      </label>

      {isEditing ? (
        <form onSubmit={handleSubmit}>
          <input
            data-cy="TodoTitleField"
            type="text"
            className="todo__title-field"
            placeholder="Empty todo will be deleted"
            ref={titleField}
            value={editedTitle}
            onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
              setEditedTitle(event.target.value);
            }}
            onBlur={saveTitle}
            onKeyUp={handleKeyUp}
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
          >
            ×
          </button>
        </>
      )}

      <div
        data-cy="TodoLoader"
        className={cn('modal overlay', { 'is-active': isLoading })}
      >
        <div className="modal-background has-background-white-ter" />
        <div className="loader" />
      </div>
    </div>
  );
};
