async function request(url, options={}){
    const res = await fetch(url, {
        headers: {"Content-Type": "application/json"},
        ...options,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Request failed");
    return data;
}

export const getSpaces = () => request("/spaces");
export const createSpace = (name) => request("/spaces", { method: "POST", body: JSON.stringify({ name }) });
export const renameSpace = (id, name) => request(`/spaces/${id}`, { method: "PUT", body: JSON.stringify({ name }) });
export const deleteSpace = (id) => request(`/spaces/${id}`, { method: "DELETE" });

export const getLeaderboards = (spaceId) => request(`/spaces/${spaceId}/leaderboards`);
export const getLeaderboard = (id) => request(`/leaderboards/${id}`);
export const createLeaderboard = (spaceId, title) =>
    request(`/spaces/${spaceId}/leaderboards`, {
        method: "POST",
        body: JSON.stringify({ title }),
    });
export const renameLeaderboard = (id, title) =>
    request(`/leaderboards/${id}`, {
        method: "PUT",
        body: JSON.stringify({ title }),
    });
export const deleteLeaderboard = (id) =>
    request(`/leaderboards/${id}`, { method: "DELETE" });

export const saveTeams = (leaderboardId, teams) =>
    request(`/leaderboards/${leaderboardId}/teams`, {
        method: "PUT",
        body: JSON.stringify({ teams }),
    });