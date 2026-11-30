import React, { useEffect, useRef, useState } from 'react';
import classNames from 'classnames';
import { createTodo, deleteTodo, getTodos, updateTodo } from './api';
import { Todo } from './types';
import { UserWarning } from './UserWarning';

type Filter = 'all' | 'active' | 'completed';

const getUserId = () => {
  try {
    return JSON.parse(localStorage.getItem('user') || '{}').id || 0;
  } catch {
    return 0;
  }
};

const USER_ID = getUserId();

const TodoApp: React.FC<{ userId: number }> = ({ userId }) => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [filter, setFilter] = useState<Filter>('all');
  const [title, setTitle] = useState('');
  const [loadingIds, setLoadingIds] = useState<number[]>([]);
  const [tempTodo, setTempTodo] = useState<Todo | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const titleInputRef = useRef<HTMLInputElement>(null);
  const editInputRef = useRef<HTMLInputElement>(null);
  const errorTimerRef = useRef<number | undefined>(undefined);

  const showError = (message: string) => {
    setError(message);
    window.clearTimeout(errorTimerRef.current);
    errorTimerRef.current = window.setTimeout(() => setError(''), 3000);
  };

  useEffect(() => {
    getTodos(userId)
      .then(setTodos)
      .catch(() => showError('Unable to load todos'))
      .finally(() => {});

    return () => window.clearTimeout(errorTimerRef.current);
  }, [userId]);

  useEffect(() => {
    if (editingId !== null) {
      editInputRef.current?.focus();
    }
  }, [editingId]);

  const setTodoLoading = (todoId: number, loading: boolean) => {
    setLoadingIds(current =>
      loading
        ? [...current.filter(id => id !== todoId), todoId]
        : current.filter(id => id !== todoId),
    );
  };

  export const App: React.FC = () => {
    if (!USER_ID) {
      return <UserWarning />;
    }

    return <TodoApp userId={USER_ID} />;
  };

  const visibleTodos = todos.filter(todo => {
    if (filter === 'active') {
      return !todo.completed;
    }

    if (filter === 'completed') {
      return todo.completed;
    }

    return true;
  });

  const activeCount = todos.filter(todo => !todo.completed).length;
  const allCompleted = todos.length > 0 && todos.every(todo => todo.completed);

  const handleAdd = async (event: React.FormEvent) => {
    event.preventDefault();

    const newTitle = title.trim();

    if (!newTitle) {
      showError('Title should not be empty');
      titleInputRef.current?.focus();

      return;
    }

    setIsAdding(true);
    setError('');
    setTempTodo({
      id: 0,
      userId,
      title: newTitle,
      completed: false,
    });

    try {
      await new Promise(resolve => window.setTimeout(resolve, 100));
      const created = await createTodo(userId, newTitle);

      setTodos(current => [...current, created]);
      setTitle('');
    } catch {
      showError('Unable to add a todo');
    } finally {
      setTempTodo(null);
      setIsAdding(false);
      window.setTimeout(() => titleInputRef.current?.focus(), 0);
    }
  };

  const handleDelete = async (todoId: number) => {
    setTodoLoading(todoId, true);

    try {
      await new Promise(resolve => window.setTimeout(resolve, 100));
      await deleteTodo(todoId);
      setTodos(current => current.filter(todo => todo.id !== todoId));
      setEditingId(current => (current === todoId ? null : current));
    } catch {
      showError('Unable to delete a todo');
    } finally {
      setTodoLoading(todoId, false);
      titleInputRef.current?.focus();
    }
  };

  const handleToggle = async (todo: Todo) => {
    setTodoLoading(todo.id, true);

    try {
      await new Promise(resolve => window.setTimeout(resolve, 100));
      const updated = await updateTodo(todo.id, { completed: !todo.completed });

      setTodos(current =>
        current.map(item => (item.id === todo.id ? updated : item)),
      );
    } catch {
      showError('Unable to update a todo');
    } finally {
      setTodoLoading(todo.id, false);
    }
  };

  const handleToggleAll = async () => {
    const shouldComplete = !allCompleted;
    const changedTodos = todos.filter(
      todo => todo.completed !== shouldComplete,
    );

    await Promise.all(
      changedTodos.map(async todo => {
        setTodoLoading(todo.id, true);

        try {
          await new Promise(resolve => window.setTimeout(resolve, 100));
          const updated = await updateTodo(todo.id, {
            completed: shouldComplete,
          });

          setTodos(current =>
            current.map(item => (item.id === todo.id ? updated : item)),
          );
        } catch {
          showError('Unable to update a todo');
        } finally {
          setTodoLoading(todo.id, false);
        }
      }),
    );
  };

  const handleClearCompleted = async () => {
    const completedTodos = todos.filter(todo => todo.completed);

    await Promise.all(
      completedTodos.map(async todo => {
        setTodoLoading(todo.id, true);

        try {
          await new Promise(resolve => window.setTimeout(resolve, 100));
          await deleteTodo(todo.id);
          setTodos(current => current.filter(item => item.id !== todo.id));
        } catch {
          showError('Unable to delete a todo');
        } finally {
          setTodoLoading(todo.id, false);
        }
      }),
    );

    titleInputRef.current?.focus();
  };

  const startEditing = (todo: Todo) => {
    setEditingId(todo.id);
    setEditTitle(todo.title);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditTitle('');
  };

  const saveRename = async (todo: Todo) => {
    if (editingId !== todo.id || loadingIds.includes(todo.id)) {
      return;
    }

    const newTitle = editTitle.trim();

    if (!newTitle) {
      await handleDelete(todo.id);

      return;
    }

    if (newTitle === todo.title) {
      cancelEditing();

      return;
    }

    setTodoLoading(todo.id, true);

    try {
      await new Promise(resolve => window.setTimeout(resolve, 100));
      const updated = await updateTodo(todo.id, { title: newTitle });

      setTodos(current =>
        current.map(item => (item.id === todo.id ? updated : item)),
      );
      cancelEditing();
    } catch {
      showError('Unable to update a todo');
    } finally {
      setTodoLoading(todo.id, false);
    }
  };

  const displayedTodos =
    tempTodo && filter !== 'completed'
      ? [...visibleTodos, tempTodo]
      : visibleTodos;

  return (
    <section className="todoapp">
      <h1 className="todoapp__title">todos</h1>

      <div className="todoapp__content">
        <header className="todoapp__header">
          {todos.length > 0 && (
            <button
              type="button"
              data-cy="ToggleAllButton"
              className={classNames('todoapp__toggle-all', {
                active: allCompleted,
              })}
              onClick={handleToggleAll}
              aria-label="Toggle all todos"
            />
          )}

          <form onSubmit={handleAdd}>
            <input
              ref={titleInputRef}
              data-cy="NewTodoField"
              type="text"
              className="todoapp__new-todo"
              placeholder="What needs to be done?"
              value={title}
              disabled={isAdding || tempTodo !== null}
              autoFocus
              onChange={event => setTitle(event.target.value)}
            />
          </form>
        </header>

        {todos.length > 0 && (
          <section className="todoapp__main">
            {displayedTodos.map(todo => (
              <div
                key={todo.id}
                data-cy="Todo"
                className={classNames('todo', { completed: todo.completed })}
              >
                <span className="todo__status-label">
                  <input
                    data-cy="TodoStatus"
                    type="checkbox"
                    className="todo__status"
                    checked={todo.completed}
                    aria-label={`Toggle ${todo.title}`}
                    onChange={() => handleToggle(todo)}
                  />
                </span>

                {editingId === todo.id ? (
                  <form
                    onSubmit={event => {
                      event.preventDefault();
                      saveRename(todo);
                    }}
                  >
                    <input
                      ref={editInputRef}
                      data-cy="TodoTitleField"
                      className="todo__title-field"
                      value={editTitle}
                      onChange={event => setEditTitle(event.target.value)}
                      onBlur={() => saveRename(todo)}
                      onKeyUp={event => {
                        if (event.key === 'Escape') {
                          cancelEditing();
                        }
                      }}
                    />
                  </form>
                ) : (
                  <>
                    <span
                      data-cy="TodoTitle"
                      className="todo__title"
                      onDoubleClick={() => startEditing(todo)}
                    >
                      {todo.title}
                    </span>

                    <button
                      type="button"
                      data-cy="TodoDelete"
                      className="todo__remove"
                      onClick={() => handleDelete(todo.id)}
                    >
                      ×
                    </button>
                  </>
                )}

                <div
                  data-cy="TodoLoader"
                  className={classNames('modal overlay', {
                    'is-active': loadingIds.includes(todo.id) || todo.id === 0,
                  })}
                >
                  <div className="modal-background" />
                  <div className="loader" />
                </div>
              </div>
            ))}
          </section>
        )}

        {todos.length > 0 && (
          <footer className="todoapp__footer">
            <span data-cy="TodosCounter" className="todo-count">
              {activeCount} {activeCount === 1 ? 'item' : 'items'} left
            </span>

            <nav data-cy="Filter" className="filter">
              {(['all', 'active', 'completed'] as Filter[]).map(type => (
                <a
                  key={type}
                  href={`#/${type}`}
                  data-cy={`FilterLink${type[0].toUpperCase()}${type.slice(1)}`}
                  className={classNames('filter__link', {
                    selected: filter === type,
                  })}
                  onClick={event => {
                    event.preventDefault();
                    setFilter(type);
                  }}
                >
                  {type[0].toUpperCase() + type.slice(1)}
                </a>
              ))}
            </nav>

            <button
              type="button"
              data-cy="ClearCompletedButton"
              className="todoapp__clear-completed"
              disabled={!todos.some(todo => todo.completed)}
              onClick={handleClearCompleted}
            >
              Clear completed
            </button>
          </footer>
        )}
      </div>

      <div
        data-cy="ErrorNotification"
        className={classNames(
          'notification is-danger is-light has-text-weight-normal',
          { hidden: !error },
        )}
      >
        <button
          type="button"
          data-cy="HideErrorButton"
          className="delete"
          aria-label="Hide error"
          onClick={() => setError('')}
        />
        {error}
      </div>
    </section>
  );
};
