export type PetSpecies = "dog" | "cat" | "bird" | "rabbit" | "other";
export type PetGender = "male" | "female";

export interface Pet {
  id: number;
  name: string;
  species: PetSpecies;
  breed: string | null;
  birth_date: string | null;
  gender: PetGender;
  weight_kg: number | null;
  photo_url: string | null;
  notes: string | null;
  is_deleted: boolean;
}

export interface PetRequest {
  name: string;
  species: PetSpecies;
  gender: PetGender;
  breed?: string;
  birth_date?: string;
  weight_kg?: number;
  photo_url?: string;
  notes?: string;
}

export type UpdatePetRequest = Partial<PetRequest>;
