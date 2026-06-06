import { NextResponse } from "next/server";
import { prisma } from "@/server/db/prisma";

export const GET = async () => {
  const samples = await prisma.sample.findMany();
  let count = 0;
  
  for (const sample of samples) {
    if (sample.images && Array.isArray(sample.images)) {
      const originalLength = sample.images.length;
      // Filter out unsplash, placeholder, or random string URLs that are clearly placeholders
      const cleanedImages = sample.images.filter((url: string) => {
        if (typeof url !== 'string') return false;
        return !url.includes('unsplash.com') && 
               !url.includes('placeholder.com') && 
               !url.includes('placehold.co') &&
               !url.includes('images.unsplash.com');
      });

      if (cleanedImages.length !== originalLength) {
        await prisma.sample.update({
          where: { id: sample.id },
          data: { images: cleanedImages }
        });
        count++;
      }
    }
  }

  return NextResponse.json({ success: true, updatedCount: count });
};
