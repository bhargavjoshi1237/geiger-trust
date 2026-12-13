// Migration config for @geiger/orm: Geiger Trust's tables and ledger live in the "trust" schema of the suite Supabase project.
const config = {
  schema: "trust",
  url: process.env.STRING_URI,
};

export default config;
