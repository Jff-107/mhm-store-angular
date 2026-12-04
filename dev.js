const { spawn } = require('node:child_process');
const path = require('node:path');

const root = __dirname;
const children = [
  spawn(process.execPath, [path.join(root, 'server.js')], { cwd: root, stdio: 'inherit' }),
  spawn(process.execPath, [path.join(root, 'node_modules', '@angular', 'cli', 'bin', 'ng.js'), 'serve', '--host', '0.0.0.0', '--proxy-config', 'proxy.conf.json'], { cwd: root, stdio: 'inherit' })
];

let stopping = false;
function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  for (const child of children) if (child.exitCode === null) child.kill();
  process.exitCode = code;
}
for (const child of children) child.on('exit', code => { if (!stopping && code !== 0) stop(code || 1); });
process.on('SIGINT', () => stop(0));
process.on('SIGTERM', () => stop(0));
