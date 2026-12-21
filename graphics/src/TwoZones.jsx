import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Easing} from 'remotion';

// Two-Zone Architecture: a fast zone where ideas move, beside a locked,
// encrypted, audited zone. One idea passes through the gate and is logged.
const C = {
  peach: '#f8dcc2', peachDeep: '#e9b489', ink: '#26242f', inkSoft: '#4a3a2c',
  peri: '#565aa0', periDark: '#34355a', white: '#ffffff',
};
const ease = Easing.bezier(0.16, 1, 0.3, 1);

const ideas = ['Prototype', 'New AI model', 'Pilot', 'Experiment'];
const log = ['Access reviewed', 'Data encrypted', 'Change logged'];

const Check = ({size = 18, color = C.white}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M5 12.5l4.2 4.2L19 7" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Lock = ({size = 64, progress = 1}) => {
  // shackle drops into place as progress goes 0 -> 1
  const y = interpolate(progress, [0, 1], [-10, 0]);
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path d={`M20 ${30 + y} v-8 a12 12 0 0 1 24 0 v8`} stroke={C.white} strokeWidth="4" strokeLinecap="round" />
      <rect x="14" y="28" width="36" height="28" rx="7" fill={C.white} />
      <circle cx="32" cy="41" r="4" fill={C.periDark} />
      <rect x="30.5" y="43" width="3" height="7" rx="1.5" fill={C.periDark} />
    </svg>
  );
};

const Card = ({label, x, y, rot = 0, opacity = 1, locked = false, scale = 1}) => (
  <div style={{
    position: 'absolute', left: x, top: y, transform: `rotate(${rot}deg) scale(${scale})`,
    opacity, background: locked ? C.white : C.white, color: locked ? C.periDark : C.ink,
    borderRadius: 16, padding: '16px 22px', fontFamily: 'Inter, sans-serif', fontWeight: 600,
    fontSize: 26, boxShadow: '0 12px 28px rgba(38,36,47,0.14)', display: 'flex', alignItems: 'center',
    gap: 12, whiteSpace: 'nowrap',
  }}>
    {locked ? <Check size={24} color={C.peri} /> : null}
    {label}
  </div>
);

export const TwoZones = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const W = 960, H = 720, mid = W / 2;

  // left zone: idea cards drift in fast and keep moving
  const cards = ideas.map((label, i) => {
    const s = spring({frame: frame - i * 8, fps, config: {damping: 14, mass: 0.6}});
    const wobble = Math.sin((frame + i * 23) / 9) * 6;
    return {
      label,
      x: interpolate(s, [0, 1], [-260, 46 + (i % 2) * 70]) + wobble,
      y: 150 + i * 104,
      rot: interpolate(s, [0, 1], [-14, i % 2 ? 3 : -3]) + wobble * 0.3,
      opacity: s,
    };
  });

  // the "Pilot" card passes through the gate between frames 120 and 165
  const travel = interpolate(frame, [120, 165], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  const gateGlow = interpolate(frame, [130, 150, 175], [0, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const lockIn = spring({frame: frame - 40, fps, config: {damping: 12}});

  // right zone: audit rows appear one by one
  const rows = log.map((label, i) => interpolate(frame, [60 + i * 16, 80 + i * 16], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease}));
  const approved = interpolate(frame, [168, 186], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});

  // fade the whole scene out and back in at the loop point
  const loopFade = interpolate(frame, [durationInFrames - 20, durationInFrames - 1], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  const pilot = cards[2];
  const pilotX = interpolate(travel, [0, 1], [pilot.x, mid + 70]);
  const pilotY = interpolate(travel, [0, 1], [pilot.y, 520]);

  return (
    <AbsoluteFill style={{borderRadius: 32, overflow: 'hidden', opacity: loopFade}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: mid, height: H, background: `linear-gradient(160deg, ${C.peach}, ${C.peachDeep})`}} />
      <div style={{position: 'absolute', left: mid, top: 0, width: mid, height: H, background: `linear-gradient(160deg, ${C.peri}, ${C.periDark})`}} />

      {/* gate between the zones */}
      <div style={{position: 'absolute', left: mid - 3, top: 0, width: 6, height: H, background: C.white, opacity: 0.35 + gateGlow * 0.65, boxShadow: `0 0 ${40 * gateGlow}px rgba(255,255,255,${0.8 * gateGlow})`}} />

      <div style={{position: 'absolute', left: 46, top: 54, fontFamily: 'Fraunces, serif', fontSize: 40, fontWeight: 600, color: C.ink}}>Move fast</div>
      <div style={{position: 'absolute', left: 46, top: 104, fontFamily: 'Inter, sans-serif', fontSize: 22, color: C.inkSoft}}>Try things here</div>

      <div style={{position: 'absolute', left: mid + 46, top: 54, fontFamily: 'Fraunces, serif', fontSize: 40, fontWeight: 600, color: C.white}}>Locked down</div>
      <div style={{position: 'absolute', left: mid + 46, top: 104, fontFamily: 'Inter, sans-serif', fontSize: 22, color: 'rgba(255,255,255,0.85)'}}>Encrypted and audited</div>

      <div style={{position: 'absolute', left: W - 46 - 64, top: 46, transform: `scale(${0.6 + lockIn * 0.4})`, opacity: lockIn}}>
        <Lock progress={lockIn} />
      </div>

      {cards.map((c, i) => i === 2 ? null : <Card key={c.label} {...c} />)}
      <Card label={pilot.label} x={pilotX} y={pilotY} rot={interpolate(travel, [0, 1], [pilot.rot, 0])} opacity={pilot.opacity} locked={travel > 0.6} />

      {rows.map((p, i) => (
        <div key={log[i]} style={{
          position: 'absolute', left: mid + 46, top: 196 + i * 76, opacity: p,
          transform: `translateX(${(1 - p) * 30}px)`, display: 'flex', alignItems: 'center', gap: 14,
          fontFamily: 'Inter, sans-serif', fontSize: 25, color: C.white,
        }}>
          <span style={{width: 34, height: 34, borderRadius: 17, background: 'rgba(255,255,255,0.18)', display: 'grid', placeItems: 'center'}}><Check size={20} /></span>
          {log[i]}
        </div>
      ))}

      <div style={{position: 'absolute', left: mid + 46, top: 620, opacity: approved, transform: `translateY(${(1 - approved) * 12}px)`, fontFamily: 'Inter, sans-serif', fontSize: 22, color: 'rgba(255,255,255,0.9)'}}>
        Approved and moved to the protected zone
      </div>
    </AbsoluteFill>
  );
};
