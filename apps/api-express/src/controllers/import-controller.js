import XLSX from "xlsx";
import { AppError } from "../lib/app-error.js";
import { sendSuccess } from "../lib/response.js";
export function createImportController(service) {
  const action =
    (fn, status = 200) =>
    async (req, res, next) => {
      try {
        sendSuccess(res, status, await fn(req));
      } catch (e) {
        next(e);
      }
    };
  return {
    upload: action((req) => {
      if (!req.file)
        throw new AppError(
          422,
          "VALIDATION_ERROR",
          "A workbook file is required.",
        );
      const wb = XLSX.read(req.file.buffer, {
          type: "buffer",
          cellDates: true,
        }),
        rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], {
          defval: null,
        });
      return service.create(req.auth.userId, req.file.originalname, rows);
    }, 201),
    preview: action((req) => service.details(req.params.importId)),
    validate: action((req) => service.revalidate(req.params.importId)),
    commit: action((req) => service.commit(req.params.importId)),
  };
}
