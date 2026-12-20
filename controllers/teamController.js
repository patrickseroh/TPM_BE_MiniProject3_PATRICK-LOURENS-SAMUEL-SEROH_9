import {prisma} from "../lib/prisma.js"

export async function createTeam(req, res){
    try {
        const leaderboardId = Number(req.params.leaderboardId);
        if(!Number.isInteger(leaderboardId))
            return res.status(400).json({message: "Leaderboard id must be a number."});

        const name = req.body?.name?.trim();
        if(!name || name.length > 100)
            return res.status(400).json({message: "Team name must be given and less than 100 character."});

        const points = req.body?.points === undefined ? 0 : Number(req.body.points);
        if(!Number.isInteger(points))
            return res.status(400).json({message: "Points must be an integer."});

        const leaderboard = await prisma.leaderboard.findUnique({
            where: {id: leaderboardId},
        });
        if(!leaderboard)
            return res.status(404).json({message: "Leaderboard not found."});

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

        await prisma.team.delete({where: {id}});
        res.status(200).json({message: "Team deleted."});
    } catch (error) {
        if(error.code === "P2025")
            return res.status(404).json({message: "Team not found."});
        console.error(error);
        res.status(500).json({message: "Internal server error."});
    }
}

export async function saveTeams(req, res){
    try {
        const leaderboardId = Number(req.params.leaderboardId);
        if(!Number.isInteger(leaderboardId))
            return res.status(400).json({message: "Leaderboard not found."});

        const teams = req.body?.teams;
        if (!Array.isArray(teams)) 
            return res.status(400).json({ message: "Teams must be an array." });
        
        const cleaned = [];
        for (const t of teams) {
            const name = typeof t?.name === "string" ? t.name.trim() : "";
            const points = Number(t?.points ?? 0);
            if (!name || name.length > 100 || !Number.isInteger(points)) 
                return res.status(400).json({message: "Every team needs a name (max 100 chars) and integer points."});
            cleaned.push({ name, points, leaderboardId });
        }

        const leaderboard = await prisma.leaderboard.findUnique({
        where: { id: leaderboardId },
        });
        if (!leaderboard) 
            return res.status(404).json({ message: "Leaderboard not found." });
        

        await prisma.$transaction([
            prisma.team.deleteMany({ where: { leaderboardId } }),
            prisma.team.createMany({ data: cleaned }),
        ]);

        const saved = await prisma.team.findMany({
            where: { leaderboardId },
            orderBy: { points: "desc" },
        });
        res.status(200).json(saved);
    } catch(error) {
        console.error(error);
        res.status(500).json({message: "Internal server error."});
    }
}