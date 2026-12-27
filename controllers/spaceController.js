import { prisma } from "../lib/prisma.js";
import {checkSpaceOwner, deny} from "../lib/ownership.js"

function validName(value){
    const name = typeof value === "string" ? value.trim() : "";
    return name && name.length <= 100 ? name : null;
}

export async function getSpaces(req, res) {
    try {
        const spaces = await prisma.space.findMany({where: {userId: req.user.id}, orderBy: { id: "asc"}});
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
        if (space.userId !== req.user.id) 
            return res.status(403).json({ message: "You do not own this space." });

        res.status(200).json(space);
    } catch (error) {
        console.error(error);
        res.status(500).json({message: "Internal server error."});
    }
}

export async function createSpace(req, res) {
    try {
        const name = validName(req.body?.name);
        if (!name)
            return res.status(400).json({ message: "Name must be given and less than 100 character"});

        const space = await prisma.space.create({ data: {name, userId: req.user.id}});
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

        const name = validName(req.body?.name);
        if (!name) 
            return res.status(400).json({ message: "Name is required and max 100 characters." });
        
        const check = await checkSpaceOwner(id, req.user.id);
        if (check.error) return deny(res, check.error);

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
        
        const check = await checkSpaceOwner(id, req.user.id);
        if (check.error) return deny(res, check.error);

        await prisma.space.delete({where: {id}});
        res.status(200).json({message: "Space deleted."});
    } catch(error) {
        if(error.code === "P2025")
           return res.status(404).json({message: "Space not found."});
        console.error(error);
        res.status(500).json({message: "Internal server error"}); 
    }
}