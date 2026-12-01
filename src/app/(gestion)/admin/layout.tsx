import Link from "next/link";
import { NavLink } from "@/components/NavLink";
import { Sidebar } from "@/components/Sidebar";
import { IconUsers } from "@/components/icons";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { LangueProvider } from "@/components/Langue";
import { Confirmations } from "@/components/Envoye";
import { deviseCourante } from "@/lib/langue-serveur";

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  await requireAdmin();
  // Menu déroulant des clients (demande 2026-11-18) : un clic ouvre la vue client, avec le titre et les rubriques de son espace
  const clients = await db.user.findMany({
    where: { role: "OWNER" },
    orderBy: [{ lastName: "asc" }, { firstName: "asc" }],
    select: { id: true, firstName: true, lastName: true, passwordChangedAt: true },
  });

  const enCours = { status: { in: ["NOUVELLE" as const, "EN_COURS" as const] } };
  const [resasAValider, blocages, demandes, messages, reponses, docsNonVus] = await Promise.all([
    db.booking.count({ where: { pending: true } }),
    // demandes de blocage de dates : dans « À valider » (demande 2026-11-25), pas dans « Demandes »
    db.ownerRequest.count({ where: { ...enCours, type: "USAGE_PERSO" } }),
    db.ownerRequest.count({ where: { ...enCours, type: { not: "USAGE_PERSO" } } }),
    db.siteMessage.count({ where: { handled: false } }),
    // réponses des propriétaires non lues : signalées sur le client (onglet « Réponses » retiré le 2026-11-25)
    db.noticeReply.findMany({ where: { fromAdmin: false, readAt: null }, select: { notice: { select: { ownerId: true } } } }),
    // documents envoyés par les propriétaires pas encore ouverts, par client
    db.document.groupBy({ by: ["ownerId"], where: { byAdmin: false, seenAt: null }, _count: true }),
  ]);
  const aValider = resasAValider + blocages;
  // pastille du client = documents reçus non ouverts + réponses non lues
  const aVoirParClient = new Map(docsNonVus.map((d) => [d.ownerId, d._count]));
  for (const r of reponses) aVoirParClient.set(r.notice.ownerId, (aVoirParClient.get(r.notice.ownerId) ?? 0) + 1);
  const docs = docsNonVus.reduce((s, d) => s + d._count, 0);
  // Pastille rouge avec le nombre à traiter (demande 2026-11-21 : notification visible dans l'onglet)
  const ONGLETS: [string, string, number][] = [
    ["ca", "Chiffre d’affaires", 0],
    ["valider", "À valider", aValider],
    ["demandes", "Demandes", demandes],
    ["messages", "Messages du site", messages],
    ["documents", "Documents reçus", docs],
    ["archives", "Archives", 0],
    ["nouveau", "Nouveau client", 0],
    ["clients", "Liste des clients", 0],
    ["compte", "Mon compte", 0],
  ];
  // Mot de passe changé par le client depuis moins de 7 jours : signalé sous son nom
  const recent = Date.now() - 7 * 24 * 3600 * 1000;

  const { devise, tauxEur } = await deviseCourante();
  return (
    <LangueProvider langue="fr" devise={devise} tauxEur={tauxEur}>
    <div className="shell">
      <Confirmations />
      <Sidebar home="/admin">
        <NavLink href="/admin" exact icon={<IconUsers />}>
          Tableau de bord
        </NavLink>
        {ONGLETS.map(([cle, libelle, n]) => (
          <NavLink key={cle} href={`/admin?vue=${cle}`} icon={null}>
            {libelle}
            {n > 0 && (
              <span className="nav-pastille" aria-label={`${n} à traiter`}>
                {n}
              </span>
            )}
          </NavLink>
        ))}
        <details className="nav-clients" open>
          <summary>Clients ({clients.length})</summary>
          <ul>
            {clients.map((c) => (
              <li key={c.id}>
                <Link href={`/admin/clients/${c.id}`}>
                  {c.firstName} {c.lastName}
                  {aVoirParClient.get(c.id) && (
                    <span className="nav-pastille" aria-label={`${aVoirParClient.get(c.id)} nouveauté(s) : documents reçus, réponses`}>
                      {aVoirParClient.get(c.id)}
                    </span>
                  )}
                  {c.passwordChangedAt && c.passwordChangedAt.getTime() > recent && (
                    <span className="nav-mdp">mot de passe changé</span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </details>
      </Sidebar>
      <main className="content">{children}</main>
    </div>
    </LangueProvider>
  );
}
