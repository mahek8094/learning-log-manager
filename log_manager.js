import fs from 'fs/promises';
import path from 'path';

const LOG_FILE = path.resolve('learning_log.json');

async function readLogs() {
  try {
    const raw = await fs.readFile(LOG_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    if (err.code === 'ENOENT') {
      return [];
    }
    throw err;
  }
}

async function addEntry(noteText) {
  if (!noteText || !noteText.trim()) {
    console.error('Please provide a note text. Usage: node log_manager.js add "Your note"');
    process.exitCode = 1;
    return;
  }

  const logs = await readLogs();
  const entry = {
    id: Date.now(),
    text: noteText.trim(),
    createdAt: new Date().toISOString(),
  };

  logs.push(entry);
  await fs.writeFile(LOG_FILE, JSON.stringify(logs, null, 2), 'utf-8');
  console.log('Added entry:', entry);
}

async function listEntries() {
  const logs = await readLogs();
  if (logs.length === 0) {
    console.log('No learning log entries found.');
    return;
  }

  for (const item of logs) {
    const formattedDate = new Date(item.createdAt).toLocaleString();
    console.log(`[${item.id}] (${formattedDate}) ${item.text}`);
  }
}

async function main() {
  const [command, ...rest] = process.argv.slice(2);

  if (command === 'add') {
    await addEntry(rest.join(' '));
  } else if (command === 'list') {
    await listEntries();
  } else {
    console.log('Usage:');
    console.log('  node log_manager.js add "Your note"');
    console.log('  node log_manager.js list');
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error('Error:', err.message);
  process.exitCode = 1;
});