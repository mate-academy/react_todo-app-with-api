import { Status } from '../types/Status';
import { ErrorMessage } from '../types/ErrorMessage';
import { Todo } from '../types/Todo';
import { useEffect, useMemo, useState } from 'react';
import {
  getTodos,
  addTodo,
  deleteTodo,
  updateTodo,
  USER_ID,
} from '../api/todos';

export const useApp = () => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [errorMessage, setErrorMessage] = useState<ErrorMessage | ''>('');
  const [status, setStatus] = useState<Status>(Status.All);
  const [tempTodo, setTempTodo] = useState<Todo | null>(null);
  const [loadingTodosIds, setLoadingTodosIds] = useState<number[]>([]);

  const visibleTodos = useMemo(() => {
    return todos.filter(todo => {
      if (status === Status.Active) {
        return !todo.completed;
      }

      if (status === Status.Completed) {
        return todo.completed;
      }

      return true;
    });
  }, [todos, status]);

  useEffect(() => {
    getTodos()
      .then(todosFromServer => {
        setTodos(todosFromServer);
      })
      .catch(() => {
        setErrorMessage(ErrorMessage.Load);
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

  const handleAdd = (title: string) => {
    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      setErrorMessage(ErrorMessage.Empty);

      return Promise.reject();
    }

    setTempTodo({
      id: 0,
      userId: USER_ID,
      title: trimmedTitle,
      completed: false,
    });

    return addTodo({ userId: USER_ID, title: trimmedTitle, completed: false })
      .then(newTodo => {
        setTodos(currentTodos => [...currentTodos, newTodo]);
        setTempTodo(null);
      })
      .catch(() => {
        setErrorMessage(ErrorMessage.Add);
        setTempTodo(null);
        throw new Error();
      });
  };

  const handleDelete = (todoId: number) => {
    setLoadingTodosIds(current => [...current, todoId]);

    return deleteTodo(todoId)
      .then(() => {
        setTodos(currentTodos =>
          currentTodos.filter(todo => todo.id !== todoId),
        );
      })
      .catch(() => {
        setErrorMessage(ErrorMessage.Delete);
      })
      .finally(() => {
        setLoadingTodosIds(current => current.filter(id => id !== todoId));
      });
  };

  const handleClearCompleted = () => {
    todos.filter(todo => todo.completed).forEach(todo => handleDelete(todo.id));
  };

  const handleToggle = (todoId: number, completed: boolean) => {
    setLoadingTodosIds(current => [...current, todoId]);

    return updateTodo(todoId, { completed: !completed })
      .then(updatedTodo => {
        setTodos(currentTodos =>
          currentTodos.map(todo => (todo.id === todoId ? updatedTodo : todo)),
        );
      })
      .catch(() => {
        setErrorMessage(ErrorMessage.Update);
      })
      .finally(() => {
        setLoadingTodosIds(current => current.filter(id => id !== todoId));
      });
  };

  const handleToggleAll = () => {
    const allCompleted = todos.every(todo => todo.completed);
    const targetStatus = !allCompleted;

    todos
      .filter(todo => targetStatus !== todo.completed)
      .forEach(todo => handleToggle(todo.id, todo.completed));
  };

  const handleRename = (todoId: number, title: string) => {
    setLoadingTodosIds(current => [...current, todoId]);

    return updateTodo(todoId, { title })
      .then(updatedTodo => {
        setTodos(currentTodos =>
          currentTodos.map(todo => (todo.id === todoId ? updatedTodo : todo)),
        );
      })
      .catch(() => {
        setErrorMessage(ErrorMessage.Update);
        throw new Error();
      })
      .finally(() => {
        setLoadingTodosIds(current => current.filter(id => id !== todoId));
      });
  };

  return {
    todos,
    visibleTodos,
    errorMessage,
    setErrorMessage,
    status,
    setStatus,
    tempTodo,
    loadingTodosIds,
    handleAdd,
    handleDelete,
    handleClearCompleted,
    handleToggle,
    handleToggleAll,
    handleRename,
  };
};
