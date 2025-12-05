import {spawn} from 'node:child_process';
import process from 'node:process';

const env = {...process.env};
delete env.ELECTRON_RUN_AS_NODE;

const child = spawn('electron', ['.'], {
  stdio: 'inherit',
  env,
});

child.on('close', (code) => {
  process.exit(code ?? 0);
});

child.on('error', (error) => {
  console.error(error);
  process.exit(1);
});
