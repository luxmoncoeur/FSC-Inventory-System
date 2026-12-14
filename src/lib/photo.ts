/** Public URL of a photo in the Supabase "photos" bucket. */
export const photoUrl = (name: string) =>
  `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/photos/${name}`;
