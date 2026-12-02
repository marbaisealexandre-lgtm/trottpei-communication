import {Easing, interpolate, spring} from 'remotion';
import {FPS} from '../theme';

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Pop avec léger dépassement (0 → 1) qui démarre à `start`. */
export const pop = (frame: number, start: number, damping = 11) =>
	spring({frame: frame - start, fps: FPS, config: {damping, stiffness: 180, mass: 0.6}});

/** Montée douce 0 → 1 entre deux frames. */
export const ease = (frame: number, a: number, b: number) =>
	interpolate(frame, [a, b], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});

export const easeInOut = (frame: number, a: number, b: number) =>
	interpolate(frame, [a, b], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});

/** Disparition (1 → 0) entre deux frames. */
export const fadeOut = (frame: number, a: number, b: number) => interpolate(frame, [a, b], [1, 0], clamp);
