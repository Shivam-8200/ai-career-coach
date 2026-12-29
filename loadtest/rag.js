import http from "k6/http";
import { check } from "k6";

export const options = { vus: Number(__ENV.VUS || 10), duration: "30s" };

export default function ragTest() {
  const res = http.get(`${__ENV.URL}/api/loadtest?cache=${__ENV.CACHE || 0}`, {
    headers: { "x-load-key": __ENV.KEY },
  });
  check(res, { "status 200": (r) => r.status === 200 });
}