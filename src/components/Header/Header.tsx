import React from 'react';
import classNames from 'classnames';

type Props = {
  inputRef: React.RefObject<HTMLInputElement>;
  title: string;
  onTitleChange: (value: string) => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  isAddingTodo: boolean;
  allCompleted: boolean;
  handleCompleteAll: () => void;
  isVisibleToggleAllButton: boolean;
};

export const Header: React.FC<Props> = ({
  inputRef,
  title,
  onTitleChange,
  onSubmit,
  isAddingTodo,
  allCompleted,
  handleCompleteAll,
  isVisibleToggleAllButton,
}) => (
  <header className="todoapp__header">
    {isVisibleToggleAllButton ? (
      <button
        type="button"
        className={classNames('todoapp__toggle-all', { active: allCompleted })}
        data-cy="ToggleAllButton"
        aria-label="Toggle all todos"
        onClick={() => handleCompleteAll()}
      />
    ) : (
      ''
    )}

    <form onSubmit={onSubmit}>
      <input
        ref={inputRef}
        data-cy="NewTodoField"
        type="text"
        className="todoapp__new-todo"
        placeholder="What needs to be done?"
        autoFocus
        value={title}
        onChange={e => onTitleChange(e.target.value)}
        disabled={isAddingTodo}
      />
    </form>
  </header>
);
