const TOKEN_KEY = "token";
export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);


let onUnauthorized = () => {};
export function setUnauthorizedHandler(fn) {
    onUnauthorized = fn;
}


async function request(url, options = {}, auth = true) {
    const headers = {};
    if (!(options.body instanceof FormData)) 
        headers["Content-Type"] = "application/json";
  
    const token = getToken();
    if (auth && token) headers.Authorization = `Bearer ${token}`;
    console.log("REQUEST", url, "| token sent:", Boolean(auth && token));

    const res = await fetch(url, { ...options, headers });
    const data = await res.json();

    if (res.status === 401 && auth && token) onUnauthorized(data);
    if (!res.ok) throw new Error(data.message || "Request failed");
    return data;
}


export const register = (email, password) => request("/api/auth/register", { method: "POST", body: JSON.stringify({ email, password }) },false);
export const login = (email, password) => request("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }, false);
export const getMe = () => request("/api/auth/me");

export const getSpaces = () => request("/spaces");
export const createSpace = (name) => request("/spaces", { method: "POST", body: JSON.stringify({ name }) });
export const renameSpace = (id, name) => request(`/spaces/${id}`, { method: "PUT", body: JSON.stringify({ name }) });
export const deleteSpace = (id) => request(`/spaces/${id}`, { method: "DELETE" });

export const getLeaderboards = (spaceId) => request(`/spaces/${spaceId}/leaderboards`);
export const getLeaderboard = (id) => request(`/leaderboards/${id}`);
export const createLeaderboard = (spaceId, title) => request(`/spaces/${spaceId}/leaderboards`, {method: "POST", body: JSON.stringify({ title })});
export const renameLeaderboard = (id, title) => request(`/leaderboards/${id}`, { method: "PUT", body: JSON.stringify({ title })});
export const deleteLeaderboard = (id) => request(`/leaderboards/${id}`, { method: "DELETE" });

export const saveTeams = (leaderboardId, teams) => request(`/leaderboards/${leaderboardId}/teams`, { method: "PUT", body: JSON.stringify({ teams })});

export const uploadTeamImage = (teamId, file) => {
  const form = new FormData();
  form.append("image", file); 
  return request(`/teams/${teamId}/image`, { method: "PUT", body: form });
};