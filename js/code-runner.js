/* Interactive editors. See RUNNER.md for isolation and the optional remote endpoint contract. */
'use strict';

const RUNNER_LIMITS = Object.freeze({ localMs: 2000, pythonMs: 10000, pythonLoadMs: 90000, requestMs: 15000, outputChars: 16384, outputLines: 200, codeChars: 100000, responseBytes: 1048576 });
const PYODIDE_BASE_URL = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';
// SQL examples run on SQLite (Python's sqlite3 inside Pyodide); results print as text tables.
const SQL_RUNNER_PYTHON = String.raw`import sqlite3, json, re
SQL = json.loads(__SQL__)
con = sqlite3.connect(":memory:", isolation_level=None)
con.execute("PRAGMA foreign_keys = ON")

def show(cur):
    cols = [d[0] for d in cur.description]
    rows = [["NULL" if v is None else str(v) for v in r] for r in cur.fetchall()]
    widths = [max([len(c)] + [len(r[i]) for r in rows]) for i, c in enumerate(cols)]
    line = "+-" + "-+-".join("-" * w for w in widths) + "-+"
    print(line)
    print("| " + " | ".join(c.ljust(w) for c, w in zip(cols, widths)) + " |")
    print(line)
    for r in rows:
        print("| " + " | ".join(v.ljust(w) for v, w in zip(r, widths)) + " |")
    print(line)
    print("(" + str(len(rows)) + " row" + ("" if len(rows) == 1 else "s") + ")\n")

def words(stmt):
    return re.sub(r"--[^\n]*|/\*.*?\*/", " ", stmt, flags=re.S).split()

def run(stmt):
    try:
        cur = con.execute(stmt)
    except sqlite3.Error as err:
        print("ERROR: " + str(err) + "\n  in: " + " ".join(words(stmt))[:70] + "\n")
        return
    w = [x.upper() for x in words(stmt)]
    if cur.description:
        show(cur)
    elif w and w[0] in ("INSERT", "UPDATE", "DELETE"):
        print("OK: " + w[0] + " (" + str(cur.rowcount) + " row" + ("" if cur.rowcount == 1 else "s") + ")")
    else:
        print("OK: " + " ".join(w[:2]).replace(";", ""))

buffer = ""
for text in SQL.splitlines(keepends=True):
    buffer += text
    if sqlite3.complete_statement(buffer):
        run(buffer.strip())
        buffer = ""
if words(buffer):
    run(buffer.strip())
`;
const runnerScriptURL = typeof document !== 'undefined' && document.currentScript ? document.currentScript.src : '';

function executionResult(status, stdout = '', diagnostics = '', infrastructureError = null) {
    const truncated = stdout.length + diagnostics.length > RUNNER_LIMITS.outputChars;
    stdout = stdout.slice(0, RUNNER_LIMITS.outputChars);
    diagnostics = diagnostics.slice(0, Math.max(0, RUNNER_LIMITS.outputChars - stdout.length));
    if (truncated) {
        status = 'output_limit';
        diagnostics += '\nOutput limit reached; remaining output was omitted.';
    }
    return { status, success: status === 'success', stdout, diagnostics, infrastructureError, output: stdout, error: diagnostics };
}

function invalidResponse() {
    return executionResult('invalid_response', '', 'The execution service returned an invalid response. Try again or contact your instructor.', { code: 'invalid_response' });
}

function normalizePiston(data) {
    const validStage = stage => stage && typeof stage.stdout === 'string' && typeof stage.stderr === 'string' &&
        (Number.isInteger(stage.code) || (stage.code === null && (typeof stage.signal === 'string' || typeof stage.status === 'string')));
    if (!data || typeof data !== 'object' || (data.compile !== undefined && !validStage(data.compile))) return invalidResponse();
    const compile = data.compile;
    if (compile && (compile.code !== 0 || compile.signal || compile.status)) {
        const status = compile.status === 'TO' ? 'timeout' : ['OL', 'EL'].includes(compile.status) ? 'output_limit' : compile.status === 'XX' ? 'service_error' : 'compile_error';
        return executionResult(status, '', [compile.stdout, compile.stderr, compile.message || ''].filter(Boolean).join('\n') || 'Compilation failed.', status === 'service_error' ? { code: 'provider_error' } : null);
    }
    if (!validStage(data.run)) return invalidResponse();
    const run = data.run;
    const diagnostics = [compile && compile.stderr, run.stderr, typeof run.message === 'string' ? run.message : ''].filter(Boolean).join('\n');
    let status = run.code === 0 && !run.signal && !run.status ? 'success' : 'runtime_error';
    if (run.status === 'TO') status = 'timeout';
    if (['OL', 'EL'].includes(run.status)) status = 'output_limit';
    if (run.status === 'XX') status = 'service_error';
    return executionResult(status, run.stdout, diagnostics || (status !== 'success' ? `Program stopped (${run.signal || run.status || run.code}).` : ''), status === 'service_error' ? { code: 'provider_error' } : null);
}

function normalizeWandbox(data) {
    if (!data || typeof data !== 'object' || !/^-?\d+$/.test(String(data.status)) ||
        !['compiler_output', 'compiler_error', 'compiler_message', 'program_output', 'program_error', 'program_message'].some(key => typeof data[key] === 'string') ||
        ['compiler_output', 'compiler_error', 'compiler_message', 'program_output', 'program_error', 'program_message'].some(key => data[key] !== undefined && typeof data[key] !== 'string')) return invalidResponse();
    const compiler = data.compiler_message || [data.compiler_output, data.compiler_error].filter(Boolean).join('\n');
    const diagnostics = [compiler, data.program_error, data.signal].filter(Boolean).join('\n');
    const failed = Number(data.status) !== 0 || Boolean(data.signal);
    // Wandbox has one final exit code. Presence of program fields identifies the execution stage.
    const ran = ['program_output', 'program_error', 'program_message'].some(key => Object.prototype.hasOwnProperty.call(data, key));
    return executionResult(failed ? (ran ? 'runtime_error' : 'compile_error') : 'success', data.program_output || '', diagnostics || (failed ? `Program exited with code ${data.status}.` : ''));
}

// Runs ONLY inside the opaque-origin frame. Learner code never executes in this window.
function sandboxHost(workerBootstrap, runId) {
    let worker, workerURL, workerChannel, parentPort;
    let stopped = false;
    function cleanup() {
        if (stopped) return;
        stopped = true;
        if (worker) worker.terminate();
        if (workerURL) URL.revokeObjectURL(workerURL);
        if (workerChannel) { workerChannel.port1.close(); workerChannel.port2.close(); }
        if (parentPort) parentPort.close();
        removeEventListener('message', start);
    }
    function start(event) {
        if (event.source !== parent || event.data?.runId !== runId || event.data?.type !== 'start' || event.ports.length !== 1) return;
        removeEventListener('message', start);
        parentPort = event.ports[0];
        parentPort.onmessage = message => { if (message.data?.type === 'stop') cleanup(); };
        try {
            workerURL = URL.createObjectURL(new Blob(['(' + workerBootstrap + ')()'], { type: 'text/javascript' }));
            worker = new Worker(workerURL);
            workerChannel = new MessageChannel();
            workerChannel.port1.onmessage = message => {
                if (stopped) return;
                parentPort.postMessage({ runId, ...message.data });
                if (message.data?.type === 'complete') cleanup();
            };
            worker.onerror = () => {
                parentPort.postMessage({ runId, type: 'complete', status: 'runtime_error', diagnostics: 'The JavaScript worker stopped unexpectedly.' });
                cleanup();
            };
            worker.postMessage({ code: event.data.code, limits: event.data.limits }, [workerChannel.port2]);
        } catch (error) {
            parentPort.postMessage({ runId, type: 'complete', status: 'service_error', diagnostics: 'Isolated JavaScript execution is unavailable in this browser: ' + error.message });
            cleanup();
        }
    }
    addEventListener('message', start);
    addEventListener('pagehide', cleanup, { once: true });
}

// The private MessagePort is held in this closure. AsyncFunction code has no access to it.
function sandboxWorker() {
    addEventListener('message', function start(event) {
        removeEventListener('message', start);
        const port = event.ports[0];
        const send = port.postMessage.bind(port);
        const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
        const stringify = JSON.stringify.bind(JSON);
        const toString = String;
        let completed = false, characters = 0, lines = 0;
        function complete(status, diagnostics = '') {
            if (completed) return;
            completed = true;
            send({ type: 'complete', status, diagnostics });
        }
        function print(method, args) {
            if (completed) return;
            const text = args.map(value => {
                if (typeof value === 'string') return value;
                try { return stringify(value) ?? toString(value); } catch (_) { return toString(value); }
            }).join(' ');
            const prefix = method === 'warn' || method === 'error' ? '[' + method + '] ' : '';
            const remaining = event.data.limits.outputChars - characters;
            const line = prefix + text + '\n';
            const remainingLines = event.data.limits.outputLines - lines;
            const allowed = line.split('\n').slice(0, remainingLines).join('\n').slice(0, remaining);
            if (allowed) send({ type: 'output', text: allowed });
            characters += allowed.length;
            lines += line.split('\n').length - 1;
            if (allowed.length < line.length || lines >= event.data.limits.outputLines || characters >= event.data.limits.outputChars) {
                complete('output_limit', 'Output limit reached; execution was stopped.');
            }
        }
        const capturedConsole = Object.freeze(Object.fromEntries(['log', 'info', 'warn', 'error', 'debug'].map(method => [method, (...args) => print(method, args)])));
        Object.defineProperty(globalThis, 'console', { value: capturedConsole, writable: false, configurable: false });
        // CSP is the network boundary; these removals also make unsupported capabilities explicit.
        for (const name of ['postMessage', 'Worker', 'SharedWorker', 'importScripts', 'fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource', 'indexedDB', 'caches', 'BroadcastChannel']) {
            Object.defineProperty(globalThis, name, { value: undefined, writable: false, configurable: false });
        }
        addEventListener('error', error => { error.preventDefault(); complete('runtime_error', toString(error.error || error.message)); });
        addEventListener('unhandledrejection', error => { error.preventDefault(); complete('runtime_error', toString(error.reason)); });
        let program;
        try { program = new AsyncFunction('"use strict";\n' + event.data.code); }
        catch (error) { complete('syntax_error', toString(error)); return; }
        (async () => {
            try { await program(); complete('success'); }
            catch (error) { complete('runtime_error', toString(error)); }
        })();
    });
}

// Runs ONLY inside the opaque-origin frame. Hosts the Python worker and relays its messages.
function pythonHost(workerBootstrap, baseURL, limits) {
    let worker, workerURL, port;
    function init(event) {
        if (event.source !== parent || event.data?.type !== 'init' || event.ports.length !== 1) return;
        removeEventListener('message', init);
        port = event.ports[0];
        try {
            workerURL = URL.createObjectURL(new Blob(['(' + workerBootstrap + ')(' + JSON.stringify(baseURL) + ',' + JSON.stringify(limits) + ')'], { type: 'text/javascript' }));
            worker = new Worker(workerURL);
            worker.onmessage = message => port.postMessage(message.data);
            worker.onerror = () => port.postMessage({ type: 'fatal', diagnostics: 'The Python worker stopped unexpectedly.' });
            port.onmessage = message => worker.postMessage(message.data);
        } catch (error) {
            port.postMessage({ type: 'fatal', diagnostics: 'Isolated Python execution is unavailable in this browser: ' + error.message });
        }
    }
    addEventListener('message', init);
    addEventListener('pagehide', () => { if (worker) worker.terminate(); if (workerURL) URL.revokeObjectURL(workerURL); }, { once: true });
}

// Loads Pyodide (CPython compiled to WebAssembly) once, then runs each program in a fresh namespace.
function pythonWorker(baseURL, limits) {
    let pyodide;
    const ready = (async () => {
        self.postMessage({ type: 'loading' });
        importScripts(baseURL + 'pyodide.js');
        pyodide = await loadPyodide({ indexURL: baseURL });
    })();
    ready.catch(() => {});
    self.onmessage = async event => {
        const { runId, code, stdin } = event.data;
        const send = message => self.postMessage({ runId, ...message });
        try { await ready; }
        catch (_) { send({ type: 'complete', status: 'service_error', diagnostics: 'Could not load the Python runtime. Check your internet connection and retry.' }); return; }
        const decoder = new TextDecoder();
        let bytes = [], stderrBytes = [], characters = 0, lines = 0, stopped = false;
        const flush = () => {
            if (!bytes.length) return;
            const text = decoder.decode(new Uint8Array(bytes));
            bytes = [];
            send({ type: 'output', text: text.slice(0, Math.max(0, limits.outputChars - characters)) });
            characters += text.length;
            lines += 1;
            if (characters >= limits.outputChars || lines >= limits.outputLines) stopped = true;
        };
        pyodide.setStdout({ raw: byte => { if (stopped) throw new Error('Output limit reached'); bytes.push(byte); if (byte === 10) flush(); } });
        pyodide.setStderr({ raw: byte => { if (stderrBytes.length < limits.outputChars) stderrBytes.push(byte); } });
        const inputLines = String(stdin || '').split('\n').map(line => line.replace(/\r$/, ''));
        if (inputLines[inputLines.length - 1] === '') inputLines.pop();
        let next = 0;
        pyodide.setStdin({ stdin: () => next < inputLines.length ? inputLines[next++] : undefined });
        try { await pyodide.loadPackagesFromImports(code); } catch (_) {}
        send({ type: 'started' });
        const globals = pyodide.globals.get('dict')();
        let status = 'success', diagnostics = '';
        try { await pyodide.runPythonAsync(code, { globals }); }
        catch (error) {
            const message = String(error && error.message || error);
            const start = message.indexOf('  File "<exec>"');
            diagnostics = (start >= 0 ? 'Traceback (most recent call last):\n' + message.slice(start) : message).trim();
            const last = diagnostics.split('\n').filter(Boolean).pop() || '';
            status = /^(SyntaxError|IndentationError|TabError)/.test(last) ? 'syntax_error' : 'runtime_error';
            if (/^EOFError/.test(last)) diagnostics += '\nThe program asked for input. Type the values in the Program input box, one per line.';
        }
        finally { globals.destroy(); }
        try { flush(); } catch (_) {}
        const warnings = decoder.decode(new Uint8Array(stderrBytes)).trim();
        if (warnings && status === 'success') diagnostics = warnings;
        if (stopped) { status = 'output_limit'; diagnostics = 'Output limit reached; execution was stopped.'; }
        send({ type: 'complete', status, diagnostics });
    };
}

class CodeRunner {
    constructor(options = {}) {
        this.options = options;
        this.jobs = new WeakMap();
        this.counter = 0;
        this.pythonHost = null;
        this.pythonQueue = Promise.resolve();
        this.configURL = runnerScriptURL ? new URL('runner-config.json', runnerScriptURL).href : '';
        if (typeof document !== 'undefined' && options.initialize !== false) this.init();
    }

    init() {
        document.querySelectorAll('pre code.interactive, .code-runner-target').forEach(block => this.createInteractiveEditor(block));
        document.querySelectorAll('.code-runner:not(.initialized)').forEach(runner => this.initializeRunner(runner));
    }

    createInteractiveEditor(block) {
        const runner = this.createElement(block.textContent, this.detectLanguage(block));
        (block.closest('pre') || block).replaceWith(runner);
        this.initializeRunner(runner);
        return runner;
    }

    createElement(code, language) {
        const runner = document.createElement('div');
        runner.className = 'code-runner';
        runner.dataset.language = language;
        runner.dataset.originalCode = code;
        const id = 'runner-' + (++this.counter);
        runner.innerHTML = `
            <div class="code-runner-header">
                <div class="code-runner-title"><span class="code-runner-lang"></span><label class="code-runner-label" for="${id}-editor">Interactive Code Editor</label></div>
                <div class="code-runner-actions">
                    <button type="button" class="btn-reset" title="Reset to original code">Reset</button>
                    <button type="button" class="btn-copy" title="Copy code">Copy</button>
                    <button type="button" class="btn-cancel" hidden>Cancel</button>
                    <button type="button" class="btn-run" title="Run code (Ctrl+Enter)">Run</button>
                </div>
            </div>
            <div class="code-runner-editor-wrapper">
                <div class="code-runner-line-numbers" aria-hidden="true"></div>
                <textarea id="${id}-editor" class="code-runner-editor" spellcheck="false" autocapitalize="off"></textarea>
            </div>
            <div class="code-runner-input-wrapper">
                <label for="${id}-input" class="code-runner-input-label">Program input (stdin):</label>
                <textarea id="${id}-input" class="code-runner-input" placeholder="Enter input, one item per line" spellcheck="false"></textarea>
            </div>
            <dialog class="code-runner-output-wrapper" aria-labelledby="${id}-title">
                <div class="code-runner-output-header"><span id="${id}-title" class="terminal-title">Terminal — Output</span><button type="button" class="btn-clear-output" aria-label="Close output">Close</button></div>
                <pre class="code-runner-output" tabindex="0"></pre>
            </dialog>
            <div class="code-runner-status"><span class="status-text" role="status" aria-live="polite">Ready to run</span><span class="status-hint">Ctrl+Enter to run</span></div>`;
        runner.querySelector('.code-runner-lang').textContent = language.toUpperCase();
        runner.querySelector('.code-runner-editor').value = code;
        if (language === 'javascript' || language === 'sql') runner.querySelector('.code-runner-input-wrapper').hidden = true;
        return runner;
    }

    initializeRunner(runner) {
        if (runner.classList.contains('initialized')) return;
        runner.classList.add('initialized');
        const editor = runner.querySelector('.code-runner-editor');
        const run = runner.querySelector('.btn-run');
        const cancel = runner.querySelector('.btn-cancel');
        const status = runner.querySelector('.status-text');
        const output = runner.querySelector('.code-runner-output');
        const lineNumbers = runner.querySelector('.code-runner-line-numbers');
        const updateLines = () => { lineNumbers.textContent = editor.value.split('\n').map((_, index) => index + 1).join('\n'); };
        updateLines();
        editor.addEventListener('input', updateLines);
        editor.addEventListener('scroll', () => { lineNumbers.scrollTop = editor.scrollTop; });
        editor.addEventListener('keydown', event => {
            if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); run.click(); }
        });
        cancel.addEventListener('click', () => this.jobs.get(runner)?.abort());
        run.addEventListener('click', async () => {
            this.jobs.get(runner)?.abort();
            const controller = new AbortController();
            this.jobs.set(runner, controller);
            run.disabled = true;
            cancel.hidden = false;
            status.textContent = 'Executing…';
            status.className = 'status-text running';
            const started = performance.now();
            try {
                const result = await this.executeCode(editor.value, runner.dataset.language || 'java', runner.querySelector('.code-runner-input')?.value || '', { signal: controller.signal, onStatus: text => { if (this.jobs.get(runner) === controller) status.textContent = text; } });
                if (this.jobs.get(runner) !== controller) return;
                output.textContent = [result.stdout, result.diagnostics].filter(Boolean).join('\n') || '(No output)';
                output.className = 'code-runner-output ' + (result.success ? 'success' : 'error');
                output.dataset.status = result.status;
                const labels = { success: `Completed in ${(performance.now() - started).toFixed(0)}ms`, compile_error: 'Compilation error', syntax_error: 'Syntax error', runtime_error: 'Runtime error', timeout: 'Execution timed out', cancelled: 'Execution cancelled', output_limit: 'Output limit reached', unavailable: 'Execution service not configured', invalid_response: 'Invalid service response', service_error: 'Execution service unavailable' };
                status.textContent = labels[result.status] || 'Execution failed';
                status.className = 'status-text ' + (result.success ? 'success' : 'error');
                if (result.status !== 'cancelled') this.showOutputModal(runner);
            } catch (_) {
                if (this.jobs.get(runner) === controller) {
                    status.textContent = 'Execution could not start. Please retry.';
                    status.className = 'status-text error';
                }
            } finally {
                if (this.jobs.get(runner) === controller) {
                    this.jobs.delete(runner);
                    run.disabled = false;
                    cancel.hidden = true;
                }
            }
        });
        runner.querySelector('.btn-reset').addEventListener('click', () => {
            this.jobs.get(runner)?.abort();
            this.jobs.delete(runner);
            editor.value = runner.dataset.originalCode || '';
            updateLines();
            this.closeOutputModal(runner);
            run.disabled = false;
            cancel.hidden = true;
            status.textContent = 'Code reset to original';
            status.className = 'status-text';
        });
        runner.querySelector('.btn-copy').addEventListener('click', async () => {
            try { await navigator.clipboard.writeText(editor.value); status.textContent = 'Code copied'; }
            catch (_) { status.textContent = 'Copy unavailable. Select the code and copy it with your keyboard.'; }
        });
        runner.querySelector('.btn-clear-output').addEventListener('click', () => this.closeOutputModal(runner));
    }

    showOutputModal(runner) { const dialog = runner.querySelector('dialog'); if (!dialog.open) dialog.showModal(); }
    closeOutputModal(runner) { runner.querySelector('dialog').close(); }

    async executeCode(code, language, stdin = '', options = {}) {
        if (code.length > RUNNER_LIMITS.codeChars) return executionResult('runtime_error', '', 'This example is too large. Use at most 100,000 characters.');
        if (language.toLowerCase() === 'javascript') return this.executeJavaScriptLocally(code, options);
        if (language.toLowerCase() === 'sql') return this.executePythonLocally(SQL_RUNNER_PYTHON.replace('__SQL__', () => JSON.stringify(JSON.stringify(code))), '', options);
        if (language.toLowerCase() === 'python' && !this.options.config?.runtimes?.python) return this.executePythonLocally(code, stdin, options);
        return this.executeRemote(code, language.toLowerCase(), stdin, options);
    }

    executePythonLocally(code, stdin, options = {}) {
        const task = this.pythonQueue.then(() => this.runPython(code, stdin, options));
        this.pythonQueue = task.catch(() => {});
        return task;
    }

    getPythonHost() {
        if (this.pythonHost) return this.pythonHost;
        const iframe = document.createElement('iframe');
        iframe.hidden = true;
        iframe.dataset.runnerSandbox = 'python';
        iframe.setAttribute('sandbox', 'allow-scripts');
        iframe.setAttribute('aria-hidden', 'true');
        iframe.title = 'Isolated Python runtime';
        const channel = new MessageChannel();
        const host = { iframe, port: channel.port1, current: null };
        channel.port1.onmessage = event => host.current?.(event.data || {});
        iframe.onload = () => iframe.contentWindow.postMessage({ type: 'init' }, '*', [channel.port2]);
        const bootstrap = '(' + pythonHost.toString() + ')(' + JSON.stringify(pythonWorker.toString()) + ',' + JSON.stringify(PYODIDE_BASE_URL) + ',' + JSON.stringify(RUNNER_LIMITS) + ');';
        const csp = "default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval' blob: https://cdn.jsdelivr.net; worker-src blob:; connect-src https://cdn.jsdelivr.net; base-uri 'none'; form-action 'none'";
        iframe.srcdoc = '<!doctype html><meta http-equiv="Content-Security-Policy" content="' + csp + '"><script>' + bootstrap.replace(/<\/script/gi, '<\\/script') + '</script>';
        document.body.appendChild(iframe);
        this.pythonHost = host;
        return host;
    }

    disposePythonHost(host) {
        if (this.pythonHost === host) this.pythonHost = null;
        host.current = null;
        host.port.onmessage = null;
        host.port.close();
        // Removing the owner frame terminates the worker even if Python is stuck in a loop.
        host.iframe.remove();
    }

    runPython(code, stdin, { signal, timeoutMs = RUNNER_LIMITS.pythonMs, onStatus } = {}) {
        return new Promise(resolve => {
            if (signal?.aborted) { resolve(executionResult('cancelled', '', 'Execution cancelled.')); return; }
            const host = this.getPythonHost();
            const runId = crypto.randomUUID();
            let settled = false, stdout = '', loadTimer, execTimer;
            const finish = (status, diagnostics = '') => {
                if (settled) return;
                settled = true;
                clearTimeout(loadTimer);
                clearTimeout(execTimer);
                signal?.removeEventListener('abort', onAbort);
                if (host.current === handler) host.current = null;
                if (!['success', 'syntax_error', 'runtime_error'].includes(status)) this.disposePythonHost(host);
                resolve(executionResult(status, stdout, diagnostics));
            };
            const onAbort = () => finish('cancelled', 'Execution cancelled.');
            const handler = data => {
                if (settled) return;
                if (data.type === 'fatal') { finish('service_error', typeof data.diagnostics === 'string' ? data.diagnostics : 'The Python runtime stopped unexpectedly.'); return; }
                if (data.type === 'loading') { onStatus?.('Loading Python (first run only)…'); return; }
                if (data.runId !== runId) return;
                if (data.type === 'started') {
                    clearTimeout(loadTimer);
                    onStatus?.('Executing…');
                    execTimer = setTimeout(() => finish('timeout', 'Execution stopped after the ' + (timeoutMs / 1000) + '-second time limit. Check for an infinite loop.'), timeoutMs);
                } else if (data.type === 'output' && typeof data.text === 'string') {
                    const available = RUNNER_LIMITS.outputChars - stdout.length;
                    stdout += data.text.slice(0, available);
                    if (data.text.length > available) finish('output_limit', 'Output limit reached; execution was stopped.');
                } else if (data.type === 'complete' && ['success', 'syntax_error', 'runtime_error', 'output_limit', 'service_error'].includes(data.status)) {
                    finish(data.status, typeof data.diagnostics === 'string' ? data.diagnostics : '');
                }
            };
            host.current = handler;
            signal?.addEventListener('abort', onAbort, { once: true });
            loadTimer = setTimeout(() => finish('timeout', 'The Python runtime did not start. Check your internet connection and retry.'), RUNNER_LIMITS.pythonLoadMs);
            host.port.postMessage({ runId, code, stdin });
        });
    }

    executeJavaScriptLocally(code, { signal, timeoutMs = RUNNER_LIMITS.localMs } = {}) {
        return new Promise(resolve => {
            if (signal?.aborted) { resolve(executionResult('cancelled', '', 'Execution cancelled.')); return; }
            const iframe = document.createElement('iframe');
            iframe.hidden = true;
            iframe.dataset.runnerSandbox = 'true';
            iframe.setAttribute('sandbox', 'allow-scripts');
            iframe.setAttribute('aria-hidden', 'true');
            iframe.title = 'Isolated JavaScript runtime';
            const runId = crypto.randomUUID();
            const channel = new MessageChannel();
            let settled = false, stdout = '', timer;
            const finish = (status, diagnostics = '') => {
                if (settled) return;
                settled = true;
                clearTimeout(timer);
                signal?.removeEventListener('abort', onAbort);
                channel.port1.postMessage({ type: 'stop' });
                channel.port1.onmessage = null;
                channel.port1.close();
                channel.port2.close();
                iframe.onload = null;
                // Removing the owner frame terminates the worker even if its event loop is blocked.
                iframe.remove();
                resolve(executionResult(status, stdout, diagnostics));
            };
            const onAbort = () => finish('cancelled', 'Execution cancelled.');
            signal?.addEventListener('abort', onAbort, { once: true });
            timer = setTimeout(() => finish('timeout', 'Execution stopped after the 2-second time limit. Use a shorter example or remove the infinite loop.'), timeoutMs);
            channel.port1.onmessage = event => {
                const data = event.data;
                if (settled || data?.runId !== runId) return;
                if (data.type === 'output' && typeof data.text === 'string') {
                    const available = RUNNER_LIMITS.outputChars - stdout.length;
                    stdout += data.text.slice(0, available);
                    if (data.text.length > available) finish('output_limit', 'Output limit reached; execution was stopped.');
                } else if (data.type === 'complete' && ['success', 'syntax_error', 'runtime_error', 'output_limit', 'service_error'].includes(data.status)) {
                    finish(data.status, typeof data.diagnostics === 'string' ? data.diagnostics : '');
                }
            };
            iframe.onload = () => {
                if (!settled) iframe.contentWindow.postMessage({ type: 'start', runId, code, limits: RUNNER_LIMITS }, '*', [channel.port2]);
            };
            const bootstrap = '(' + sandboxHost.toString() + ')(' + JSON.stringify(sandboxWorker.toString()) + ',' + JSON.stringify(runId) + ');';
            iframe.srcdoc = '<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\' \'unsafe-eval\' blob:; worker-src blob:; connect-src \'none\'; base-uri \'none\'; form-action \'none\'"><script>' + bootstrap.replace(/<\/script/gi, '<\\/script') + '</script>';
            document.body.appendChild(iframe);
        });
    }

    async executeRemote(code, language, stdin, { signal, timeoutMs = RUNNER_LIMITS.requestMs } = {}) {
        const controller = new AbortController();
        let timedOut = false, timer;
        const cancelled = () => controller.abort();
        const aborted = new Promise((_, reject) => controller.signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')), { once: true }));
        const operation = async () => {
            const fetcher = this.options.fetch || fetch;
            const readJSON = async response => {
                if (!response.ok) {
                    const error = new Error('HTTP ' + response.status);
                    error.httpStatus = response.status;
                    throw error;
                }
                // Bound download and JSON parsing cost as well as the request itself.
                const reader = response.body?.getReader();
                if (!reader) throw new SyntaxError('Missing response body');
                let bytes = 0, text = '';
                const decoder = new TextDecoder();
                try {
                    for (;;) {
                        const { done, value } = await reader.read();
                        if (done) break;
                        bytes += value.byteLength;
                        if (bytes > RUNNER_LIMITS.responseBytes) throw new SyntaxError('Response exceeds size limit');
                        text += decoder.decode(value, { stream: true });
                    }
                    return JSON.parse(text + decoder.decode());
                } finally { await reader.cancel().catch(() => {}); }
            };
            const config = this.options.config || await readJSON(await fetcher(this.configURL, { signal: controller.signal, credentials: 'omit', cache: 'no-store' }));
            if (!config?.endpoint) return executionResult('unavailable', '', 'Java, C and C++ execution is not configured yet. You can still edit and copy examples. Use the Python or JavaScript tabs to run code in this browser, or ask your instructor to enable the execution service.');
            const runtime = config.runtimes?.[language];
            if (!runtime || !['piston', 'wandbox'].includes(config.provider)) return executionResult('unavailable', '', 'This language is not configured on the execution service. Ask your instructor to enable it.');
            const endpoint = new URL(config.endpoint, this.configURL || (typeof location !== 'undefined' ? location.href : 'http://localhost/'));
            if (endpoint.username || endpoint.password || endpoint.search || !['http:', 'https:'].includes(endpoint.protocol) || (endpoint.protocol === 'http:' && !['localhost', '127.0.0.1', '[::1]'].includes(endpoint.hostname))) return executionResult('unavailable', '', 'Execution service configuration is invalid. Use an HTTPS endpoint without credentials or query parameters.');
            const wrapped = language === 'java' && !/\bclass\s+/.test(code) ? `public class Main {\n    public static void main(String[] args) {\n${code}\n    }\n}` : code;
            let body;
            if (config.provider === 'piston') {
                if (typeof runtime.version !== 'string' || typeof runtime.language !== 'string') return invalidResponse();
                const className = wrapped.match(/public\s+class\s+([A-Za-z_$][\w$]*)/)?.[1];
                body = { language: runtime.language, version: runtime.version, files: [{ ...(language === 'java' && className ? { name: className + '.java' } : {}), content: wrapped }], stdin, compile_timeout: 10000, run_timeout: 3000 };
            } else {
                if (typeof runtime.compiler !== 'string') return invalidResponse();
                body = { compiler: runtime.compiler, code: language === 'java' ? wrapped.replace(/public\s+class\s+/g, 'class ') : wrapped, stdin, save: false };
            }
            const response = await fetcher(endpoint.href, { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'omit', signal: controller.signal, body: JSON.stringify(body) });
            const data = await readJSON(response);
            return config.provider === 'piston' ? normalizePiston(data) : normalizeWandbox(data);
        };
        try {
            signal?.addEventListener('abort', cancelled, { once: true });
            if (signal?.aborted) controller.abort();
            timer = setTimeout(() => { timedOut = true; controller.abort(); }, timeoutMs);
            if (controller.signal.aborted) return executionResult('cancelled', '', 'Execution cancelled.');
            return await Promise.race([operation(), aborted]);
        } catch (error) {
            if (controller.signal.aborted) return executionResult(timedOut ? 'timeout' : 'cancelled', '', timedOut ? 'The execution service timed out. Please retry.' : 'Execution cancelled.');
            if (error instanceof SyntaxError) return invalidResponse();
            const code = error.httpStatus ? 'http_' + error.httpStatus : 'network_error';
            const message = error.httpStatus === 401 || error.httpStatus === 403 ? 'The execution service needs server-side authorization. Contact your instructor.' : error.httpStatus === 429 ? 'The execution service is busy. Wait a moment and retry.' : 'The execution service is unavailable. Please retry later.';
            return executionResult('service_error', '', message, { code });
        } finally {
            clearTimeout(timer);
            signal?.removeEventListener('abort', cancelled);
        }
    }

    detectLanguage(element) {
        for (const name of element.classList) {
            const language = name.replace(/^language-/, '');
            if (['java', 'python', 'sql', 'javascript', 'c', 'cpp'].includes(language)) return language;
        }
        return 'java';
    }
}

function createCodeRunner(containerId, code, language = 'java') {
    const container = document.getElementById(containerId);
    if (!container) return;
    const runner = window.codeRunner.createElement(code, language);
    container.replaceChildren(runner);
    window.codeRunner.initializeRunner(runner);
}

if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', () => { window.codeRunner = new CodeRunner(); });
if (typeof module !== 'undefined' && module.exports) module.exports = { CodeRunner, normalizePiston, normalizeWandbox, RUNNER_LIMITS };
