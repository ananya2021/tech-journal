import { randomBytes, scryptSync } from "node:crypto";

const SCRYPT_N = 16384;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const KEY_LENGTH = 64;
const SALT_LENGTH = 16;

function readHiddenLine(): Promise<string> {
  return new Promise((resolve, reject) => {
    const stdin = process.stdin;
    if (!stdin.isTTY) {
      let data = "";
      stdin.setEncoding("utf8");
      stdin.on("data", (chunk: string) => {
        data += chunk;
      });
      stdin.on("end", () => {
        resolve(data.replace(/\r?\n$/, ""));
      });
      stdin.on("error", reject);
      return;
    }

    process.stderr.write("Enter owner password: ");
    const wasRaw = stdin.isRaw;
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");

    let password = "";

    const cleanup = () => {
      stdin.removeListener("data", onData);
      stdin.setRawMode(Boolean(wasRaw));
      stdin.pause();
    };

    const onData = (chunk: string) => {
      for (const char of chunk) {
        if (char === "\u0003" || char === "\u0004") {
          cleanup();
          process.stderr.write("\n");
          reject(new Error("Password entry cancelled."));
          return;
        }
        if (char === "\r" || char === "\n") {
          cleanup();
          process.stderr.write("\n");
          resolve(password);
          return;
        }
        if (char === "\u007f" || char === "\b") {
          password = password.slice(0, -1);
          continue;
        }
        password += char;
      }
    };

    stdin.on("data", onData);
  });
}

async function main(): Promise<void> {
  if (process.argv.length > 2) {
    process.stderr.write(
      "Error: Do not pass the password as a command-line argument. Use the prompt or stdin.\n"
    );
    process.exit(1);
  }

  let password: string;
  try {
    password = await readHiddenLine();
  } catch {
    process.exit(130);
  }

  if (!password) {
    process.stderr.write("Error: Password cannot be empty.\n");
    process.exit(1);
  }

  const salt = randomBytes(SALT_LENGTH);
  const derived = scryptSync(password, salt, KEY_LENGTH, {
    N: SCRYPT_N,
    r: SCRYPT_R,
    p: SCRYPT_P,
    maxmem: 32 * 1024 * 1024,
  });

  const formatted = `scrypt:${SCRYPT_N}:${SCRYPT_R}:${SCRYPT_P}:${salt.toString("base64url")}:${derived.toString("base64url")}`;
  process.stdout.write(`${formatted}\n`);
}

main();
