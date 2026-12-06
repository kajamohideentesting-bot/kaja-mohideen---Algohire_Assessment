const { execFileSync } = require('node:child_process');
const path = require('node:path');

module.exports = async function checkWindow() {
  execFileSync('powershell.exe', [
    '-NoProfile', '-File', path.resolve(__dirname, '../../check-window.ps1')
  ], { stdio: 'inherit' });
};
