import React from 'react';
import { StatusFilter } from '../../types/StatusFilter';

type Props = {
  activeTodosCount: number;
  statusFilter: StatusFilter;
  setStatusFilter: (value: StatusFilter) => void;
  hasCompletedTodos: boolean;
  handleClearCompleted: () => void;
};

export const TodosFooter: React.FC<Props> = ({
  activeTodosCount,
  statusFilter,
  setStatusFilter,
  hasCompletedTodos,
  handleClearCompleted,
}) => (
  <footer className="todoapp__footer" data-cy="Footer">
    <span className="todo-count" data-cy="TodosCounter">
      {activeTodosCount} items left
    </span>

    {/* Active link should have the 'selected' class */}
    <nav className="filter" data-cy="Filter">
      <a
        href="#/"
        className={`filter__link ${statusFilter === 'all' ? 'selected' : ''}`}
        data-cy="FilterLinkAll"
        onClick={e => {
          e.preventDefault();
          setStatusFilter('all');
        }}
      >
        All
      </a>

      <a
        href="#/active"
        className={`filter__link ${statusFilter === 'active' ? 'selected' : ''}`}
        data-cy="FilterLinkActive"
        onClick={e => {
          e.preventDefault();
          setStatusFilter('active');
        }}
      >
        Active
      </a>

      <a
        href="#/completed"
        className={`filter__link ${statusFilter === 'completed' ? 'selected' : ''}`}
        data-cy="FilterLinkCompleted"
        onClick={e => {
          e.preventDefault();
          setStatusFilter('completed');
        }}
      >
        Completed
      </a>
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
