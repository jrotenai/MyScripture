// Public settings for sign-in on the public site.
// The publishable key is meant to be public: it only allows what the database's row-level
// security rules allow (each signed-in person can read and change only their own rows).
// Leave both empty to turn accounts off; the app then uses profiles on this device only.
export const SUPABASE = {
  url: "https://ehniwxpjfrybenulcyzw.supabase.co",
  key: "sb_publishable_8-hpTvDrjlW4TERHcUlWJg_nKts7luN",
};
