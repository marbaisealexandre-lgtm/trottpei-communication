import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {clamp} from './anim';

/** Flash blanc de 4 frames, la signature des coupes TROTT'PÉI. */
export const Flash: React.FC<{at?: number; duree?: number}> = ({at = 0, duree = 4}) => {
	const frame = useCurrentFrame();
	const o = interpolate(frame, [at, at + duree], [0.9, 0], clamp);
	if (frame < at || o <= 0) return null;
	return <AbsoluteFill style={{backgroundColor: 'white', opacity: o}} />;
};
