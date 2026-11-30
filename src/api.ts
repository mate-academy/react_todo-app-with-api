import { Todo } from './types';

const API_URL = 'https://mate.academy/students-api';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, options);

  if (!response.ok) {
    throw new Error(`${response.status}`);
  }

  return response.json();
}

export const getTodos = (userId: number) => {
  return request<Todo[]>(`${API_URL}/todos?userId=${userId}`);
};

export const createTodo = (userId: number, title: string): Promise<Todo> => {
  return request<Todo>(`${API_URL}/todos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ userId, title, completed: false }),
  });
};

export const deleteTodo = (todoId: number) => {
  return request<unknown>(`${API_URL}/todos/${todoId}`, {
    method: 'DELETE',
  });
};

export const updateTodo = (
  todoId: number,
  data: Partial<Pick<Todo, 'title' | 'completed'>>,
): Promise<Todo> => {
  return request<Todo>(`${API_URL}/todos/${todoId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(data),
  });
};
