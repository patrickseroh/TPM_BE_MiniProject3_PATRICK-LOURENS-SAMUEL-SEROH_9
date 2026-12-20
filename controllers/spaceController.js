import { prisma } from "../lib/prisma.js";

export async function getSpaces(req, res) {
    try {
        const spaces = await prisma.space.findMany({ orderBy: { id: "asc"}});
        res.status(200).json(spaces);
    } catch(error) {
        console.error(error);
        res.status(500).json({ message: "Internal Server Error."});
    }
}

export async function getSpaceById(req, res) {
    try {
        const id = Number(req.params.id);
        if(!Number.isInteger(id))
            return res.status(400).json({ message: "Id must be a number."});

        const space = await prisma.space.findUnique({
            where: {id},
            include: {leaderboards: true},
        });
        if(!space)
            return res.status(404).json({message: "Space Not Found."});

        res.status(200).json(space);
    } catch (error) {
        console.error(error);
        res.status(500).json({message: "Internal server error."});
    }
}

export async function createSpace(req, res) {
    try {
        const name = req.body?.name?.trim();
        if (!name || name.length > 100)
            return res.status(400).json({ message: "Name must be given and less than 100 character"});

        const space = await prisma.space.create({ data: {name}});
        res.status(201).json(space);
    } catch (error){
        console.error(error);
        req.status(500).json({ message: "Internal server error."});
    }
}

export async function updateSpace(req, res){
    try {
        const id = Number(req.params.id);
        if(!Number.isInteger(id))
            return res.status(400).json({ message: "Id must be a number."});

        const name = req.body?.name?.trim();
        if(!name || name.length > 100) 
            return res.status(400).json({message: "Name must be given and less than 100 character."});

        const space = await prisma.space.update({
            where: {id},
            data: {name}
        });
        res.status(200).json(space);
    } catch(error) {
        if (error.code === "P2025") 
            return res.status(404).json({ message: "Space not found." });

        console.error(error);
        res.status(500).json({ message: "Internal server error." });
    }
}

export async function deleteSpace(req, res){
    try {
        const id = Number(req.params.id);
        if(!Number.isInteger(id))
            return res.status(400).json({message: "Id must be a number."});
        
        await prisma.space.delete({where: {id}});
        res.status(200).json({message: "Space deleted."});
    } catch(error) {
        if(error.code === "P2025")
           return res.status(404).json({message: "Space not found."});
        console.error(error);
        res.status(500).json({message: "Internal server error"}); 
    }
}