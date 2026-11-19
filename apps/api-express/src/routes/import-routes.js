import { Router } from "express";
import multer from "multer";
import { authenticate } from "../middleware/authenticate.js";
import { authorize } from "../middleware/authorize.js";
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_r, file, cb) =>
    cb(null, /\.(xlsx|xls)$/i.test(file.originalname)),
});
export function createImportRouter(c) {
  const r = Router();
  r.use("/schedule-imports", authenticate, authorize("ADMIN"));
  r.post("/schedule-imports", upload.single("file"), c.upload);
  r.get("/schedule-imports/:importId", c.preview);
  r.post("/schedule-imports/:importId/validate", c.validate);
  r.post("/schedule-imports/:importId/commit", c.commit);
  return r;
}
