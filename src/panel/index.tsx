// THROWAWAY panel for the Task 10 check: shows the view the server sends. Task 11 builds the real one.
import React, { useEffect, useState } from 'react';
import ForgeReconciler, { Code, Stack, Text } from '@forge/react';
import { invoke } from '@forge/bridge';

const App = () => {
  const [view, setView] = useState<unknown>(null);
  useEffect(() => { void invoke('getPanel').then(setView, (e: unknown) => setView({ failed: String(e) })); }, []);
  return (
    <Stack space="space.100">
      <Text>What the server sends this person (check build):</Text>
      <Code>{JSON.stringify(view)}</Code>
    </Stack>
  );
};
ForgeReconciler.render(<React.StrictMode><App /></React.StrictMode>);
