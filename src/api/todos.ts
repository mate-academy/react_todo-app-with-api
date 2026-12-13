import { Todo } from '../types/Todo';
import { client } from '../utils/fetchClient';

export const USER_ID = 4633;

export const getTodos = () => {
  return client.get<Todo[]>(`/todos?userId=${USER_ID}`);
};

export const createTodos = (title: string) => {
  return client.post<Todo>('/todos', {
    title,
    userId: USER_ID,
    completed: false,
  });
};

export const updateStatusTodos = ({ id, title, completed }: Todo) => {
  return client.patch<Todo>(`/todos/${id}`, {
    title,
    userId: USER_ID,
    completed: !completed,
  });
};

export const updateStatusTodosAll = (
  { id, title, userId }: Todo,
  completed: boolean,
) => {
  return client.patch<Todo>(`/todos/${id}`, {
    title,
    userId,
    completed,
  });
};

export const updateTodoTitle = ({ id, title, userId, completed }: Todo) => {
  return client.patch<Todo>(`/todos/${id}`, {
    title,
    userId,
    completed,
  });
};

export const deleteTodos = (todoId: number) => {
  return client.delete(`/todos/${todoId}`);
};
