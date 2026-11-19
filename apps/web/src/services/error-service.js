export function getApiError(error) {
  if (error.code === "ECONNABORTED") {
    return "The request timed out. Please try again.";
  }
  if (!error.response) {
    return "Cannot connect to the API. Check that the backend is running and CORS is configured.";
  }
  return error.response.data?.error?.message || "Something went wrong. Please try again.";
}
