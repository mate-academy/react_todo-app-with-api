import React, { useState, useEffect, useRef } from 'react';
import { Todo } from './types/Todo';
import {
  USER_ID,
  getTodos,
  addTodo,
  deleteTodo,
  updateTodo,
} from './api/todos';
import { UserWarning } from './UserWarning';
import { TodoHeader } from './components/TodoHeader';
import { TodoList } from './components/TodoList';
import { TodoFooter } from './components/TodoFooter';
import { ErrorNotification } from './components/ErrorNotification';

export const App: React.FC = () => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [filter, setFilter] = useState('all');
  const [errorMessage, setErrorMessage] = useState('');
  const [title, setTitle] = useState('');
  const [tempTodo, setTempTodo] = useState<Todo | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [processingIds, setProcessingIds] = useState<number[]>([]);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState('');

  const inputRef = useRef<HTMLInputElement>(null);
  const editingLockRef = useRef(false);

  useEffect(() => {
    getTodos()
      .then(todosFromServer => {
        setTodos(todosFromServer);
      })
      .catch(() => {
        setErrorMessage('Unable to load todos');
      });
  }, []);

  useEffect(() => {
    if (!errorMessage) {
      return;
    }

    const timer = setTimeout(() => {
      setErrorMessage('');
    }, 3000);

    return () => clearTimeout(timer);
  }, [errorMessage]);

  useEffect(() => {
    if (!isAdding) {
      inputRef.current?.focus();
    }
  }, [isAdding]);

  const activeTodos = todos.filter(todo => !todo.completed);

  const filteredTodos = todos.filter(todo => {
    if (filter === 'active') {
      return !todo.completed;
    }

    if (filter === 'completed') {
      return todo.completed;
    }

    return true;
  });

  const hasCompletedTodos = todos.some(todo => todo.completed);

  const allCompleted = todos.length > 0 && todos.every(todo => todo.completed);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (isAdding) {
      return;
    }

    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      setErrorMessage('Title should not be empty');

      return;
    }

    const temporaryTodo: Todo = {
      id: 0,
      userId: USER_ID,
      title: trimmedTitle,
      completed: false,
    };

    setErrorMessage('');
    setTempTodo(temporaryTodo);
    setIsAdding(true);

    try {
      const newTodo = await addTodo(trimmedTitle);

      setTodos(currentTodos => [...currentTodos, newTodo]);
      setTitle('');
    } catch {
      setErrorMessage('Unable to add a todo');
    } finally {
      setTempTodo(null);
      setIsAdding(false);
    }
  };

  const handleDelete = async (todoId: number) => {
    if (processingIds.includes(todoId)) {
      return;
    }

    setErrorMessage('');
    setProcessingIds(currentIds => [...currentIds, todoId]);

    try {
      await deleteTodo(todoId);

      setTodos(currentTodos => currentTodos.filter(todo => todo.id !== todoId));

      return true;
    } catch {
      setErrorMessage('Unable to delete a todo');

      return false;
    } finally {
      setProcessingIds(currentIds => currentIds.filter(id => id !== todoId));

      inputRef.current?.focus();
    }
  };

  const handleClearCompleted = async () => {
    const completedTodos = todos.filter(
      todo => todo.completed && !processingIds.includes(todo.id),
    );

    await Promise.allSettled(completedTodos.map(todo => handleDelete(todo.id)));
  };

  const handleToggle = async (todo: Todo, newStatus: boolean) => {
    if (processingIds.includes(todo.id)) {
      return;
    }

    if (todo.completed === newStatus) {
      return;
    }

    setErrorMessage('');
    setProcessingIds(currentIds => [...currentIds, todo.id]);

    try {
      const updatedTodo = await updateTodo(todo.id, {
        completed: newStatus,
      });

      setTodos(currentTodos =>
        currentTodos.map(currentTodo =>
          currentTodo.id === todo.id ? updatedTodo : currentTodo,
        ),
      );
    } catch {
      setErrorMessage('Unable to update a todo');
    } finally {
      setProcessingIds(currentIds => currentIds.filter(id => id !== todo.id));
    }
  };

  const handleToggleAll = async () => {
    const newStatus = !allCompleted;

    const todosToUpdate = todos.filter(
      todo => todo.completed !== newStatus && !processingIds.includes(todo.id),
    );

    await Promise.allSettled(
      todosToUpdate.map(todo => handleToggle(todo, newStatus)),
    );
  };

  const startEditing = (todo: Todo) => {
    if (processingIds.includes(todo.id)) {
      return;
    }

    editingLockRef.current = false;
    setEditingId(todo.id);
    setEditTitle(todo.title);
  };

  const cancelEditing = () => {
    editingLockRef.current = true;
    setEditingId(null);
    setEditTitle('');
  };

  const saveEditing = async (todo: Todo) => {
    if (editingLockRef.current) {
      return;
    }

    editingLockRef.current = true;

    const newTitle = editTitle.trim();

    if (newTitle === todo.title) {
      cancelEditing();

      return;
    }

    if (!newTitle) {
      const deleted = await handleDelete(todo.id);

      if (deleted) {
        cancelEditing();
      } else {
        editingLockRef.current = false;
      }

      return;
    }

    if (processingIds.includes(todo.id)) {
      return;
    }

    setErrorMessage('');
    setProcessingIds(currentIds => [...currentIds, todo.id]);

    try {
      const updatedTodo = await updateTodo(todo.id, {
        title: newTitle,
      });

      setTodos(currentTodos =>
        currentTodos.map(currentTodo =>
          currentTodo.id === todo.id ? updatedTodo : currentTodo,
        ),
      );

      setEditingId(null);
      setEditTitle('');
    } catch {
      setErrorMessage('Unable to update a todo');
      editingLockRef.current = false;
    } finally {
      setProcessingIds(currentIds => currentIds.filter(id => id !== todo.id));
    }
  };

  if (!USER_ID) {
    return <UserWarning />;
  }

  return (
    <div className="todoapp">
      <h1 className="todoapp__title">todos</h1>

      <div className="todoapp__content">
        <TodoHeader
          hasTodos={todos.length > 0}
          allCompleted={allCompleted}
          title={title}
          isAdding={isAdding}
          inputRef={inputRef}
          onTitleChange={setTitle}
          onSubmit={handleSubmit}
          onToggleAll={handleToggleAll}
        />

        {(todos.length > 0 || tempTodo !== null) && (
          <TodoList
            todos={filteredTodos}
            tempTodo={tempTodo}
            processingIds={processingIds}
            editingId={editingId}
            editTitle={editTitle}
            onToggle={handleToggle}
            onDelete={handleDelete}
            onStartEditing={startEditing}
            onCancelEditing={cancelEditing}
            onSaveEditing={saveEditing}
            onEditTitleChange={setEditTitle}
          />
        )}

        {todos.length > 0 && (
          <TodoFooter
            activeCount={activeTodos.length}
            filter={filter}
            hasCompletedTodos={hasCompletedTodos}
            onFilterChange={setFilter}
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
