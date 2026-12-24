import { Todo as TodoType } from '../../types/Todo';
import { Todo } from '../Todo/Todo';
import { TransitionGroup, CSSTransition } from 'react-transition-group';

type Props = {
  todos: TodoType[];
  tempTodo: TodoType | null;
  handleDelete: (id: number) => void;
  deletingIds: number[];
  handleUpdate: (
    id: number,
    data: Partial<Omit<TodoType, 'id' | 'userId'>>,
  ) => Promise<boolean>;
  updatingIds: number[];
};

export const TodoList: React.FC<Props> = ({
  todos,
  tempTodo,
  handleDelete,
  deletingIds,
  handleUpdate,
  updatingIds,
}) => {
  return (
    <section className="todoapp__main" data-cy="TodoList">
      <TransitionGroup component={null}>
        {todos.map(todo => (
          <CSSTransition key={todo.id} timeout={300} classNames="item">
            <Todo
              todo={todo}
              isLoading={
                deletingIds.includes(todo.id) || updatingIds.includes(todo.id)
              }
              onDelete={handleDelete}
              onUpdate={handleUpdate}
            />
          </CSSTransition>
        ))}

        {tempTodo && (
          <CSSTransition key={0} timeout={300} classNames="temp-item">
            <Todo
              todo={tempTodo}
              isLoading={true}
              onDelete={handleDelete}
              onUpdate={handleUpdate}
            />
          </CSSTransition>
        )}
      </TransitionGroup>
    </section>
  );
};
