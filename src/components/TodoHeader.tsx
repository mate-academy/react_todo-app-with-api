import React from 'react';

type Props = {
  hasTodos: boolean;
  allCompleted: boolean;
  title: string;
  isAdding: boolean;
  inputRef: React.RefObject<HTMLInputElement>;
  onTitleChange: (title: string) => void;
  onSubmit: (event: React.FormEvent) => void;
  onToggleAll: () => void;
};

export const TodoHeader: React.FC<Props> = ({
  hasTodos,
  allCompleted,
  title,
  isAdding,
  inputRef,
  onTitleChange,
  onSubmit,
  onToggleAll,
}) => {
  return (
    <header className="todoapp__header">
      {hasTodos && (
        <button
          type="button"
          className={`todoapp__toggle-all ${allCompleted ? 'active' : ''}`}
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
          disabled={isAdding}
          autoFocus
        />
      </form>
    </header>
  );
};
