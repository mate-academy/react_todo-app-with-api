
/* eslint-disable max-len */
/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable jsx-a11y/control-has-associated-label */

import React, { useEffect, useRef, useState } from 'react';
import { UserWarning } from './UserWarning';

import {
  USER_ID,
  getTodos,
  createTodo,
  deleteTodo as deleteTodoAPI,
  updateTodo,
} from './api/todos';

type Todo = {
  id: number;
  userId: number;
  title: string;
  completed: boolean;
};

export const App: React.FC = () => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [tempTodo, setTempTodo] = useState<Todo | null>(null);

  const [error, setError] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');

  const [newTitle, setNewTitle] = useState('');
  const [loading, setLoading] = useState(false);

  const [processingIds, setProcessingIds] = useState<number[]>([]);
  const [shouldFocus, setShouldFocus] = useState(false);

  // Редагування Todo
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState('');

  const inputRef = useRef<HTMLInputElement>(null);
  const editInputRef = useRef<HTMLInputElement>(null);

  // Захист від подвійного запиту
  const isSavingEdit = useRef(false);

  // Не зберігати зміни після Escape
  const cancelEditOnBlur = useRef(false);

  // Фокус на головному полі введення
  useEffect(() => {
    if (shouldFocus) {
      inputRef.current?.focus();
      setShouldFocus(false);
    }
  }, [shouldFocus]);

  // Фокус на полі редагування
  useEffect(() => {
    if (editingId !== null) {
      editInputRef.current?.focus();
    }
  }, [editingId]);

  // Повідомлення про помилки
  const showError = (message: string) => {
    setError(message);

    setTimeout(() => {
      setError('');
    }, 3000);
  };

  // Завантаження Todo
  useEffect(() => {
    getTodos()
      .then(setTodos)
      .catch(() => showError('Unable to load todos'));
  }, []);

  // Додавання Todo
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const trimmed = newTitle.trim();

    if (!trimmed) {
      showError('Title should not be empty');
      setShouldFocus(true);

      return;
    }

    const temp: Todo = {
      id: 0,
      userId: USER_ID,
      title: trimmed,
      completed: false,
    };

    setTempTodo(temp);
    setLoading(true);

    createTodo(temp)
      .then(todo => {
        setTodos(prev => [...prev, todo]);
        setNewTitle('');
        setTempTodo(null);
        setShouldFocus(true);
      })
      .catch(() => {
        showError('Unable to add a todo');
        setTempTodo(null);
        setShouldFocus(true);
      })
      .finally(() => setLoading(false));
  };

  // Видалення Todo
  const handleDelete = (id: number) => {
    setProcessingIds(prev => [...prev, id]);

    deleteTodoAPI(id)
      .then(() => {
        setTodos(prev => prev.filter(todo => todo.id !== id));
        setShouldFocus(true);
      })
      .catch(() => {
        showError('Unable to delete a todo');
        setShouldFocus(true);
      })
      .finally(() => {
        setProcessingIds(prev => prev.filter(pid => pid !== id));
      });
  };

  // Зміна статусу одного Todo
  const handleToggle = (todo: Todo) => {
    const updatedData = {
      completed: !todo.completed,
    };

    setProcessingIds(prev => [...prev, todo.id]);

    updateTodo(todo.id, updatedData)
      .then(updatedTodo => {
        setTodos(prev =>
          prev.map(currentTodo =>
            currentTodo.id === updatedTodo.id ? updatedTodo : currentTodo,
          ),
        );
      })
      .catch(() => {
        showError('Unable to update a todo');
      })
      .finally(() => {
        setProcessingIds(prev => prev.filter(id => id !== todo.id));
      });
  };

  // Зміна статусу всіх Todo
  const handleToggleAll = () => {
    const shouldComplete = !todos.every(todo => todo.completed);

    const todosToUpdate = todos.filter(
      todo => todo.completed !== shouldComplete,
    );

    setProcessingIds(prev => [
      ...new Set([
        ...prev,
        ...todosToUpdate.map(todo => todo.id),
      ]),
    ]);

    todosToUpdate.forEach(todo => {
      updateTodo(todo.id, { completed: shouldComplete })
        .then(updatedTodo => {
          setTodos(prev =>
            prev.map(currentTodo =>
              currentTodo.id === updatedTodo.id
                ? updatedTodo
                : currentTodo,
            ),
          );
        })
        .catch(() => {
          showError('Unable to update a todo');
        })
        .finally(() => {
          setProcessingIds(prev =>
            prev.filter(id => id !== todo.id),
          );
        });
    });
  };

  // Видалення всіх завершених Todo
  const handleClearCompleted = () => {
    const completed = todos.filter(todo => todo.completed);

    completed.forEach(todo => {
      handleDelete(todo.id);
    });
  };

  // Початок редагування
  const handleEditStart = (todo: Todo) => {
    isSavingEdit.current = false;
    cancelEditOnBlur.current = false;

    setEditingId(todo.id);
    setEditTitle(todo.title);
  };

  // Скасування редагування
  const handleEditCancel = () => {
    setEditingId(null);
    setEditTitle('');
  };

  // Збереження змін
  const handleEditSubmit = (todo: Todo) => {
    // Не відправляємо повторний запит
    if (isSavingEdit.current) {
      return;
    }

    const trimmedTitle = editTitle.trim();

    // Якщо назва не змінилася — закриваємо редагування
    if (trimmedTitle === todo.title) {
      handleEditCancel();

      return;
    }

    // Починаємо обробку запиту
    isSavingEdit.current = true;

    setProcessingIds(prev => [...prev, todo.id]);

    // Якщо назва порожня — видаляємо Todo
    if (!trimmedTitle) {
      deleteTodoAPI(todo.id)
        .then(() => {
          setTodos(prev => prev.filter(item => item.id !== todo.id));
          handleEditCancel();
        })
        .catch(() => {
          showError('Unable to delete a todo');
        })
        .finally(() => {
          isSavingEdit.current = false;

          setProcessingIds(prev =>
            prev.filter(id => id !== todo.id),
          );
        });

      return;
    }

    // Оновлюємо назву Todo
    updateTodo(todo.id, { title: trimmedTitle })
      .then(updatedTodo => {
        setTodos(prev =>
          prev.map(currentTodo =>
            currentTodo.id === updatedTodo.id
              ? updatedTodo
              : currentTodo,
          ),
        );

        handleEditCancel();
      })
      .catch(() => {
        showError('Unable to update a todo');
      })
      .finally(() => {
        isSavingEdit.current = false;

        setProcessingIds(prev =>
          prev.filter(id => id !== todo.id),
        );
      });
  };

  // Фільтрація Todo
  const filteredTodos = todos.filter(todo => {
    if (filter === 'active') {
      return !todo.completed;
    }

    if (filter === 'completed') {
      return todo.completed;
    }

    return true;
  });

  const visibleTodos = tempTodo
    ? [...filteredTodos, tempTodo]
    : filteredTodos;

  const activeCount = todos.filter(todo => !todo.completed).length;
  const hasCompleted = todos.some(todo => todo.completed);
  const hasTodos = todos.length > 0 || tempTodo !== null;

  if (!USER_ID) {
    return <UserWarning />;
  }

  return (
    <div className="todoapp">
      <h1 className="todoapp__title">todos</h1>

      <div className="todoapp__content">
        <header className="todoapp__header">
          {todos.length > 0 && (
            <button
              type="button"
              className={`todoapp__toggle-all ${
                todos.every(todo => todo.completed) ? 'active' : ''
              }`}
              data-cy="ToggleAllButton"
              onClick={handleToggleAll}
            />
          )}

          <form onSubmit={handleSubmit}>
            <input
              ref={inputRef}
              data-cy="NewTodoField"
              type="text"
              className="todoapp__new-todo"
              placeholder="What needs to be done?"
              value={newTitle}
              onChange={e => setNewTitle(e.target.value)}
              autoFocus
              disabled={loading}
            />
          </form>
        </header>

        {!!visibleTodos.length && (
          <section className="todoapp__main" data-cy="TodoList">
            {visibleTodos.map(todo => {
              const isTemp = todo.id === 0;
              const isProcessing = processingIds.includes(todo.id);
              const isEditing = editingId === todo.id;

              return (
                <div
                  key={isTemp ? 'temp' : todo.id}
                  data-cy="Todo"
                  className={`todo ${todo.completed ? 'completed' : ''}`}
                >
                  <label className="todo__status-label">
                    <input
                      data-cy="TodoStatus"
                      type="checkbox"
                      className="todo__status"
                      checked={todo.completed}
                      onChange={() => handleToggle(todo)}
                      disabled={isProcessing || isTemp || isEditing}
                    />
                  </label>

                  {isEditing ? (
                    <form
                      onSubmit={e => {
                        e.preventDefault();
                        handleEditSubmit(todo);
                      }}
                    >
                      <input
                        ref={editInputRef}
                        data-cy="TodoTitleField"
                        className="todo__title-field"
                        type="text"
                        value={editTitle}
                        onChange={e => setEditTitle(e.target.value)}
                        onBlur={() => {
                          if (cancelEditOnBlur.current) {
                            cancelEditOnBlur.current = false;

                            return;
                          }

                          handleEditSubmit(todo);
                        }}
                        onKeyDown={e => {
                          if (e.key === 'Escape') {
                            e.preventDefault();

                            cancelEditOnBlur.current = true;
                            handleEditCancel();
                          }
                        }}
                      />
                    </form>
                  ) : (
                    <span
                      data-cy="TodoTitle"
                      className="todo__title"
                      onDoubleClick={() => handleEditStart(todo)}
                    >
                      {todo.title}
                    </span>
                  )}

                  {!isEditing && (
                    <button
                      type="button"
                      className="todo__remove"
                      data-cy="TodoDelete"
                      onClick={() => handleDelete(todo.id)}
                      disabled={isProcessing}
                    >
                      ×
                    </button>
                  )}

                  <div
                    data-cy="TodoLoader"
                    className={`modal overlay ${
                      isTemp || isProcessing ? 'is-active' : 'is-hidden'
                    }`}
                  >
                    <div className="modal-background has-background-white-ter" />
                    <div className="loader" />
                  </div>
                </div>
              );
            })}
          </section>
        )}

        {hasTodos && (
          <footer className="todoapp__footer" data-cy="Footer">
            <span className="todo-count" data-cy="TodosCounter">
              {activeCount} items left
            </span>

            <nav className="filter" data-cy="Filter">
              <a
                href="#/"
                className={`filter__link ${
                  filter === 'all' ? 'selected' : ''
                }`}
                data-cy="FilterLinkAll"
                onClick={() => setFilter('all')}
              >
                All
              </a>

              <a
                href="#/active"
                className={`filter__link ${
                  filter === 'active' ? 'selected' : ''
                }`}
                data-cy="FilterLinkActive"
                onClick={() => setFilter('active')}
              >
                Active
              </a>

              <a
                href="#/completed"
                className={`filter__link ${
                  filter === 'completed' ? 'selected' : ''
                }`}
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
              onClick={handleClearCompleted}
              disabled={!hasCompleted}
            >
              Clear completed
            </button>
          </footer>
        )}
      </div>

      <div
        data-cy="ErrorNotification"
        className={`notification is-danger is-light ${
          error ? '' : 'hidden'
        }`}
      >
        <button
          data-cy="HideErrorButton"
          type="button"
          className="delete"
          onClick={() => setError('')}
        />
        {error}
      </div>
    </div>
  );
};
