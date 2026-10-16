import { AIBlob, type AIBlobState } from './AIBlob';

export type { AIBlobState as AssistantOrbState } from './AIBlob';

export const AssistantOrb = ({
  state,
  size,
}: {
  state: AIBlobState;
  size: 'bubble' | 'panel';
}) => (
  <AIBlob
    state={state}
    size={size === 'bubble' ? 62 : 150}
    colors={['#ff006e', '#8338ec', '#3a86ff', '#06ffa5']}
    blend="auto"
    className={`assistant-orb assistant-orb--${size} assistant-orb--${state}`}
    interactive={false}
  />
);
