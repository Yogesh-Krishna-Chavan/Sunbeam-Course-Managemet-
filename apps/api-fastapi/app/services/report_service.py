class ReportService:
    def __init__(self, repository):
        self.repository = repository

    def workload(self):
        return self.repository.workload()

    def course_tracking(self):
        return self.repository.course_tracking()

    def pending_logs(self):
        return self.repository.pending_logs()

    def completion(self):
        return self.repository.completion()
