import { Todo } from '../../types/Todo';
import classNames from 'classnames';
import { TodoChanges } from '../../api/todos';
import { useState, useRef, useEffect } from 'react';

type Props = {
  todo: Todo;
  isProcessed?: boolean;
  onDelete?: (todoId: number) => void;
  onUpdate?: (todoID: number, changes: TodoChanges) => Promise<void>;
};

export const TodoItem: React.FC<Props> = ({
  todo,
  isProcessed = false,
  onDelete,
  onUpdate,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedTitle, setEditedTitle] = useState(todo.title);
  const editInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing && !isProcessed) {
      editInputRef.current?.focus();
    }
  }, [isEditing, isProcessed]);

  const handleStartEditing = () => {
    if (isProcessed) {
      return;
    }

    setEditedTitle(todo.title);
    setIsEditing(true);
  };

  const handleSaveTitle = () => {
    if (isProcessed) {
      return;
    }

    const newTitle = editedTitle.trim();

    if (newTitle === todo.title) {
      setIsEditing(false);

      return;
    }

    if (!newTitle) {
      if (onDelete) {
        onDelete(todo.id);
      }

      return;
    }

    if (onUpdate) {
      onUpdate(todo.id, { title: newTitle })
        .then(() => setIsEditing(false))
        .catch(() => {});
    }
  };

  return (
    <div
      data-cy="Todo"
      className={classNames('todo', { completed: todo.completed })}
    >
      <label className="todo__status-label" htmlFor={`todo-status-${todo.id}`}>
        <input
          id={`todo-status-${todo.id}`}
          aria-label={`Completion status of ${todo.title}`}
          data-cy="TodoStatus"
          type="checkbox"
          className="todo__status"
          checked={todo.completed}
          disabled={isProcessed}
          onChange={() => {
            if (onUpdate) {
              onUpdate(todo.id, { completed: !todo.completed }).catch(() => {});
            }
          }}
        />
      </label>
      {isEditing ? (
        <form
          onSubmit={e => {
            e.preventDefault();
            handleSaveTitle();
          }}
        >
          <input
            ref={editInputRef}
            data-cy="TodoTitleField"
            type="text"
            className="todo__title-field"
            placeholder="Empty todo will be deleted"
            value={editedTitle}
            onChange={e => setEditedTitle(e.target.value)}
            onKeyUp={e => {
              if (e.key === 'Escape') {
                setIsEditing(false);
              }
            }}
            autoFocus
            onBlur={handleSaveTitle}
            disabled={isProcessed}
          />
        </form>
      ) : (
        <>
          <span
            data-cy="TodoTitle"
            className="todo__title"
            onDoubleClick={handleStartEditing}
          >
            {todo.title}
          </span>

          {/* Remove button appears only on hover */}
          <button
            type="button"
            className="todo__remove"
            data-cy="TodoDelete"
            onClick={() => {
              if (onDelete) {
                onDelete(todo.id);
              }
            }}
            disabled={isProcessed}
          >
            ×
          </button>
        </>
      )}
      {/* overlay will cover the todo while it is being deleted or updated */}
      <div
        data-cy="TodoLoader"
        className={classNames('modal overlay', { 'is-active': isProcessed })}
      >
        <div className="modal-background has-background-white-ter" />
        <div className="loader" />
      </div>
    </div>
  );
};
