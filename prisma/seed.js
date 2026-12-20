import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../generated/prisma/client.js";

const adapter = new PrismaMariaDb({
  host: process.env.DATABASE_HOST,
  port: Number(process.env.DATABASE_PORT),
  user: process.env.DATABASE_USER,
  password: process.env.DATABASE_PASSWORD,
  database: process.env.DATABASE_NAME,
  connectionLimit: 5,
});
const prisma = new PrismaClient({ adapter });

const spaces = [
  
];

async function main() {
  await prisma.team.deleteMany();
  await prisma.leaderboard.deleteMany();
  await prisma.space.deleteMany();

  for (const space of spaces) {
    await prisma.space.create({
      data: {
        name: space.name,
        leaderboards: {
          create: space.leaderboards.map((lb) => ({
            title: lb.title,
            teams: { create: lb.teams },
          })),
        },
      },
    });
  }
  console.log("Seeding finished.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());