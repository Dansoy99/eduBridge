import { PrismaClient } from "@prisma/client";
const prisma=new PrismaClient();
const subjects=[{name:"Mathematics",slug:"mathematics",description:"Number sense, algebra, geometry, and more."},{name:"Science",slug:"science",description:"Explore the natural and physical world."},{name:"English",slug:"english",description:"Reading, writing, vocabulary, and communication."},{name:"Filipino",slug:"filipino",description:"Wika, panitikan, at komunikasyon."},{name:"History",slug:"history",description:"People, places, and events that shape our world."}];
async function main(){for(const subject of subjects)await prisma.subject.upsert({where:{slug:subject.slug},update:{name:subject.name,description:subject.description},create:subject});console.log(`Seeded ${subjects.length} learning subjects.`);}
main().catch(error=>{console.error(error);process.exitCode=1;}).finally(()=>prisma.$disconnect());
