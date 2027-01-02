import { memo, useEffect, useRef, useState } from 'react';
import { Todo as TodoType } from '../../types/Todo';
import classNames from 'classnames';
import { TodoLoader } from '../TodoLoader';

type Props = {
  todo: TodoType;
  isLoading: boolean;
  deleteTodo: (id: number) => Promise<boolean>;
  deletedIds: number[];
  handleTodoStatus: (todo: TodoType, newStatus: boolean) => void;
  handleTodoTitle: (todo: TodoType, title: string) => Promise<boolean>;
  updatingTodosIds: number[];
};

export const Todo = memo(function Todo({
  todo,
  isLoading,
  deleteTodo,
  deletedIds,
  handleTodoStatus,
  updatingTodosIds,
  handleTodoTitle,
}: Props) {
  const [isEditing, setIsEditing] = useState(false);
  const [inputValue, setInputValue] = useState(todo.title);
  const inputRef = useRef<HTMLInputElement>(null);

  const cancelEditing = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();

      setIsEditing(false);
      setInputValue(todo.title);

      return;
    }
  };

  const handleEditing = (e: React.MouseEvent<HTMLSpanElement>) => {
    e.preventDefault();

    setInputValue(todo.title);
    setIsEditing(true);
  };

  const handleFormSubmit = (e?: React.FormEvent<HTMLFormElement>) => {
    e?.preventDefault();

    if (inputValue.trim().length === 0) {
      deleteTodo(todo.id).then(response => {
        if (response) {
          setIsEditing(false);
        }
      });

      return;
    }

    if (todo.title === inputValue.trim()) {
      setIsEditing(false);

      return;
    }

    handleTodoTitle(todo, inputValue.trim()).then(response => {
      if (response) {
        setIsEditing(false);
      }
    });
  };

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isEditing]);

  return (
    <div
      data-cy="Todo"
      className={classNames('todo', { completed: todo.completed })}
    >
      <label className="todo__status-label" htmlFor={`todoStatus-${todo.id}`}>
        <input
          id={`todoStatus-${todo.id}`}
          data-cy="TodoStatus"
          type="checkbox"
          className="todo__status"
          checked={todo.completed}
          disabled={
            isLoading ||
            deletedIds.includes(todo.id) ||
            updatingTodosIds.includes(todo.id)
          }
          onChange={() => handleTodoStatus(todo, !todo.completed)}
        />{' '}
        {}
      </label>

      {isEditing ? (
        <div>
          <form onSubmit={handleFormSubmit}>
            <input
              data-cy="TodoTitleField"
              ref={inputRef}
              type="text"
              value={inputValue}
              className="todo__title-field"
              onBlur={() => handleFormSubmit()}
              onChange={e => setInputValue(e.target.value)}
              onKeyDown={e => {
                cancelEditing(e);
              }}
            />
          </form>
        </div>
      ) : (
        <>
          <span
            data-cy="TodoTitle"
            className="todo__title"
            onDoubleClick={e => handleEditing(e)}
          >
            {todo.title}
          </span>

          <button
            type="button"
            className="todo__remove"
            onClick={() => {
              deleteTodo(todo.id);
            }}
            data-cy="TodoDelete"
          >
            ×
          </button>
        </>
      )}

      <TodoLoader
        isLoading={isLoading}
        isDeleting={deletedIds.includes(todo.id)}
        isUpdating={updatingTodosIds.includes(todo.id)}
      />
    </div>
  );
});
