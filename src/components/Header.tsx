import React from 'react';
import classNames from 'classnames';

type Props = {
  title: string;
  onTitleChange: (title: string) => void;
  onSubmit: () => void;
  isSubmitting: boolean;
  inputRef: React.RefObject<HTMLInputElement>;
  isAllCompleted: boolean;
  onToggleAll: () => void;
  hasTodos: boolean;
};

export const Header: React.FC<Props> = ({
  title,
  onTitleChange,
  onSubmit,
  isSubmitting,
  inputRef,
  isAllCompleted,
  onToggleAll,
  hasTodos,
}) => {
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <header className="todoapp__header">
      {hasTodos && (
        <button
          type="button"
          className={classNames('todoapp__toggle-all', {
            active: isAllCompleted,
          })}
          data-cy="ToggleAllButton"
          onClick={onToggleAll}
        />
      )}

      <form onSubmit={handleSubmit}>
        <input
          data-cy="NewTodoField"
          type="text"
          className="todoapp__new-todo"
          placeholder="What needs to be done?"
          ref={inputRef}
          value={title}
          onChange={event => onTitleChange(event.target.value)}
          disabled={isSubmitting}
        />
      </form>
    </header>
  );
};
