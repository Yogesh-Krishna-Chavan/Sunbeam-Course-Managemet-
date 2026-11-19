from app.lib.response import success


class ReportController:
    def __init__(self, service):
        self.service = service

    def workload(self):
        return success(self.service.workload())

    def course_tracking(self):
        return success(self.service.course_tracking())

    def pending_logs(self):
        return success(self.service.pending_logs())

    def completion(self):
        return success(self.service.completion())
