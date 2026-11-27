-- Réponse de Lyze à une demande pas encore vue par le propriétaire (pastille « Demandes »)
ALTER TABLE "OwnerRequest" ADD COLUMN "replySeen" BOOLEAN NOT NULL DEFAULT true;
