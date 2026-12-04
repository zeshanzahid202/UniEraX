/**
 * GENERATED — do not edit by hand. See scripts/generate-agents.ts.
 * Aggregates the per-department generated specs (648 agents; the two
 * hand-written pilot specialists live in pilotPrompts.ts / registry.ts,
 * and the Master is a concrete -001 identity), the deterministic
 * task-type routing table (24 types) and the hierarchy delegation
 * allowlist (Master -> heads -> leads -> specialists).
 */
import { AI_SPECS } from "./ai";
import { AUT_SPECS } from "./aut";
import { BOP_SPECS } from "./bop";
import { BRS_SPECS } from "./brs";
import { COM_SPECS } from "./com";
import { CRE_SPECS } from "./cre";
import { DAT_SPECS } from "./dat";
import { DES_SPECS } from "./des";
import { EDU_SPECS } from "./edu";
import { ENG_SPECS } from "./eng";
import { FIN_SPECS } from "./fin";
import { INF_SPECS } from "./inf";
import { LEG_SPECS } from "./leg";
import { MKT_SPECS } from "./mkt";
import { OPS_SPECS } from "./ops";
import { PPL_SPECS } from "./ppl";
import { PRO_SPECS } from "./pro";
import { QA_SPECS } from "./qa";
import { QSF_SPECS } from "./qsf";
import { RND_SPECS } from "./rnd";
import { SAL_SPECS } from "./sal";
import { SEC_SPECS } from "./sec";
import { SEO_SPECS } from "./seo";
import { WCP_SPECS } from "./wcp";
import { WDS_SPECS } from "./wds";
import { WQA_SPECS } from "./wqa";
import type { GeneratedAgentSpec } from "../generatedSpec";

export const GENERATED_AGENTS: Record<string, GeneratedAgentSpec> = {
  ...AI_SPECS,
  ...AUT_SPECS,
  ...BOP_SPECS,
  ...BRS_SPECS,
  ...COM_SPECS,
  ...CRE_SPECS,
  ...DAT_SPECS,
  ...DES_SPECS,
  ...EDU_SPECS,
  ...ENG_SPECS,
  ...FIN_SPECS,
  ...INF_SPECS,
  ...LEG_SPECS,
  ...MKT_SPECS,
  ...OPS_SPECS,
  ...PPL_SPECS,
  ...PRO_SPECS,
  ...QA_SPECS,
  ...QSF_SPECS,
  ...RND_SPECS,
  ...SAL_SPECS,
  ...SEC_SPECS,
  ...SEO_SPECS,
  ...WCP_SPECS,
  ...WDS_SPECS,
  ...WQA_SPECS,
};

/** Agents covered by generation (648). The other 2 registry agents are hand-written pilots. */
export const GENERATED_AGENT_COUNT = Object.keys(GENERATED_AGENTS).length;

/** Deterministic task-type routing table (24 types). */
export const TASK_TYPE_ROUTES: Record<string, string> = {
  "research": "AIX-RND-S01",
  "lead_finder": "AIX-SAL-S01",
  "knowledge_organise": "AIX-PPL-S16",
  "website_audit": "AIX-ENG-S02",
  "code_frontend": "AIX-ENG-S01",
  "code_backend": "AIX-ENG-S06",
  "ai_model": "AIX-AI-S01",
  "automation": "AIX-AUT-S06",
  "infra_ops": "AIX-INF-S15",
  "security_review": "AIX-SEC-S10",
  "crypto_research": "AIX-QSF-S01",
  "data_analysis": "AIX-DAT-S07",
  "product_plan": "AIX-PRO-S04",
  "design_ui": "AIX-DES-S06",
  "marketing_content": "AIX-MKT-S04",
  "sales_outreach": "AIX-SAL-S06",
  "ops_strategy": "AIX-OPS-S01",
  "finance_report": "AIX-FIN-S16",
  "legal_review": "AIX-LEG-S01",
  "learning_content": "AIX-EDU-S11",
  "creator_content": "AIX-CRE-S07",
  "marketplace_listing": "AIX-COM-S01",
  "qa_test": "AIX-QA-S04",
  "support_reply": "AIX-PPL-S11"
};

export const TASK_TYPES: string[] = [
  "ai_model",
  "automation",
  "code_backend",
  "code_frontend",
  "creator_content",
  "crypto_research",
  "data_analysis",
  "design_ui",
  "finance_report",
  "infra_ops",
  "knowledge_organise",
  "lead_finder",
  "learning_content",
  "legal_review",
  "marketing_content",
  "marketplace_listing",
  "ops_strategy",
  "product_plan",
  "qa_test",
  "research",
  "sales_outreach",
  "security_review",
  "support_reply",
  "website_audit"
];

/** Hierarchy delegation allowlist, derived from reports_to. */
export const DELEGATION_ALLOWLIST: Record<string, string[]> = {
  "AIX-MASTER-001": [
    "AIX-AI-H01",
    "AIX-AUT-H01",
    "AIX-BOP-H01",
    "AIX-BRS-H01",
    "AIX-COM-H01",
    "AIX-CRE-H01",
    "AIX-DAT-H01",
    "AIX-DES-H01",
    "AIX-EDU-H01",
    "AIX-ENG-H01",
    "AIX-FIN-H01",
    "AIX-INF-H01",
    "AIX-LEG-H01",
    "AIX-MKT-H01",
    "AIX-OPS-H01",
    "AIX-PPL-H01",
    "AIX-PRO-H01",
    "AIX-QA-H01",
    "AIX-QSF-H01",
    "AIX-RND-H01",
    "AIX-SAL-H01",
    "AIX-SEC-H01",
    "AIX-SEO-H01",
    "AIX-WCP-H01",
    "AIX-WDS-H01",
    "AIX-WQA-H01"
  ],
  "AIX-ENG-H01": [
    "AIX-ENG-L01",
    "AIX-ENG-L02",
    "AIX-ENG-L03",
    "AIX-ENG-L04"
  ],
  "AIX-ENG-L01": [
    "AIX-ENG-S01",
    "AIX-ENG-S02",
    "AIX-ENG-S03",
    "AIX-ENG-S04",
    "AIX-ENG-S05"
  ],
  "AIX-ENG-S01": [],
  "AIX-ENG-S02": [],
  "AIX-ENG-S03": [],
  "AIX-ENG-S04": [],
  "AIX-ENG-S05": [],
  "AIX-ENG-L02": [
    "AIX-ENG-S06",
    "AIX-ENG-S07",
    "AIX-ENG-S08",
    "AIX-ENG-S09",
    "AIX-ENG-S10"
  ],
  "AIX-ENG-S06": [],
  "AIX-ENG-S07": [],
  "AIX-ENG-S08": [],
  "AIX-ENG-S09": [],
  "AIX-ENG-S10": [],
  "AIX-ENG-L03": [
    "AIX-ENG-S11",
    "AIX-ENG-S12",
    "AIX-ENG-S13",
    "AIX-ENG-S14",
    "AIX-ENG-S15"
  ],
  "AIX-ENG-S11": [],
  "AIX-ENG-S12": [],
  "AIX-ENG-S13": [],
  "AIX-ENG-S14": [],
  "AIX-ENG-S15": [],
  "AIX-ENG-L04": [
    "AIX-ENG-S16",
    "AIX-ENG-S17",
    "AIX-ENG-S18",
    "AIX-ENG-S19",
    "AIX-ENG-S20"
  ],
  "AIX-ENG-S16": [],
  "AIX-ENG-S17": [],
  "AIX-ENG-S18": [],
  "AIX-ENG-S19": [],
  "AIX-ENG-S20": [],
  "AIX-AI-H01": [
    "AIX-AI-L01",
    "AIX-AI-L02",
    "AIX-AI-L03",
    "AIX-AI-L04"
  ],
  "AIX-AI-L01": [
    "AIX-AI-S01",
    "AIX-AI-S02",
    "AIX-AI-S03",
    "AIX-AI-S04",
    "AIX-AI-S05"
  ],
  "AIX-AI-S01": [],
  "AIX-AI-S02": [],
  "AIX-AI-S03": [],
  "AIX-AI-S04": [],
  "AIX-AI-S05": [],
  "AIX-AI-L02": [
    "AIX-AI-S06",
    "AIX-AI-S07",
    "AIX-AI-S08",
    "AIX-AI-S09",
    "AIX-AI-S10"
  ],
  "AIX-AI-S06": [],
  "AIX-AI-S07": [],
  "AIX-AI-S08": [],
  "AIX-AI-S09": [],
  "AIX-AI-S10": [],
  "AIX-AI-L03": [
    "AIX-AI-S11",
    "AIX-AI-S12",
    "AIX-AI-S13",
    "AIX-AI-S14",
    "AIX-AI-S15"
  ],
  "AIX-AI-S11": [],
  "AIX-AI-S12": [],
  "AIX-AI-S13": [],
  "AIX-AI-S14": [],
  "AIX-AI-S15": [],
  "AIX-AI-L04": [
    "AIX-AI-S16",
    "AIX-AI-S17",
    "AIX-AI-S18",
    "AIX-AI-S19",
    "AIX-AI-S20"
  ],
  "AIX-AI-S16": [],
  "AIX-AI-S17": [],
  "AIX-AI-S18": [],
  "AIX-AI-S19": [],
  "AIX-AI-S20": [],
  "AIX-AUT-H01": [
    "AIX-AUT-L01",
    "AIX-AUT-L02",
    "AIX-AUT-L03",
    "AIX-AUT-L04"
  ],
  "AIX-AUT-L01": [
    "AIX-AUT-S01",
    "AIX-AUT-S02",
    "AIX-AUT-S03",
    "AIX-AUT-S04",
    "AIX-AUT-S05"
  ],
  "AIX-AUT-S01": [],
  "AIX-AUT-S02": [],
  "AIX-AUT-S03": [],
  "AIX-AUT-S04": [],
  "AIX-AUT-S05": [],
  "AIX-AUT-L02": [
    "AIX-AUT-S06",
    "AIX-AUT-S07",
    "AIX-AUT-S08",
    "AIX-AUT-S09",
    "AIX-AUT-S10"
  ],
  "AIX-AUT-S06": [],
  "AIX-AUT-S07": [],
  "AIX-AUT-S08": [],
  "AIX-AUT-S09": [],
  "AIX-AUT-S10": [],
  "AIX-AUT-L03": [
    "AIX-AUT-S11",
    "AIX-AUT-S12",
    "AIX-AUT-S13",
    "AIX-AUT-S14",
    "AIX-AUT-S15"
  ],
  "AIX-AUT-S11": [],
  "AIX-AUT-S12": [],
  "AIX-AUT-S13": [],
  "AIX-AUT-S14": [],
  "AIX-AUT-S15": [],
  "AIX-AUT-L04": [
    "AIX-AUT-S16",
    "AIX-AUT-S17",
    "AIX-AUT-S18",
    "AIX-AUT-S19",
    "AIX-AUT-S20"
  ],
  "AIX-AUT-S16": [],
  "AIX-AUT-S17": [],
  "AIX-AUT-S18": [],
  "AIX-AUT-S19": [],
  "AIX-AUT-S20": [],
  "AIX-INF-H01": [
    "AIX-INF-L01",
    "AIX-INF-L02",
    "AIX-INF-L03",
    "AIX-INF-L04"
  ],
  "AIX-INF-L01": [
    "AIX-INF-S01",
    "AIX-INF-S02",
    "AIX-INF-S03",
    "AIX-INF-S04",
    "AIX-INF-S05"
  ],
  "AIX-INF-S01": [],
  "AIX-INF-S02": [],
  "AIX-INF-S03": [],
  "AIX-INF-S04": [],
  "AIX-INF-S05": [],
  "AIX-INF-L02": [
    "AIX-INF-S06",
    "AIX-INF-S07",
    "AIX-INF-S08",
    "AIX-INF-S09",
    "AIX-INF-S10"
  ],
  "AIX-INF-S06": [],
  "AIX-INF-S07": [],
  "AIX-INF-S08": [],
  "AIX-INF-S09": [],
  "AIX-INF-S10": [],
  "AIX-INF-L03": [
    "AIX-INF-S11",
    "AIX-INF-S12",
    "AIX-INF-S13",
    "AIX-INF-S14",
    "AIX-INF-S15"
  ],
  "AIX-INF-S11": [],
  "AIX-INF-S12": [],
  "AIX-INF-S13": [],
  "AIX-INF-S14": [],
  "AIX-INF-S15": [],
  "AIX-INF-L04": [
    "AIX-INF-S16",
    "AIX-INF-S17",
    "AIX-INF-S18",
    "AIX-INF-S19",
    "AIX-INF-S20"
  ],
  "AIX-INF-S16": [],
  "AIX-INF-S17": [],
  "AIX-INF-S18": [],
  "AIX-INF-S19": [],
  "AIX-INF-S20": [],
  "AIX-SEC-H01": [
    "AIX-SEC-L01",
    "AIX-SEC-L02",
    "AIX-SEC-L03",
    "AIX-SEC-L04"
  ],
  "AIX-SEC-L01": [
    "AIX-SEC-S01",
    "AIX-SEC-S02",
    "AIX-SEC-S03",
    "AIX-SEC-S04",
    "AIX-SEC-S05"
  ],
  "AIX-SEC-S01": [],
  "AIX-SEC-S02": [],
  "AIX-SEC-S03": [],
  "AIX-SEC-S04": [],
  "AIX-SEC-S05": [],
  "AIX-SEC-L02": [
    "AIX-SEC-S06",
    "AIX-SEC-S07",
    "AIX-SEC-S08",
    "AIX-SEC-S09",
    "AIX-SEC-S10"
  ],
  "AIX-SEC-S06": [],
  "AIX-SEC-S07": [],
  "AIX-SEC-S08": [],
  "AIX-SEC-S09": [],
  "AIX-SEC-S10": [],
  "AIX-SEC-L03": [
    "AIX-SEC-S11",
    "AIX-SEC-S12",
    "AIX-SEC-S13",
    "AIX-SEC-S14",
    "AIX-SEC-S15"
  ],
  "AIX-SEC-S11": [],
  "AIX-SEC-S12": [],
  "AIX-SEC-S13": [],
  "AIX-SEC-S14": [],
  "AIX-SEC-S15": [],
  "AIX-SEC-L04": [
    "AIX-SEC-S16",
    "AIX-SEC-S17",
    "AIX-SEC-S18",
    "AIX-SEC-S19",
    "AIX-SEC-S20"
  ],
  "AIX-SEC-S16": [],
  "AIX-SEC-S17": [],
  "AIX-SEC-S18": [],
  "AIX-SEC-S19": [],
  "AIX-SEC-S20": [],
  "AIX-QSF-H01": [
    "AIX-QSF-L01",
    "AIX-QSF-L02",
    "AIX-QSF-L03",
    "AIX-QSF-L04"
  ],
  "AIX-QSF-L01": [
    "AIX-QSF-S01",
    "AIX-QSF-S02",
    "AIX-QSF-S03",
    "AIX-QSF-S04",
    "AIX-QSF-S05"
  ],
  "AIX-QSF-S01": [],
  "AIX-QSF-S02": [],
  "AIX-QSF-S03": [],
  "AIX-QSF-S04": [],
  "AIX-QSF-S05": [],
  "AIX-QSF-L02": [
    "AIX-QSF-S06",
    "AIX-QSF-S07",
    "AIX-QSF-S08",
    "AIX-QSF-S09",
    "AIX-QSF-S10"
  ],
  "AIX-QSF-S06": [],
  "AIX-QSF-S07": [],
  "AIX-QSF-S08": [],
  "AIX-QSF-S09": [],
  "AIX-QSF-S10": [],
  "AIX-QSF-L03": [
    "AIX-QSF-S11",
    "AIX-QSF-S12",
    "AIX-QSF-S13",
    "AIX-QSF-S14",
    "AIX-QSF-S15"
  ],
  "AIX-QSF-S11": [],
  "AIX-QSF-S12": [],
  "AIX-QSF-S13": [],
  "AIX-QSF-S14": [],
  "AIX-QSF-S15": [],
  "AIX-QSF-L04": [
    "AIX-QSF-S16",
    "AIX-QSF-S17",
    "AIX-QSF-S18",
    "AIX-QSF-S19",
    "AIX-QSF-S20"
  ],
  "AIX-QSF-S16": [],
  "AIX-QSF-S17": [],
  "AIX-QSF-S18": [],
  "AIX-QSF-S19": [],
  "AIX-QSF-S20": [],
  "AIX-DAT-H01": [
    "AIX-DAT-L01",
    "AIX-DAT-L02",
    "AIX-DAT-L03",
    "AIX-DAT-L04"
  ],
  "AIX-DAT-L01": [
    "AIX-DAT-S01",
    "AIX-DAT-S02",
    "AIX-DAT-S03",
    "AIX-DAT-S04",
    "AIX-DAT-S05"
  ],
  "AIX-DAT-S01": [],
  "AIX-DAT-S02": [],
  "AIX-DAT-S03": [],
  "AIX-DAT-S04": [],
  "AIX-DAT-S05": [],
  "AIX-DAT-L02": [
    "AIX-DAT-S06",
    "AIX-DAT-S07",
    "AIX-DAT-S08",
    "AIX-DAT-S09",
    "AIX-DAT-S10"
  ],
  "AIX-DAT-S06": [],
  "AIX-DAT-S07": [],
  "AIX-DAT-S08": [],
  "AIX-DAT-S09": [],
  "AIX-DAT-S10": [],
  "AIX-DAT-L03": [
    "AIX-DAT-S11",
    "AIX-DAT-S12",
    "AIX-DAT-S13",
    "AIX-DAT-S14",
    "AIX-DAT-S15"
  ],
  "AIX-DAT-S11": [],
  "AIX-DAT-S12": [],
  "AIX-DAT-S13": [],
  "AIX-DAT-S14": [],
  "AIX-DAT-S15": [],
  "AIX-DAT-L04": [
    "AIX-DAT-S16",
    "AIX-DAT-S17",
    "AIX-DAT-S18",
    "AIX-DAT-S19",
    "AIX-DAT-S20"
  ],
  "AIX-DAT-S16": [],
  "AIX-DAT-S17": [],
  "AIX-DAT-S18": [],
  "AIX-DAT-S19": [],
  "AIX-DAT-S20": [],
  "AIX-PRO-H01": [
    "AIX-PRO-L01",
    "AIX-PRO-L02",
    "AIX-PRO-L03",
    "AIX-PRO-L04"
  ],
  "AIX-PRO-L01": [
    "AIX-PRO-S01",
    "AIX-PRO-S02",
    "AIX-PRO-S03",
    "AIX-PRO-S04",
    "AIX-PRO-S05"
  ],
  "AIX-PRO-S01": [],
  "AIX-PRO-S02": [],
  "AIX-PRO-S03": [],
  "AIX-PRO-S04": [],
  "AIX-PRO-S05": [],
  "AIX-PRO-L02": [
    "AIX-PRO-S06",
    "AIX-PRO-S07",
    "AIX-PRO-S08",
    "AIX-PRO-S09",
    "AIX-PRO-S10"
  ],
  "AIX-PRO-S06": [],
  "AIX-PRO-S07": [],
  "AIX-PRO-S08": [],
  "AIX-PRO-S09": [],
  "AIX-PRO-S10": [],
  "AIX-PRO-L03": [
    "AIX-PRO-S11",
    "AIX-PRO-S12",
    "AIX-PRO-S13",
    "AIX-PRO-S14",
    "AIX-PRO-S15"
  ],
  "AIX-PRO-S11": [],
  "AIX-PRO-S12": [],
  "AIX-PRO-S13": [],
  "AIX-PRO-S14": [],
  "AIX-PRO-S15": [],
  "AIX-PRO-L04": [
    "AIX-PRO-S16",
    "AIX-PRO-S17",
    "AIX-PRO-S18",
    "AIX-PRO-S19",
    "AIX-PRO-S20"
  ],
  "AIX-PRO-S16": [],
  "AIX-PRO-S17": [],
  "AIX-PRO-S18": [],
  "AIX-PRO-S19": [],
  "AIX-PRO-S20": [],
  "AIX-DES-H01": [
    "AIX-DES-L01",
    "AIX-DES-L02",
    "AIX-DES-L03",
    "AIX-DES-L04"
  ],
  "AIX-DES-L01": [
    "AIX-DES-S01",
    "AIX-DES-S02",
    "AIX-DES-S03",
    "AIX-DES-S04",
    "AIX-DES-S05"
  ],
  "AIX-DES-S01": [],
  "AIX-DES-S02": [],
  "AIX-DES-S03": [],
  "AIX-DES-S04": [],
  "AIX-DES-S05": [],
  "AIX-DES-L02": [
    "AIX-DES-S06",
    "AIX-DES-S07",
    "AIX-DES-S08",
    "AIX-DES-S09",
    "AIX-DES-S10"
  ],
  "AIX-DES-S06": [],
  "AIX-DES-S07": [],
  "AIX-DES-S08": [],
  "AIX-DES-S09": [],
  "AIX-DES-S10": [],
  "AIX-DES-L03": [
    "AIX-DES-S11",
    "AIX-DES-S12",
    "AIX-DES-S13",
    "AIX-DES-S14",
    "AIX-DES-S15"
  ],
  "AIX-DES-S11": [],
  "AIX-DES-S12": [],
  "AIX-DES-S13": [],
  "AIX-DES-S14": [],
  "AIX-DES-S15": [],
  "AIX-DES-L04": [
    "AIX-DES-S16",
    "AIX-DES-S17",
    "AIX-DES-S18",
    "AIX-DES-S19",
    "AIX-DES-S20"
  ],
  "AIX-DES-S16": [],
  "AIX-DES-S17": [],
  "AIX-DES-S18": [],
  "AIX-DES-S19": [],
  "AIX-DES-S20": [],
  "AIX-MKT-H01": [
    "AIX-MKT-L01",
    "AIX-MKT-L02",
    "AIX-MKT-L03",
    "AIX-MKT-L04"
  ],
  "AIX-MKT-L01": [
    "AIX-MKT-S01",
    "AIX-MKT-S02",
    "AIX-MKT-S03",
    "AIX-MKT-S04",
    "AIX-MKT-S05"
  ],
  "AIX-MKT-S01": [],
  "AIX-MKT-S02": [],
  "AIX-MKT-S03": [],
  "AIX-MKT-S04": [],
  "AIX-MKT-S05": [],
  "AIX-MKT-L02": [
    "AIX-MKT-S06",
    "AIX-MKT-S07",
    "AIX-MKT-S08",
    "AIX-MKT-S09",
    "AIX-MKT-S10"
  ],
  "AIX-MKT-S06": [],
  "AIX-MKT-S07": [],
  "AIX-MKT-S08": [],
  "AIX-MKT-S09": [],
  "AIX-MKT-S10": [],
  "AIX-MKT-L03": [
    "AIX-MKT-S11",
    "AIX-MKT-S12",
    "AIX-MKT-S13",
    "AIX-MKT-S14",
    "AIX-MKT-S15"
  ],
  "AIX-MKT-S11": [],
  "AIX-MKT-S12": [],
  "AIX-MKT-S13": [],
  "AIX-MKT-S14": [],
  "AIX-MKT-S15": [],
  "AIX-MKT-L04": [
    "AIX-MKT-S16",
    "AIX-MKT-S17",
    "AIX-MKT-S18",
    "AIX-MKT-S19",
    "AIX-MKT-S20"
  ],
  "AIX-MKT-S16": [],
  "AIX-MKT-S17": [],
  "AIX-MKT-S18": [],
  "AIX-MKT-S19": [],
  "AIX-MKT-S20": [],
  "AIX-SAL-H01": [
    "AIX-SAL-L01",
    "AIX-SAL-L02",
    "AIX-SAL-L03",
    "AIX-SAL-L04"
  ],
  "AIX-SAL-L01": [
    "AIX-SAL-S01",
    "AIX-SAL-S02",
    "AIX-SAL-S03",
    "AIX-SAL-S04",
    "AIX-SAL-S05"
  ],
  "AIX-SAL-S01": [],
  "AIX-SAL-S02": [],
  "AIX-SAL-S03": [],
  "AIX-SAL-S04": [],
  "AIX-SAL-S05": [],
  "AIX-SAL-L02": [
    "AIX-SAL-S06",
    "AIX-SAL-S07",
    "AIX-SAL-S08",
    "AIX-SAL-S09",
    "AIX-SAL-S10"
  ],
  "AIX-SAL-S06": [],
  "AIX-SAL-S07": [],
  "AIX-SAL-S08": [],
  "AIX-SAL-S09": [],
  "AIX-SAL-S10": [],
  "AIX-SAL-L03": [
    "AIX-SAL-S11",
    "AIX-SAL-S12",
    "AIX-SAL-S13",
    "AIX-SAL-S14",
    "AIX-SAL-S15"
  ],
  "AIX-SAL-S11": [],
  "AIX-SAL-S12": [],
  "AIX-SAL-S13": [],
  "AIX-SAL-S14": [],
  "AIX-SAL-S15": [],
  "AIX-SAL-L04": [
    "AIX-SAL-S16",
    "AIX-SAL-S17",
    "AIX-SAL-S18",
    "AIX-SAL-S19",
    "AIX-SAL-S20"
  ],
  "AIX-SAL-S16": [],
  "AIX-SAL-S17": [],
  "AIX-SAL-S18": [],
  "AIX-SAL-S19": [],
  "AIX-SAL-S20": [],
  "AIX-OPS-H01": [
    "AIX-OPS-L01",
    "AIX-OPS-L02",
    "AIX-OPS-L03",
    "AIX-OPS-L04"
  ],
  "AIX-OPS-L01": [
    "AIX-OPS-S01",
    "AIX-OPS-S02",
    "AIX-OPS-S03",
    "AIX-OPS-S04",
    "AIX-OPS-S05"
  ],
  "AIX-OPS-S01": [],
  "AIX-OPS-S02": [],
  "AIX-OPS-S03": [],
  "AIX-OPS-S04": [],
  "AIX-OPS-S05": [],
  "AIX-OPS-L02": [
    "AIX-OPS-S06",
    "AIX-OPS-S07",
    "AIX-OPS-S08",
    "AIX-OPS-S09",
    "AIX-OPS-S10"
  ],
  "AIX-OPS-S06": [],
  "AIX-OPS-S07": [],
  "AIX-OPS-S08": [],
  "AIX-OPS-S09": [],
  "AIX-OPS-S10": [],
  "AIX-OPS-L03": [
    "AIX-OPS-S11",
    "AIX-OPS-S12",
    "AIX-OPS-S13",
    "AIX-OPS-S14",
    "AIX-OPS-S15"
  ],
  "AIX-OPS-S11": [],
  "AIX-OPS-S12": [],
  "AIX-OPS-S13": [],
  "AIX-OPS-S14": [],
  "AIX-OPS-S15": [],
  "AIX-OPS-L04": [
    "AIX-OPS-S16",
    "AIX-OPS-S17",
    "AIX-OPS-S18",
    "AIX-OPS-S19",
    "AIX-OPS-S20"
  ],
  "AIX-OPS-S16": [],
  "AIX-OPS-S17": [],
  "AIX-OPS-S18": [],
  "AIX-OPS-S19": [],
  "AIX-OPS-S20": [],
  "AIX-FIN-H01": [
    "AIX-FIN-L01",
    "AIX-FIN-L02",
    "AIX-FIN-L03",
    "AIX-FIN-L04"
  ],
  "AIX-FIN-L01": [
    "AIX-FIN-S01",
    "AIX-FIN-S02",
    "AIX-FIN-S03",
    "AIX-FIN-S04",
    "AIX-FIN-S05"
  ],
  "AIX-FIN-S01": [],
  "AIX-FIN-S02": [],
  "AIX-FIN-S03": [],
  "AIX-FIN-S04": [],
  "AIX-FIN-S05": [],
  "AIX-FIN-L02": [
    "AIX-FIN-S06",
    "AIX-FIN-S07",
    "AIX-FIN-S08",
    "AIX-FIN-S09",
    "AIX-FIN-S10"
  ],
  "AIX-FIN-S06": [],
  "AIX-FIN-S07": [],
  "AIX-FIN-S08": [],
  "AIX-FIN-S09": [],
  "AIX-FIN-S10": [],
  "AIX-FIN-L03": [
    "AIX-FIN-S11",
    "AIX-FIN-S12",
    "AIX-FIN-S13",
    "AIX-FIN-S14",
    "AIX-FIN-S15"
  ],
  "AIX-FIN-S11": [],
  "AIX-FIN-S12": [],
  "AIX-FIN-S13": [],
  "AIX-FIN-S14": [],
  "AIX-FIN-S15": [],
  "AIX-FIN-L04": [
    "AIX-FIN-S16",
    "AIX-FIN-S17",
    "AIX-FIN-S18",
    "AIX-FIN-S19",
    "AIX-FIN-S20"
  ],
  "AIX-FIN-S16": [],
  "AIX-FIN-S17": [],
  "AIX-FIN-S18": [],
  "AIX-FIN-S19": [],
  "AIX-FIN-S20": [],
  "AIX-LEG-H01": [
    "AIX-LEG-L01",
    "AIX-LEG-L02",
    "AIX-LEG-L03",
    "AIX-LEG-L04"
  ],
  "AIX-LEG-L01": [
    "AIX-LEG-S01",
    "AIX-LEG-S02",
    "AIX-LEG-S03",
    "AIX-LEG-S04",
    "AIX-LEG-S05"
  ],
  "AIX-LEG-S01": [],
  "AIX-LEG-S02": [],
  "AIX-LEG-S03": [],
  "AIX-LEG-S04": [],
  "AIX-LEG-S05": [],
  "AIX-LEG-L02": [
    "AIX-LEG-S06",
    "AIX-LEG-S07",
    "AIX-LEG-S08",
    "AIX-LEG-S09",
    "AIX-LEG-S10"
  ],
  "AIX-LEG-S06": [],
  "AIX-LEG-S07": [],
  "AIX-LEG-S08": [],
  "AIX-LEG-S09": [],
  "AIX-LEG-S10": [],
  "AIX-LEG-L03": [
    "AIX-LEG-S11",
    "AIX-LEG-S12",
    "AIX-LEG-S13",
    "AIX-LEG-S14",
    "AIX-LEG-S15"
  ],
  "AIX-LEG-S11": [],
  "AIX-LEG-S12": [],
  "AIX-LEG-S13": [],
  "AIX-LEG-S14": [],
  "AIX-LEG-S15": [],
  "AIX-LEG-L04": [
    "AIX-LEG-S16",
    "AIX-LEG-S17",
    "AIX-LEG-S18",
    "AIX-LEG-S19",
    "AIX-LEG-S20"
  ],
  "AIX-LEG-S16": [],
  "AIX-LEG-S17": [],
  "AIX-LEG-S18": [],
  "AIX-LEG-S19": [],
  "AIX-LEG-S20": [],
  "AIX-RND-H01": [
    "AIX-RND-L01",
    "AIX-RND-L02",
    "AIX-RND-L03",
    "AIX-RND-L04"
  ],
  "AIX-RND-L01": [
    "AIX-RND-S01",
    "AIX-RND-S02",
    "AIX-RND-S03",
    "AIX-RND-S04",
    "AIX-RND-S05"
  ],
  "AIX-RND-S01": [],
  "AIX-RND-S02": [],
  "AIX-RND-S03": [],
  "AIX-RND-S04": [],
  "AIX-RND-S05": [],
  "AIX-RND-L02": [
    "AIX-RND-S06",
    "AIX-RND-S07",
    "AIX-RND-S08",
    "AIX-RND-S09",
    "AIX-RND-S10"
  ],
  "AIX-RND-S06": [],
  "AIX-RND-S07": [],
  "AIX-RND-S08": [],
  "AIX-RND-S09": [],
  "AIX-RND-S10": [],
  "AIX-RND-L03": [
    "AIX-RND-S11",
    "AIX-RND-S12",
    "AIX-RND-S13",
    "AIX-RND-S14",
    "AIX-RND-S15"
  ],
  "AIX-RND-S11": [],
  "AIX-RND-S12": [],
  "AIX-RND-S13": [],
  "AIX-RND-S14": [],
  "AIX-RND-S15": [],
  "AIX-RND-L04": [
    "AIX-RND-S16",
    "AIX-RND-S17",
    "AIX-RND-S18",
    "AIX-RND-S19",
    "AIX-RND-S20"
  ],
  "AIX-RND-S16": [],
  "AIX-RND-S17": [],
  "AIX-RND-S18": [],
  "AIX-RND-S19": [],
  "AIX-RND-S20": [],
  "AIX-EDU-H01": [
    "AIX-EDU-L01",
    "AIX-EDU-L02",
    "AIX-EDU-L03",
    "AIX-EDU-L04"
  ],
  "AIX-EDU-L01": [
    "AIX-EDU-S01",
    "AIX-EDU-S02",
    "AIX-EDU-S03",
    "AIX-EDU-S04",
    "AIX-EDU-S05"
  ],
  "AIX-EDU-S01": [],
  "AIX-EDU-S02": [],
  "AIX-EDU-S03": [],
  "AIX-EDU-S04": [],
  "AIX-EDU-S05": [],
  "AIX-EDU-L02": [
    "AIX-EDU-S06",
    "AIX-EDU-S07",
    "AIX-EDU-S08",
    "AIX-EDU-S09",
    "AIX-EDU-S10"
  ],
  "AIX-EDU-S06": [],
  "AIX-EDU-S07": [],
  "AIX-EDU-S08": [],
  "AIX-EDU-S09": [],
  "AIX-EDU-S10": [],
  "AIX-EDU-L03": [
    "AIX-EDU-S11",
    "AIX-EDU-S12",
    "AIX-EDU-S13",
    "AIX-EDU-S14",
    "AIX-EDU-S15"
  ],
  "AIX-EDU-S11": [],
  "AIX-EDU-S12": [],
  "AIX-EDU-S13": [],
  "AIX-EDU-S14": [],
  "AIX-EDU-S15": [],
  "AIX-EDU-L04": [
    "AIX-EDU-S16",
    "AIX-EDU-S17",
    "AIX-EDU-S18",
    "AIX-EDU-S19",
    "AIX-EDU-S20"
  ],
  "AIX-EDU-S16": [],
  "AIX-EDU-S17": [],
  "AIX-EDU-S18": [],
  "AIX-EDU-S19": [],
  "AIX-EDU-S20": [],
  "AIX-CRE-H01": [
    "AIX-CRE-L01",
    "AIX-CRE-L02",
    "AIX-CRE-L03",
    "AIX-CRE-L04"
  ],
  "AIX-CRE-L01": [
    "AIX-CRE-S01",
    "AIX-CRE-S02",
    "AIX-CRE-S03",
    "AIX-CRE-S04",
    "AIX-CRE-S05"
  ],
  "AIX-CRE-S01": [],
  "AIX-CRE-S02": [],
  "AIX-CRE-S03": [],
  "AIX-CRE-S04": [],
  "AIX-CRE-S05": [],
  "AIX-CRE-L02": [
    "AIX-CRE-S06",
    "AIX-CRE-S07",
    "AIX-CRE-S08",
    "AIX-CRE-S09",
    "AIX-CRE-S10"
  ],
  "AIX-CRE-S06": [],
  "AIX-CRE-S07": [],
  "AIX-CRE-S08": [],
  "AIX-CRE-S09": [],
  "AIX-CRE-S10": [],
  "AIX-CRE-L03": [
    "AIX-CRE-S11",
    "AIX-CRE-S12",
    "AIX-CRE-S13",
    "AIX-CRE-S14",
    "AIX-CRE-S15"
  ],
  "AIX-CRE-S11": [],
  "AIX-CRE-S12": [],
  "AIX-CRE-S13": [],
  "AIX-CRE-S14": [],
  "AIX-CRE-S15": [],
  "AIX-CRE-L04": [
    "AIX-CRE-S16",
    "AIX-CRE-S17",
    "AIX-CRE-S18",
    "AIX-CRE-S19",
    "AIX-CRE-S20"
  ],
  "AIX-CRE-S16": [],
  "AIX-CRE-S17": [],
  "AIX-CRE-S18": [],
  "AIX-CRE-S19": [],
  "AIX-CRE-S20": [],
  "AIX-COM-H01": [
    "AIX-COM-L01",
    "AIX-COM-L02",
    "AIX-COM-L03",
    "AIX-COM-L04"
  ],
  "AIX-COM-L01": [
    "AIX-COM-S01",
    "AIX-COM-S02",
    "AIX-COM-S03",
    "AIX-COM-S04",
    "AIX-COM-S05"
  ],
  "AIX-COM-S01": [],
  "AIX-COM-S02": [],
  "AIX-COM-S03": [],
  "AIX-COM-S04": [],
  "AIX-COM-S05": [],
  "AIX-COM-L02": [
    "AIX-COM-S06",
    "AIX-COM-S07",
    "AIX-COM-S08",
    "AIX-COM-S09",
    "AIX-COM-S10"
  ],
  "AIX-COM-S06": [],
  "AIX-COM-S07": [],
  "AIX-COM-S08": [],
  "AIX-COM-S09": [],
  "AIX-COM-S10": [],
  "AIX-COM-L03": [
    "AIX-COM-S11",
    "AIX-COM-S12",
    "AIX-COM-S13",
    "AIX-COM-S14",
    "AIX-COM-S15"
  ],
  "AIX-COM-S11": [],
  "AIX-COM-S12": [],
  "AIX-COM-S13": [],
  "AIX-COM-S14": [],
  "AIX-COM-S15": [],
  "AIX-COM-L04": [
    "AIX-COM-S16",
    "AIX-COM-S17",
    "AIX-COM-S18",
    "AIX-COM-S19",
    "AIX-COM-S20"
  ],
  "AIX-COM-S16": [],
  "AIX-COM-S17": [],
  "AIX-COM-S18": [],
  "AIX-COM-S19": [],
  "AIX-COM-S20": [],
  "AIX-QA-H01": [
    "AIX-QA-L01",
    "AIX-QA-L02",
    "AIX-QA-L03",
    "AIX-QA-L04"
  ],
  "AIX-QA-L01": [
    "AIX-QA-S01",
    "AIX-QA-S02",
    "AIX-QA-S03",
    "AIX-QA-S04",
    "AIX-QA-S05"
  ],
  "AIX-QA-S01": [],
  "AIX-QA-S02": [],
  "AIX-QA-S03": [],
  "AIX-QA-S04": [],
  "AIX-QA-S05": [],
  "AIX-QA-L02": [
    "AIX-QA-S06",
    "AIX-QA-S07",
    "AIX-QA-S08",
    "AIX-QA-S09",
    "AIX-QA-S10"
  ],
  "AIX-QA-S06": [],
  "AIX-QA-S07": [],
  "AIX-QA-S08": [],
  "AIX-QA-S09": [],
  "AIX-QA-S10": [],
  "AIX-QA-L03": [
    "AIX-QA-S11",
    "AIX-QA-S12",
    "AIX-QA-S13",
    "AIX-QA-S14",
    "AIX-QA-S15"
  ],
  "AIX-QA-S11": [],
  "AIX-QA-S12": [],
  "AIX-QA-S13": [],
  "AIX-QA-S14": [],
  "AIX-QA-S15": [],
  "AIX-QA-L04": [
    "AIX-QA-S16",
    "AIX-QA-S17",
    "AIX-QA-S18",
    "AIX-QA-S19",
    "AIX-QA-S20"
  ],
  "AIX-QA-S16": [],
  "AIX-QA-S17": [],
  "AIX-QA-S18": [],
  "AIX-QA-S19": [],
  "AIX-QA-S20": [],
  "AIX-PPL-H01": [
    "AIX-PPL-L01",
    "AIX-PPL-L02",
    "AIX-PPL-L03",
    "AIX-PPL-L04"
  ],
  "AIX-PPL-L01": [
    "AIX-PPL-S01",
    "AIX-PPL-S02",
    "AIX-PPL-S03",
    "AIX-PPL-S04",
    "AIX-PPL-S05"
  ],
  "AIX-PPL-S01": [],
  "AIX-PPL-S02": [],
  "AIX-PPL-S03": [],
  "AIX-PPL-S04": [],
  "AIX-PPL-S05": [],
  "AIX-PPL-L02": [
    "AIX-PPL-S06",
    "AIX-PPL-S07",
    "AIX-PPL-S08",
    "AIX-PPL-S09",
    "AIX-PPL-S10"
  ],
  "AIX-PPL-S06": [],
  "AIX-PPL-S07": [],
  "AIX-PPL-S08": [],
  "AIX-PPL-S09": [],
  "AIX-PPL-S10": [],
  "AIX-PPL-L03": [
    "AIX-PPL-S11",
    "AIX-PPL-S12",
    "AIX-PPL-S13",
    "AIX-PPL-S14",
    "AIX-PPL-S15"
  ],
  "AIX-PPL-S11": [],
  "AIX-PPL-S12": [],
  "AIX-PPL-S13": [],
  "AIX-PPL-S14": [],
  "AIX-PPL-S15": [],
  "AIX-PPL-L04": [
    "AIX-PPL-S16",
    "AIX-PPL-S17",
    "AIX-PPL-S18",
    "AIX-PPL-S19",
    "AIX-PPL-S20"
  ],
  "AIX-PPL-S16": [],
  "AIX-PPL-S17": [],
  "AIX-PPL-S18": [],
  "AIX-PPL-S19": [],
  "AIX-PPL-S20": [],
  "AIX-SEO-H01": [
    "AIX-SEO-L01",
    "AIX-SEO-L02",
    "AIX-SEO-L03",
    "AIX-SEO-L04"
  ],
  "AIX-SEO-L01": [
    "AIX-SEO-S01",
    "AIX-SEO-S02",
    "AIX-SEO-S03",
    "AIX-SEO-S04",
    "AIX-SEO-S05"
  ],
  "AIX-SEO-S01": [],
  "AIX-SEO-S02": [],
  "AIX-SEO-S03": [],
  "AIX-SEO-S04": [],
  "AIX-SEO-S05": [],
  "AIX-SEO-L02": [
    "AIX-SEO-S06",
    "AIX-SEO-S07",
    "AIX-SEO-S08",
    "AIX-SEO-S09",
    "AIX-SEO-S10"
  ],
  "AIX-SEO-S06": [],
  "AIX-SEO-S07": [],
  "AIX-SEO-S08": [],
  "AIX-SEO-S09": [],
  "AIX-SEO-S10": [],
  "AIX-SEO-L03": [
    "AIX-SEO-S11",
    "AIX-SEO-S12",
    "AIX-SEO-S13",
    "AIX-SEO-S14",
    "AIX-SEO-S15"
  ],
  "AIX-SEO-S11": [],
  "AIX-SEO-S12": [],
  "AIX-SEO-S13": [],
  "AIX-SEO-S14": [],
  "AIX-SEO-S15": [],
  "AIX-SEO-L04": [
    "AIX-SEO-S16",
    "AIX-SEO-S17",
    "AIX-SEO-S18",
    "AIX-SEO-S19",
    "AIX-SEO-S20"
  ],
  "AIX-SEO-S16": [],
  "AIX-SEO-S17": [],
  "AIX-SEO-S18": [],
  "AIX-SEO-S19": [],
  "AIX-SEO-S20": [],
  "AIX-WCP-H01": [
    "AIX-WCP-L01",
    "AIX-WCP-L02",
    "AIX-WCP-L03",
    "AIX-WCP-L04"
  ],
  "AIX-WCP-L01": [
    "AIX-WCP-S01",
    "AIX-WCP-S02",
    "AIX-WCP-S03",
    "AIX-WCP-S04",
    "AIX-WCP-S05"
  ],
  "AIX-WCP-S01": [],
  "AIX-WCP-S02": [],
  "AIX-WCP-S03": [],
  "AIX-WCP-S04": [],
  "AIX-WCP-S05": [],
  "AIX-WCP-L02": [
    "AIX-WCP-S06",
    "AIX-WCP-S07",
    "AIX-WCP-S08",
    "AIX-WCP-S09",
    "AIX-WCP-S10"
  ],
  "AIX-WCP-S06": [],
  "AIX-WCP-S07": [],
  "AIX-WCP-S08": [],
  "AIX-WCP-S09": [],
  "AIX-WCP-S10": [],
  "AIX-WCP-L03": [
    "AIX-WCP-S11",
    "AIX-WCP-S12",
    "AIX-WCP-S13",
    "AIX-WCP-S14",
    "AIX-WCP-S15"
  ],
  "AIX-WCP-S11": [],
  "AIX-WCP-S12": [],
  "AIX-WCP-S13": [],
  "AIX-WCP-S14": [],
  "AIX-WCP-S15": [],
  "AIX-WCP-L04": [
    "AIX-WCP-S16",
    "AIX-WCP-S17",
    "AIX-WCP-S18",
    "AIX-WCP-S19",
    "AIX-WCP-S20"
  ],
  "AIX-WCP-S16": [],
  "AIX-WCP-S17": [],
  "AIX-WCP-S18": [],
  "AIX-WCP-S19": [],
  "AIX-WCP-S20": [],
  "AIX-WDS-H01": [
    "AIX-WDS-L01",
    "AIX-WDS-L02",
    "AIX-WDS-L03",
    "AIX-WDS-L04"
  ],
  "AIX-WDS-L01": [
    "AIX-WDS-S01",
    "AIX-WDS-S02",
    "AIX-WDS-S03",
    "AIX-WDS-S04",
    "AIX-WDS-S05"
  ],
  "AIX-WDS-S01": [],
  "AIX-WDS-S02": [],
  "AIX-WDS-S03": [],
  "AIX-WDS-S04": [],
  "AIX-WDS-S05": [],
  "AIX-WDS-L02": [
    "AIX-WDS-S06",
    "AIX-WDS-S07",
    "AIX-WDS-S08",
    "AIX-WDS-S09",
    "AIX-WDS-S10"
  ],
  "AIX-WDS-S06": [],
  "AIX-WDS-S07": [],
  "AIX-WDS-S08": [],
  "AIX-WDS-S09": [],
  "AIX-WDS-S10": [],
  "AIX-WDS-L03": [
    "AIX-WDS-S11",
    "AIX-WDS-S12",
    "AIX-WDS-S13",
    "AIX-WDS-S14",
    "AIX-WDS-S15"
  ],
  "AIX-WDS-S11": [],
  "AIX-WDS-S12": [],
  "AIX-WDS-S13": [],
  "AIX-WDS-S14": [],
  "AIX-WDS-S15": [],
  "AIX-WDS-L04": [
    "AIX-WDS-S16",
    "AIX-WDS-S17",
    "AIX-WDS-S18",
    "AIX-WDS-S19",
    "AIX-WDS-S20"
  ],
  "AIX-WDS-S16": [],
  "AIX-WDS-S17": [],
  "AIX-WDS-S18": [],
  "AIX-WDS-S19": [],
  "AIX-WDS-S20": [],
  "AIX-WQA-H01": [
    "AIX-WQA-L01",
    "AIX-WQA-L02",
    "AIX-WQA-L03",
    "AIX-WQA-L04"
  ],
  "AIX-WQA-L01": [
    "AIX-WQA-S01",
    "AIX-WQA-S02",
    "AIX-WQA-S03",
    "AIX-WQA-S04",
    "AIX-WQA-S05"
  ],
  "AIX-WQA-S01": [],
  "AIX-WQA-S02": [],
  "AIX-WQA-S03": [],
  "AIX-WQA-S04": [],
  "AIX-WQA-S05": [],
  "AIX-WQA-L02": [
    "AIX-WQA-S06",
    "AIX-WQA-S07",
    "AIX-WQA-S08",
    "AIX-WQA-S09",
    "AIX-WQA-S10"
  ],
  "AIX-WQA-S06": [],
  "AIX-WQA-S07": [],
  "AIX-WQA-S08": [],
  "AIX-WQA-S09": [],
  "AIX-WQA-S10": [],
  "AIX-WQA-L03": [
    "AIX-WQA-S11",
    "AIX-WQA-S12",
    "AIX-WQA-S13",
    "AIX-WQA-S14",
    "AIX-WQA-S15"
  ],
  "AIX-WQA-S11": [],
  "AIX-WQA-S12": [],
  "AIX-WQA-S13": [],
  "AIX-WQA-S14": [],
  "AIX-WQA-S15": [],
  "AIX-WQA-L04": [
    "AIX-WQA-S16",
    "AIX-WQA-S17",
    "AIX-WQA-S18",
    "AIX-WQA-S19",
    "AIX-WQA-S20"
  ],
  "AIX-WQA-S16": [],
  "AIX-WQA-S17": [],
  "AIX-WQA-S18": [],
  "AIX-WQA-S19": [],
  "AIX-WQA-S20": [],
  "AIX-BRS-H01": [
    "AIX-BRS-L01",
    "AIX-BRS-L02",
    "AIX-BRS-L03",
    "AIX-BRS-L04"
  ],
  "AIX-BRS-L01": [
    "AIX-BRS-S01",
    "AIX-BRS-S02",
    "AIX-BRS-S03",
    "AIX-BRS-S04",
    "AIX-BRS-S05"
  ],
  "AIX-BRS-S01": [],
  "AIX-BRS-S02": [],
  "AIX-BRS-S03": [],
  "AIX-BRS-S04": [],
  "AIX-BRS-S05": [],
  "AIX-BRS-L02": [
    "AIX-BRS-S06",
    "AIX-BRS-S07",
    "AIX-BRS-S08",
    "AIX-BRS-S09",
    "AIX-BRS-S10"
  ],
  "AIX-BRS-S06": [],
  "AIX-BRS-S07": [],
  "AIX-BRS-S08": [],
  "AIX-BRS-S09": [],
  "AIX-BRS-S10": [],
  "AIX-BRS-L03": [
    "AIX-BRS-S11",
    "AIX-BRS-S12",
    "AIX-BRS-S13",
    "AIX-BRS-S14",
    "AIX-BRS-S15"
  ],
  "AIX-BRS-S11": [],
  "AIX-BRS-S12": [],
  "AIX-BRS-S13": [],
  "AIX-BRS-S14": [],
  "AIX-BRS-S15": [],
  "AIX-BRS-L04": [
    "AIX-BRS-S16",
    "AIX-BRS-S17",
    "AIX-BRS-S18",
    "AIX-BRS-S19",
    "AIX-BRS-S20"
  ],
  "AIX-BRS-S16": [],
  "AIX-BRS-S17": [],
  "AIX-BRS-S18": [],
  "AIX-BRS-S19": [],
  "AIX-BRS-S20": [],
  "AIX-BOP-H01": [
    "AIX-BOP-L01",
    "AIX-BOP-L02",
    "AIX-BOP-L03",
    "AIX-BOP-L04"
  ],
  "AIX-BOP-L01": [
    "AIX-BOP-S01",
    "AIX-BOP-S02",
    "AIX-BOP-S03",
    "AIX-BOP-S04",
    "AIX-BOP-S05"
  ],
  "AIX-BOP-S01": [],
  "AIX-BOP-S02": [],
  "AIX-BOP-S03": [],
  "AIX-BOP-S04": [],
  "AIX-BOP-S05": [],
  "AIX-BOP-L02": [
    "AIX-BOP-S06",
    "AIX-BOP-S07",
    "AIX-BOP-S08",
    "AIX-BOP-S09",
    "AIX-BOP-S10"
  ],
  "AIX-BOP-S06": [],
  "AIX-BOP-S07": [],
  "AIX-BOP-S08": [],
  "AIX-BOP-S09": [],
  "AIX-BOP-S10": [],
  "AIX-BOP-L03": [
    "AIX-BOP-S11",
    "AIX-BOP-S12",
    "AIX-BOP-S13",
    "AIX-BOP-S14",
    "AIX-BOP-S15"
  ],
  "AIX-BOP-S11": [],
  "AIX-BOP-S12": [],
  "AIX-BOP-S13": [],
  "AIX-BOP-S14": [],
  "AIX-BOP-S15": [],
  "AIX-BOP-L04": [
    "AIX-BOP-S16",
    "AIX-BOP-S17",
    "AIX-BOP-S18",
    "AIX-BOP-S19",
    "AIX-BOP-S20"
  ],
  "AIX-BOP-S16": [],
  "AIX-BOP-S17": [],
  "AIX-BOP-S18": [],
  "AIX-BOP-S19": [],
  "AIX-BOP-S20": []
};
