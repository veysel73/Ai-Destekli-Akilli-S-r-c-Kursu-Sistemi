const fs = require('fs');
if (!fs.promises.glob) {
  fs.promises.glob = async function* () {};
}
try {
  const fsPromises = require('node:fs/promises');
  if (!fsPromises.glob) {
    fsPromises.glob = async function* () {};
  }
} catch (e) {}

