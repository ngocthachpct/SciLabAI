import { currentUser } from "@clerk/nextjs/server";

/** Teacher access is granted explicitly through Clerk publicMetadata.role. */
export async function hasTeacherRole(): Promise<boolean> {
  const user = await currentUser();
  return user?.publicMetadata?.role === "teacher";
}
