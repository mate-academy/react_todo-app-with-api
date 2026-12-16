import React from 'react';
import { StatusFilter } from '../../types/StatusFilter';

type Props = {
  activeTodosCount: number;
  statusFilter: StatusFilter;
  setStatusFilter: (value: StatusFilter) => void;
  hasCompletedTodos: boolean;
  handleClearCompleted: () => void;
};

type FilterOption = {
  value: StatusFilter;
  label: string;
  href: string;
  dataCy: string;
};

const FILTER_OPTIONS: FilterOption[] = [
  { value: 'all', label: 'All', href: '#/', dataCy: 'FilterLinkAll' },
  {
    value: 'active',
    label: 'Active',
    href: '#/active',
    dataCy: 'FilterLinkActive',
  },
  {
    value: 'completed',
    label: 'Completed',
    href: '#/completed',
    dataCy: 'FilterLinkCompleted',
  },
];

export const TodosFooter: React.FC<Props> = ({
  activeTodosCount,
  statusFilter,
  setStatusFilter,
  hasCompletedTodos,
  handleClearCompleted,
}) => {
  const handleFilterClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    value: StatusFilter,
  ) => {
    e.preventDefault();
    setStatusFilter(value);
  };

  return (
    <footer className="todoapp__footer" data-cy="Footer">
      <span className="todo-count" data-cy="TodosCounter">
        {activeTodosCount} items left
      </span>

      {/* Active link should have the 'selected' class */}
      <nav className="filter" data-cy="Filter">
        {FILTER_OPTIONS.map(({ value, label, href, dataCy }) => (
          <a
            key={value}
            href={href}
            className={`filter__link ${statusFilter === value ? 'selected' : ''}`}
            data-cy={dataCy}
            onClick={e => handleFilterClick(e, value)}
          >
            {label}
          </a>
        ))}
      </nav>

      {/* this button should be disabled if there are no completed todos */}
      <button
        type="button"
        className="todoapp__clear-completed"
        data-cy="ClearCompletedButton"
        disabled={!hasCompletedTodos}
        onClick={handleClearCompleted}
      >
        Clear completed
      </button>
    </footer>
  );
};
