const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const logPath = path.join(__dirname, 'server_run.log');
const log = fs.openSync(logPath, 'a');

const child = spawn(
  'C:/Users/Lenovo/.workbuddy/binaries/node/versions/22.22.2/node.exe',
  [path.join(__dirname, 'server/index.js')],
  {
    detached: true,
    stdio: ['ignore', log, log],
    cwd: __dirname
  }
);
child.unref();
const pidPath = path.join(__dirname, 'server.pid');
fs.writeFileSync(pidPath, String(child.pid));
console.log('Server PID:', child.pid, '-> http://localhost:3001');
process.exit(0);
