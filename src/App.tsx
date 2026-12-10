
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
import { TodoHeader } from './components/TodoHeader';
import { TodoList } from './components/TodoList';
import { TodoFooter, Filter } from './components/TodoFooter';
import { TodoError } from './components/TodoError';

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
        <TodoHeader
          todosCount={todos.length}
          allCompleted={allCompleted}
          newTodoTitle={newTodoTitle}
          isAdding={isAdding}
          inputRef={inputRef}
          onTitleChange={setNewTodoTitle}
          onAddTodo={handleAddTodo}
          onToggleAll={handleToggleAll}
        />

        <TodoList
          todos={visibleTodos}
          pendingTodoId={pendingTodoId}
          pendingDeleteIds={pendingDeleteIds}
          pendingUpdateIds={pendingUpdateIds}
          editingId={editingId}
          editTitle={editTitle}
          onToggle={handleToggleTodo}
          onDelete={handleDeleteTodo}
          onStartEdit={handleStartEdit}
          onSaveEdit={handleSaveEdit}
          onEditTitleChange={setEditTitle}
          onEditKey={handleEditKey}
        />

        <TodoFooter
          todos={todos}
          activeTodosCount={activeTodosCount}
          filter={filter}
          onClearCompleted={handleClearCompleted}
        />
      </div>

      <TodoError error={error} onHide={hideError} />
    </div>
  );
};
