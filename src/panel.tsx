// THROWAWAY CODE for checks 1, 3, 7 and 8 of docs/06. Deleted before phase 1 ends.
import React, { useEffect, useState } from 'react';
import ForgeReconciler, { Box, Button, Code, Heading, Inline, Pressable, Stack, Text, UserPicker, xcss } from '@forge/react';
import { invoke } from '@forge/bridge';

const CHIPS = ['15 min', '30 min', '45 min', '1 h', '1 h 30', '2 h', '3 h', '4 h', 'Other'];

const chip = xcss({
  borderColor: 'color.border',
  borderStyle: 'solid',
  borderWidth: 'border.width',
  borderRadius: 'border.radius',
  paddingInline: 'space.150',
  paddingBlock: 'space.075',
  backgroundColor: 'color.background.neutral.subtle',
  ':hover': { backgroundColor: 'color.background.neutral.subtle.hovered' },
});
const chosen = xcss({
  borderColor: 'color.border.selected',
  borderStyle: 'solid',
  borderWidth: 'border.width.selected',
  borderRadius: 'border.radius',
  paddingInline: 'space.150',
  paddingBlock: 'space.075',
  backgroundColor: 'color.background.selected',
});

const App = () => {
  const [info, setInfo] = useState<unknown>(null);
  const [pick, setPick] = useState<string | null>(null);
  const [user, setUser] = useState<{ id: string; name: string } | null>(null);
  const [out, setOut] = useState<unknown>(null);
  const shown = Date.now();

  const run = async (name: string, payload?: Record<string, unknown>) => {
    try {
      setOut(await invoke(name, payload));
    } catch (e) {
      setOut({ failed: String(e) });
    }
  };

  useEffect(() => {
    invoke('panelInfo').then(setInfo, (e: unknown) => setInfo({ failed: String(e) }));
  }, []);

  return (
    <Stack space="space.200">
      <Heading size="small">Check panel (throwaway)</Heading>
      <Text>Shown at {new Date(shown).toISOString()}</Text>
      <Code>{JSON.stringify(info)}</Code>

      <Text>Check 3: nine chips, wrapping</Text>
      <Inline space="space.100" rowSpace="space.100" shouldWrap>
        {CHIPS.map((c) => (
          <Pressable key={c} xcss={pick === c ? chosen : chip} onClick={() => setPick(c)}>
            {c}
          </Pressable>
        ))}
      </Inline>
      <Text>Picked: {pick ?? 'nothing'}</Text>

      <UserPicker label="Who gets it next?" name="next" onChange={(u) => setUser(u ? { id: u.id, name: u.name } : null)} />
      <Inline space="space.100" shouldWrap>
        <Button isDisabled={!user} onClick={() => run('echoUser', { accountId: user?.id })}>Send picked ID to server</Button>
        <Button isDisabled={!user} onClick={() => run('mention', { accountId: user?.id })}>Check 8: comment mentioning them</Button>
      </Inline>

      <Text>Check 1 and 7: the issue property</Text>
      <Inline space="space.100" shouldWrap>
        <Button onClick={() => run('markDrawn', { on: true })}>Mark drawn</Button>
        <Button onClick={() => run('markDrawn', { on: false })}>Unmark</Button>
      </Inline>
      <Box>
        <Code>{JSON.stringify(out)}</Code>
      </Box>
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
