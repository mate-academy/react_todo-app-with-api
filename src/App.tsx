/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable jsx-a11y/control-has-associated-label */
import React, { useEffect, useState } from 'react';
import { UserWarning } from './UserWarning';
import {
  addTodo,
  deleteTodo,
  getTodos,
  updateTodo,
  USER_ID,
} from './api/todos';
import { TodoHeader } from './components/TodoHeader';
import { TodoList } from './components/TodoList';
import { TodoFooter } from './components/TodoFooter';
import { ErrorNotification } from './components/ErrorNotification';
import { Todo } from './types/Todo';
import type { Filter } from './types/Filter';

export const App: React.FC = () => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [errorMessage, setErrorMessage] = useState('1');
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const [tempTodo, setTempTodo] = useState<null | Todo>(null);
  const [modifiedId, setModifiedId] = useState<number[]>([]);
  const countActive = todos.filter(todo => !todo.completed).length;

  useEffect(() => {
    let timerId = 0;

    setErrorMessage('');

    getTodos()
      .then(data => {
        setTodos(data);
      })
      .catch(() => {
        setErrorMessage('Unable to load todos');

        timerId = window.setTimeout(() => {
          setErrorMessage('');
        }, 3000);
      });

    return () => {
      window.clearTimeout(timerId);
    };
  }, []);

  useEffect(() => {
    let timerId = 0;

    timerId = window.setTimeout(() => {
      setErrorMessage('');
    }, 3000);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [errorMessage]);
  if (!USER_ID) {
    return <UserWarning />;
  }

  const visibleTodos: Todo[] = todos.filter(todo => {
    if (filter === 'completed') {
      return todo.completed;
    } else if (filter === 'active') {
      return !todo.completed;
    } else {
      return true;
    }
  });

  const handleAddTodo = (title: string) => {
    setTempTodo({
      id: 0,
      title,
      completed: false,
      userId: USER_ID,
    });

    addTodo({
      title,
      completed: false,
      userId: USER_ID,
    })
      .then(newTodo => {
        setTodos(prev => [...prev, newTodo]);
        setQuery('');
      })
      .catch(() => setErrorMessage('Unable to add a todo'))
      .finally(() => setTempTodo(null));
  };

  const handleDeleteTodo = (todoId: number): Promise<boolean> => {
    setModifiedId(prev => [...prev, todoId]);

    return deleteTodo(todoId)
      .then(() => {
        setTodos(prev => prev.filter(todo => todo.id !== todoId));

        return true;
      })
      .catch(() => {
        setErrorMessage('Unable to delete a todo');

        return false;
      })
      .finally(() => {
        setModifiedId(prev => prev.filter(element => element !== todoId));
      });
  };

  const handleClearCompleted = () => {
    todos.forEach(todo => {
      if (todo.completed) {
        handleDeleteTodo(todo.id);
      }
    });
  };

  const handleChangeStatus = (todoId: number, todo: Todo) => {
    setModifiedId(prev => [...prev, todoId]);

    updateTodo(todoId, { completed: !todo.completed })
      .then(todoData =>
        setTodos(prev =>
          prev.map(todoItem => {
            if (todoItem.id === todoData.id) {
              return todoData;
            } else {
              return todoItem;
            }
          }),
        ),
      )
      .catch(() => setErrorMessage('Unable to update a todo'))
      .finally(() =>
        setModifiedId(prev => prev.filter(element => element !== todoId)),
      );
  };

  const isCompletedAll = todos.every(todo => todo.completed);

  const handleAllComplete = () => {
    if (isCompletedAll) {
      todos.forEach(todo => {
        handleChangeStatus(todo.id, todo);
      });
    } else {
      todos.forEach(todo => {
        if (!todo.completed) {
          handleChangeStatus(todo.id, todo);
        }
      });
    }
  };

  const handleChangeTitle = (
    todoId: number,
    newTitle: string,
  ): Promise<boolean> => {
    setModifiedId(prev => [...prev, todoId]);

    return updateTodo(todoId, { title: newTitle.trim() })
      .then(todoData => {
        setTodos(prev =>
          prev.map(todoItem => {
            if (todoItem.id === todoData.id) {
              return todoData;
            } else {
              return todoItem;
            }
          }),
        );

        return true;
      })
      .catch(() => {
        setErrorMessage('Unable to update a todo');

        return false;
      })
      .finally(() =>
        setModifiedId(prev => prev.filter(element => element !== todoId)),
      );
  };

  const hasCompleted = todos.some(todo => todo.completed);

  return (
    <div className="todoapp">
      <h1 className="todoapp__title">todos</h1>

      <div className="todoapp__content">
        <TodoHeader
          isCompletedAll={isCompletedAll}
          onAllComplete={handleAllComplete}
          query={query}
          onQuery={setQuery}
          onErrorMessage={setErrorMessage}
          tempTodo={tempTodo}
          onAddTodo={handleAddTodo}
          todos={todos}
        />

        {todos.length > 0 && (
          <>
            <TodoList
              todos={visibleTodos}
              tempTodo={tempTodo}
              onDeleteTodo={handleDeleteTodo}
              modifiedId={modifiedId}
              onChangeStatus={handleChangeStatus}
              onChangeTitle={handleChangeTitle}
            />
            <TodoFooter
              filter={filter}
              onFilter={setFilter}
              countActive={countActive}
              hasCompleted={hasCompleted}
              onClearCompleted={handleClearCompleted}
            />
          </>
        )}
      </div>

      <ErrorNotification
        errorMessage={errorMessage}
        onErrorMessage={setErrorMessage}
      />
    </div>
  );
};
