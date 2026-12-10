
import React from 'react';

type Props = {
  error: string;
  onHide: () => void;
};

export const TodoError: React.FC<Props> = ({ error, onHide }) => {
  return (
    <div
      data-cy="ErrorNotification"
      className={`notification is-danger is-light has-text-weight-normal ${error ? '' : 'hidden'}`}
    >
      <button
        data-cy="HideErrorButton"
        type="button"
        className="delete"
        aria-label="Hide error notification"
        onClick={onHide}
      />
      {error}
    </div>
  );
};
