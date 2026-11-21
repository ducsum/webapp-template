import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

test("crawl routes, capture review screenshots and check accessibility", async ({ page }, testInfo) => {
  const runtimeErrors: string[] = [];
  const failedRequests: string[] = [];
  const routes = new Set<string>(["/"]);
  page.on("pageerror", (error) => runtimeErrors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") runtimeErrors.push(message.text());
  });
  page.on("requestfailed", (request) => failedRequests.push(request.url()));
  await page.route("http://localhost:4000/api/v1/tasks**", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ items: [] }) })
  );

  await page.goto("/");
  const origin = new URL(page.url()).origin;
  const pending = ["/"];
  const visited = new Set<string>();
  const accessibility: Array<{ route: string; violations: Array<{ id: string; impact: string | null; description: string }> }> = [];

  const sitemap = await page.request.get("/sitemap.xml");
  expect(sitemap.ok(), "sitemap.xml must be reachable").toBeTruthy();
  const sitemapXml = await sitemap.text();
  for (const match of sitemapXml.matchAll(/<loc>(.*?)<\/loc>/g)) {
    const url = new URL(match[1], origin);
    if (url.origin === origin) {
      routes.add(url.pathname);
      pending.push(url.pathname);
    }
  }

  while (pending.length > 0 && visited.size < 100) {
    const route = pending.shift()!;
    if (visited.has(route)) continue;
    visited.add(route);
    const response = await page.goto(route);
    expect(response?.status(), "HTTP status for " + route).toBeLessThan(400);
    // Wait for the client component effect to finish before screenshots; otherwise
    // Playwright screenshot caret suppression can mutate inputs during hydration.
    await expect(page.getByText("Đang tải công việc...")).toHaveCount(0);

    const slug = route.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "home";
    const screenshot = testInfo.outputPath("screenshots", testInfo.project.name, slug + ".png");
    await mkdir(dirname(screenshot), { recursive: true });
    await page.screenshot({ path: screenshot, fullPage: true });

    const scan = await new AxeBuilder({ page }).analyze();
    accessibility.push({
      route,
      violations: scan.violations.map((item) => ({ id: item.id, impact: item.impact ?? null, description: item.description, nodes: item.nodes.map((node) => ({ target: node.target, html: node.html, failureSummary: node.failureSummary })) }))
    });

    const links = await page.locator("a[href]").evaluateAll((items) =>
      items.map((item) => (item as HTMLAnchorElement).href)
    );
    for (const href of links) {
      try {
        const url = new URL(href);
        if (url.origin !== origin || url.hash) continue;
        const next = url.pathname;
        if (!visited.has(next) && !pending.includes(next)) {
          routes.add(next);
          pending.push(next);
        }
      } catch {
        continue;
      }
    }
  }

  const report = {
    project: testInfo.project.name,
    routes: [...visited].sort(),
    runtimeErrors,
    failedRequests,
    accessibility
  };
  const reportPath = testInfo.outputPath("review", testInfo.project.name + ".json");
  await mkdir(dirname(reportPath), { recursive: true });
  await writeFile(reportPath, JSON.stringify(report, null, 2) + "\n");
  await testInfo.attach("route-review", { path: reportPath, contentType: "application/json" });

  expect(runtimeErrors, "browser runtime and console errors").toEqual([]);
  expect(failedRequests, "failed network requests").toEqual([]);
  const serious = accessibility.flatMap((item) => item.violations.filter((violation) =>
    violation.impact === "critical" || violation.impact === "serious"
  ));
  expect(serious, "serious or critical accessibility violations").toEqual([]);
  expect(routes.size).toBeGreaterThan(0);
});
