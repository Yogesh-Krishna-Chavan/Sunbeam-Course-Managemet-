export function createReportService(repository) {
  return {
    workload: () => repository.workload(),
    courseTracking: () => repository.courseTracking(),
    pendingLogs: () => repository.pendingLogs(),
    completion: () => repository.completion(),
  };
}
