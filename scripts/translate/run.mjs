import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const steps = process.platform === 'win32' ? ['Scripts', 'python.exe'] : ['bin', 'python'];
const localPython = join('.import', 'translation-venv', ...steps);
const python = existsSync(localPython) ? localPython : process.platform === 'win32' ? 'python' : 'python3';
const result = spawnSync(python, ['-X', 'utf8', 'scripts/translate/content.py', ...process.argv.slice(2)], { stdio: 'inherit' });
if (result.error) console.error(result.error.message);
process.exitCode = result.status ?? 1;
