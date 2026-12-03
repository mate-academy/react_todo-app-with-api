import { Fragment } from 'react/jsx-runtime';
import { Todo } from '../types/Todo';
import cn from 'classnames';
import { useRef, useState } from 'react';

type Props = {
  todo: Todo;
  isLoading: boolean;
  onDeleteButton: (todoId: number) => Promise<void>;
  onCheckboxChange: (todoId: number, completed: boolean) => void;
  onTitleChange: (todoId: number, title: string) => Promise<void>;
};

export const TodoItem: React.FC<Props> = ({
  todo,
  isLoading,
  onDeleteButton,
  onCheckboxChange,
  onTitleChange,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [tmpTitle, setTmpTitle] = useState(todo.title);
  const isEscaping = useRef(false);

  const startEditing = () => {
    setTmpTitle(todo.title);
    setIsEditing(true);
  };

  const saveTitle = () => {
    const trimmedTitle = tmpTitle.trim();

    if (trimmedTitle === todo.title) {
      setIsEditing(false);

      return;
    }

    if (!trimmedTitle) {
      onDeleteButton(todo.id)
        .then(() => setIsEditing(false))
        .catch(() => {});

      return;
    }

    onTitleChange(todo.id, trimmedTitle)
      .then(() => setIsEditing(false))
      .catch(() => {});
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    saveTitle();
  };

  const handleBlur = () => {
    if (isEscaping.current) {
      isEscaping.current = false;

      return;
    }

    saveTitle();
  };

  const handleKeyUp = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      isEscaping.current = true;
      setTmpTitle(todo.title);
      setIsEditing(false);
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
          aria-label={`Mark "${todo.title}" as completed`}
          onChange={() => onCheckboxChange(todo.id, !todo.completed)}
        />
      </label>

      {isEditing ? (
        <form onSubmit={handleSubmit}>
          <input
            data-cy="TodoTitleField"
            type="text"
            className="todo__title-field"
            placeholder="Empty todo will be deleted"
            value={tmpTitle}
            onChange={event => {
              setTmpTitle(event.target.value);
            }}
            onBlur={handleBlur}
            onKeyUp={handleKeyUp}
            autoFocus
          />
        </form>
      ) : (
        <Fragment>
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
            disabled={isLoading}
            onClick={() => onDeleteButton(todo.id).catch(() => {})}
          >
            ×
          </button>
        </Fragment>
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
