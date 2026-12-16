/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable jsx-a11y/control-has-associated-label */

import { Todo } from '../types/Todo';

import cn from 'classnames';
import { updateTodos } from '../api/todos';
import React, { useState } from 'react';

type Props = {
  key: number;
  todo: Todo;
  todoPostIsLoading: true | false;
  isLoadingComplete: true | false;
  isLoadingAllComplete: true | false;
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

export const TodoItem: React.FC<Props> = ({
  todo,
  todoPostIsLoading,
  isLoadingComplete,
  isLoadingAllComplete,
  handleLoadCompletedTodos,
  onDelete,
  handleUpdateComplete,
  handleCompleteErrors,
  handleUpdateTitle,
}) => {
  const [edit, setEdit] = useState<true | false>(false);

  const [editId, setEditId] = useState(-1);
  const [deleteId, setDeleteId] = useState(-1);
  const [completedId, setCompletedId] = useState(-1);

  const [currentTitle, setCurrentTitle] = useState('');

  const onDoubleClickTitle = () => {
    setEdit(true);
    setCurrentTitle(todo.title);
    setEditId(todo.id);
  };

  const handleClearEditId = () => {
    setEditId(-1);
  };

  const handleUpdatePost = () => {
    if (currentTitle.trim() === '') {
      handleUpdateTitle(todo, '', handleClearEditId);
      onDelete(todo.id);
    } else {
      handleUpdateTitle(todo, currentTitle.trim(), handleClearEditId);
    }
  };

  const handleChangeTitle = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCurrentTitle(e.target.value);
  };

  const handleChangeTodoComplete = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCompletedId(todo.id);
    handleLoadCompletedTodos(true);

    updateTodos({ completed: e.target.checked }, todo.id)
      .then(todoServer => {
        handleUpdateComplete(todoServer);
      })
      .catch(() => {
        handleCompleteErrors();
      })
      .finally(() => {
        handleLoadCompletedTodos(false);
        setCompletedId(-1);
      });
  };

  const handleEditEscape = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setCurrentTitle(todo.title);
      setEdit(false);
    }
  };

  const handleDeleteByButton = () => {
    onDelete(todo.id);
    setDeleteId(todo.id);
  };

  const handleSubmitEditForm = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (currentTitle.trim() === todo.title) {
      setEditId(-1);
      setEdit(true);
    } else {
      handleUpdatePost();
    }
  };

  const handleEditBlur = () => {
    if (currentTitle.trim() === todo.title) {
      setEditId(-1);
      setEdit(true);
    } else {
      handleUpdatePost();
    }
  };

  return (
    <div
      key={todo.id}
      data-cy="Todo"
      className={cn('todo', {
        'todo completed': todo.completed,
      })}
    >
      <label className="todo__status-label">
        <input
          data-cy="TodoStatus"
          type="checkbox"
          className="todo__status"
          checked={todo.completed}
          onChange={handleChangeTodoComplete}
        />
      </label>

      {edit && editId === todo.id ? (
        <form onSubmit={handleSubmitEditForm}>
          <input
            data-cy="TodoTitleField"
            type="text"
            className="todo__title-field"
            placeholder="Empty todo will be deleted"
            value={currentTitle}
            onChange={handleChangeTitle}
            onBlur={handleEditBlur}
            onKeyUp={handleEditEscape}
            autoFocus
          />
        </form>
      ) : (
        <>
          <span
            data-cy="TodoTitle"
            className="todo__title"
            onDoubleClick={() => {
              onDoubleClickTitle();
            }}
          >
            {todo.title}
          </span>

          <button //delete by button
            type="button"
            className="todo__remove"
            data-cy="TodoDelete"
            onClick={handleDeleteByButton}
          >
            ×
          </button>
        </>
      )}

      <div
        data-cy="TodoLoader"
        className={cn('modal overlay', {
          'is-active':
            (todoPostIsLoading && todo.id === 0) ||
            (todoPostIsLoading && todo.id === editId) ||
            todo.id === deleteId ||
            (isLoadingComplete && completedId === todo.id) ||
            isLoadingAllComplete,
        })}
      >
        <div className="modal-background has-background-white-ter" />
        <div className="loader" />
      </div>
    </div>
  );
};
