// sounds.js and songfile.js are browser scripts that write to window; give them one inside the Worker
globalThis.window = globalThis;
