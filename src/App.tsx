/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable jsx-a11y/control-has-associated-label */
import { USER_ID } from './utils/constants';
import { TodoList } from './components/TodoList';
import { Footer } from './components/Footer';
import { ErrorNotification } from './components/ErrorNotification';
import { NewTodoField } from './components/NewTodoField';
import classNames from 'classnames';
import { useTodoFilter } from './hooks/useTodoFilter';
import { useErrorDismiss } from './hooks/useErrorDismiss';
import { useTodos } from './hooks/useTodos';
import { UserWarning } from './components/userWarning.tsx';
import { useState } from 'react';
import { Todo } from './types/Todo';

export const App: React.FC = () => {
  const {
    setTodos,
    todos,
    errorText,
    setErrorText,
    deleteTodo,
    deletedIds,
    handleTodoStatus,
    updatingTodosIds,
    handleToggleAll,
    handleTodoTitle,
  } = useTodos();
  const { filteredTodos, filterValue, setFilterValue } = useTodoFilter(todos);
  const [tempTodo, setTempTodo] = useState<Todo | null>(null);
  const todosCounter = todos.filter((todo: Todo) => !todo.completed).length;
  const [isLoading, setIsLoading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useErrorDismiss({ errorText, setErrorText });

  if (!USER_ID) {
    return <UserWarning />;
  }

  return (
    <div className="todoapp">
      <h1 className="todoapp__title">todos</h1>

      <div className="todoapp__content">
        <header className="todoapp__header">
          {todos.length > 0 && (
            <button
              type="button"
              className={classNames('todoapp__toggle-all', {
                active:
                  todos.length === todos.filter(todo => todo.completed).length,
              })}
              onClick={() => handleToggleAll(todos)}
              data-cy="ToggleAllButton"
              disabled={
                isLoading ||
                isDeleting ||
                updatingTodosIds.length > 0 ||
                !todos.length
              }
            />
          )}

          <NewTodoField
            deletedIds={deletedIds}
            isDeleting={isDeleting}
            setErrorText={setErrorText}
            setTempTodo={setTempTodo}
            setTodos={setTodos}
            isLoading={isLoading}
            setIsLoading={setIsLoading}
          />
        </header>
        {(filteredTodos.length > 0 || tempTodo) && (
          <TodoList
            handleTodoTitle={handleTodoTitle}
            deleteTodo={deleteTodo}
            deletedIds={deletedIds}
            handleTodoStatus={handleTodoStatus}
            todos={filteredTodos}
            tempTodo={tempTodo}
            isLoading={isLoading}
            updatingTodosIds={updatingTodosIds}
          />
        )}

        {todos.length > 0 && (
          <Footer
            deleteTodo={deleteTodo}
            todos={todos}
            setFilterValue={setFilterValue}
            filterValue={filterValue}
            todosCounter={todosCounter}
            isDeleting={isDeleting}
            setIsDeleting={setIsDeleting}
          />
        )}
      </div>

      <ErrorNotification errorText={errorText} setErrorText={setErrorText} />
    </div>
  );
};
