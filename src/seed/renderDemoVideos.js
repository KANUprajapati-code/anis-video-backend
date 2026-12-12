import { execFileSync } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';
import ffmpegPath from 'ffmpeg-static';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const demoDir = path.resolve(__dirname, '../../uploads/public/demo');

function renderCinematicReel(inputs, outputName) {
  const outputPath = path.join(demoDir, outputName);
  const args = ['-y'];
  inputs.forEach((img) => {
    args.push('-i', path.join(demoDir, img));
  });

  // Render exact 75 frames (3 seconds at 25fps) per photo with smooth Ken Burns zoom, then crossfade
  const filterParts = inputs.map(
    (_, idx) =>
      `[${idx}:v]scale=1600:900:force_original_aspect_ratio=increase,crop=1600:900,zoompan=z='min(zoom+0.0014,1.1)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=75:s=1280x720:fps=25,setsar=1[v${idx}]`
  );
  filterParts.push(
    `[v0][v1]xfade=transition=fade:duration=0.6:offset=2.4[x1]`,
    `[x1][v2]xfade=transition=fade:duration=0.6:offset=4.8,format=yuv420p[outv]`
  );

  args.push(
    '-filter_complex',
    filterParts.join(';'),
    '-map',
    '[outv]',
    '-c:v',
    'libx264',
    '-preset',
    'fast',
    '-crf',
    '23',
    '-movflags',
    '+faststart',
    outputPath
  );

  console.log(`[Video] Rendering ${outputName}...`);
  execFileSync(ffmpegPath, args, { stdio: 'inherit' });
}

renderCinematicReel(
  ['indian-bride-groom.jpg', 'gujarati-kanyadaan.jpg', 'couple-portrait.jpg'],
  'demo-royal-mandap-film.mp4'
);
renderCinematicReel(
  ['couple-portrait.jpg', 'gujarati-garba.jpg', 'indian-bride-groom.jpg'],
  'demo-prewedding-kutch-film.mp4'
);
renderCinematicReel(
  ['haldi-ceremony.jpg', 'bridal-mehndi.jpg', 'gujarati-garba.jpg'],
  'demo-haldi-mehndi-teaser.mp4'
);

console.log('[Video] All 3 natural demo wedding MP4 films rendered successfully.');
