import { cache } from "react";
import { currentUser } from "@clerk/nextjs/server";
import { db } from "./prisma";

// Returns the signed-in user's row and creates it on the first visit.
// cache() makes the header and the page share one call in the same request.
export const checkUser = cache(async () => {
  const user = await currentUser();
  if (!user) return null;

  const where = { clerkUserId: user.id };
  const existing = await db.user.findUnique({ where });
  if (existing) return existing;

  try {
    return await db.user.create({
      data: {
        clerkUserId: user.id,
        name: [user.firstName, user.lastName].filter(Boolean).join(" "),
        imageUrl: user.imageUrl,
        email: user.emailAddresses[0].emailAddress,
      },
    });
  } catch (error) {
    // another request may have created the same user a moment earlier
    const created = await db.user.findUnique({ where });
    if (!created) console.error("Error creating user:", error.message);
    return created;
  }
});
