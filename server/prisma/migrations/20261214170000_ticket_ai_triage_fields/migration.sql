-- AI triage metadata persisted on tickets (confidence score, categorization
-- reasoning and agent-facing draft reasoning) needed by the AI status contract.
ALTER TABLE "tickets"
  ADD COLUMN "ai_confidence" DOUBLE PRECISION,
  ADD COLUMN "ai_category_reasoning" TEXT,
  ADD COLUMN "ai_draft_reasoning" TEXT;
