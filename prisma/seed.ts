import { PrismaClient, Role, ContactCategory } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const OFFICE_PHOTO = "/images/nyakiliba-sector-office.jpg";
const OFFICE_ALT_EN =
  "Staff and community members standing in front of the Nyakiliba Sector office building.";

const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL ?? "admin@nyakiliba.example";
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD ?? "ChangeMe-1234!";
const ADMIN_NAME = process.env.SEED_ADMIN_NAME ?? "Sector Administrator";

async function main() {
  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);

  await prisma.user.upsert({
    where: { email: ADMIN_EMAIL },
    update: { role: Role.ADMIN, name: ADMIN_NAME },
    create: {
      email: ADMIN_EMAIL,
      passwordHash,
      name: ADMIN_NAME,
      role: Role.ADMIN,
    },
  });

  const settings: Record<string, string> = {
    "contact.email": "",
    "contact.phone": "",
    "contact.address.en": "Nyakiliba Sector office",
    "contact.address.rw": "Ibiro by'Umurenge wa Nyakiliba",
    "contact.address.fr": "Bureau du secteur de Nyakiliba",
    "contact.hours.en": "[Placeholder: office hours]",
    "contact.hours.rw": "[Placeholder: amasaha y'akazi]",
    "contact.hours.fr": "[Placeholder : heures d'ouverture]",
    "contact.mapUrl": "",
    "stats.population": "-",
    "stats.cells": "-",
    "stats.villages": "-",
    "site.lastUpdated": "2026-11-07",
  };

  for (const [key, value] of Object.entries(settings)) {
    await prisma.setting.upsert({
      where: { key },
      update: {},
      create: { key, value },
    });
  }

  await prisma.news.upsert({
    where: { id: "seed-news-placeholder" },
    update: {},
    create: {
      id: "seed-news-placeholder",
      slug: "placeholder-announcement",
      titleEn: "[Placeholder news title]",
      titleRw: "[Placeholder: umutwe w'inkuru]",
      titleFr: "[Placeholder : titre de l'actualité]",
      excerptEn: "[Placeholder: short summary of the news.]",
      excerptRw: "[Placeholder: incamake y'inkuru.]",
      excerptFr: "[Placeholder : bref résumé.]",
      bodyEn:
        "[Placeholder: short summary of the news.]\n\n[Placeholder: replace this with the full announcement. Do not publish invented information.]",
      bodyRw:
        "[Placeholder: incamake y'inkuru.]\n\n[Placeholder: shyiramo inkuru yuzuye. Ntukoreshe amakuru utazi.]",
      bodyFr:
        "[Placeholder : bref résumé.]\n\n[Placeholder : remplacez ceci par l'annonce complète. Ne publiez pas d'informations inventées.]",
      categoryEn: "Announcement",
      categoryRw: "Itangazo",
      categoryFr: "Annonce",
      coverImage: OFFICE_PHOTO,
      coverAlt: OFFICE_ALT_EN,
      published: true,
      publishedAt: new Date("2026-11-07T08:00:00.000Z"),
    },
  });

  const eventDate = new Date();
  eventDate.setDate(eventDate.getDate() + 14);
  eventDate.setHours(9, 0, 0, 0);

  await prisma.event.upsert({
    where: { id: "seed-event-placeholder" },
    update: {},
    create: {
      id: "seed-event-placeholder",
      slug: "placeholder-umuganda",
      titleEn: "[Placeholder: Umuganda / meeting / training]",
      titleRw: "[Placeholder: Umuganda / inama / amahugurwa]",
      titleFr: "[Placeholder : Umuganda / réunion / formation]",
      descriptionEn: "[Placeholder: describe the event and who should attend.]",
      descriptionRw: "[Placeholder: sobanura igikorwa n'abagomba kwitabira.]",
      descriptionFr: "[Placeholder : décrivez l'événement et les personnes concernées.]",
      locationEn: "[Placeholder place]",
      locationRw: "[Placeholder: aho bizabera]",
      locationFr: "[Placeholder : lieu]",
      startsAt: eventDate,
      published: true,
    },
  });

  await prisma.galleryImage.upsert({
    where: { id: "seed-gallery-office" },
    update: {},
    create: {
      id: "seed-gallery-office",
      url: OFFICE_PHOTO,
      altEn: OFFICE_ALT_EN,
      altRw: "Abakozi n'abaturage bahagaze imbere y'inyubako y'ibiro by'Umurenge wa Nyakiliba.",
      altFr: "Personnel et habitants devant le bA�timent du bureau du secteur de Nyakiliba.",
      captionEn: "Nyakiliba Sector office and staff",
      captionRw: "Ibiro by'Umurenge wa Nyakiliba n'abakozi",
      captionFr: "Bureau du secteur de Nyakiliba et son personnel",
      sortOrder: 0,
      published: true,
    },
  });

  await prisma.galleryImage.upsert({
    where: { id: "seed-gallery-community" },
    update: {},
    create: {
      id: "seed-gallery-community",
      url: "/uploads/gallery/nyakiliba-community.jpg",
      altEn: "Nyakiliba Sector community activity photo",
      altRw: "Ifoto y'igikorwa cy'abaturage mu Murenge wa Nyakiliba",
      altFr: "Photo d'une activitAc communautaire du secteur de Nyakiliba",
      captionEn: "Nyakiliba Sector community",
      captionRw: "Abaturage b'Umurenge wa Nyakiliba",
      captionFr: "CommunautAc du secteur de Nyakiliba",
      sortOrder: 1,
      published: true,
    },
  });

  const leaders = [
    {
      id: "seed-leader-1",
      name: "[Placeholder name]",
      roleEn: "Executive Secretary",
      roleRw: "Umunyamabanga Nshingwabikorwa",
      roleFr: "Secrétaire exécutif",
      sortOrder: 0,
    },
    {
      id: "seed-leader-2",
      name: "[Placeholder name]",
      roleEn: "Social Affairs Officer",
      roleRw: "Ushinzwe imibereho myiza",
      roleFr: "Chargé des affaires sociales",
      sortOrder: 1,
    },
    {
      id: "seed-leader-3",
      name: "[Placeholder name]",
      roleEn: "Civil Status Officer",
      roleRw: "Ushinzwe irangamimerere",
      roleFr: "Officier d'état civil",
      sortOrder: 2,
    },
  ];

  for (const leader of leaders) {
    await prisma.leader.upsert({
      where: { id: leader.id },
      update: {},
      create: { ...leader, published: true },
    });
  }

  const services = [
    {
      id: "seed-service-documents",
      slug: "official-documents",
      titleEn: "Official documents",
      titleRw: "Ibyangombwa",
      titleFr: "Documents officiels",
      descriptionEn: "How to request official documents.",
      descriptionRw: "Uko wasaba ibyangombwa.",
      descriptionFr: "Comment demander des documents officiels.",
      stepsEn: "[Placeholder: step 1]\n[Placeholder: step 2]\n[Placeholder: step 3]",
      stepsRw:
        "[Placeholder: intambwe ya 1]\n[Placeholder: intambwe ya 2]\n[Placeholder: intambwe ya 3]",
      stepsFr: "[Placeholder : étape 1]\n[Placeholder : étape 2]\n[Placeholder : étape 3]",
      sortOrder: 0,
    },
    {
      id: "seed-service-programs",
      slug: "community-programs",
      titleEn: "Community programs",
      titleRw: "Gahunda z'abaturage",
      titleFr: "Programmes communautaires",
      descriptionEn: "Programs and activities for residents.",
      descriptionRw: "Gahunda n'ibikorwa by'abaturage.",
      descriptionFr: "Programmes et activités pour les habitants.",
      stepsEn: "[Placeholder: step 1]\n[Placeholder: step 2]",
      stepsRw: "[Placeholder: intambwe ya 1]\n[Placeholder: intambwe ya 2]",
      stepsFr: "[Placeholder : étape 1]\n[Placeholder : étape 2]",
      sortOrder: 1,
    },
    {
      id: "seed-service-permits",
      slug: "registration-and-permits",
      titleEn: "Registration & permits",
      titleRw: "Kwiyandikisha n'impushya",
      titleFr: "Enregistrement et permis",
      descriptionEn: "Registration and permit procedures.",
      descriptionRw: "Uko kwiyandikisha no gusaba uruhushya.",
      descriptionFr: "Procédures d'enregistrement et de permis.",
      stepsEn: "[Placeholder: step 1]\n[Placeholder: step 2]",
      stepsRw: "[Placeholder: intambwe ya 1]\n[Placeholder: intambwe ya 2]",
      stepsFr: "[Placeholder : étape 1]\n[Placeholder : étape 2]",
      sortOrder: 2,
    },
  ];

  for (const service of services) {
    await prisma.service.upsert({
      where: { id: service.id },
      update: {},
      create: { ...service, published: true },
    });
  }

  const contacts = [
    {
      id: "seed-contact-emergency-1",
      labelEn: "Emergency contact 1",
      labelRw: "Nimero y'ihutirwa 1",
      labelFr: "Contact d'urgence 1",
      phone: "[Placeholder]",
      category: ContactCategory.EMERGENCY,
      sortOrder: 0,
    },
    {
      id: "seed-contact-emergency-2",
      labelEn: "Emergency contact 2",
      labelRw: "Nimero y'ihutirwa 2",
      labelFr: "Contact d'urgence 2",
      phone: "[Placeholder]",
      category: ContactCategory.EMERGENCY,
      sortOrder: 1,
    },
  ];

  for (const contact of contacts) {
    await prisma.contactNumber.upsert({
      where: { id: contact.id },
      update: {},
      create: { ...contact, published: true },
    });
  }

  console.log("Seed complete.");
  console.log(`Admin account: ${ADMIN_EMAIL}`);
  if (!process.env.SEED_ADMIN_PASSWORD) {
    console.log(
      `IMPORTANT: the default admin password is "${ADMIN_PASSWORD}" - change it after first login.`,
    );
  }
  console.log("All placeholders are marked with [Placeholder] and must be replaced.");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
