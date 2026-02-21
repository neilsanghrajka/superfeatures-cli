import { CliError } from "./errors.js";

export function parseArgv(argv) {
  if (argv.length === 0) {
    return {
      command: "help",
      rest: []
    };
  }

  return {
    command: argv[0],
    rest: argv.slice(1)
  };
}

export function parseOptions(tokens, schema) {
  const booleanSet = new Set(schema.boolean ?? []);
  const stringSet = new Set(schema.string ?? []);
  const options = {};
  const positionals = [];

  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];

    if (!token.startsWith("--")) {
      positionals.push(token);
      continue;
    }

    const eqIndex = token.indexOf("=");
    const rawKey = eqIndex >= 0 ? token.slice(2, eqIndex) : token.slice(2);
    const key = rawKey.trim();

    if (booleanSet.has(key)) {
      if (eqIndex >= 0) {
        const value = token.slice(eqIndex + 1);
        options[key] = value !== "false";
      } else {
        options[key] = true;
      }
      continue;
    }

    if (stringSet.has(key)) {
      if (eqIndex >= 0) {
        const value = token.slice(eqIndex + 1).trim();
        if (!value) {
          throw new CliError(`Option '--${key}' requires a value.`);
        }
        options[key] = value;
      } else {
        const next = tokens[index + 1];
        if (!next || next.startsWith("--")) {
          throw new CliError(`Option '--${key}' requires a value.`);
        }
        options[key] = next;
        index += 1;
      }
      continue;
    }

    throw new CliError(`Unknown option '--${key}'.`);
  }

  return {
    positionals,
    options
  };
}
