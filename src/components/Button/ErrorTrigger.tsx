import { useState } from 'react';

export function ErrorTrigger() {
  const [stateTrigger, setStateTrigger] = useState(false);

  if (stateTrigger) {
    throw new Error('Button "Test ErrorBoundary" is pressed');
  }

  return (
    <button type="button" onClick={() => setStateTrigger(true)}>
      Test ErrorBoundary
    </button>
  );
}
