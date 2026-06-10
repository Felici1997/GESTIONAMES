-- CreateTable
CREATE TABLE "ParcoursAction" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "memberId" TEXT NOT NULL,
    "stepKey" TEXT NOT NULL,
    "completed" BOOLEAN NOT NULL DEFAULT false,
    "date" DATETIME,
    "notes" TEXT,
    CONSTRAINT "ParcoursAction_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "Member" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "ParcoursAction_memberId_stepKey_key" ON "ParcoursAction"("memberId", "stepKey");
