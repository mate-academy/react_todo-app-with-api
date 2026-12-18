import React from 'react';
import { UserWarning } from './UserWarning';
import { ErrorNotification } from './components/ErrorNotification';
import { Footer } from './components/Footer/Footer';
import { Header } from './components/Header/Header';
import { TodoList } from './components/TodoList/TodoList';
import { useApp } from './hooks/useApp';
import { USER_ID } from './api/todos';

export const App: React.FC = () => {
  const {
    todos,
    visibleTodos,
    errorMessage,
    setErrorMessage,
    tempTodo,
    loadingTodosIds,
    handleAdd,
    handleDelete,
    handleClearCompleted,
    handleToggle,
    handleToggleAll,
    handleRename,
    status,
    setStatus,
  } = useApp();

  if (!USER_ID) {
    return <UserWarning />;
  }

  return (
    <div className="todoapp">
      <h1 className="todoapp__title">todos</h1>

      <div className="todoapp__content">
        <Header
          onAdd={handleAdd}
          isAdding={tempTodo !== null}
          isDeleting={loadingTodosIds.length > 0}
          todos={todos}
          onToggleAll={handleToggleAll}
        />

        {todos.length > 0 && (
          <TodoList
            todos={visibleTodos}
            onDelete={handleDelete}
            onToggle={handleToggle}
            onRename={handleRename}
            tempTodo={tempTodo}
            loadingTodosIds={loadingTodosIds}
          />
        )}

        {todos.length > 0 && (
          <Footer
            todos={todos}
            status={status}
            setStatus={setStatus}
            onClearCompleted={handleClearCompleted}
          />
        )}

        <ErrorNotification
          errorMessage={errorMessage}
          onClose={() => setErrorMessage('')}
        />
      </div>
    </div>
  );
};
