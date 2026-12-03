import {Config} from '@remotion/cli/config';
import {existsSync} from 'fs';

// Les médias (photos, vidéos, musique, logo, bruitages) sont lus dans ./assets
Config.setPublicDir('./assets');
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setOverwriteOutput(true);
Config.setCodec('h264');
Config.setCrf(18);
// Rendu 3D sans carte graphique (serveur, cloud) : WebGL logiciel
Config.setChromiumOpenGlRenderer('swangle');

// Navigateur déjà installé sur l'environnement cloud (sinon Remotion télécharge le sien)
const localShell =
	'/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
if (existsSync(localShell)) {
	Config.setBrowserExecutable(localShell);
}
