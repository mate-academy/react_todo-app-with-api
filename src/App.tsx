/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable jsx-a11y/control-has-associated-label */
import React, { useEffect, useRef, useState } from 'react';
import cn from 'classnames';
import { UserWarning } from './UserWarning';
import {
  USER_ID,
  createTodo,
  deleteTodo,
  getTodos,
  updateTodo,
} from './api/todos';
import { TodoItem } from './components/TodoItem';
import { Todo } from './types/Todo';
import { TodoUpdate } from './types/TodoUpdate';
import { Status } from './types/Status';
import { ErrorMessage } from './types/ErrorMessage';

const FILTER_LINKS = [
  { status: Status.All, href: '#/', label: 'All', dataCy: 'FilterLinkAll' },
  {
    status: Status.Active,
    href: '#/active',
    label: 'Active',
    dataCy: 'FilterLinkActive',
  },
  {
    status: Status.Completed,
    href: '#/completed',
    label: 'Completed',
    dataCy: 'FilterLinkCompleted',
  },
];

function getVisibleTodos(todos: Todo[], status: Status): Todo[] {
  switch (status) {
    case Status.Active:
      return todos.filter((todo: Todo) => !todo.completed);

    case Status.Completed:
      return todos.filter((todo: Todo) => todo.completed);

    default:
      return todos;
  }
}

export const App: React.FC = () => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [tempTodo, setTempTodo] = useState<Todo | null>(null);
  const [title, setTitle] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [loadingIds, setLoadingIds] = useState<number[]>([]);
  const [status, setStatus] = useState<Status>(Status.All);
  const [errorMessage, setErrorMessage] = useState<ErrorMessage>(
    ErrorMessage.None,
  );

  const newTodoField = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setErrorMessage(ErrorMessage.None);

    getTodos()
      .then((loadedTodos: Todo[]) => setTodos(loadedTodos))
      .catch(() => setErrorMessage(ErrorMessage.Load));
  }, []);

  useEffect(() => {
    if (!isSubmitting) {
      newTodoField.current?.focus();
    }
  }, [isSubmitting, todos]);

  useEffect(() => {
    if (errorMessage === ErrorMessage.None) {
      return undefined;
    }

    const timerId: number = window.setTimeout(() => {
      setErrorMessage(ErrorMessage.None);
    }, 3000);

    return () => window.clearTimeout(timerId);
  }, [errorMessage]);

  if (!USER_ID) {
    return <UserWarning />;
  }

  const addLoadingId = (todoId: number): void => {
    setLoadingIds((current: number[]) => [...current, todoId]);
  };

  const removeLoadingId = (todoId: number): void => {
    setLoadingIds((current: number[]) =>
      current.filter((id: number) => id !== todoId),
    );
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>): void => {
    event.preventDefault();

    const trimmedTitle: string = title.trim();

    if (trimmedTitle === '') {
      setErrorMessage(ErrorMessage.EmptyTitle);

      return;
    }

    setErrorMessage(ErrorMessage.None);
    setIsSubmitting(true);
    setTempTodo({
      id: 0,
      userId: USER_ID,
      title: trimmedTitle,
      completed: false,
    });

    createTodo(trimmedTitle)
      .then((newTodo: Todo) => {
        setTodos((current: Todo[]) => [...current, newTodo]);
        setTitle('');
      })
      .catch(() => setErrorMessage(ErrorMessage.Add))
      .finally(() => {
        setTempTodo(null);
        setIsSubmitting(false);
      });
  };

  const handleDelete = (todoId: number): Promise<boolean> => {
    setErrorMessage(ErrorMessage.None);
    addLoadingId(todoId);

    return deleteTodo(todoId)
      .then(() => {
        setTodos((current: Todo[]) =>
          current.filter((todo: Todo) => todo.id !== todoId),
        );

        return true;
      })
      .catch(() => {
        setErrorMessage(ErrorMessage.Delete);

        return false;
      })
      .finally(() => removeLoadingId(todoId));
  };

  const handleUpdate = (todoId: number, data: TodoUpdate): Promise<boolean> => {
    setErrorMessage(ErrorMessage.None);
    addLoadingId(todoId);

    return updateTodo(todoId, data)
      .then((updatedTodo: Todo) => {
        setTodos((current: Todo[]) =>
          current.map((todo: Todo) =>
            todo.id === todoId ? updatedTodo : todo,
          ),
        );

        return true;
      })
      .catch(() => {
        setErrorMessage(ErrorMessage.Update);

        return false;
      })
      .finally(() => removeLoadingId(todoId));
  };

  const handleClearCompleted = (): void => {
    todos
      .filter((todo: Todo) => todo.completed)
      .forEach((todo: Todo) => handleDelete(todo.id));
  };

  const activeTodosCount: number = todos.filter(
    (todo: Todo) => !todo.completed,
  ).length;
  const hasCompletedTodos: boolean = todos.length > activeTodosCount;
  const visibleTodos: Todo[] = getVisibleTodos(todos, status);

  const handleToggleAll = (): void => {
    const newCompleted: boolean = activeTodosCount > 0;

    todos
      .filter((todo: Todo) => todo.completed !== newCompleted)
      .forEach((todo: Todo) => {
        handleUpdate(todo.id, { completed: newCompleted });
      });
  };

  return (
    <div className="todoapp">
      <h1 className="todoapp__title">todos</h1>

      <div className="todoapp__content">
        <header className="todoapp__header">
          {todos.length > 0 && (
            <button
              type="button"
              className={cn('todoapp__toggle-all', {
                active: activeTodosCount === 0,
              })}
              data-cy="ToggleAllButton"
              onClick={handleToggleAll}
            />
          )}

          <form onSubmit={handleSubmit}>
            <input
              data-cy="NewTodoField"
              type="text"
              ref={newTodoField}
              className="todoapp__new-todo"
              placeholder="What needs to be done?"
              value={title}
              disabled={isSubmitting}
              onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                setTitle(event.target.value);
              }}
            />
          </form>
        </header>

        {(todos.length > 0 || tempTodo) && (
          <section className="todoapp__main" data-cy="TodoList">
            {visibleTodos.map((todo: Todo) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                isLoading={loadingIds.includes(todo.id)}
                onDelete={handleDelete}
                onUpdate={handleUpdate}
              />
            ))}

            {tempTodo && (
              <TodoItem
                todo={tempTodo}
                isLoading
                onDelete={handleDelete}
                onUpdate={handleUpdate}
              />
            )}
          </section>
        )}

        {todos.length > 0 && (
          <footer className="todoapp__footer" data-cy="Footer">
            <span className="todo-count" data-cy="TodosCounter">
              {`${activeTodosCount} items left`}
            </span>

            <nav className="filter" data-cy="Filter">
              {FILTER_LINKS.map(link => (
                <a
                  key={link.status}
                  href={link.href}
                  className={cn('filter__link', {
                    selected: status === link.status,
                  })}
                  data-cy={link.dataCy}
                  onClick={() => setStatus(link.status)}
                >
                  {link.label}
                </a>
              ))}
            </nav>

            <button
              type="button"
              className="todoapp__clear-completed"
              data-cy="ClearCompletedButton"
              disabled={!hasCompletedTodos}
              onClick={handleClearCompleted}
            >
              Clear completed
            </button>
          </footer>
        )}
      </div>

      <div
        data-cy="ErrorNotification"
        className={cn(
          'notification is-danger is-light has-text-weight-normal',
          { hidden: errorMessage === ErrorMessage.None },
        )}
      >
        <button
          data-cy="HideErrorButton"
          type="button"
          className="delete"
          onClick={() => setErrorMessage(ErrorMessage.None)}
        />
        {errorMessage}
      </div>
    </div>
  );
};
