import React from 'react';
import { useState } from 'react';
import type { Todo as TodoType } from '../types/Todo';
import { deleteTodo, editTodo } from '../api/todos';
import type { Error } from '../hooks/useApp';

interface TodoProps {
  todo: TodoType;
  loading: boolean;
  setTodos: React.Dispatch<React.SetStateAction<TodoType[]>>;
  displayError: (message: Error) => void;
  focusInput: () => void;
}

export const Todo: React.FC<TodoProps> = ({
  todo,
  loading,
  setTodos,
  displayError,
  focusInput,
}) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(todo.title);
  const [isUpdating, setIsUpdating] = useState(false);

  const handleDelete = () => {
    setIsDeleting(true);
    deleteTodo(todo.id)
      .then(() => {
        setTodos(prevTodos => prevTodos.filter(t => t.id !== todo.id));
      })
      .catch(() => {
        displayError('Unable to delete a todo');
      })
      .finally(() => {
        setIsDeleting(false);

        if (!isEditing) {
          focusInput();
        }
      });
  };

  const saveTitle = () => {
    const title = editTitle.trim();

    if (!title) {
      handleDelete();

      return;
    }

    if (title === todo.title) {
      setEditTitle(todo.title);
      setIsEditing(false);

      return;
    }

    setIsUpdating(true);

    editTodo(todo.id, title, todo.completed)
      .then(() => {
        setTodos(prevTodos =>
          prevTodos.map(t => {
            return t.id === todo.id ? { ...t, title: title } : t;
          }),
        );
        setIsEditing(false);
      })
      .catch(() => {
        displayError('Unable to update a todo');
      })
      .finally(() => {
        setIsUpdating(false);
      });
  };

  const handleToggle = () => {
    setIsUpdating(true);
    editTodo(todo.id, todo.title, !todo.completed)
      .then(() => {
        setTodos(prevTodos =>
          prevTodos.map(t =>
            t.id === todo.id ? { ...t, completed: !t.completed } : t,
          ),
        );
      })
      .catch(() => {
        displayError('Unable to update a todo');
      })
      .finally(() => {
        setIsUpdating(false);
      });
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  return (
    <div
      key={todo.id}
      data-cy="Todo"
      className={`todo ${todo.completed ? 'completed' : ''}`}
      onDoubleClick={handleEdit}
    >
      <label
        className="todo__status-label"
        htmlFor={`todo-${todo.id}`}
        aria-label="Todo status"
      >
        <input
          id={`todo-${todo.id}`}
          data-cy="TodoStatus"
          type="checkbox"
          className="todo__status"
          checked={todo.completed}
          onChange={handleToggle}
        />
      </label>

      {isEditing ? (
        <form
          onSubmit={event => {
            event.preventDefault();
            saveTitle();
          }}
        >
          <input
            data-cy="TodoTitleField"
            type="text"
            className="todo__title-field"
            placeholder="Empty todo will be deleted"
            value={editTitle}
            onChange={e => setEditTitle(e.target.value)}
            onBlur={saveTitle}
            onKeyDown={e => {
              if (e.key === 'Escape') {
                setEditTitle(todo.title);
                setIsEditing(false);
              }
            }}
            autoFocus
          />
        </form>
      ) : (
        <>
          <span data-cy="TodoTitle" className="todo__title">
            {todo.title}
          </span>
          <button
            type="button"
            className="todo__remove"
            data-cy="TodoDelete"
            onClick={handleDelete}
          >
            ×
          </button>
        </>
      )}

      <div
        data-cy="TodoLoader"
        className={
          loading || isDeleting || isUpdating
            ? 'modal overlay is-active'
            : 'modal overlay'
        }
      >
        <div className="modal-background has-background-white" />
        <div className="loader" />
      </div>
    </div>
  );
};
