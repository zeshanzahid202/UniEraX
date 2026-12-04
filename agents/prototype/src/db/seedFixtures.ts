/**
 * Seed approved fixture documents into knowledge_documents / knowledge_chunks.
 * Splits each fixture .md file into ~1,500-char chunks. Idempotent.
 * Run: npm run seed
 */
import { pool } from "./pool";
import { loadFixtureDocuments } from "../tools/localTools";

const CHUNK_SIZE = 1500;

async function main(): Promise<void> {
  const docs = loadFixtureDocuments();
  for (const doc of docs) {
    await pool.query(
      `INSERT INTO knowledge_documents (id, title, source, approved)
       VALUES ($1,$2,$3,TRUE)
       ON CONFLICT (id) DO UPDATE SET title=EXCLUDED.title, approved=TRUE`,
      [doc.id, doc.title, `fixture:documents:${doc.id}`],
    );
    await pool.query("DELETE FROM knowledge_chunks WHERE document_id=$1", [doc.id]);
    const chunks: string[] = [];
    for (let i = 0; i < doc.text.length; i += CHUNK_SIZE) {
      chunks.push(doc.text.slice(i, i + CHUNK_SIZE));
    }
    for (let i = 0; i < chunks.length; i++) {
      await pool.query(
        "INSERT INTO knowledge_chunks (id, document_id, chunk_index, text) VALUES ($1,$2,$3,$4)",
        [`${doc.id}-c${i}`, doc.id, i, chunks[i] as string],
      );
    }
    console.log(`[seed] ${doc.id}: ${chunks.length} chunk(s)`);
  }
  console.log("[seed] done.");
  await pool.end();
}

if (require.main === module) {
  main().catch((err: unknown) => {
    console.error("[seed] FAILED:", err instanceof Error ? err.message : err);
    process.exit(1);
  });
}
