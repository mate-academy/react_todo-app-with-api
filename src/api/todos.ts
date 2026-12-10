import { Todo } from '../types/Todo';
import { client } from '../utils/fetchClient';

export const USER_ID = 4631;

export type TodoChanges = {
  title?: string;
  completed?: boolean;
};

export const updateTodo = (
  todoID: number,
  changes: TodoChanges,
): Promise<Todo> => {
  return client.patch<Todo>(`/todos/${todoID}`, changes);
};

export const getTodos = () => {
  return client.get<Todo[]>(`/todos?userId=${USER_ID}`);
};

export const addTodo = (title: string): Promise<Todo> => {
  return client.post<Todo>('/todos', {
    title,
    userId: USER_ID,
    completed: false,
  });
};

export const deleteTodo = (todoId: number) => {
  return client.delete(`/todos/${todoId}`);
};
// Add more methods here
