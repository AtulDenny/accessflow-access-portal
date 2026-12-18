const fs = require('fs');
const path = require('path');

const dirs = [
  'src/config',
  'src/models',
  'src/routes',
  'src/controllers',
  'src/services',
  'src/middleware',
  'src/utils',
  'src/policies',
  'tests',
  'scripts',
];

for (const dir of dirs) {
  fs.mkdirSync(path.join(__dirname, 'server', dir), { recursive: true });
}
