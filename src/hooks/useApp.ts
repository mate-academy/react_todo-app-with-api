import { useCallback, useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';

import {
  USER_ID,
  getTodos,
  createTodo,
  deleteTodo as deleteTodoAPI,
  updateTodo,
} from '../api/todos';

import { ErrorType } from '../types/ErrorType';
import { Filter } from '../types/Filter';
import { Todo } from '../types/Todo';

export const useApp = () => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [tempTodo, setTempTodo] = useState<Todo | null>(null);

  const [error, setError] = useState(ErrorType.None);
  const [filter, setFilter] = useState<Filter>('all');

  const [newTitle, setNewTitle] = useState('');
  const [loading, setLoading] = useState(false);

  const [processingIds, setProcessingIds] = useState<number[]>([]);
  const [shouldFocus, setShouldFocus] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);

  const showError = useCallback((message: ErrorType) => {
    setError(message);

    setTimeout(() => {
      setError(ErrorType.None);
    }, 3000);
  }, []);

  useEffect(() => {
    if (shouldFocus) {
      inputRef.current?.focus();
      setShouldFocus(false);
    }
  }, [shouldFocus]);

  useEffect(() => {
    getTodos()
      .then(setTodos)
      .catch(() => {
        showError(ErrorType.Load);
      });
  }, [showError]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmed = newTitle.trim();

    if (!trimmed) {
      showError(ErrorType.EmptyTitle);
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
        showError(ErrorType.Add);
        setTempTodo(null);
        setShouldFocus(true);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const handleDelete = (id: number) => {
    setProcessingIds(prev => [...prev, id]);

    return deleteTodoAPI(id)
      .then(() => {
        setTodos(prev => prev.filter(todo => todo.id !== id));
        setShouldFocus(true);

        return true;
      })
      .catch(() => {
        showError(ErrorType.Delete);
        setShouldFocus(true);

        return false;
      })
      .finally(() => {
        setProcessingIds(prev => prev.filter(itemId => itemId !== id));
      });
  };

  const handleToggle = (todo: Todo) => {
    setProcessingIds(prev => [...prev, todo.id]);

    updateTodo(todo.id, { completed: !todo.completed })
      .then(updatedTodo => {
        setTodos(prev =>
          prev.map(currentTodo =>
            currentTodo.id === updatedTodo.id ? updatedTodo : currentTodo,
          ),
        );
      })
      .catch(() => {
        showError(ErrorType.Update);
      })
      .finally(() => {
        setProcessingIds(prev => prev.filter(id => id !== todo.id));
      });
  };

  const handleToggleAll = () => {
    const shouldComplete = !todos.every(todo => todo.completed);

    const todosToUpdate = todos.filter(
      todo => todo.completed !== shouldComplete,
    );

    setProcessingIds(prev => [...prev, ...todosToUpdate.map(todo => todo.id)]);

    todosToUpdate.forEach(todo => {
      updateTodo(todo.id, { completed: shouldComplete })
        .then(updatedTodo => {
          setTodos(prev =>
            prev.map(currentTodo =>
              currentTodo.id === updatedTodo.id ? updatedTodo : currentTodo,
            ),
          );
        })
        .catch(() => {
          showError(ErrorType.Update);
        })
        .finally(() => {
          setProcessingIds(prev => prev.filter(id => id !== todo.id));
        });
    });
  };

  const handleClearCompleted = () => {
    todos.filter(todo => todo.completed).forEach(todo => handleDelete(todo.id));
  };

  const handleRename = (id: number, title: string) => {
    setProcessingIds(prev => [...prev, id]);

    return updateTodo(id, { title })
      .then(updatedTodo => {
        setTodos(prev =>
          prev.map(currentTodo =>
            currentTodo.id === updatedTodo.id ? updatedTodo : currentTodo,
          ),
        );

        return true;
      })
      .catch(() => {
        showError(ErrorType.Update);

        return false;
      })
      .finally(() => {
        setProcessingIds(prev => prev.filter(itemId => itemId !== id));
      });
  };

  const filteredTodos = todos.filter(todo => {
    if (filter === 'active') {
      return !todo.completed;
    }

    if (filter === 'completed') {
      return todo.completed;
    }

    return true;
  });

  const visibleTodos = tempTodo ? [...filteredTodos, tempTodo] : filteredTodos;

  const activeCount = todos.filter(todo => !todo.completed).length;
  const hasCompleted = todos.some(todo => todo.completed);
  const hasTodos = todos.length > 0 || tempTodo !== null;

  return {
    todos,
    error,
    setError,
    filter,
    setFilter,
    newTitle,
    setNewTitle,
    loading,
    processingIds,
    inputRef,
    visibleTodos,
    activeCount,
    hasCompleted,
    hasTodos,
    handleSubmit,
    handleDelete,
    handleToggle,
    handleToggleAll,
    handleClearCompleted,
    handleRename,
  };
};
