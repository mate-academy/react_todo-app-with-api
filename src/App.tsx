/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable jsx-a11y/control-has-associated-label */
import React, { useEffect, useState, useRef } from 'react';
import { UserWarning } from './UserWarning';
import { Todo } from './types/Todo';
import { StatusFilter } from './types/StatusFilter';
import { ErrorMessage } from './types/ErrorMessage';
import {
  createTodos,
  deleteTodos,
  getTodos,
  updateStatusTodos,
  updateStatusTodosAll,
  updateTodoTitle,
  USER_ID,
} from './api/todos';
import { TodosList } from './components/TodosList/TodosList';
import { TodosFooter } from './components/TodosFooter';

export const App: React.FC = () => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const newTodoFieldRef = useRef<HTMLInputElement>(null);
  const [errorMessage, setErrorMessage] = useState<ErrorMessage | ''>('');
  const [loadingTodoIds, setLoadingTodoIds] = useState<number[]>([]);
  const [title, setTitle] = useState('');
  const [tempTodo, setTempTodo] = useState<Todo | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingTodoId, setEditingTodoId] = useState<number | null>(null);

  const activeTodosCount = todos.filter(todo => !todo.completed).length;
  const completedTodos = todos.filter(todo => todo.completed);
  const hasCompletedTodos = completedTodos.length > 0;

  useEffect(() => {
    setErrorMessage('');

    getTodos()
      .then(todosFromServer => {
        setTodos(todosFromServer);
      })
      .catch(() => {
        setErrorMessage(ErrorMessage.LoadTodos);
      });
  }, []);

  useEffect(() => {
    if (!errorMessage) {
      return;
    }

    const timerId = window.setTimeout(() => {
      setErrorMessage('');
    }, 3000);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [errorMessage]);

  useEffect(() => {
    if (USER_ID) {
      newTodoFieldRef.current?.focus();
    }
  }, []);

  useEffect(() => {
    if (!isSubmitting) {
      newTodoFieldRef.current?.focus();
    }
  }, [isSubmitting]);

  if (!USER_ID) {
    return <UserWarning />;
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage('');

    const normalizedTitle = title.trim();

    if (!normalizedTitle) {
      setErrorMessage(ErrorMessage.EmptyTitle);

      return;
    }

    setIsSubmitting(true);
    setTempTodo({
      id: 0,
      title: normalizedTitle,
      userId: USER_ID,
      completed: false,
    });

    createTodos(normalizedTitle)
      .then(createTodo => {
        setTodos(currentTodos => [...currentTodos, createTodo]);
        setTitle('');
      })
      .catch(() => {
        setErrorMessage(ErrorMessage.AddTodo);
      })
      .finally(() => {
        setTempTodo(null);
        setIsSubmitting(false);
      });
  }

  function handleToggleCompleted(todo: Todo) {
    setErrorMessage('');
    setLoadingTodoIds(currentIds => [...currentIds, todo.id]);

    updateStatusTodos(todo)
      .then(updatedTodo => {
        setTodos(currentTodos => {
          const newTodos = [...currentTodos];
          const index = newTodos.findIndex(task => task.id === updatedTodo.id);

          newTodos.splice(index, 1, updatedTodo);

          return newTodos;
        });
      })
      .catch(() => {
        setErrorMessage(ErrorMessage.UpdateTodo);
      })
      .finally(() => {
        setLoadingTodoIds(currentIds =>
          currentIds.filter(id => id !== todo.id),
        );
        newTodoFieldRef.current?.focus();
      });
  }

  function handleDeleteTodo(todoId: number) {
    setErrorMessage('');
    setLoadingTodoIds(currentIds => [...currentIds, todoId]);

    deleteTodos(todoId)
      .then(() => {
        setTodos(currentTodos =>
          currentTodos.filter(todo => todo.id !== todoId),
        );
      })
      .catch(() => {
        setErrorMessage(ErrorMessage.DeleteTodo);
      })
      .finally(() => {
        setLoadingTodoIds(currentIds => currentIds.filter(id => id !== todoId));
        newTodoFieldRef.current?.focus();
      });
  }

  const hasActiveTodos = activeTodosCount > 0;
  const nextCompletedStatus = hasActiveTodos;

  async function handleToggleAll() {
    if (todos.length === 0) {
      return;
    }

    setErrorMessage('');

    const todosToUpdate = todos.filter(
      todo => todo.completed !== nextCompletedStatus,
    );
    const idsToUpdate = todosToUpdate.map(todo => todo.id);

    setLoadingTodoIds(currentIds => [...currentIds, ...idsToUpdate]);

    const results = await Promise.allSettled(
      todosToUpdate.map(todo =>
        updateStatusTodosAll(todo, nextCompletedStatus)
          .then(updatedTodo => {
            setTodos(currentTodos =>
              currentTodos.map(item =>
                item.id === updatedTodo.id ? updatedTodo : item,
              ),
            );
          })
          .finally(() => {
            setLoadingTodoIds(currentIds =>
              currentIds.filter(id => id !== todo.id),
            );
          }),
      ),
    );

    if (results.some(result => result.status === 'rejected')) {
      setErrorMessage(ErrorMessage.UpdateTodo);
    }

    newTodoFieldRef.current?.focus();
  }

  function startEditing(todo: Todo) {
    setErrorMessage('');
    setEditingTodoId(todo.id);
  }

  function cancelEditing() {
    setEditingTodoId(null);
  }

  function saveTodoTitle(todo: Todo, nextTitle: string) {
    const trimmedTitle = nextTitle.trim();

    if (trimmedTitle === todo.title.trim()) {
      cancelEditing();

      return;
    }

    if (!trimmedTitle) {
      setErrorMessage('');
      setLoadingTodoIds(currentIds => [...currentIds, todo.id]);

      deleteTodos(todo.id)
        .then(() => {
          setTodos(currentTodos =>
            currentTodos.filter(item => item.id !== todo.id),
          );
          cancelEditing();
          newTodoFieldRef.current?.focus();
        })
        .catch(() => {
          setErrorMessage(ErrorMessage.DeleteTodo);
        })
        .finally(() => {
          setLoadingTodoIds(currentIds =>
            currentIds.filter(id => id !== todo.id),
          );
        });

      return;
    }

    setErrorMessage('');
    setLoadingTodoIds(currentIds => [...currentIds, todo.id]);

    updateTodoTitle({
      ...todo,
      title: trimmedTitle,
    })
      .then(updatedTodo => {
        setTodos(currentTodos =>
          currentTodos.map(item =>
            item.id === updatedTodo.id ? updatedTodo : item,
          ),
        );
        cancelEditing();
      })
      .catch(() => {
        setErrorMessage(ErrorMessage.UpdateTodo);
      })
      .finally(() => {
        setLoadingTodoIds(currentIds =>
          currentIds.filter(id => id !== todo.id),
        );
      });
  }

  async function handleClearCompleted() {
    if (completedTodos.length === 0) {
      return;
    }

    setErrorMessage('');
    const idsToDelete = completedTodos.map(todo => todo.id);

    setLoadingTodoIds(currentIds => [...currentIds, ...idsToDelete]);

    const results = await Promise.allSettled(
      completedTodos.map(todo =>
        deleteTodos(todo.id)
          .then(() => {
            setTodos(currentTodos =>
              currentTodos.filter(item => item.id !== todo.id),
            );
          })
          .finally(() => {
            setLoadingTodoIds(currentIds =>
              currentIds.filter(id => id !== todo.id),
            );
          }),
      ),
    );

    if (results.some(result => result.status === 'rejected')) {
      setErrorMessage(ErrorMessage.DeleteTodo);
    }

    newTodoFieldRef.current?.focus();
  }

  const visibleTodos = todos.filter(todo => {
    const filter =
      statusFilter === 'all' ||
      (statusFilter === 'completed' && todo.completed) ||
      (statusFilter === 'active' && !todo.completed);

    return filter;
  });

  return (
    <div className="todoapp">
      <h1 className="todoapp__title">todos</h1>

      <div className="todoapp__content">
        <header className="todoapp__header">
          {todos.length > 0 && (
            <button
              type="button"
              className={`todoapp__toggle-all ${activeTodosCount === 0 ? 'active' : ''}`}
              data-cy="ToggleAllButton"
              onClick={handleToggleAll}
            />
          )}

          <form onSubmit={handleSubmit}>
            <input
              ref={newTodoFieldRef}
              data-cy="NewTodoField"
              type="text"
              className="todoapp__new-todo"
              placeholder="What needs to be done?"
              value={title}
              onChange={event => setTitle(event.target.value)}
              disabled={isSubmitting}
              autoFocus
            />
          </form>
        </header>

        <TodosList
          todos={visibleTodos}
          editingTodoId={editingTodoId}
          onStartEditing={startEditing}
          onCancelEditing={cancelEditing}
          onSaveTodoTitle={saveTodoTitle}
          handleToggleCompleted={handleToggleCompleted}
          loadingTodoIds={loadingTodoIds}
          handleDeleteTodo={handleDeleteTodo}
          tempTodo={tempTodo}
        />

        {(todos.length > 0 || tempTodo !== null) && (
          <TodosFooter
            activeTodosCount={activeTodosCount}
            statusFilter={statusFilter}
            setStatusFilter={setStatusFilter}
            hasCompletedTodos={hasCompletedTodos}
            handleClearCompleted={handleClearCompleted}
          />
        )}
      </div>
      <div
        data-cy="ErrorNotification"
        className={`notification is-danger is-light has-text-weight-normal ${!errorMessage ? 'hidden' : ''}`}
      >
        <button
          data-cy="HideErrorButton"
          type="button"
          className="delete"
          onClick={() => setErrorMessage('')}
        />
        {errorMessage}
      </div>
    </div>
  );
};
