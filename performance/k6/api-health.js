import http from "k6/http";
import { check, sleep } from "k6";
import { Rate, Trend } from "k6/metrics";

const failures = new Rate("request_failures");
const healthLatency = new Trend("health_latency", true);
const baseUrl = __ENV.API_BASE_URL || "http://127.0.0.1:8080";

export const options = {
  scenarios: {
    health_smoke_load: {
      executor: "constant-vus",
      vus: 20,
      duration: "30s"
    }
  },
  thresholds: {
    http_req_failed: ["rate<0.01"],
    http_req_duration: ["p(95)<500", "p(99)<1000"],
    request_failures: ["rate<0.01"],
    health_latency: ["p(95)<500"]
  }
};

export default function () {
  const response = http.get(baseUrl + "/health", { tags: { endpoint: "health" } });
  const ok = check(response, {
    "health returns HTTP 200": result => result.status === 200,
    "health response is ok": result => {
      try { return result.json("status") === "ok"; } catch { return false; }
    }
  });
  failures.add(!ok);
  healthLatency.add(response.timings.duration);
  sleep(0.1);
}
