import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {loadBrandFonts} from './fonts';
import {SCENES} from './scenes';
import {Scene1Accroche} from './scenes/Scene1Accroche';
import {Scene2Devinette} from './scenes/Scene2Devinette';
import {Scene3Revelation3D} from './scenes/Scene3Revelation3D';
import {Scene4Message} from './scenes/Scene4Message';
import {Scene5Action} from './scenes/Scene5Action';
import {Sons} from './Sons';
import {ReelProps} from './types';

loadBrandFonts();

export const Reel: React.FC<ReelProps> = (props) => {
	const s = SCENES;
	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			<Sequence name="1 · Accroche" from={s.accroche.from} durationInFrames={s.accroche.duree}>
				<Scene1Accroche props={props} duree={s.accroche.duree} />
			</Sequence>
			<Sequence name="2 · Devinette" from={s.devinette.from} durationInFrames={s.devinette.duree}>
				<Scene2Devinette props={props} />
			</Sequence>
			<Sequence name="3 · Révélation 3D" from={s.revelation.from} durationInFrames={s.revelation.duree}>
				<Scene3Revelation3D props={props} />
			</Sequence>
			{/* +8 frames : la scène 4 reste dessous pendant que l'écran de fin monte */}
			<Sequence name="4 · Message" from={s.message.from} durationInFrames={s.message.duree + 8}>
				<Scene4Message props={props} duree={s.message.duree} />
			</Sequence>
			<Sequence name="5 · Appel à l'action" from={s.action.from} durationInFrames={s.action.duree}>
				<Scene5Action props={props} />
			</Sequence>
			<Sons props={props} />
		</AbsoluteFill>
	);
};
