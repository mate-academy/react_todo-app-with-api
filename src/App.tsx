/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable jsx-a11y/control-has-associated-label */
import React, { useEffect, useRef, useState } from 'react';
import { UserWarning } from './UserWarning';
import {
  addTodo,
  getTodos,
  deleteTodo,
  USER_ID,
  updateTodo,
} from './api/todos';
import type { Todo } from './types/Todo';
import { Filter } from './types/Filter';
import classNames from 'classnames';
import ErrorNotification from './components/ErrorNotification';
import TodoList from './components/TodoList';
import TodoFooter from './components/TodoFooter';
import NewTodo from './components/NewTodo';

const errorMessages = {
  LOAD_TODOS: 'Unable to load todos',
  ADD_TODO: 'Unable to add a todo',
  DELETE_TODO: 'Unable to delete a todo',
  UPDATE_TODO: 'Unable to update a todo',
  EMPTY_TITLE: 'Title should not be empty',
};

export const App: React.FC = () => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [errorMessage, setErrorMessage] = useState('');
  const [filter, setFilter] = useState<Filter>(Filter.ALL);
  const [title, setTitle] = useState<string>('');
  const [isAdding, setIsAdding] = useState(false);
  const [tempTodo, setTempTodo] = useState<Todo | null>(null);
  const [deletingTodoIds, setDeletingTodoIds] = useState<number[]>([]);
  const [updatingTodoIds, setUpdatingTodoIds] = useState<number[]>([]);
  const [isEdited, setIsEdited] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const trimmedTitle = title.trim();

  const visibleTodos = todos.filter(todo => {
    if (filter === Filter.COMPLETED) {
      return todo.completed;
    }

    if (filter === Filter.ACTIVE) {
      return !todo.completed;
    }

    return true;
  });

  const hasTodos = todos.length > 0;
  const itemsLeft = todos.filter(todo => !todo.completed).length;
  const completedCount = todos.filter(todo => todo.completed).length;

  const handleClearCompleted = () => {
    const completedTodos = todos.filter(todo => todo.completed);

    setDeletingTodoIds(currentIds => [
      ...currentIds,
      ...completedTodos.map(todo => todo.id),
    ]);

    Promise.allSettled(completedTodos.map(todo => deleteTodo(todo.id)))
      .then(results => {
        const successfulIds: number[] = [];

        results.forEach((result, index) => {
          if (result.status === 'fulfilled') {
            successfulIds.push(completedTodos[index].id);
          }
        });

        setTodos(currentTodos =>
          currentTodos.filter(todo => !successfulIds.includes(todo.id)),
        );

        if (results.some(result => result.status === 'rejected')) {
          setErrorMessage(errorMessages.DELETE_TODO);
        }
      })
      .finally(() => {
        setDeletingTodoIds(currentIds =>
          currentIds.filter(id => !completedTodos.some(todo => todo.id === id)),
        );
        inputRef.current?.focus();
      });
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (trimmedTitle.length === 0) {
      setErrorMessage(errorMessages.EMPTY_TITLE);

      return;
    }

    setTempTodo({
      id: 0,
      userId: USER_ID,
      title: trimmedTitle,
      completed: false,
    });

    setIsAdding(true);

    addTodo(trimmedTitle)
      .then(newTodo => {
        setTodos(currentTodos => [...currentTodos, newTodo]);
        setTitle('');
      })
      .catch(() => {
        setErrorMessage(errorMessages.ADD_TODO);
      })
      .finally(() => {
        setIsAdding(false);
        setTempTodo(null);
      });
  };

  const handleDelete = (todoId: number) => {
    setDeletingTodoIds(currentIds => [...currentIds, todoId]);
    deleteTodo(todoId)
      .then(() => {
        setTodos(currentTodos =>
          currentTodos.filter(todo => todo.id !== todoId),
        );
      })
      .catch(() => {
        setErrorMessage(errorMessages.DELETE_TODO);
      })
      .finally(() => {
        setDeletingTodoIds(currentIds =>
          currentIds.filter(id => id !== todoId),
        );
        inputRef.current?.focus();
      });
  };

  const handleToggle = (todoId: number) => {
    const todo = todos.find(item => item.id === todoId);

    if (!todo) {
      return;
    }

    const newCompleted = !todo.completed;

    setUpdatingTodoIds(currentIds => [...currentIds, todoId]);
    updateTodo(todoId, { completed: newCompleted })
      .then(() => {
        setTodos(currentTodos =>
          currentTodos.map(item => {
            if (item.id === todoId) {
              return { ...item, completed: newCompleted };
            }

            return item;
          }),
        );
      })
      .catch(() => {
        setErrorMessage(errorMessages.UPDATE_TODO);
      })
      .finally(() => {
        setUpdatingTodoIds(currentIds =>
          currentIds.filter(id => id !== todoId),
        );
      });
  };

  const handleToggleAll = () => {
    const allCompleted = todos.every(todo => todo.completed);
    const newCompleted = !allCompleted;
    const todosToUpdate = todos.filter(todo => todo.completed !== newCompleted);
    const todoIds = todosToUpdate.map(todo => todo.id);

    setUpdatingTodoIds(currentIds => [...currentIds, ...todoIds]);

    Promise.allSettled(
      todosToUpdate.map(todo =>
        updateTodo(todo.id, { completed: newCompleted }),
      ),
    )
      .then(results => {
        results.forEach((result, index) => {
          if (result.status === 'fulfilled') {
            const todoId = todosToUpdate[index].id;

            setTodos(currentTodos =>
              currentTodos.map(item => {
                if (item.id === todoId) {
                  return { ...item, completed: newCompleted };
                }

                return item;
              }),
            );
          }
        });

        const hasError = results.some(result => result.status === 'rejected');

        if (hasError) {
          setErrorMessage(errorMessages.UPDATE_TODO);
        }
      })
      .finally(() => {
        setUpdatingTodoIds(currentIds =>
          currentIds.filter(id => !todoIds.includes(id)),
        );
      });
  };

  const handleEdit = (todoId: number, newTitle: string) => {
    setIsEdited(false);
    setUpdatingTodoIds(currentTodos => [...currentTodos, todoId]);

    updateTodo(todoId, { title: newTitle })
      .then(() => {
        setTodos(currentTodos =>
          currentTodos.map(item => {
            if (item.id === todoId) {
              return { ...item, title: newTitle };
            }

            return item;
          }),
        );
        setIsEdited(true);
      })
      .catch(() => setErrorMessage(errorMessages.UPDATE_TODO))
      .finally(() => {
        setUpdatingTodoIds(currentIds =>
          currentIds.filter(id => id !== todoId),
        );
      });
  };

  useEffect(() => {
    if (!isAdding) {
      inputRef.current?.focus();
    }
  }, [isAdding]);

  useEffect(() => {
    getTodos()
      .then(result => {
        setTodos(result);
      })
      .catch(() => setErrorMessage(errorMessages.LOAD_TODOS));
  }, []);

  useEffect(() => {
    if (!errorMessage) {
      return;
    }

    const timerId = setTimeout(() => {
      setErrorMessage('');
    }, 3000);

    return () => clearTimeout(timerId);
  }, [errorMessage]);

  if (!USER_ID) {
    return <UserWarning />;
  }

  return (
    <div className="todoapp">
      <h1 className="todoapp__title">todos</h1>

      <div className="todoapp__content">
        <header className="todoapp__header">
          {hasTodos && (
            <button
              type="button"
              className={classNames('todoapp__toggle-all', {
                active: hasTodos && todos.every(todo => todo.completed),
              })}
              data-cy="ToggleAllButton"
              onClick={handleToggleAll}
            />
          )}
          <NewTodo
            title={title}
            isAdding={isAdding}
            inputRef={inputRef}
            onTitleChange={setTitle}
            onSubmit={handleSubmit}
          />
        </header>

        {(hasTodos || tempTodo) && (
          <TodoList
            todos={visibleTodos}
            onDelete={handleDelete}
            isDeleting={todoId => deletingTodoIds.includes(todoId)}
            isUpdating={todoId => updatingTodoIds.includes(todoId)}
            tempTodo={tempTodo}
            onToggle={handleToggle}
            onEdit={handleEdit}
            isEdited={isEdited}
            onEditReset={() => setIsEdited(false)}
          />
        )}
        {hasTodos && (
          <TodoFooter
            itemsLeft={itemsLeft}
            onFilterChange={setFilter}
            filter={filter}
            completedCount={completedCount}
            onClearCompleted={handleClearCompleted}
          />
        )}
      </div>

      <ErrorNotification
        errorMessage={errorMessage}
        onClose={() => setErrorMessage('')}
      />
    </div>
  );
};
