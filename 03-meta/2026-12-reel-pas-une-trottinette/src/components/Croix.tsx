import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {C} from '../theme';
import {clamp, pop} from './anim';

/** Grosse croix rouge dessinée en deux traits, avec un pop. */
export const Croix: React.FC<{at: number; taille?: number; x?: number; y?: number; angle?: number}> = ({
	at,
	taille = 520,
	x = 540,
	y = 900,
	angle = 0,
}) => {
	const frame = useCurrentFrame();
	if (frame < at) return null;
	const t1 = interpolate(frame, [at, at + 4], [0, 1], clamp);
	const t2 = interpolate(frame, [at + 3, at + 7], [0, 1], clamp);
	const s = 0.75 + 0.25 * pop(frame, at, 8);
	const shake = frame < at + 10 ? Math.sin((frame - at) * 2.4) * 10 * (1 - (frame - at) / 10) : 0;
	const L = 100 * Math.SQRT2 * 0.8;
	return (
		<svg
			width={taille}
			height={taille}
			viewBox="0 0 100 100"
			style={{
				position: 'absolute',
				left: x - taille / 2 + shake,
				top: y - taille / 2,
				transform: `scale(${s}) rotate(${angle}deg)`,
				filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.6))',
				overflow: 'visible',
			}}
		>
			{[
				{d: 'M12 12 L88 88', t: t1},
				{d: 'M88 12 L12 88', t: t2},
			].map((l, i) => (
				<g key={i}>
					<path d={l.d} stroke="white" strokeWidth={22} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - l.t)} fill="none" />
					<path d={l.d} stroke={C.rougeVolcan} strokeWidth={15} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - l.t)} fill="none" />
				</g>
			))}
		</svg>
	);
};
