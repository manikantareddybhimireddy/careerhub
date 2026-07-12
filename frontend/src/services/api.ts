const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

const request = async (method: string, path: string, body?: any, file?: File): Promise<any> => {
  const token = localStorage.getItem("careerhub_access_token");
  const headers: Record<string, string> = {};
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  let fetchOptions: RequestInit = { method, headers };
  if (file) {
    const formData = new FormData();
    formData.append("file", file);
    if (body) {
      Object.keys(body).forEach(key => formData.append(key, body[key]));
    }
    fetchOptions.body = formData;
  } else if (body) {
    if (body instanceof URLSearchParams) {
      headers["Content-Type"] = "application/x-www-form-urlencoded";
      fetchOptions.body = body.toString();
    } else {
      headers["Content-Type"] = "application/json";
      fetchOptions.body = JSON.stringify(body);
    }
  }

  try {
    const res = await fetch(`${BASE_URL}${path}`, fetchOptions);
    if (res.ok) {
      return await res.json();
    }
    const errData = await res.json();
    let errMsg = "Request failed";
    if (errData && errData.detail) {
      if (typeof errData.detail === "string") {
        errMsg = errData.detail;
      } else if (Array.isArray(errData.detail)) {
        errMsg = errData.detail.map((d: any) => d.msg || JSON.stringify(d)).join(", ");
      } else if (typeof errData.detail === "object") {
        errMsg = errData.detail.message || JSON.stringify(errData.detail);
      }
    }
    throw new Error(errMsg);
  } catch (error: any) {
    if (error.message && (error.message.includes("Failed to fetch") || error.message.includes("NetworkError") || error.message.includes("fetch failed"))) {
      console.error("Connection to backend server failed.");
      throw new Error("Could not connect to the backend server. Please make sure the FastAPI server is running on port 8000.");
    }
    throw error;
  }
};

export const api = {
  get: (path: string) => request("GET", path),
  post: (path: string, body?: any) => request("POST", path, body),
  put: (path: string, body?: any) => request("PUT", path, body),
  delete: (path: string) => request("DELETE", path),
  upload: (path: string, file: File, params?: any) => request("POST", path, params, file),
};
