import { mkdtemp, readFile, rm, mkdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { runAgentTask } from "./index.js";

const temporary: string[] = [];
afterEach(async () => { vi.unstubAllGlobals(); await Promise.all(temporary.splice(0).map((path) => rm(path, { recursive: true, force: true }))); });

describe("agent execution", () => {
  it("uses Ollama tool calls to create files in nested workspace directories", async () => {
    const root = await mkdtemp(join(tmpdir(), "agent-execution-")); temporary.push(root);
    const workspace = join(root, "workspace"); await mkdir(workspace);
    const taskFile = join(root, "TASK.md"); await writeFile(taskFile, "Create a typed greeting module.");
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ message: { role: "assistant", tool_calls: [{ function: { name: "write_file", arguments: { path: "src/greeting/index.ts", content: "export const greeting = 'hello';" } } }] } }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ message: { role: "assistant", content: "Created and verified." } }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    const result = await runAgentTask({ taskFile, workspace, maxSteps: 3 });
    expect(result.summary).toBe("Created and verified.");
    expect(result.toolCalls).toBe(1);
    await expect(readFile(join(workspace, "src/greeting/index.ts"), "utf8")).resolves.toContain("greeting");
  });

  it("returns a bounded failure for workspace path traversal", async () => {
    const root = await mkdtemp(join(tmpdir(), "agent-path-")); temporary.push(root);
    const workspace = join(root, "workspace"); await mkdir(workspace);
    const taskFile = join(root, "TASK.md"); await writeFile(taskFile, "Inspect the source.");
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ message: { role: "assistant", tool_calls: [{ function: { name: "read_file", arguments: { path: "../outside.txt" } } }] } }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ message: { role: "assistant", content: "Blocked safely." } }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    const result = await runAgentTask({ taskFile, workspace, maxSteps: 3 });
    const secondRequest = JSON.parse(String(fetchMock.mock.calls[1]?.[1]?.body)) as { messages: Array<{ role: string; content?: string }> };
    expect(secondRequest.messages.at(-1)?.content).toContain("Path must stay inside the workspace");
    expect(result.summary).toBe("Blocked safely.");
  });
});
