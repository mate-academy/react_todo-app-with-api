import { useEffect, useMemo, useState } from 'react';
import * as todoService from '../api/todos';
import { USER_ID } from '../api/todos';
import { Todo } from '../types/Todo';
import { FilterType } from '../types/FilterType';
import { ErrorMessage } from '../types/ErrorMessage';

export const useTodos = () => {
  const [allTodos, setAllTodos] = useState<Todo[]>([]);
  const [tempTodo, setTempTodo] = useState<Todo | null>(null);
  const [processingIds, setProcessingIds] = useState<number[]>([]);
  const [errorMessage, setErrorMessage] = useState(ErrorMessage.Reset);
  const [selectedFilterType, setSelectedFilterType] = useState(FilterType.All);

  const visibleTodos = useMemo(() => {
    if (selectedFilterType === FilterType.Active) {
      return allTodos.filter(todo => !todo.completed);
    }

    if (selectedFilterType === FilterType.Completed) {
      return allTodos.filter(todo => todo.completed);
    }

    return allTodos;
  }, [allTodos, selectedFilterType]);

  useEffect(() => {
    setErrorMessage(ErrorMessage.Reset);

    todoService
      .getTodos()
      .then(todos => {
        setAllTodos(todos);
      })
      .catch(() => setErrorMessage(ErrorMessage.UnableToLoad));
  }, []);

  useEffect(() => {
    if (!errorMessage) {
      return;
    }

    const timerId = setTimeout(() => setErrorMessage(ErrorMessage.Reset), 3000);

    return () => clearTimeout(timerId);
  }, [errorMessage]);

  const onFilterButton = (query: FilterType) => {
    setSelectedFilterType(query);
  };

  const deleteTodoById = (todoId: number) => {
    setProcessingIds(currentIds => [...currentIds, todoId]);

    return todoService
      .deleteTodo(todoId)
      .then(() => {
        setAllTodos(currentPosts =>
          currentPosts.filter(post => post.id !== todoId),
        );
      })
      .catch(error => {
        setErrorMessage(ErrorMessage.UnableToDelete);
        throw error;
      })
      .finally(() => {
        setProcessingIds(currentIds => currentIds.filter(id => id !== todoId));
      });
  };

  const onMainSubmit = (title: string) => {
    const normalizedTitle = title.trim();

    if (!normalizedTitle) {
      setErrorMessage(ErrorMessage.EmptyTitle);

      return Promise.reject();
    }

    setTempTodo({
      id: 0,
      userId: USER_ID,
      title: normalizedTitle,
      completed: false,
    });

    return todoService
      .createTodo({ userId: USER_ID, title: normalizedTitle, completed: false })
      .then(newTodo => {
        setAllTodos(currentTodos => [...currentTodos, newTodo]);
      })
      .catch(error => {
        setErrorMessage(ErrorMessage.UnableToAdd);
        throw error;
      })
      .finally(() => setTempTodo(null));
  };

  const onClearCompletedTodos = () => {
    allTodos
      .filter(t => t.completed)
      .forEach(todo => {
        deleteTodoById(todo.id).catch(() => {});
      });
  };

  const onCheckboxChange = (todoId: number, completed: boolean) => {
    setProcessingIds(currentIds => [...currentIds, todoId]);

    return todoService
      .updateTodoCompleted(todoId, { completed })
      .then(() => {
        setAllTodos(currentTodos =>
          currentTodos.map(todo =>
            todo.id === todoId ? { ...todo, completed } : todo,
          ),
        );
      })
      .catch(error => {
        setErrorMessage(ErrorMessage.UnableToUpdate);
        throw error;
      })
      .finally(() => {
        setProcessingIds(currentIds => currentIds.filter(id => id !== todoId));
      });
  };

  const onToggleAllTodos = () => {
    const areAllCompleted = allTodos.every(todo => todo.completed);
    const newStatus = !areAllCompleted;

    allTodos
      .filter(todo => todo.completed !== newStatus)
      .forEach(todo => {
        onCheckboxChange(todo.id, newStatus);
      });
  };

  const onTitleChange = (todoId: number, title: string) => {
    setProcessingIds(currentIds => [...currentIds, todoId]);

    return todoService
      .updateTodoTitle(todoId, { title })
      .then(() => {
        setAllTodos(currentTodos =>
          currentTodos.map(todo =>
            todo.id === todoId ? { ...todo, title } : todo,
          ),
        );
      })
      .catch(error => {
        setErrorMessage(ErrorMessage.UnableToUpdate);
        throw error;
      })
      .finally(() => {
        setProcessingIds(currentIds => currentIds.filter(id => id !== todoId));
      });
  };

  return {
    allTodos,
    visibleTodos,
    tempTodo,
    processingIds,
    errorMessage,
    setErrorMessage,
    selectedFilterType,
    onFilterButton,
    onDeleteButton: deleteTodoById,
    onMainSubmit,
    onClearCompletedTodos,
    onCheckboxChange,
    onToggleAllTodos,
    onTitleChange,
  };
};
