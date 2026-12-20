let leaderboard = [];

export function setData(rows) {
  leaderboard = [];
  for (const row of rows) {
    leaderboard.push({
      name: row.cells[1].textContent,
      points: Number(row.cells[2].textContent) || 0
    });
  }
}

export function avg() {
  if (leaderboard.length === 0) return 0;
  let totalPoints = 0;
  for (const team of leaderboard) {
    totalPoints += team.points;
  }
  return totalPoints / leaderboard.length;
}