"use client";
import { Button, Panel } from "@/src/features/robot-registry/ui";
export default function ContentError({
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <Panel title="Content unavailable">
      <p role="alert">Unable to load this section. Please retry.</p>
      <Button onClick={retry}>Try again</Button>
    </Panel>
  );
}
