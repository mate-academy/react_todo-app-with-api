import React from 'react';
import { UserWarning } from './UserWarning';
import { USER_ID } from './api/todos';
import { ErrorNotification } from './components/ErrorNotification';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { TodoItem } from './components/TodoItem';
import { useApp } from './hooks/useApp';
import { ErrorType } from './types/ErrorType';

export const App: React.FC = () => {
  const {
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
  } = useApp();

  if (!USER_ID) {
    return <UserWarning />;
  }

  return (
    <div className="todoapp">
      <h1 className="todoapp__title">todos</h1>

      <div className="todoapp__content">
        <Header
          todos={todos}
          inputRef={inputRef}
          title={newTitle}
          isLoading={loading}
          onTitleChange={setNewTitle}
          onSubmit={handleSubmit}
          onToggleAll={handleToggleAll}
        />

        {!!visibleTodos.length && (
          <section className="todoapp__main" data-cy="TodoList">
            {visibleTodos.map(todo => (
              <TodoItem
                key={todo.id}
                todo={todo}
                isProcessing={processingIds.includes(todo.id)}
                onToggle={handleToggle}
                onDelete={handleDelete}
                onRename={handleRename}
              />
            ))}
          </section>
        )}

        {hasTodos && (
          <Footer
            activeCount={activeCount}
            filter={filter}
            hasCompleted={hasCompleted}
            onFilterChange={setFilter}
            onClearCompleted={handleClearCompleted}
          />
        )}
      </div>

      <ErrorNotification
        error={error}
        onClose={() => setError(ErrorType.None)}
      />
    </div>
  );
};
