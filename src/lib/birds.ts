import { createClient } from "@/lib/supabase/server";
import type {
  Bird,
  BirdPhoto,
  BirdRow,
  HomeBirdRow,
  HomePhoto,
  HomePhotoRow,
  PhotoRow,
} from "@/types/birds";

function mapPhoto(photo: PhotoRow): BirdPhoto {
  const cardVariant = photo.photo_variants.find(
    (variant) => variant.variant_type === "card",
  );

  const largeVariant = photo.photo_variants.find(
    (variant) => variant.variant_type === "large",
  );

  return {
    id: photo.id,
    title: photo.title ?? undefined,
    src: cardVariant?.public_url ?? largeVariant?.public_url ?? "",
    largeSrc: largeVariant?.public_url ?? cardVariant?.public_url,
    largeWidth: largeVariant?.width ?? cardVariant?.width,
    largeHeight: largeVariant?.height ?? cardVariant?.height,
    alt: photo.alt,
    uploadedAt: photo.uploaded_at,
    camera: photo.camera,
    lens: photo.lens,
  };
}

function mapBird(bird: BirdRow): Bird {
  return {
    id: bird.id,
    slug: bird.slug,
    commonName: bird.common_name,
    scientificName: bird.scientific_name,
    family: bird.family,
    isNative: bird.is_native,
    geography: bird.geography,
    description: bird.description,
    habitat: bird.habitat,
    feeding: bird.feeding,
    behavior: bird.behavior,
    breeding: bird.breeding,
    size: bird.size,
    wingspan: bird.wingspan,
    photos: bird.photos.map(mapPhoto).sort((firstPhoto, secondPhoto) => {
      return (
        new Date(secondPhoto.uploadedAt).getTime() -
        new Date(firstPhoto.uploadedAt).getTime()
      );
    }),
  };
}

export async function getBirds(): Promise<Bird[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("birds")
    .select(
      `
        id,
        slug,
        common_name,
        scientific_name,
        family,
        is_native,
        geography,
        description,
        habitat,
        feeding,
        behavior,
        breeding,
        size,
        wingspan,
        photos (
          id,
          title,
          alt,
          camera,
          lens,
          uploaded_at,
          photo_variants (
            variant_type,
            public_url,
            width,
            height
          )
        )
      `,
    )
    .order("common_name", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return (data as BirdRow[]).map(mapBird);
}

export async function getBirdBySlug(slug: string): Promise<Bird | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("birds")
    .select(
      `
        id,
        slug,
        common_name,
        scientific_name,
        family,
        is_native,
        geography,
        description,
        habitat,
        feeding,
        behavior,
        breeding,
        size,
        wingspan,
        photos (
          id,
          title,
          alt,
          camera,
          lens,
          uploaded_at,
          photo_variants (
            variant_type,
            public_url,
            width,
            height
          )
        )
      `,
    )
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!data) {
    return null;
  }

  return mapBird(data as BirdRow);
}

export async function getBirdById(birdId: string): Promise<Bird | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("birds")
    .select(
      `
        id,
        slug,
        common_name,
        scientific_name,
        family,
        is_native,
        geography,
        description,
        habitat,
        feeding,
        behavior,
        breeding,
        size,
        wingspan,
        photos (
          id,
          title,
          alt,
          camera,
          lens,
          uploaded_at,
          photo_variants (
            variant_type,
            public_url,
            width,
            height
          )
        )
      `,
    )
    .eq("id", birdId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!data) {
    return null;
  }

  return mapBird(data as BirdRow);
}

function getRelatedBird(bird: HomePhotoRow["bird"]): HomeBirdRow | null {
  if (Array.isArray(bird)) {
    return bird[0] ?? null;
  }

  return bird;
}

function mapHomePhoto(photo: HomePhotoRow): HomePhoto {
  const bird = getRelatedBird(photo.bird);

  const cardVariant = photo.photo_variants.find(
    (variant) => variant.variant_type === "card",
  );

  const largeVariant = photo.photo_variants.find(
    (variant) => variant.variant_type === "large",
  );

  return {
    id: photo.id,
    birdId: photo.bird_id,
    title: photo.title ?? undefined,
    src: cardVariant?.public_url ?? largeVariant?.public_url ?? "",
    largeSrc: largeVariant?.public_url ?? cardVariant?.public_url,
    largeWidth: largeVariant?.width ?? cardVariant?.width,
    largeHeight: largeVariant?.height ?? cardVariant?.height,
    alt: photo.alt,
    uploadedAt: photo.uploaded_at,
    camera: photo.camera,
    lens: photo.lens,
    birdSlug: bird?.slug ?? "",
    birdCommonName: bird?.common_name ?? "",
    birdScientificName: bird?.scientific_name ?? "",
  };
}

export async function getHomePhotos(): Promise<HomePhoto[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("photos")
    .select(
      `
        id,
        bird_id,
        title,
        alt,
        camera,
        lens,
        uploaded_at,
        bird:birds (
          slug,
          common_name,
          scientific_name
        ),
        photo_variants (
          variant_type,
          public_url,
          width,
          height
        )
      `,
    )
    .order("uploaded_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data as HomePhotoRow[]).map(mapHomePhoto);
}
