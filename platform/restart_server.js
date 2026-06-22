const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

// Kill existing server if PID file exists
const pidPath = path.join(__dirname, 'server.pid');
if (fs.existsSync(pidPath)) {
  const oldPid = parseInt(fs.readFileSync(pidPath, 'utf8'));
  try { process.kill(oldPid, 0); process.kill(oldPid, 'SIGTERM'); console.log('Killed old server PID:', oldPid); } catch (e) {}
  fs.unlinkSync(pidPath);
}

const logPath = path.join(__dirname, 'server.log');
const log = fs.openSync(logPath, 'a');

const child = spawn(
  'C:/Users/Lenovo/.workbuddy/binaries/node/versions/22.22.2/node.exe',
  [path.join(__dirname, 'server/index.js')],
  { detached: true, stdio: ['ignore', log, log], cwd: __dirname }
);
child.unref();
fs.writeFileSync(pidPath, String(child.pid));
console.log('Server restarted! PID:', child.pid, '-> http://localhost:3001');
process.exit(0);
