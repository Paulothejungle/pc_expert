
const PROFILE_KEY = "pc_expert_profile";

export function getProfile() {
  let savedProfile = {};

  try {
    savedProfile = JSON.parse(
      localStorage.getItem(PROFILE_KEY) || "{}"
    );
  } catch {
    savedProfile = {};
  }

  return {
    name:
      savedProfile.name ||
      localStorage.getItem("user_name") ||
      "Pengguna PC Expert",

    email:
      savedProfile.email ||
      localStorage.getItem("user_email") ||
      "",

    phone: savedProfile.phone || "",
    institution: savedProfile.institution || "",
  };
}

export function updateProfile(profile) {
  const current = getProfile();

  const updated = {
    ...current,
    name: profile.name.trim(),
    phone: profile.phone.trim(),
    institution: profile.institution.trim(),
  };

  localStorage.setItem(PROFILE_KEY, JSON.stringify(updated));
  localStorage.setItem("user_name", updated.name);

  return updated;
}
