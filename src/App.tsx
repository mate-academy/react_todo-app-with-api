/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable jsx-a11y/control-has-associated-label */

import React, { useEffect, useRef, useState } from 'react';
import { UserWarning } from './UserWarning';
import {
  addTodo,
  deleteTodo,
  getTodos,
  updateTodo,
  USER_ID,
} from './api/todos';
import { Todo } from './types/Todo';

type Filter = 'all' | 'active' | 'completed';

export const App: React.FC = () => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [filter, setFilter] = useState<Filter>(
    window.location.hash === '#/active'
      ? 'active'
      : window.location.hash === '#/completed'
        ? 'completed'
        : 'all',
  );
  const [error, setError] = useState('');
  const [newTodoTitle, setNewTodoTitle] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [pendingTodoId, setPendingTodoId] = useState<number | null>(null);
  const [pendingDeleteIds, setPendingDeleteIds] = useState<number[]>([]);
  const [pendingUpdateIds, setPendingUpdateIds] = useState<number[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState('');

  const inputRef = useRef<HTMLInputElement>(null);
  const cancelEditRef = useRef(false);
  const errorTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showError = (message: string) => {
    if (errorTimeout.current) {
      clearTimeout(errorTimeout.current);
    }

    setError(message);

    errorTimeout.current = setTimeout(() => {
      setError('');
    }, 3000);
  };

  const hideError = () => {
    if (errorTimeout.current) {
      clearTimeout(errorTimeout.current);
    }

    setError('');
  };

  useEffect(() => {
    getTodos()
      .then(setTodos)
      .catch(() => {
        showError('Unable to load todos');
      });

    return () => {
      if (errorTimeout.current) {
        clearTimeout(errorTimeout.current);
      }
    };
  }, []);

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;

      if (hash === '#/active') {
        setFilter('active');
      } else if (hash === '#/completed') {
        setFilter('completed');
      } else {
        setFilter('all');
      }
    };

    window.addEventListener('hashchange', handleHashChange);

    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  useEffect(() => {
    if (!isAdding) {
      inputRef.current?.focus();
    }
  }, [isAdding]);

  if (!USER_ID) {
    return <UserWarning />;
  }

  const handleAddTodo = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const title = newTodoTitle.trim();

    if (!title) {
      showError('Title should not be empty');
      inputRef.current?.focus();

      return;
    }

    hideError();

    const tempId = -Date.now();

    const tempTodo: Todo = {
      id: tempId,
      userId: USER_ID,
      title,
      completed: false,
    };

    setTodos(currentTodos => [...currentTodos, tempTodo]);
    setPendingTodoId(tempId);
    setIsAdding(true);

    addTodo(title)
      .then(createdTodo => {
        setTodos(currentTodos =>
          currentTodos.map(todo => (todo.id === tempId ? createdTodo : todo)),
        );

        setNewTodoTitle('');
      })
      .catch(() => {
        setTodos(currentTodos =>
          currentTodos.filter(todo => todo.id !== tempId),
        );

        showError('Unable to add a todo');
      })
      .finally(() => {
        setIsAdding(false);
        setPendingTodoId(null);
      });
  };

  const handleDeleteTodo = (todoId: number) => {
    if (pendingDeleteIds.includes(todoId)) {
      return;
    }

    hideError();

    setPendingDeleteIds(currentIds => [...currentIds, todoId]);

    deleteTodo(todoId)
      .then(() => {
        setTodos(currentTodos =>
          currentTodos.filter(todo => todo.id !== todoId),
        );
      })
      .catch(() => {
        showError('Unable to delete a todo');
      })
      .finally(() => {
        setPendingDeleteIds(currentIds =>
          currentIds.filter(id => id !== todoId),
        );

        inputRef.current?.focus();
      });
  };

  const handleClearCompleted = () => {
    const completedTodos = todos.filter(todo => todo.completed);

    if (completedTodos.length === 0) {
      return;
    }

    hideError();

    const completedIds = completedTodos.map(todo => todo.id);

    setPendingDeleteIds(currentIds => [
      ...currentIds,
      ...completedIds.filter(id => !currentIds.includes(id)),
    ]);

    Promise.all(
      completedTodos.map(todo =>
        deleteTodo(todo.id)
          .then(() => {
            setTodos(currentTodos =>
              currentTodos.filter(currentTodo => currentTodo.id !== todo.id),
            );
          })
          .catch(() => {
            showError('Unable to delete a todo');
          }),
      ),
    ).finally(() => {
      setPendingDeleteIds(currentIds =>
        currentIds.filter(id => !completedIds.includes(id)),
      );

      inputRef.current?.focus();
    });
  };

  const handleToggleTodo = (todo: Todo) => {
    if (pendingUpdateIds.includes(todo.id)) {
      return;
    }

    hideError();

    setPendingUpdateIds(currentIds => [...currentIds, todo.id]);

    updateTodo(todo.id, { completed: !todo.completed })
      .then(updatedTodo => {
        setTodos(currentTodos =>
          currentTodos.map(currentTodo =>
            currentTodo.id === todo.id ? updatedTodo : currentTodo,
          ),
        );
      })
      .catch(() => {
        showError('Unable to update a todo');
      })
      .finally(() => {
        setPendingUpdateIds(currentIds =>
          currentIds.filter(id => id !== todo.id),
        );
      });
  };

  const handleToggleAll = () => {
    const targetCompleted = !(
      todos.length > 0 && todos.every(todo => todo.completed)
    );

    todos
      .filter(todo => todo.completed !== targetCompleted)
      .forEach(handleToggleTodo);
  };

  const handleStartEdit = (todo: Todo) => {
    cancelEditRef.current = false;
    setEditingId(todo.id);
    setEditTitle(todo.title);
  };

  const handleCancelEdit = () => {
    cancelEditRef.current = true;
    setEditingId(null);
  };

  const handleEditKey = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      handleCancelEdit();
    }
  };

  const handleSaveEdit = (todo: Todo) => {
    if (cancelEditRef.current || pendingUpdateIds.includes(todo.id)) {
      return;
    }

    const title = editTitle.trim();

    if (title === todo.title) {
      setEditingId(null);

      return;
    }

    hideError();

    setPendingUpdateIds(currentIds => [...currentIds, todo.id]);

    if (!title) {
      deleteTodo(todo.id)
        .then(() => {
          setTodos(currentTodos =>
            currentTodos.filter(currentTodo => currentTodo.id !== todo.id),
          );

          setEditingId(null);
        })
        .catch(() => {
          showError('Unable to delete a todo');
        })
        .finally(() => {
          setPendingUpdateIds(currentIds =>
            currentIds.filter(id => id !== todo.id),
          );
        });

      return;
    }

    updateTodo(todo.id, { title })
      .then(updatedTodo => {
        setTodos(currentTodos =>
          currentTodos.map(currentTodo =>
            currentTodo.id === todo.id ? updatedTodo : currentTodo,
          ),
        );

        setEditingId(null);
      })
      .catch(() => {
        showError('Unable to update a todo');
      })
      .finally(() => {
        setPendingUpdateIds(currentIds =>
          currentIds.filter(id => id !== todo.id),
        );
      });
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

  const activeTodosCount = todos.filter(
    todo => !todo.completed && todo.id !== pendingTodoId,
  ).length;

  const allCompleted = todos.length > 0 && todos.every(todo => todo.completed);

  return (
    <div className="todoapp">
      <h1 className="todoapp__title">todos</h1>

      <div className="todoapp__content">
        <header className="todoapp__header">
          {todos.length > 0 && (
            <button
              type="button"
              className={`todoapp__toggle-all ${allCompleted ? 'active' : ''}`}
              data-cy="ToggleAllButton"
              onClick={handleToggleAll}
            />
          )}

          <form onSubmit={handleAddTodo}>
            <input
              ref={inputRef}
              data-cy="NewTodoField"
              type="text"
              className="todoapp__new-todo"
              placeholder="What needs to be done?"
              value={newTodoTitle}
              onChange={event => setNewTodoTitle(event.target.value)}
              disabled={isAdding}
              autoFocus
            />
          </form>
        </header>

        <section className="todoapp__main" data-cy="TodoList">
          {visibleTodos.map(todo => {
            const isLoading =
              todo.id === pendingTodoId ||
              pendingDeleteIds.includes(todo.id) ||
              pendingUpdateIds.includes(todo.id);

            return (
              <div
                key={todo.id}
                data-cy="Todo"
                className={`todo ${todo.completed ? 'completed' : ''} ${isLoading ? 'is-loading' : ''}`}
              >
                <label className="todo__status-label">
                  <input
                    data-cy="TodoStatus"
                    type="checkbox"
                    className="todo__status"
                    checked={todo.completed}
                    onChange={() => handleToggleTodo(todo)}
                  />
                </label>

                {editingId === todo.id ? (
                  <form
                    onSubmit={event => {
                      event.preventDefault();
                      handleSaveEdit(todo);
                    }}
                  >
                    <input
                      data-cy="TodoTitleField"
                      type="text"
                      className="todo__title-field"
                      placeholder="Empty todo will be deleted"
                      value={editTitle}
                      onChange={event => setEditTitle(event.target.value)}
                      onBlur={() => handleSaveEdit(todo)}
                      onKeyDown={handleEditKey}
                      onKeyUp={handleEditKey}
                      autoFocus
                    />
                  </form>
                ) : (
                  <>
                    <span
                      data-cy="TodoTitle"
                      className="todo__title"
                      onDoubleClick={() => handleStartEdit(todo)}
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
                  className={`modal overlay ${isLoading ? 'is-active' : ''}`}
                >
                  <div className="modal-background has-background-white-ter" />
                  <div className="loader" />
                </div>
              </div>
            );
          })}
        </section>

        {todos.length > 0 && (
          <footer className="todoapp__footer" data-cy="Footer">
            <span className="todo-count" data-cy="TodosCounter">
              {activeTodosCount} items left
            </span>

            <nav className="filter" data-cy="Filter">
              <a
                href="#/"
                className={`filter__link ${filter === 'all' ? 'selected' : ''}`}
                data-cy="FilterLinkAll"
                onClick={() => setFilter('all')}
              >
                All
              </a>

              <a
                href="#/active"
                className={`filter__link ${filter === 'active' ? 'selected' : ''}`}
                data-cy="FilterLinkActive"
                onClick={() => setFilter('active')}
              >
                Active
              </a>

              <a
                href="#/completed"
                className={`filter__link ${filter === 'completed' ? 'selected' : ''}`}
                data-cy="FilterLinkCompleted"
                onClick={() => setFilter('completed')}
              >
                Completed
              </a>
            </nav>

            <button
              type="button"
              className="todoapp__clear-completed"
              data-cy="ClearCompletedButton"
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
        className={`notification is-danger is-light has-text-weight-normal ${error ? '' : 'hidden'}`}
      >
        <button
          data-cy="HideErrorButton"
          type="button"
          className="delete"
          onClick={hideError}
        />
        {error}
      </div>
    </div>
  );
};
