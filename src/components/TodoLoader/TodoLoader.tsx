import classNames from 'classnames';
import { memo } from 'react';

type Props = {
  isLoading: boolean;
  isDeleting: boolean;
  isUpdating: boolean;
};

export const TodoLoader = memo(function TodoLoader({
  isLoading,
  isDeleting,
  isUpdating,
}: Props) {
  return (
    <div
      data-cy="TodoLoader"
      className={classNames('overlay modal', {
        'is-active': isLoading || isDeleting || isUpdating,
      })}
    >
      <div className="modal-background has-background-white-ter " />
      <div className="loader" />
    </div>
  );
});
