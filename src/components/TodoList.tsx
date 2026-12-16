import React from 'react';
import { Todo } from '../types/Todo';
import { TodoItem } from './TodoItem';

type Props = {
  todos: Todo[];
  isLoadingAllComplete: true | false;
  todoPostIsLoading: true | false;
  isLoadingComplete: true | false;
  handleLoadCompletedTodos: (yesOrNo: boolean) => void;
  onDelete: (id: number) => void;
  handleUpdateComplete: (todosCompleted: Todo) => void;
  handleCompleteErrors: () => void;
  handleUpdateTitle: (
    todo: Todo,
    newTitle: string,
    handleClearEditId: () => void,
  ) => void;
};

export const TodoList: React.FC<Props> = ({
  todos,
  todoPostIsLoading,
  isLoadingComplete,
  isLoadingAllComplete,
  handleLoadCompletedTodos,
  onDelete,
  handleUpdateTitle,
  handleCompleteErrors,
  handleUpdateComplete,
}) => {
  return (
    <section className="todoapp__main" data-cy="TodoList">
      {todos?.map(todo => {
        return (
          <TodoItem
            key={todo.id}
            todo={todo}
            todoPostIsLoading={todoPostIsLoading}
            isLoadingAllComplete={isLoadingAllComplete}
            isLoadingComplete={isLoadingComplete}
            onDelete={onDelete}
            handleLoadCompletedTodos={handleLoadCompletedTodos}
            handleUpdateComplete={handleUpdateComplete}
            handleCompleteErrors={handleCompleteErrors}
            handleUpdateTitle={handleUpdateTitle}
          />
        );
      })}
    </section>
  );
};
