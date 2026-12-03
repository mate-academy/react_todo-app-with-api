import { Todo } from '../types/Todo';
import { TodoItem } from './TodoItem';

type Props = {
  visibleTodos: Todo[];
  tempTodo: Todo | null;
  processingIds: number[];
  onDeleteButton: (todoId: number) => Promise<void>;
  onCheckboxChange: (todoId: number, completed: boolean) => void;
  onTitleChange: (todoId: number, title: string) => Promise<void>;
};

export const TodoList: React.FC<Props> = ({
  visibleTodos,
  tempTodo,
  processingIds,
  onDeleteButton,
  onCheckboxChange,
  onTitleChange,
}) => {
  return (
    <section className="todoapp__main" data-cy="TodoList">
      {visibleTodos.map(todo => {
        return (
          <TodoItem
            key={todo.id}
            todo={todo}
            isLoading={processingIds.includes(todo.id)}
            onDeleteButton={onDeleteButton}
            onCheckboxChange={onCheckboxChange}
            onTitleChange={onTitleChange}
          />
        );
      })}

      {tempTodo && (
        <TodoItem
          key={tempTodo.id}
          todo={tempTodo}
          isLoading
          onDeleteButton={() => Promise.resolve()}
          onCheckboxChange={onCheckboxChange}
          onTitleChange={onTitleChange}
        />
      )}
    </section>
  );
};
