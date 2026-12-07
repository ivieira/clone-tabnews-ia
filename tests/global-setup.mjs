import { spawn } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const nextBin = require.resolve("next/dist/bin/next");

const port = Number(process.env.TEST_PORT ?? 3001);
const baseUrl = `http://localhost:${port}`;

async function isServerUp() {
  try {
    await fetch(baseUrl);
    return true;
  } catch {
    return false;
  }
}

async function waitForServer(server, timeoutMs = 30_000) {
  const deadline = Date.now() + timeoutMs;

  while (Date.now() < deadline) {
    if (server.exitCode !== null) {
      throw new Error(`O servidor encerrou com código ${server.exitCode}.`);
    }
    if (await isServerUp()) return;
    await new Promise((resolve) => setTimeout(resolve, 250));
  }

  throw new Error(`O servidor não respondeu em ${baseUrl} a tempo.`);
}

export default async function setup({ provide }) {
  if (await isServerUp()) {
    throw new Error(
      `Já existe algo rodando em ${baseUrl}. Libere a porta ou defina TEST_PORT.`,
    );
  }

  const server = spawn(process.execPath, [nextBin, "start", "-p", port], {
    stdio: ["ignore", "inherit", "inherit"],
  });

  try {
    await waitForServer(server);
  } catch (error) {
    server.kill();
    throw error;
  }

  provide("baseUrl", baseUrl);

  return async function teardown() {
    if (server.exitCode !== null) return;

    const exited = new Promise((resolve) => server.once("exit", resolve));
    server.kill("SIGTERM");
    await exited;
  };
}
