
import React from 'react';

type Props = {
  todosCount: number;
  allCompleted: boolean;
  newTodoTitle: string;
  isAdding: boolean;
  inputRef: React.RefObject<HTMLInputElement>;
  onTitleChange: (title: string) => void;
  onAddTodo: (event: React.FormEvent<HTMLFormElement>) => void;
  onToggleAll: () => void;
};

export const TodoHeader: React.FC<Props> = ({
  todosCount,
  allCompleted,
  newTodoTitle,
  isAdding,
  inputRef,
  onTitleChange,
  onAddTodo,
  onToggleAll,
}) => {
  return (
    <header className="todoapp__header">
      {todosCount > 0 && (
        <button
          type="button"
          className={`todoapp__toggle-all ${allCompleted ? 'active' : ''}`}
          data-cy="ToggleAllButton"
          aria-label="Toggle all todos"
          onClick={onToggleAll}
        />
      )}

      <form onSubmit={onAddTodo}>
        <input
          ref={inputRef}
          data-cy="NewTodoField"
          type="text"
          className="todoapp__new-todo"
          placeholder="What needs to be done?"
          value={newTodoTitle}
          onChange={event => onTitleChange(event.target.value)}
          disabled={isAdding}
          autoFocus
        />
      </form>
    </header>
  );
};
