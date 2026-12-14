// src/components/TodosList/TodosList.tsx
import React, { useRef, useState } from 'react';
import { Todo } from '../../types/Todo';

type Props = {
  todos: Todo[];
  editingTodoId: number | null;
  onStartEditing: (todo: Todo) => void;
  onCancelEditing: () => void;
  onSaveTodoTitle: (todo: Todo, nextTitle: string) => void;
  handleToggleCompleted: (todo: Todo) => void;
  loadingTodoIds: number[];
  handleDeleteTodo: (todoId: number) => void;
  tempTodo: Todo | null;
};

export const TodosList: React.FC<Props> = ({
  todos,
  editingTodoId,
  onStartEditing,
  onCancelEditing,
  onSaveTodoTitle,
  handleToggleCompleted,
  loadingTodoIds,
  handleDeleteTodo,
  tempTodo,
}) => {
  const [editingTitle, setEditingTitle] = useState('');
  const isEscapingRef = useRef(false);

  const handleStartEditing = (todo: Todo) => {
    setEditingTitle(todo.title);
    onStartEditing(todo);
  };

  const handleEditSubmit = (
    event: React.FormEvent<HTMLFormElement>,
    todo: Todo,
  ) => {
    event.preventDefault();
    onSaveTodoTitle(todo, editingTitle);
  };

  const handleEditKeyUp = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      isEscapingRef.current = true;
      setEditingTitle('');
      onCancelEditing();
    }
  };

  const handleEditBlur = (todo: Todo) => {
    if (isEscapingRef.current) {
      isEscapingRef.current = false;

      return;
    }

    onSaveTodoTitle(todo, editingTitle);
  };

  return (
    <section className="todoapp__main" data-cy="TodoList">
      {todos.map(todo => (
        <div
          key={todo.id}
          data-cy="Todo"
          className={`todo ${todo.completed ? 'completed' : ''}`}
        >
          <label
            className="todo__status-label"
            htmlFor={`todo-status-${todo.id}`}
            aria-label={`Toggle completion for ${todo.title}`}
          >
            <input
              id={`todo-status-${todo.id}`}
              data-cy="TodoStatus"
              type="checkbox"
              className="todo__status"
              checked={todo.completed}
              onChange={() => handleToggleCompleted(todo)}
            />
          </label>

          {editingTodoId === todo.id ? (
            <form onSubmit={event => handleEditSubmit(event, todo)}>
              <input
                data-cy="TodoTitleField"
                type="text"
                className="todo__title-field"
                placeholder="Empty todo will be deleted"
                value={editingTitle}
                onChange={event => setEditingTitle(event.target.value)}
                onBlur={() => handleEditBlur(todo)}
                onKeyUp={handleEditKeyUp}
                disabled={loadingTodoIds.includes(todo.id)}
                autoFocus
              />
            </form>
          ) : (
            <>
              <span
                data-cy="TodoTitle"
                className="todo__title"
                onDoubleClick={() => handleStartEditing(todo)}
              >
                {todo.title}
              </span>

              <button
                type="button"
                className="todo__remove"
                data-cy="TodoDelete"
                onClick={() => handleDeleteTodo(todo.id)}
              >
                ×
              </button>
            </>
          )}

          <div
            data-cy="TodoLoader"
            className={`modal overlay ${loadingTodoIds.includes(todo.id) ? 'is-active' : ''}`}
          >
            <div className="modal-background has-background-white-ter" />
            <div className="loader" />
          </div>
        </div>
      ))}

      {tempTodo && (
        <div
          data-cy="Todo"
          className={`todo ${tempTodo.completed ? 'completed' : ''}`}
        >
          <label
            className="todo__status-label"
            htmlFor={`todo-status-${tempTodo.id}`}
            aria-label={`Toggle completion for ${tempTodo.title}`}
          >
            <input
              id={`todo-status-${tempTodo.id}`}
              data-cy="TodoStatus"
              type="checkbox"
              className="todo__status"
              checked={tempTodo.completed}
              disabled
            />
          </label>

          <span data-cy="TodoTitle" className="todo__title">
            {tempTodo.title}
          </span>

          <button
            type="button"
            className="todo__remove"
            data-cy="TodoDelete"
            disabled
          >
            ×
          </button>

          <div data-cy="TodoLoader" className="modal overlay is-active">
            <div className="modal-background has-background-white-ter" />
            <div className="loader" />
          </div>
        </div>
      )}
    </section>
  );
};
