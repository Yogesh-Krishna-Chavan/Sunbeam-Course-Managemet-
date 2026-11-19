import { sendSuccess } from "../lib/response.js";
export function createDailyLogController(service) {
  const action =
    (fn, status = 200) =>
    async (req, res, next) => {
      try {
        const data = await fn(req);
        status === 204 ? res.status(204).end() : sendSuccess(res, status, data);
      } catch (e) {
        next(e);
      }
    };
  return {
    list: action((r) => service.list(r.auth, r.query.status)),
    create: action((r) => service.create(r.auth, r.body), 201),
    get: action((r) => service.get(r.params.logId, r.auth)),
    update: action((r) => service.update(r.params.logId, r.auth, r.body)),
    remove: action(async (r) => {
      await service.remove(r.params.logId, r.auth);
    }, 204),
    submit: action((r) => service.submit(r.params.logId, r.auth, false)),
    resubmit: action((r) => service.submit(r.params.logId, r.auth, true)),
    approve: action((r) =>
      service.review(r.params.logId, r.auth, "APPROVED", r.body?.remark),
    ),
    reject: action((r) =>
      service.review(r.params.logId, r.auth, "REJECTED", r.body?.remark),
    ),
  };
}
