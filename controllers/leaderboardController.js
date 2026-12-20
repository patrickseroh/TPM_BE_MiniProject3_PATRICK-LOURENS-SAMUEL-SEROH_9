import { prisma } from "../lib/prisma.js"

export async function createLeaderboard(req, res){
    try {
        const spaceId = Number(req.params.spaceId);
        if(!Number.isInteger(spaceId))
            return res.status(400).json({message: "Space id must be a number."});

        const title = req.body?.title?.trim();
        if(!title || title.length > 100)
            return res.status(400).json({message: "Title must be given and less than 100 character."});

        const space = await prisma.space.findUnique({
            where: {id: spaceId}
        });
        if(!space)
            return res.status(404).json({message: "Space not Found."});

        const leaderboard = await prisma.leaderboard.create({
            data: {title, spaceId},
        });

        res.status(201).json(leaderboard);
    } catch (error) {
        console.error(error);
        res.status(500).json({message: "Internal server error."});
    }
}

export async function getLeaderboardsBySpace(req, res) {
    try {
        const spaceId = Number(req.params.spaceId);
        if(!Number.isInteger(spaceId))
            return res.status(400).json({message: "Space id must be a number."});

        const space = await prisma.space.findUnique({where: {id: spaceId}});
        if(!space)
            return res.status(404).json({message: "Space not found."});

        const leaderboards = await prisma.leaderboard.findMany({
            where: {spaceId},
            orderBy: {id: "asc"},
        });

        res.status(200).json(leaderboards);
    } catch(error) {
        console.error(error);
        res.status(500).json({message: "Internal server error."});
    }
}

export async function getLeaderboardById(req, res) {
    try {
        const id = Number(req.params.id);
        if(!Number.isInteger(id))
            return res.status(400).json({message: "Id must be a number."});

        const leaderboard = await prisma.leaderboard.findUnique({
            where: {id},
            include: {teams: {orderBy: {points: "desc"}}},
        })
        if(!leaderboard)
            return res.status(404).json({message: "Leaderboard not found."});

        res.status(200).json(leaderboard);
    } catch(error) {
        console.error(error);
        res.status(500).json({message: "Internal server error."});
    }
}

export async function updateLeaderboard(req, res) {
    try {
        const id = Number(req.params.id);
        if(!Number.isInteger(id))
            return res.status(400).json({message: "Id must be a number."});

        const title = req.body?.title?.trim();
        if(!title || title.length > 100)
            return res.status(400).json({message: "Title must be given and less than 100 character."});

        const leaderboard = await prisma.leaderboard.update({
            where: {id},
            data: {title},
        });

        res.status(200).json(leaderboard);
    } catch(error){
        if (error.code === "P2025") 
            return res.status(404).json({ message: "Leaderboard not found" });
        console.error(error);
        res.status(500).json({message: "Internal server error."});
    }
}

export async function deleteLeaderboard(req, res){
    try {
        const id = Number(req.params.id);
        if(!Number.isInteger(id))
            return res.status(400).json({message: "Id must be a number."});
        
        await prisma.leaderboard.delete({where: {id}});
        res.status(200).json({message: "Leaderboard deleted."});

    } catch(error) {
        if(error.code === "P2025")
           return res.status(404).json({message: "Leaderboard not found."});
        console.error(error);
        res.status(500).json({message: "Internal server error."}); 
    }
}