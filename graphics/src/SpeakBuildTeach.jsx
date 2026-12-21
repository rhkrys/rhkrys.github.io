import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Easing} from 'remotion';

// "I speak. I build. I teach." Three authored line icons draw in, one after another.
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const peach = '#e9b489';
const white = '#ffffff';

const Mic = () => (<g><rect x="38" y="14" width="24" height="44" rx="12" /><path d="M28 46a22 22 0 0 0 44 0" /><path d="M50 68v14" /><path d="M38 84h24" /></g>);
const Blocks = () => (<g><rect x="16" y="54" width="30" height="30" rx="5" /><rect x="54" y="54" width="30" height="30" rx="5" /><rect x="35" y="18" width="30" height="30" rx="5" /></g>);
const Book = () => (<g><path d="M50 30c-10-8-24-10-36-8v54c12-2 26 0 36 8" /><path d="M50 30c10-8 24-10 36-8v54c-12-2-26 0-36 8" /><path d="M50 30v54" /></g>);

const items = [{Icon: Mic, word: 'Speak'}, {Icon: Blocks, word: 'Build'}, {Icon: Book, word: 'Teach'}];

export const SpeakBuildTeach = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const out = interpolate(frame, [durationInFrames - 18, durationInFrames - 1], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', opacity: out}}>
      {items.map(({Icon, word}, i) => {
        const start = 8 + i * 22;
        const draw = interpolate(frame, [start, start + 30], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
        const pop = spring({frame: frame - start - 14, fps, config: {damping: 13}});
        return (
          <div key={word} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18}}>
            <svg width="150" height="150" viewBox="0 0 100 100" fill="none" stroke={peach} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"
              strokeDasharray="300" strokeDashoffset={300 * (1 - draw)} aria-hidden="true">
              <Icon />
            </svg>
            <div style={{fontFamily: 'Fraunces, serif', fontSize: 44, fontWeight: 600, color: white, opacity: pop, transform: `translateY(${(1 - pop) * 16}px)`}}>{word}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
