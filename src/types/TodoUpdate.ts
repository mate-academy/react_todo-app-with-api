import { Todo } from './Todo';

export type TodoUpdate = Partial<Pick<Todo, 'title' | 'completed'>>;
