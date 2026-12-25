const API_BASE_URL =
  import.meta.env.VITE_API_URL || "https://education-project-backend.onrender.com/api";

export async function apiRequest(path, { token, method = "GET", body } = {}) {
  const headers = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok)
    throw new Error(result.message || `Request failed (${response.status})`);
  return result;
}

export async function getCourseList({ all = false, token } = {}) {
  const query = all ? "?all=true" : "";
  const result = await apiRequest(`/courses${query}`, { token });
  return result.courses;
}

export async function getCourse(id, token) {
  const result = await apiRequest(`/courses/${encodeURIComponent(id)}`, {
    token,
  });
  return result.course;
}

export async function saveCourse(course, token) {
  const isUpdate = Boolean(course.id || course._id);
  const id = course.id || course._id;
  const result = await apiRequest(
    isUpdate ? `/courses/${encodeURIComponent(id)}` : "/courses",
    {
      token,
      method: isUpdate ? "PUT" : "POST",
      body: course,
    },
  );
  return result.course;
}

export async function deleteCourse(id, token) {
  return apiRequest(`/courses/${encodeURIComponent(id)}`, {
    token,
    method: "DELETE",
  });
}
