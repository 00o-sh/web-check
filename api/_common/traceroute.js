import { execFile } from 'node:child_process';
import { lookup } from 'node:dns/promises';
import { isIP } from 'node:net';
import { promisify } from 'node:util';

const run = promisify(execFile);
const isWindows = process.platform === 'win32';

// "3  192.0.2.1  4.5 ms" => { '192.0.2.1': [4.5] }, or false if the hop did not answer
const parseUnixHop = (line) => {
  const [, ...parts] = line.trim().split(/\s+/).filter(part => part !== 'ms');
  const hop = {};
  let address;
  for (const part of parts) {
    if (isIP(part)) {
      address = part;
      hop[address] ??= [];
    } else if (address && Number.isFinite(Number(part))) {
      hop[address].push(Number(part));
    }
  }
  return address ? hop : false;
};

// "3  4 ms  <1 ms  5 ms  192.0.2.1" => { '192.0.2.1': [4, 1, 5] }
const parseWindowsHop = (line) => {
  const address = line.trim().split(/\s+/).pop();
  if (!isIP(address)) return false;
  return { [address]: [...line.matchAll(/<?(\d+) ms/g)].map(match => Number(match[1])) };
};

export const parseOutput = (output, windows = isWindows) => output
  .split(/\r?\n/)
  .filter(line => /^\s*\d+\s/.test(line))
  .map(windows ? parseWindowsHop : parseUnixHop);

// The host comes from the visitor. It is looked up first, and only the resulting
// IP address is passed to the command, which runs without a shell.
export const trace = async (host) => {
  const { address } = await lookup(host.replace(/^\[|\]$/g, ''));
  const [command, args] = isWindows
    ? ['tracert', ['-d', address]]
    : ['traceroute', ['-q', '1', '-n', address]];
  const { stdout } = await run(command, args);
  return parseOutput(stdout);
};
