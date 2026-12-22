/* eslint-disable jsx-a11y/label-has-associated-control */
import classNames from 'classnames';
import { Todo } from '../../types/Todo';
import { ChangeEvent, useState, KeyboardEvent, FormEvent } from 'react';

interface Props {
  todo: Todo;
  isLoading?: boolean;
  onDeleteTodo: (todoid: number) => Promise<boolean>;
  onChangeStatus: (todoId: number, todo: Todo) => void;
  onChangeTitle: (todoId: number, newTitle: string) => Promise<boolean>;
}

export const TodoItem: React.FC<Props> = ({
  todo,
  isLoading,
  onDeleteTodo,
  onChangeStatus,
  onChangeTitle,
}) => {
  const { title, completed, id } = todo;
  const [isEditing, setIsEditing] = useState(false);
  const [query, setQuery] = useState(title);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setQuery(event.target.value);
  };

  const handleKeyUp = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      setQuery(todo.title);
      setIsEditing(false);
    }
  };

  const handleBlur = () => {
    const trimQuery = query.trim();

    if (title === trimQuery) {
      setIsEditing(false);

      return;
    }

    if (trimQuery === '') {
      onDeleteTodo(id).then(isSuccess => {
        if (isSuccess) {
          setIsEditing(false);
        }
      });
    } else {
      onChangeTitle(id, trimQuery).then(isSuccess => {
        if (isSuccess) {
          setIsEditing(false);
        }
      });
    }
  };

  const handleForm = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    handleBlur();
  };

  return (
    <div
      data-cy="Todo"
      className={classNames('todo', { completed: completed })}
    >
      <label className="todo__status-label">
        <input
          data-cy="TodoStatus"
          type="checkbox"
          className="todo__status"
          checked={completed}
          onClick={() => onChangeStatus(todo.id, todo)}
        />
      </label>

      {isEditing ? (
        <form onSubmit={handleForm}>
          <label>
            <input
              data-cy="TodoTitleField"
              className="todo__title-field"
              type="text"
              value={query}
              onChange={handleChange}
              autoFocus
              onKeyUp={handleKeyUp}
              onBlur={handleBlur}
            />
          </label>
        </form>
      ) : (
        <>
          <span
            data-cy="TodoTitle"
            className="todo__title"
            onDoubleClick={() => {
              setQuery(title);
              setIsEditing(true);
            }}
          >
            {title}
          </span>

          {/* Remove button appears only on hover */}
          <button
            type="button"
            className="todo__remove"
            data-cy="TodoDelete"
            onClick={() => onDeleteTodo(todo.id)}
          >
            ×
          </button>
        </>
      )}

      {/* overlay will cover the todo while it is being deleted or updated */}
      <div
        data-cy="TodoLoader"
        className={classNames('modal overlay', { 'is-active': isLoading })}
      >
        <div className="modal-background has-background-white-ter" />
        <div className="loader" />
      </div>
    </div>
  );
};
