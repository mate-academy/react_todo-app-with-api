import classNames from 'classnames';
import type { Todo as TodoType } from '../../types/Todo';
import { useState, useRef, useEffect } from 'react';

type Props = {
  todo: TodoType;
  isLoading: boolean;
  onDelete: (id: number) => void;
  onUpdate: (
    id: number,
    data: Partial<Omit<TodoType, 'id' | 'userId'>>,
  ) => Promise<boolean>;
};

export const Todo: React.FC<Props> = ({
  todo,
  isLoading,
  onDelete,
  onUpdate,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(todo.title);

  const field = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing) {
      field.current?.focus();
    }
  }, [isEditing, isLoading]);

  function handleSaveTitle() {
    if (isLoading) {
      return;
    }

    const newTitle = title.trim();

    if (!newTitle) {
      onDelete(todo.id);

      return;
    }

    if (newTitle === todo.title) {
      setIsEditing(false);

      return;
    }

    onUpdate(todo.id, { title: newTitle }).then(isSuccess => {
      if (isSuccess) {
        setIsEditing(false);
      }
    });
  }

  return (
    <div
      data-cy="Todo"
      className={classNames('todo', {
        completed: todo.completed,
      })}
    >
      <label
        className="todo__status-label"
        aria-label={`Change status of ${todo.title}`}
      >
        <input
          data-cy="TodoStatus"
          type="checkbox"
          className="todo__status"
          checked={todo.completed}
          onChange={() => onUpdate(todo.id, { completed: !todo.completed })}
          disabled={isLoading}
        />
      </label>

      {!isEditing && (
        <>
          <span
            data-cy="TodoTitle"
            className="todo__title"
            onDoubleClick={() => {
              setTitle(todo.title);
              setIsEditing(true);
            }}
          >
            {todo.title}
          </span>

          <button
            type="button"
            className="todo__remove"
            data-cy="TodoDelete"
            onClick={() => onDelete(todo.id)}
            disabled={isLoading}
          >
            ×
          </button>
        </>
      )}

      {isEditing && (
        <form
          onSubmit={event => {
            event.preventDefault();
            handleSaveTitle();
          }}
          onBlur={() => {
            handleSaveTitle();
          }}
          onKeyUp={(event) => {
            if (event.key === 'Escape') {
              setIsEditing(false);
            }
          }}
        >
          <input
            data-cy="TodoTitleField"
            type="text"
            className="todo__title-field"
            placeholder="Empty todo will be deleted"
            ref={field}
            value={title}
            onChange={event => setTitle(event.target.value)}
            disabled={isLoading}
          />
        </form>
      )}

      <div
        data-cy="TodoLoader"
        className={classNames('modal', 'overlay', {
          'is-active': isLoading,
        })}
      >
        <div className="modal-background has-background-white-ter" />
        <div className="loader" />
      </div>
    </div>
  );
};
