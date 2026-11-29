// dev/scripts/run-gradle.js
const { spawnSync } = require("child_process");
const path = require("path");

const args = process.argv.slice(2);
const isWindows = process.platform === "win32";
const androidDir = path.resolve(__dirname, "../../android");

const result = isWindows
  ? spawnSync("cmd.exe", ["/c", "gradlew.bat", ...args], {
      cwd: androidDir,
      stdio: "inherit",
    })
  : spawnSync("./gradlew", args, {
      cwd: androidDir,
      stdio: "inherit",
    });

if (result.error) {
  console.error(`❌ Erro ao executar Gradle: ${result.error.message}`);
  process.exit(1);
}

process.exit(result.status ?? 0);
