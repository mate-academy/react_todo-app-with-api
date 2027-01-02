import React from 'react';
import { Todo } from '../types/Todo';

type Props = {
  todos: Todo[];
  inputRef: React.RefObject<HTMLInputElement>;
  title: string;
  isLoading: boolean;
  onTitleChange: (title: string) => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  onToggleAll: () => void;
};

export const Header: React.FC<Props> = ({
  todos,
  inputRef,
  title,
  isLoading,
  onTitleChange,
  onSubmit,
  onToggleAll,
}) => (
  <header className="todoapp__header">
    {todos.length > 0 && (
      <button
        type="button"
        className={`todoapp__toggle-all ${
          todos.every(todo => todo.completed) ? 'active' : ''
        }`}
        data-cy="ToggleAllButton"
        onClick={onToggleAll}
      />
    )}

    <form onSubmit={onSubmit}>
      <input
        ref={inputRef}
        data-cy="NewTodoField"
        type="text"
        className="todoapp__new-todo"
        placeholder="What needs to be done?"
        value={title}
        onChange={event => onTitleChange(event.target.value)}
        autoFocus
        disabled={isLoading}
      />
    </form>
  </header>
);
