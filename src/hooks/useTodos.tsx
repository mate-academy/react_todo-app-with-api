import { useCallback, useEffect, useState } from 'react';
import { changeTodoStatus, changeTodoTitle, getTodos } from '../api/todos';
import { Todo } from '../types/Todo';
import { ErrorValues } from '../types/ErrorValues';
import { deleteTodos } from '../api/todos';

export const useTodos = () => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [deletedIds, setDeletedIds] = useState<number[]>([]);
  const [errorText, setErrorText] = useState<ErrorValues>(
    ErrorValues.clearError,
  );
  const [updatingTodosIds, setUpdatingTodosIds] = useState<number[]>([]);

  const handleTodoStatus = useCallback(
    (todo: Todo, newStatus: boolean) => {
      setUpdatingTodosIds(prevIds => [...prevIds, todo.id]);
      changeTodoStatus(todo.id, newStatus)
        .then(response => {
          setTodos(prevTodos =>
            prevTodos.map(prevTodo =>
              prevTodo.id === todo.id ? response : prevTodo,
            ),
          );
        })
        .catch(() => {
          setErrorText(ErrorValues.updateError);
        })
        .finally(() => {
          setUpdatingTodosIds(prevIds =>
            prevIds.filter(currId => currId !== todo.id),
          );
        });
    },
    [setErrorText, setTodos],
  );

  const handleToggleAll = useCallback(
    (currenttodos: Todo[]) => {
      if (currenttodos.length === 0) {
        return;
      }

      const isAllCompleted =
        currenttodos.filter((todo: Todo) => todo.completed).length ===
        currenttodos.length;

      if (isAllCompleted) {
        currenttodos.forEach((todo: Todo) => {
          if (todo.completed) {
            handleTodoStatus(todo, false);
          }
        });
      } else {
        currenttodos.forEach((todo: Todo) => {
          if (!todo.completed) {
            handleTodoStatus(todo, true);
          }
        });
      }
    },
    [handleTodoStatus],
  );

  const handleTodoTitle = useCallback(
    (todo: Todo, title: string): Promise<boolean> => {
      setUpdatingTodosIds(prevIds => [...prevIds, todo.id]);

      return changeTodoTitle(todo.id, title)
        .then(response => {
          setTodos(prevTodos =>
            prevTodos.map(prevTodo =>
              prevTodo.id === todo.id ? response : prevTodo,
            ),
          );

          return true;
        })
        .catch(() => {
          setErrorText(ErrorValues.updateError);

          return false;
        })
        .finally(() => {
          setUpdatingTodosIds(prevIds =>
            prevIds.filter(currId => currId !== todo.id),
          );
        });
    },
    [setErrorText, setTodos],
  );

  const deleteTodo = useCallback(
    (id: number): Promise<boolean> => {
      setDeletedIds((prevIds: number[]) => {
        return [...prevIds, id];
      });

      return deleteTodos(id)
        .then(() => {
          setTodos((prevTodos: Todo[]) => {
            return prevTodos.filter((currTodo: Todo) => {
              return currTodo.id !== id;
            });
          });

          return true;
        })
        .catch(() => {
          setErrorText(ErrorValues.deleteError);

          return false;
        })
        .finally(() => {
          setDeletedIds((prevIds: number[]) => {
            return prevIds.filter(currId => currId !== id);
          });
        });
    },
    [setDeletedIds, setErrorText, setTodos],
  );

  useEffect(() => {
    getTodos()
      .then(setTodos)
      .catch(() => {
        setErrorText(ErrorValues.loadError);
      });
  }, []);

  return {
    todos,
    setTodos,
    errorText,
    setErrorText,
    deleteTodo,
    deletedIds,
    handleTodoStatus,
    handleTodoTitle,
    updatingTodosIds,
    handleToggleAll,
  };
};
