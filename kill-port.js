// Utility script to kill processes on a specific port (Windows)
const { exec } = require('child_process');

const port = process.argv[2] || process.env.PORT || 4001;

console.log(`🔍 Checking for processes on port ${port}...`);

exec(`netstat -ano | findstr :${port}`, (error, stdout) => {
  if (error || !stdout) {
    console.log(`✅ Port ${port} is free!`);
    process.exit(0);
  }

  const lines = stdout.trim().split('\n');
  const pids = new Set();
  
  lines.forEach(line => {
    const parts = line.trim().split(/\s+/);
    if (parts.length >= 5) {
      const pid = parts[parts.length - 1];
      if (pid && pid !== '0') {
        pids.add(pid);
      }
    }
  });

  if (pids.size === 0) {
    console.log(`✅ Port ${port} is free!`);
    process.exit(0);
  }

  console.log(`⚠️  Found ${pids.size} process(es) using port ${port}`);
  
  pids.forEach(pid => {
    console.log(`🔪 Killing process ${pid}...`);
    exec(`taskkill /PID ${pid} /F`, (err, stdout, stderr) => {
      if (err) {
        console.error(`❌ Failed to kill process ${pid}:`, err.message);
      } else {
        console.log(`✅ Successfully killed process ${pid}`);
      }
    });
  });

  // Wait a bit for processes to be killed
  setTimeout(() => {
    console.log(`\n✅ Port ${port} should now be free. You can start your server.`);
    process.exit(0);
  }, 2000);
});

