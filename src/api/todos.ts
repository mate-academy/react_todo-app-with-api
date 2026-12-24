import { Todo } from '../types/Todo';
import { client } from '../utils/fetchClient';

export const USER_ID = 4637;

export const getTodos = () => {
  return client.get<Todo[]>(`/todos?userId=${USER_ID}`);
};

export const addTodo = (title: string) => {
  return client.post<Todo>('/todos', {
    userId: USER_ID,
    title,
    completed: false,
  });
};

export const deleteTodo = (id: number) => {
  return client.delete(`/todos/${id}`);
};

export const editTodo = (id: number, title: string, completed: boolean) => {
  return client.patch<Todo>(`/todos/${id}`, {
    userId: USER_ID,
    title,
    completed,
  });
};
