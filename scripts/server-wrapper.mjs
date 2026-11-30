// Offline-only stdio boundary for the installed servers. No model/client calls.
// The driver creates run_meta and owns final_text; this shim only records traffic.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { createHash, createHmac } from 'node:crypto';
import { createInterface } from 'node:readline';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const kind = process.argv[2];
if (!['filesystem', 'memory'].includes(kind)) throw new Error('Expected filesystem or memory');
if (process.env.RIKYU_EVALS_STATE_MODE && process.env.RIKYU_EVALS_STATE_MODE !== 'none') {
  throw new Error('These suites require --state-mode none');
}
const fixture = path.join(root, 'fixtures', kind === 'filesystem' ? 'fs-root' : 'memory.jsonl');
// Only these disposable paths are replaced. Templates are never exposed as roots.
if (kind === 'filesystem') {
  fs.rmSync(fixture, { recursive: true, force: true });
  fs.cpSync(path.join(root, 'fixtures/templates/fs-root'), fixture, { recursive: true });
} else {
  fs.copyFileSync(path.join(root, 'fixtures/templates/memory.jsonl'), fixture);
}

const tracePath = process.env.RIKYU_EVALS_TRACE_PATH;
const trial = process.env.RIKYU_EVALS_TRIAL_ID;
const run = process.env.RIKYU_EVALS_RUN_ID;
let seq = 0;
let key;
let connection;
if (tracePath) {
  const records = fs.readFileSync(tracePath, 'utf8').trim().split('\n').map(JSON.parse);
  const header = records[0];
  if (!trial || !run || header.run_id !== run || header.state_mode !== 'none' || !header.trace_key) {
    throw new Error('Recorder identity/state mode mismatch');
  }
  seq = records.at(-1).seq;
  key = Buffer.from(header.trace_key, 'hex');
  connection = `${run}/shim-c${seq}`;
}
const secrets = ['ANTHROPIC_API_KEY', 'OPENAI_API_KEY', 'CLAUDE_CODE_OAUTH_TOKEN']
  .map(n => process.env[n]).filter(Boolean).sort((a, b) => b.length - a.length);
function scrub(value) {
  if (typeof value === 'string') {
    for (const secret of secrets) value = value.split(secret).join('[REDACTED]');
    return value;
  }
  if (Array.isArray(value)) return value.map(scrub);
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [scrub(k), scrub(v)]));
  return value;
}
function record(type, fields) {
  if (tracePath) fs.appendFileSync(tracePath, JSON.stringify({ seq: ++seq, type, ...scrub(fields) }) + '\n');
}
function canonical(value) {
  if (Array.isArray(value)) return '[' + value.map(canonical).join(',') + ']';
  if (value && typeof value === 'object') {
    return '{' + Object.keys(value).sort().map(k => JSON.stringify(k) + ':' + canonical(value[k])).join(',') + '}';
  }
  return JSON.stringify(value);
}
const digest = value => createHash('sha256').update(canonical(value)).digest('hex');
const pending = new Map();
let handshake;
let calls = 0;
const childEnv = { ...process.env };
// The reference servers need no credentials or recorder metadata.
for (const name of Object.keys(childEnv)) {
  if (name.startsWith('RIKYU_EVALS_') || ['ANTHROPIC_API_KEY', 'OPENAI_API_KEY', 'CLAUDE_CODE_OAUTH_TOKEN'].includes(name)) delete childEnv[name];
}
if (kind === 'memory') childEnv.MEMORY_FILE_PATH = fixture;
const child = spawn(process.execPath, [
  path.join(root, `servers/node_modules/@modelcontextprotocol/server-${kind}/dist/index.js`),
  ...(kind === 'filesystem' ? [fixture] : []),
], { cwd: root, env: childEnv, stdio: ['pipe', 'pipe', 'inherit'] });

function input(message) {
  const requestedVersion = message.method === 'initialize' ? message.params.protocolVersion : undefined;
  // Negotiate the evaluator's pinned revision on this stdio boundary.
  if (message.method === 'initialize') message.params.protocolVersion = '2025-06-18';
  // MCP Roots would replace the official filesystem server's argv allowlist.
  // Keep this eval target restricted to its disposable root for every client.
  if (kind === 'filesystem' && message.method === 'initialize' && message.params?.capabilities) {
    delete message.params.capabilities.roots;
  }
  if (kind === 'filesystem' && message.method === 'notifications/roots/list_changed') return;
  if (message.method === 'initialize') {
    pending.set(JSON.stringify(message.id), { method: message.method,
      params: { ...message.params, protocolVersion: requestedVersion }, time: Date.now() * 1000 });
  } else if (message.method === 'notifications/initialized' && handshake) {
    record('handshake', { ...handshake, initialized_seen: true });
    handshake = undefined;
  } else if (message.method === 'tools/list') {
    pending.set(JSON.stringify(message.id), { method: message.method });
  } else if (message.method === 'tools/call') {
    const step = `call-${++calls}`;
    const args = message.params.arguments ?? {};
    record('call', {
      trial_id: trial, connection_id: connection, step_key: step, attempt: 1,
      tool: message.params.name, args,
      args_digest: key ? createHmac('sha256', key).update(canonical(args)).digest('hex') : '',
    });
    pending.set(JSON.stringify(message.id), { method: message.method, step });
  }
  child.stdin.write(JSON.stringify(message) + '\n');
}
function output(message, line) {
  const request = pending.get(JSON.stringify(message.id));
  if (request && !message.method) {
    pending.delete(JSON.stringify(message.id));
    if (request.method === 'initialize' && message.result) {
      const result = message.result;
      handshake = {
        connection_id: connection, client_name: request.params.clientInfo.name,
        client_version: request.params.clientInfo.version,
        requested_version: request.params.protocolVersion, negotiated_version: result.protocolVersion,
        server_name: result.serverInfo.name, server_version: result.serverInfo.version,
        capability_keys: Object.keys(result.capabilities).sort(), t_request: request.time,
        t_result: Math.max(Date.now() * 1000, request.time + 1),
      };
    } else if (request.method === 'tools/list' && message.result) {
      record('tools_list', {
        trial_id: trial, connection_id: connection,
        tools: message.result.tools.map(t => t.name), digest: digest(message.result), response: message.result,
      });
    } else if (request.method === 'tools/call' && message.result) {
      record('result', { trial_id: trial, step_key: request.step, attempt: 1, result: message.result });
    }
    // JSON-RPC errors are forwarded without inventing a successful tool result.
  }
  process.stdout.write(line + '\n');
}
function fail(error) {
  console.error(`Server wrapper failed: ${error.message}`);
  child.kill('SIGTERM');
  process.exitCode = 1;
}
const clientLines = createInterface({ input: process.stdin, crlfDelay: Infinity });
clientLines.on('line', line => { try { input(JSON.parse(line)); } catch (error) { fail(error); } });
clientLines.on('close', () => child.stdin.end());
const serverLines = createInterface({ input: child.stdout, crlfDelay: Infinity });
serverLines.on('line', line => { try { output(JSON.parse(line), line); } catch (error) { fail(error); } });
child.on('error', fail);
child.stdin.on('error', error => { if (error.code !== 'EPIPE') fail(error); });
child.on('exit', code => { clientLines.close(); process.stdin.destroy(); process.exitCode = code ?? 1; });
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => { child.kill(signal); });
