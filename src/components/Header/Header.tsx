import { useEffect, useRef, useState } from 'react';
import { Todo } from '../../types/Todo';

type Props = {
  onAdd: (title: string) => Promise<void>;
  isAdding: boolean;
  isDeleting: boolean;
  todos: Todo[];
  onToggleAll: () => void;
};

export const Header: React.FC<Props> = ({
  onAdd,
  isAdding,
  isDeleting,
  todos,
  onToggleAll,
}) => {
  const [query, setQuery] = useState('');

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onAdd(query.trim())
      .then(() => setQuery(''))
      .catch(() => {});
  };

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, [isAdding, isDeleting]);

  return (
    <header className="todoapp__header">
      {/* this button should have `active` class only if all todos are completed */}
      {todos.length > 0 && (
        <button
          type="button"
          className={`todoapp__toggle-all ${todos.every(todo => todo.completed) ? 'active' : ''}`}
          data-cy="ToggleAllButton"
          onClick={onToggleAll}
        />
      )}

      {/* Add a todo on form submit */}
      <form onSubmit={handleSubmit}>
        <input
          data-cy="NewTodoField"
          type="text"
          className="todoapp__new-todo"
          placeholder="What needs to be done?"
          value={query}
          onChange={event => {
            setQuery(event.target.value);
          }}
          disabled={isAdding}
          ref={inputRef}
        />
      </form>
    </header>
  );
};
