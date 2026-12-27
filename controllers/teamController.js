import {prisma} from "../lib/prisma.js"
import {
    checkLeaderboardOwner,
    checkTeamOwner,
    deny,
} from "../lib/ownership.js";
import { removeFile } from "../middleware/upload.js";

export async function createTeam(req, res){
    try {
        const leaderboardId = Number(req.params.leaderboardId);
        if(!Number.isInteger(leaderboardId))
            return res.status(400).json({message: "Leaderboard id must be a number."});

        const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
        if(!name || name.length > 100)
            return res.status(400).json({message: "Team name must be given and less than 100 character."});

        const points = req.body?.points === undefined ? 0 : Number(req.body.points);
        if(!Number.isInteger(points))
            return res.status(400).json({message: "Points must be an integer."});

        const check = await checkLeaderboardOwner(leaderboardId, req.user.id);
        if (check.error) return deny(res, check.error);

        const team = await prisma.team.create({
            data: {name, points, leaderboardId},
        })
        res.status(201).json(team);
    } catch (error) {
        console.error(error);
        res.status(500).json({message: "Internal server error."});
    }
}

export async function updateTeam(req, res){
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id))
            return res.status(400).json({ message: "Id must be a number." });
    

        const data = {};
        if (req.body?.name !== undefined) {
            const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
            if (!name || name.length > 100)
                return res.status(400).json({ message: "Name must be 1-100 characters." });
            data.name = name;
        }

        if (req.body?.points !== undefined) {
            const raw = req.body.points;
            const points = raw === null || raw === "" ? NaN : Number(raw);
            if (!Number.isInteger(points)) 
                return res.status(400).json({ message: "Points must be an integer." });
            data.points = points;
        }

        if (Object.keys(data).length === 0)
            return res.status(400).json({ message: "Send at least name or points." });

        const check = await checkTeamOwner(id, req.user.id);
        if (check.error) return deny(res, check.error);    

        const team = await prisma.team.update({ where: { id }, data });
        res.status(200).json(team);
    } catch(error) {
        if (error.code === "P2025")
            return res.status(404).json({ message: "Team not found." });
        console.error(error);
        res.status(500).json({ message: "Internal server error." });
    }

}

export async function deleteTeam(req, res){
    try {
        const id = Number(req.params.id);
        if(!Number.isInteger(id))
            return res.status(400).json({message: "Id must be a number."});

        const check = await checkTeamOwner(id, req.user.id);
        if (check.error) return deny(res, check.error);

        await prisma.team.delete({where: {id}});
        await removeFile(check.team.image);
        res.status(200).json({message: "Team deleted."});
    } catch (error) {
        if(error.code === "P2025")
            return res.status(404).json({message: "Team not found."});
        console.error(error);
        res.status(500).json({message: "Internal server error."});
    }
}

export async function saveTeams(req, res) {
    try {
        const leaderboardId = Number(req.params.leaderboardId);
        if (!Number.isInteger(leaderboardId)) 
            return res.status(400).json({ message: "Leaderboard id must be a number." });
        
        const teams = req.body?.teams;
        if (!Array.isArray(teams)) 
            return res.status(400).json({ message: "Teams must be an array." });
        

        const cleaned = [];
        for (const t of teams) {
            const name = typeof t?.name === "string" ? t.name.trim() : "";
            const points = Number(t?.points ?? 0);
            const id = t?.id === undefined || t?.id === null ? null : Number(t.id);
            if (!name || name.length > 100 || !Number.isInteger(points) || (id !== null && !Number.isInteger(id))) 
                return res.status(400).json({message: "Every team needs a name (max 100 chars) and integer points.",});
            cleaned.push({ id, name, points });
        }

        const check = await checkLeaderboardOwner(leaderboardId, req.user.id);
        if (check.error) return deny(res, check.error);

        const existing = await prisma.team.findMany({ where: { leaderboardId } });
        const existingIds = new Set(existing.map((t) => t.id));

        for (const t of cleaned) {
            if (t.id !== null && !existingIds.has(t.id)) 
                return res.status(400).json({ message: "A team id does not belong to this leaderboard." });
        }

        const keepIds = new Set(cleaned.filter((t) => t.id !== null).map((t) => t.id));
        const toDelete = existing.filter((t) => !keepIds.has(t.id));
        const toUpdate = cleaned.filter((t) => t.id !== null);
        const toCreate = cleaned.filter((t) => t.id === null);

        await prisma.$transaction([
        prisma.team.deleteMany({where: { id: { in: toDelete.map((t) => t.id) } },}),
            ...toUpdate.map((t) =>
                prisma.team.update({
                where: { id: t.id },
                data: { name: t.name, points: t.points },
                })
            ),
            ...(toCreate.length ? [
                    prisma.team.createMany({
                    data: toCreate.map((t) => ({
                        name: t.name,
                        points: t.points,
                        leaderboardId,
                    })),
                    }),]
                    : []),
        ]);

        for (const t of toDelete) await removeFile(t.image);
        const saved = await prisma.team.findMany({
            where: { leaderboardId },
            orderBy: { points: "desc" },
        });
        res.status(200).json(saved);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Internal server error." });
    }
}


export async function uploadTeamImage(req, res) {
    const newFile = req.file?.filename;
    try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id)) {
            await removeFile(newFile);
            return res.status(400).json({ message: "Id must be a number." });
        }

        if (!req.file) 
            return res.status(400).json({ message: 'Image file is required (form field "image").' });
        

        const check = await checkTeamOwner(id, req.user.id);
        if (check.error) {
            await removeFile(newFile); 
            return deny(res, check.error);
        }

        const oldFile = check.team.image;
        const team = await prisma.team.update({
            where: { id },
            data: { image: newFile },
        });

        await removeFile(oldFile); 
        res.status(200).json(team);
    } catch (error) {
        await removeFile(newFile); 
        if (error.code === "P2025") 
            return res.status(404).json({ message: "Team not found." });
        
        console.error(error);
        res.status(500).json({ message: "Internal server error." });
    }
}