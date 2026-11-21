import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

test("crawl routes and emit machine-readable review evidence", async ({ page }, testInfo) => {
  const root = resolve(process.cwd(), "test-results");
  const runtimeErrors: Array<{ route: string; source: string; message: string }> = [];
  const failedRequests: Array<{ route: string; url: string; error: string | null }> = [];
  const httpErrors: Array<{ route: string; url: string; status: number }> = [];
  const routeResults: Array<Record<string, unknown>> = [];
  const accessibilityViolations: Array<Record<string, unknown>> = [];
  const origin = new URL("http://127.0.0.1:3000").origin;
  const pending = ["/"];
  const visited = new Set<string>();
  let currentRoute = "/";

  page.on("pageerror", error => runtimeErrors.push({ route: currentRoute, source: "pageerror", message: error.message }));
  page.on("console", message => {
    if (message.type() === "error") runtimeErrors.push({ route: currentRoute, source: "console", message: message.text() });
  });
  page.on("requestfailed", request => {
    if (new URL(request.url()).origin === origin) failedRequests.push({ route: currentRoute, url: request.url(), error: request.failure()?.errorText ?? null });
  });
  page.on("response", response => {
    if (response.status() >= 400 && new URL(response.url()).origin === origin) httpErrors.push({ route: currentRoute, url: response.url(), status: response.status() });
  });
  await page.route("http://localhost:4000/api/v1/tasks**", route =>
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ items: [] }) })
  );

  const sitemap = await page.request.get("/sitemap.xml");
  if (!sitemap.ok()) httpErrors.push({ route: "/sitemap.xml", url: sitemap.url(), status: sitemap.status() });
  else {
    const xml = await sitemap.text();
    for (const match of xml.matchAll(/<loc>(.*?)<\/loc>/g)) {
      try {
        const url = new URL(match[1], origin);
        if (url.origin === origin) pending.push(url.pathname);
      } catch {
        runtimeErrors.push({ route: "/sitemap.xml", source: "sitemap", message: "Invalid sitemap URL: " + match[1] });
      }
    }
  }

  while (pending.length && visited.size < 100) {
    const route = pending.shift()!;
    if (visited.has(route)) continue;
    visited.add(route);
    currentRoute = route;
    let status: number | null = null;
    try {
      status = (await page.goto(route, { waitUntil: "networkidle" }))?.status() ?? null;
    } catch (error) {
      runtimeErrors.push({ route, source: "navigation", message: error instanceof Error ? error.message : String(error) });
    }
    await expect(page.getByText("Đang tải công việc...")).toHaveCount(0, { timeout: 10_000 }).catch(() => undefined);

    const slug = route.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "home";
    const screenshot = `review-artifacts/screenshots/${testInfo.project.name}/${slug}.png`;
    const domSnapshot = `review-artifacts/dom/${testInfo.project.name}/${slug}.html`;
    const ariaSnapshot = `review-artifacts/accessibility/${testInfo.project.name}/${slug}.aria.txt`;
    for (const file of [screenshot, domSnapshot, ariaSnapshot]) await mkdir(resolve(root, file, ".."), { recursive: true });
    await page.screenshot({ path: resolve(root, screenshot), fullPage: true });
    const html = await page.content();
    await writeFile(resolve(root, domSnapshot), html);
    const aria = await page.locator("body").ariaSnapshot();
    await writeFile(resolve(root, ariaSnapshot), aria);
    const controls = await page.locator("a,button,input,select,textarea,[role='button']").evaluateAll(elements =>
      elements.map(element => {
        const node = element as HTMLElement;
        return {
          tag: node.tagName.toLowerCase(),
          text: (node.innerText || node.getAttribute("aria-label") || "").trim().slice(0, 160),
          role: node.getAttribute("role"),
          label: node.getAttribute("aria-label"),
          href: node.tagName === "A" ? (node as HTMLAnchorElement).href : null,
          disabled: "disabled" in node ? Boolean((node as HTMLButtonElement).disabled) : false
        };
      })
    );
    routeResults.push({ path: route, status, title: await page.title(), screenshot, domSnapshot, accessibilitySnapshot: ariaSnapshot, controls });

    const scan = await new AxeBuilder({ page }).analyze();
    accessibilityViolations.push(...scan.violations.map(item => ({
      route, id: item.id, impact: item.impact ?? null, description: item.description,
      nodes: item.nodes.map(node => ({ target: node.target, html: node.html, failureSummary: node.failureSummary ?? null }))
    })));

    const links = await page.locator("a[href]").evaluateAll(elements => elements.map(element => (element as HTMLAnchorElement).href));
    for (const href of links) {
      try {
        const url = new URL(href);
        if (url.origin === origin && !url.hash && !visited.has(url.pathname) && !pending.includes(url.pathname)) pending.push(url.pathname);
      } catch { /* ignore invalid href */ }
    }
  }

  const report = {
    schemaVersion: 2, generatedAt: new Date().toISOString(), project: testInfo.project.name,
    viewport: testInfo.project.use.viewport ?? null, routeLimitReached: pending.length > 0,
    routes: routeResults, runtimeErrors, failedRequests, httpErrors, accessibilityViolations
  };
  const reportPath = resolve(root, "verification", testInfo.project.name + ".json");
  await mkdir(resolve(root, "verification"), { recursive: true });
  await writeFile(reportPath, JSON.stringify(report, null, 2) + "\n");
  await testInfo.attach("verification-" + testInfo.project.name, { path: reportPath, contentType: "application/json" });

  expect(routeResults.every(route => typeof route.status === "number" && (route.status as number) < 400), "all routes return HTTP < 400").toBeTruthy();
  expect(runtimeErrors, "browser runtime and console errors").toEqual([]);
  expect(failedRequests, "failed same-origin requests").toEqual([]);
  expect(httpErrors, "same-origin HTTP errors").toEqual([]);
  expect(accessibilityViolations.filter(item => item.impact === "critical" || item.impact === "serious"), "serious or critical axe violations").toEqual([]);
  expect(routeResults.length).toBeGreaterThan(0);
  expect(pending.length, "route crawl stays within 100-route safety bound").toBe(0);
});
