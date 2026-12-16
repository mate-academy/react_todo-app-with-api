import React from 'react';
import { updateTodos } from '../api/todos';
import { Todo } from '../types/Todo';
import cn from 'classnames';

type Props = {
  todos: Todo[];
  title: string;
  inputRef: React.RefObject<HTMLInputElement>;
  isLoadInput: true | false;
  handleLoadAllCompletedTodos: (yesOrNo: boolean) => void;
  handleTodos: (todosServer: Todo[]) => void;
  handleCompleteErrors: () => void;
  handleInputNewTodo: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleFormSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
};

export const Header: React.FC<Props> = ({
  todos,
  title,
  inputRef,
  isLoadInput,
  handleLoadAllCompletedTodos,
  handleTodos,
  handleCompleteErrors,
  handleInputNewTodo,
  handleFormSubmit,
}) => {
  const isToggleActive = todos.every(todo => todo.completed);

  const handleCompleteAll = () => {
    handleLoadAllCompletedTodos(true);
    let promises;

    if (!isToggleActive) {
      promises = todos.map(todo => {
        if (todo.completed !== true) {
          return updateTodos({ completed: true }, todo.id);
        }

        return todo;
      });
    } else {
      promises = todos.map(todo => {
        if (todo.completed !== false) {
          return updateTodos({ completed: false }, todo.id);
        }

        return todo;
      });
    }

    Promise.all(promises)
      .then(todosServer => {
        if (todosServer.length > 0) {
          handleTodos(todosServer);
        }
      })
      .catch(() => {
        handleCompleteErrors();
      })
      .finally(() => {
        handleLoadAllCompletedTodos(false);
      });
  };

  const isTogleShow = !!todos.length ? true : false;

  return (
    <header className="todoapp__header">
      {/* this button should have `active` class only if all todos are completed */}
      {isTogleShow && (
        <button
          type="button"
          className={cn('todoapp__toggle-all', {
            active: isToggleActive,
          })}
          data-cy="ToggleAllButton"
          onClick={() => {
            handleCompleteAll();
          }}
        />
      )}

      <form onSubmit={handleFormSubmit}>
        <input
          data-cy="NewTodoField"
          type="text"
          className="todoapp__new-todo"
          placeholder="What needs to be done?"
          disabled={isLoadInput}
          value={title}
          ref={inputRef}
          onChange={handleInputNewTodo}
        />
      </form>
    </header>
  );
};
