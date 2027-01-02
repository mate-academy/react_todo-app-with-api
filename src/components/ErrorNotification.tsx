import React from 'react';
import { ErrorType } from '../types/ErrorType';

type Props = {
  error: ErrorType;
  onClose: () => void;
};

export const ErrorNotification: React.FC<Props> = ({ error, onClose }) => (
  <div
    data-cy="ErrorNotification"
    className={`notification is-danger is-light ${error ? '' : 'hidden'}`}
  >
    <button
      data-cy="HideErrorButton"
      type="button"
      className="delete"
      onClick={onClose}
    />
    {error}
  </div>
);
