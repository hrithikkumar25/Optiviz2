import { getOrCreateUser } from "@/lib/auth-helper";

export const checkUser = async () => {
  try {
    return await getOrCreateUser();
  } catch (error) {
    console.error("checkUser error:", error);
    return null;
  }
};
