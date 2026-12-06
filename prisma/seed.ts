import { PrismaClient, ContactCategory } from "@prisma/client";

const prisma = new PrismaClient();

// NOTE ON TRANSLATIONS
// English text is authoritative. The Kinyarwanda (rw) and French (fr) strings below are
// DRAFT translations and need review by a native speaker before they are treated as official.

const OFFICE_PHOTO = "/images/nyakiliba-sector-office.jpg";
const OFFICE_ALT_EN =
  "Staff and community members standing in front of the Nyakiliba Sector office building.";

const CONTACT_EMAIL = "sanidavid914@gmail.com";
const CONTACT_PHONE_LOCAL = "0787474591";
const CONTACT_PHONE_INTL = "+250 787 474 591";
const CONTACT_ADDRESS = "Nyakiliba, Rubavu (Rwanda)";
const OFFICE_HOURS = "8:00-18:00";

const SOCIAL_INSTAGRAM = "https://www.instagram.com/sanidavid.dev/";
const SOCIAL_FACEBOOK = "";
const SOCIAL_X = "";

/** Today's date as YYYY-MM-DD (used for the news publication date and "last updated"). */
function today(): string {
  return new Date().toISOString().slice(0, 10);
}

/** The last Saturday of the current month, or of next month when it already passed. */
function nextLastSaturday(): Date {
  const now = new Date();
  for (let offset = 0; offset <= 2; offset += 1) {
    const year = now.getFullYear();
    const month = now.getMonth() + offset;
    const lastDay = new Date(Date.UTC(year, month + 1, 0));
    while (lastDay.getUTCDay() !== 6) {
      lastDay.setUTCDate(lastDay.getUTCDate() - 1);
    }
    if (lastDay.getTime() >= Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) {
      return lastDay;
    }
  }
  return new Date();
}

function isBlankOrPlaceholder(value: string): boolean {
  const trimmed = value.trim();
  return trimmed === "" || trimmed === "-" || trimmed.startsWith("[Placeholder");
}

/**
 * Creates the setting when missing. When it already exists, only replaces a blank or
 * placeholder value so that figures and links entered in the admin Settings page survive
 * a re-seed (the seed runs on every container start).
 */
async function upsertSetting(key: string, value: string): Promise<void> {
  const existing = await prisma.setting.findUnique({ where: { key } });
  if (!existing) {
    await prisma.setting.create({ data: { key, value } });
    return;
  }
  if (value !== "" && isBlankOrPlaceholder(existing.value)) {
    await prisma.setting.update({ where: { key }, data: { value } });
  }
}

async function main() {
  const settings: Record<string, string> = {
    "contact.email": CONTACT_EMAIL,
    "contact.phone": CONTACT_PHONE_LOCAL,
    "contact.phoneInternational": CONTACT_PHONE_INTL,
    "contact.address.en": CONTACT_ADDRESS,
    "contact.address.rw": CONTACT_ADDRESS,
    "contact.address.fr": CONTACT_ADDRESS,
    "contact.hours.en": OFFICE_HOURS,
    "contact.hours.rw": OFFICE_HOURS,
    "contact.hours.fr": OFFICE_HOURS,
    "contact.mapUrl": "",
    // Statistics stay empty until the official figures are entered in the admin settings.
    "stats.population": "",
    "stats.cells": "",
    "stats.villages": "",
    "social.instagram": SOCIAL_INSTAGRAM,
    "social.facebook": SOCIAL_FACEBOOK,
    "social.x": SOCIAL_X,
    "site.lastUpdated": today(),
  };

  for (const [key, value] of Object.entries(settings)) {
    await upsertSetting(key, value);
  }

  // Remove the earlier placeholder news item so only real content is published.
  await prisma.news.deleteMany({ where: { id: "seed-news-placeholder" } });

  const launchNews = {
    id: "seed-news-website-online",
    slug: "our-new-sector-website-is-online",
    titleEn: "Our new sector website is online",
    titleRw: "Urubuga rushya rw'umurenge ruri kumurongo",
    titleFr: "Notre nouveau site web du secteur est en ligne",
    excerptEn:
      "The Nyakiliba Sector website now offers news, events, services, and a way to contact the office and track requests.",
    excerptRw:
      "Urubuga rw'Umurenge wa Nyakiliba rutanga ubu amakuru, ibikorwa, serivisi, uburyo bwo kuvugana n'ibiro no gukurikirana ubusabe.",
    excerptFr:
      "Le site du secteur de Nyakiliba propose désormais les actualités, les événements, les services, ainsi qu'un moyen de contacter le bureau et de suivre les demandes.",
    bodyEn:
      "The Nyakiliba Sector website is now online.\n\nOn this website you can read news and upcoming events, find the services offered by the sector office, contact the office, and track a service request.",
    bodyRw:
      "Urubuga rw'Umurenge wa Nyakiliba ruri kumurongo.\n\nKuri uru rubuga ushobora gusoma amakuru n'ibikorwa biri imbere, kubona serivisi zitangwa n'ibiro by'umurenge, kuvugana n'ibiro, no gukurikirana ubusabe bwawe.",
    bodyFr:
      "Le site du secteur de Nyakiliba est désormais en ligne.\n\nSur ce site, vous pouvez lire les actualités et les prochains événements, consulter les services proposés par le bureau du secteur, contacter le bureau et suivre une demande de service.",
    categoryEn: "Announcement",
    categoryRw: "Itangazo",
    categoryFr: "Annonce",
    coverImage: OFFICE_PHOTO,
    coverAlt: OFFICE_ALT_EN,
    published: true,
    publishedAt: new Date(),
  };

  await prisma.news.upsert({
    where: { id: launchNews.id },
    update: {},
    create: launchNews,
  });

  // Remove the earlier placeholder event so only real content is published.
  await prisma.event.deleteMany({ where: { id: "seed-event-placeholder" } });

  const umugandaStart = nextLastSaturday();
  const umuganda = {
    id: "seed-event-umuganda",
    slug: "monthly-umuganda",
    titleEn: "Monthly Umuganda",
    titleRw: "Umuganda wa buri kwezi",
    titleFr: "Umuganda mensuel",
    descriptionEn:
      "Umuganda is held on the last Saturday of every month. It takes place in your own cell or village. Please confirm the details with the sector office or your village leader.",
    descriptionRw:
      "Umuganda uba ku wa gatandatu wa nyuma wa buri kwezi. Ubera mu kagari cyangwa umudugudu wawe. Nyamuneka emeza amakuru ku biro by'umurenge cyangwa ku muyobozi w'umudugudu wawe.",
    descriptionFr:
      "L'Umuganda a lieu le dernier samedi de chaque mois. Il se déroule dans votre propre cellule ou village. Veuillez confirmer les détails auprès du bureau du secteur ou du responsable de votre village.",
    locationEn: "In your own cell or village",
    locationRw: "Mu kagari cyangwa umudugudu wawe",
    locationFr: "Dans votre propre cellule ou village",
    startsAt: umugandaStart,
    published: true,
  };

  const existingUmuganda = await prisma.event.findUnique({ where: { id: umuganda.id } });
  if (!existingUmuganda) {
    await prisma.event.create({ data: umuganda });
  } else if (existingUmuganda.startsAt.getTime() < Date.now()) {
    // Keep the recurring date current without touching anything edited in the admin area.
    await prisma.event.update({ where: { id: umuganda.id }, data: { startsAt: umugandaStart } });
  }

  await prisma.galleryImage.upsert({
    where: { id: "seed-gallery-office" },
    update: {},
    create: {
      id: "seed-gallery-office",
      url: OFFICE_PHOTO,
      altEn: OFFICE_ALT_EN,
      altRw: "Abakozi n'abaturage bahagaze imbere y'inyubako y'ibiro by'Umurenge wa Nyakiliba.",
      altFr: "Personnel et habitants devant le bâtiment du bureau du secteur de Nyakiliba.",
      captionEn: "Nyakiliba Sector office and staff",
      captionRw: "Ibiro by'Umurenge wa Nyakiliba n'abakozi",
      captionFr: "Bureau du secteur de Nyakiliba et son personnel",
      sortOrder: 0,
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

  // DRAFT: the Kinyarwanda (rw) and French (fr) step text below needs native-speaker review.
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
      stepsEn: [
        "Visit or contact the sector office.",
        "Tell the officer which document you need.",
        "Bring your national ID and any supporting papers the officer asks for.",
        "Follow the officer's instructions to complete the request.",
        "Please confirm requirements with the sector office.",
      ].join("\n"),
      stepsRw: [
        "Sura ibiro by'umurenge cyangwa ubihamagare.",
        "Bwira umukozi icyangombwa ukeneye.",
        "Zana indangamuntu yawe n'izindi nyandiko umukozi yakubwiye kuzana.",
        "Kurikiza amabwiriza y'umukozi kugira ngo urangize ubusabe.",
        "Nyamuneka emeza ibisabwa ku biro by'umurenge.",
      ].join("\n"),
      stepsFr: [
        "Rendez-vous au bureau du secteur ou contactez-le.",
        "Indiquez à l'agent le document dont vous avez besoin.",
        "Apportez votre carte d'identité nationale et les pièces justificatives demandées par l'agent.",
        "Suivez les instructions de l'agent pour finaliser votre demande.",
        "Veuillez confirmer les conditions auprès du bureau du secteur.",
      ].join("\n"),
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
      stepsEn: [
        "Ask the sector office or your village leader about current programs.",
        "Register your interest.",
        "Attend the meeting or activity you are invited to.",
        "Please confirm requirements with the sector office.",
      ].join("\n"),
      stepsRw: [
        "Baza ibiro by'umurenge cyangwa umuyobozi w'umudugudu wawe ku bijyanye na gahunda zihari.",
        "Yandikishe ugaragaze ko ushishikajwe.",
        "Witabire inama cyangwa igikorwa watumiwe.",
        "Nyamuneka emeza ibisabwa ku biro by'umurenge.",
      ].join("\n"),
      stepsFr: [
        "Renseignez-vous auprès du bureau du secteur ou du responsable de votre village sur les programmes en cours.",
        "Manifestez votre intérêt.",
        "Participez à la réunion ou à l'activité à laquelle vous êtes invité.",
        "Veuillez confirmer les conditions auprès du bureau du secteur.",
      ].join("\n"),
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
      stepsEn: [
        "Contact the sector office to ask which registration or permit you need.",
        "Submit your application as instructed.",
        "Wait for the office's reply.",
        "Please confirm requirements with the sector office.",
      ].join("\n"),
      stepsRw: [
        "Hamagara ibiro by'umurenge ubaze uwo kwiyandikisha cyangwa uruhushya ukeneye.",
        "Tumiza ubusabe bwawe nk'uko babikubwiye.",
        "Tegereza igisubizo cy'ibiro.",
        "Nyamuneka emeza ibisabwa ku biro by'umurenge.",
      ].join("\n"),
      stepsFr: [
        "Contactez le bureau du secteur pour savoir quel enregistrement ou permis vous est nécessaire.",
        "Déposez votre demande selon les instructions reçues.",
        "Attendez la réponse du bureau.",
        "Veuillez confirmer les conditions auprès du bureau du secteur.",
      ].join("\n"),
      sortOrder: 2,
    },
  ];

  for (const service of services) {
    const existing = await prisma.service.findUnique({ where: { id: service.id } });
    if (!existing) {
      await prisma.service.create({ data: { ...service, published: true } });
    } else if (
      isBlankOrPlaceholder(existing.stepsEn) ||
      existing.stepsEn.includes("[Placeholder")
    ) {
      await prisma.service.update({
        where: { id: service.id },
        data: {
          stepsEn: service.stepsEn,
          stepsRw: service.stepsRw,
          stepsFr: service.stepsFr,
        },
      });
    }
  }

  // Emergency numbers are still missing: these rows stay as visible markers until the
  // official numbers are provided.
  const contacts = [
    {
      id: "seed-contact-emergency-1",
      labelEn: "Emergency contact 1",
      labelRw: "Nimero y'ihutirwa 1",
      labelFr: "Contact d'urgence 1",
      phone: "[Placeholder: emergency number]",
      category: ContactCategory.EMERGENCY,
      sortOrder: 0,
    },
    {
      id: "seed-contact-emergency-2",
      labelEn: "Emergency contact 2",
      labelRw: "Nimero y'ihutirwa 2",
      labelFr: "Contact d'urgence 2",
      phone: "[Placeholder: emergency number]",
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
  console.log("No admin account is created by the seed. Use `npm run create-admin` instead.");
  console.log("Placeholders marked with [Placeholder] must be replaced.");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
