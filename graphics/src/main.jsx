import {createRoot} from 'react-dom/client';
import {useEffect, useRef} from 'react';
import {Player} from '@remotion/player';
import {TwoZones} from './TwoZones.jsx';
import {SpeakBuildTeach} from './SpeakBuildTeach.jsx';

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Plays only while on screen. With reduced motion it shows the finished frame and stays still.
const Graphic = ({component, width, height, frames, label}) => {
  const ref = useRef(null);
  useEffect(() => {
    const p = ref.current;
    const el = p && p.getContainerNode && p.getContainerNode();
    if (!p || !el || reduce) return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? p.play() : p.pause()), {threshold: 0.25});
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Player ref={ref} component={component} durationInFrames={frames} fps={30}
      compositionWidth={width} compositionHeight={height} loop controls={false}
      initialFrame={reduce ? frames - 40 : 0} acknowledgeRemotionLicense
      style={{width: '100%', aspectRatio: `${width} / ${height}`}}
      inputProps={{}} aria-label={label} />
  );
};

const mount = (id, props) => {
  const el = document.getElementById(id);
  if (el) createRoot(el).render(<Graphic {...props} />);
};

mount('hero-graphic', {component: TwoZones, width: 960, height: 720, frames: 300, label: 'Animation: ideas move fast in one zone while a locked, audited zone protects what is approved'});
mount('work-graphic', {component: SpeakBuildTeach, width: 960, height: 300, frames: 180, label: 'Animation: speak, build, teach'});
