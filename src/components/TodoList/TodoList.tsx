import React from 'react';
import { Todo } from '../../types/Todo';
import { TodoItem } from '../TodoItem';

/* eslint-disable jsx-a11y/label-has-associated-control */
interface Props {
  todos: Todo[];
  tempTodo: Todo | null;
  onDeleteTodo: (todoid: number) => Promise<boolean>;
  modifiedId: number[];
  onChangeStatus: (todoId: number, todo: Todo) => void;
  onChangeTitle: (todoId: number, newTitle: string) => Promise<boolean>;
}

export const TodoList: React.FC<Props> = ({
  todos,
  tempTodo,
  onDeleteTodo,
  modifiedId,
  onChangeStatus,
  onChangeTitle,
}) => {
  return (
    <section className="todoapp__main" data-cy="TodoList">
      {/* This is a completed todo */}
      {todos.map(todo => (
        <TodoItem
          todo={todo}
          key={todo.id}
          onDeleteTodo={onDeleteTodo}
          isLoading={modifiedId.includes(todo.id)}
          onChangeStatus={onChangeStatus}
          onChangeTitle={onChangeTitle}
        />
      ))}
      {tempTodo !== null ? (
        <TodoItem
          todo={tempTodo}
          key={tempTodo.id}
          onDeleteTodo={onDeleteTodo}
          isLoading={true}
          onChangeStatus={onChangeStatus}
        />
      ) : (
        ''
      )}
    </section>
  );
};
