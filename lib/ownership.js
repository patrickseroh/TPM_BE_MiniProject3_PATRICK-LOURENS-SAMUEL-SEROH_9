import {prisma} from "./prisma.js"

const notFound = (what) => ({error: {status: 404, message: `${what} not found.`}});
const forbidden = (what) => ({ error: { status: 403, message: `You do not own this ${what}.`}});

export async function checkSpaceOwner(spaceId, userId){
    const space = await prisma.space.findUnique({where: {id: spaceId}});
    if(!space) return notFound("Space");
    if(space.userId !== userId) return forbidden("space");
    return {space};
}

export async function checkLeaderboardOwner(id, userId) {
    const leaderboard = await prisma.leaderboard.findUnique({
        where: { id },
        include: { space: true },
    });
    if (!leaderboard) return notFound("Leaderboard");
    if (leaderboard.space.userId !== userId) return forbidden("leaderboard");
    return {leaderboard};
}

export async function checkTeamOwner(id, userId) {
    const team = await prisma.team.findUnique({
        where: { id },
        include: { leaderboard: { include: { space: true } } },
    });
    if (!team) return notFound("Team");
    if (team.leaderboard.space.userId !== userId) return forbidden("team");
    return {team};
}

export function deny(res, error) {
    return res.status(error.status).json({ message: error.message });
}