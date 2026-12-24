import { useEffect, useRef } from 'react';

/** Says how a cancel went. It takes the focus, because the button that was pressed is gone. */
export default function CancelResult({ cancelResult }) {
  const messageRef = useRef(null);

  useEffect(() => messageRef.current.focus(), [cancelResult]);

  return (
    <p
      ref={messageRef}
      tabIndex={-1}
      role={cancelResult.hasFailed ? 'alert' : 'status'}
      className={cancelResult.hasFailed ? 'form-error' : 'form-success'}
    >
      {cancelResult.message}
    </p>
  );
}
