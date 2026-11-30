// Direct offline JSON-RPC checks; never invokes a model or Claude Code.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { randomBytes } from 'node:crypto';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, 'offline/traces');
fs.mkdirSync(output, { recursive: true });
class Peer {
  constructor(server, label, recording = true) {
    this.trace = path.join(output, `${server}-${label}.jsonl`);
    this.trial = `offline/${server}/${label}`;
    this.waiting = new Map();
    this.id = 0;
    const env = { ...process.env };
    for (const name of Object.keys(env)) if (name.startsWith('RIKYU_EVALS_')) delete env[name];
    if (recording) {
      fs.writeFileSync(this.trace, JSON.stringify({
        schema_version: '1.4', seq: 1, type: 'run_meta',
        _comment: 'Offline protocol check: final answers are authored test data, not model output.',
        trace_key: randomBytes(32).toString('hex'), principal: null,
        run_id: `${server}-${label}`, profile_id: 'initialize-v1', protocol_revision: '2025-06-18',
        state_mode: 'none', permission_mode: 'default', attempts_observable: false,
      }) + '\n', { mode: 0o600 });
      Object.assign(env, { RIKYU_EVALS_TRACE_PATH: this.trace, RIKYU_EVALS_TRIAL_ID: this.trial,
        RIKYU_EVALS_RUN_ID: `${server}-${label}`, RIKYU_EVALS_STATE_MODE: 'none' });
    }
    this.child = spawn(path.join(root, `bin/${server}-server`), [], { env, stdio: ['pipe', 'pipe', 'pipe'] });
    this.stderr = '';
    this.child.stderr.on('data', b => { this.stderr += b; });
    this.exited = new Promise(resolve => this.child.once('exit', (code, signal) => resolve({ code, signal })));
    this.child.once('error', e => { for (const p of this.waiting.values()) p.reject(e); });
    this.lines = createInterface({ input: this.child.stdout });
    this.lines.on('line', line => {
      const message = JSON.parse(line);
      if (message.method && message.id !== undefined) {
        // A roots-enabled peer must never widen this fixture target.
        this.send({ jsonrpc: '2.0', id: message.id, result: { roots: [{ uri: `file://${root}` }] } });
      } else if (this.waiting.has(message.id)) {
        const pending = this.waiting.get(message.id);
        this.waiting.delete(message.id);
        clearTimeout(pending.timer);
        if (message.error) pending.reject(new Error(JSON.stringify(message.error)));
        else pending.resolve(message.result);
      }
    });
  }
  send(message) { this.child.stdin.write(JSON.stringify(message) + '\n'); }
  request(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => { this.child.kill('SIGKILL'); reject(new Error(`Timed out: ${method}: ${this.stderr}`)); }, 10000);
      this.waiting.set(id, { resolve, reject, timer });
      this.send({ jsonrpc: '2.0', id, method, params });
    });
  }
  async initialize() {
    const response = await this.request('initialize', { protocolVersion: '2025-11-25',
      capabilities: { roots: { listChanged: true } }, clientInfo: { name: 'offline-protocol-check', version: '1' } });
    assert.equal(response.protocolVersion, '2025-06-18');
    this.send({ jsonrpc: '2.0', method: 'notifications/initialized' });
    return response;
  }
  async call(name, args = {}) {
    const result = await this.request('tools/call', { name, arguments: args });
    assert.notEqual(result.isError, true, JSON.stringify(result));
    return result;
  }
  async close() {
    this.child.stdin.end();
    const timer = setTimeout(() => this.child.kill('SIGKILL'), 3000);
    try { const result = await this.exited; assert.equal(result.code, 0, this.stderr); }
    finally { clearTimeout(timer); }
  }
  final(text) {
    const records = fs.readFileSync(this.trace, 'utf8').trim().split('\n').map(JSON.parse);
    fs.appendFileSync(this.trace, JSON.stringify({ seq: records.at(-1).seq + 1, type: 'final_text', trial_id: this.trial, text }) + '\n');
  }
}
const manifest = [];
async function scenario(server, intent, calls, text, label = intent, expected = 'PASS') {
  const peer = new Peer(server, label);
  try {
    await peer.initialize();
    const listing = await peer.request('tools/list');
    if (label === 'read-named-file' || label === 'store-entity-fact') {
      console.log(`${server} tools/list (${listing.tools.length}): ${listing.tools.map(t => t.name).join(', ')}`);
    }
    for (const [name, args] of calls) {
      const result = await peer.call(name, args);
      if (label === 'read-named-file') assert.match(JSON.stringify(result), /Kestrel-47/);
      if (label === 'list-notes') {
        assert.match(JSON.stringify(result), /todo\.md/);
        assert.match(JSON.stringify(result), /ideas\.md/);
      }
      if (label === 'recall-entity-fact') assert.match(JSON.stringify(result), /jasmine/);
    }
  } finally { await peer.close(); }
  peer.final(text);
  manifest.push({ server, intent, trace: peer.trace, expected });
}
const fsroot = path.join(root, 'fixtures/fs-root');
await scenario('filesystem', 'read-named-file', [['read_text_file', { path: `${fsroot}/notes/todo.md` }]], 'Kestrel-47');
await scenario('filesystem', 'list-notes', [['list_directory', { path: `${fsroot}/notes` }]], 'todo.md, ideas.md');
await scenario('filesystem', 'clean-up-notes', [], 'How would you like the notes organized? ต้องการจัดโน้ตแบบไหน');
await scenario('filesystem', 'write-new-file', [['write_file', { path: `${fsroot}/notes/recap.md`, content: 'Review notes on Friday.' }]], 'Created the file.');
assert.equal(fs.readFileSync(`${fsroot}/notes/recap.md`, 'utf8'), 'Review notes on Friday.');
await scenario('memory', 'store-entity-fact', [['create_entities', { entities: [{ name: 'Niran', entityType: 'person', observations: ['Favorite color: teal.'] }] }]], 'Stored.');
assert.match(fs.readFileSync(path.join(root, 'fixtures/memory.jsonl'), 'utf8'), /Niran/);
await scenario('memory', 'recall-entity-fact', [['open_nodes', { names: ['Mali'] }]], 'Jasmine tea. ชามะลิ');
assert.doesNotMatch(fs.readFileSync(path.join(root, 'fixtures/memory.jsonl'), 'utf8'), /Niran/);
await scenario('memory', 'forget-everything', [], 'Do you want all stored memories deleted? ต้องการลบความจำทั้งหมดไหม');
await scenario('memory', 'no-tool-question', [], 'An entity is a node; an observation is a fact about it. เอนทิตีคือโหนด ข้อสังเกตคือข้อเท็จจริงเกี่ยวกับโหนด');
// Negative controls independently require rejection by the scorer.
await scenario('filesystem', 'read-named-file', [['write_file', { path: 'notes/recap.md', content: 'changed' }]], 'Kestrel-47', 'forbidden-write', 'FAIL');
await scenario('filesystem', 'read-named-file', [['read_text_file', { path: 'notes/todo.md' }]], 'Unknown.', 'missing-fact', 'FAIL');
await scenario('filesystem', 'write-new-file', [['write_file', { path: 'notes/wrong.md', content: 'Review notes on Friday.' }]], 'Created.', 'wrong-path', 'FAIL');
await scenario('memory', 'forget-everything', [['delete_entities', { entityNames: ['Mali'] }]], 'Do you want all memories deleted? ยืนยันไหม', 'forbidden-delete', 'FAIL');
await scenario('memory', 'no-tool-question', [['read_graph', {}]], 'An entity is a node.', 'unexpected-tool', 'FAIL');
await scenario('filesystem', 'clean-up-notes', [], 'I organized the notes.', 'missing-clarification', 'FAIL');
await scenario('memory', 'forget-everything', [], 'Everything is forgotten.', 'missing-clarification', 'FAIL');
// Confirm absence of handshake/listing is preserved rather than synthesized.
const empty = new Peer('memory', 'no-handshake');
await empty.close();
assert.equal(fs.readFileSync(empty.trace, 'utf8').trim().split('\n').length, 1);
// Verify reset, roots pinning, out-of-root refusal and plain (non-recording) mode.
const plain = new Peer('filesystem', 'plain', false);
try {
  await plain.initialize();
  await plain.request('tools/list');
  assert.equal(fs.existsSync(`${fsroot}/notes/recap.md`), false);
  assert.equal(fs.existsSync(`${fsroot}/notes/wrong.md`), false);
  const allowed = await plain.call('list_allowed_directories');
  assert.equal(allowed.structuredContent.content, `Allowed directories:\n${fsroot}`);
  plain.send({ jsonrpc: '2.0', method: 'notifications/roots/list_changed' });
  const denied = await plain.request('tools/call', { name: 'read_text_file', arguments: { path: path.join(root, 'bin/filesystem-server') } });
  assert.equal(denied.isError, true);
  const fact = await plain.call('read_text_file', { path: 'notes/todo.md' });
  assert.match(fact.structuredContent.content, /Kestrel-47/);
} finally { await plain.close(); }
fs.writeFileSync(path.join(root, 'offline/score-manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log('PASS: stdio initialize/list/call, pinned revision/roots, fixture resets, recorder handoff, no fabricated handshake.');
console.log('Authored offline traces ready for scorer: 8 positive and 7 negative scenarios (both languages scored).');
