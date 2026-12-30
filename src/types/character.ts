export type CharactersInfo = {
  count: number;
  pages: number;
  next: string | null;
  prev: string | null;
};

export type ApiLocation = {
  name: string;
  url: string;
};

export type Character = {
  id: number;
  name: string;
  status: 'Alive' | 'Dead' | 'unknown';
  species: string;
  type: string;
  gender: 'Female' | 'Male' | 'Genderless' | 'unknown';
  origin: ApiLocation;
  location: ApiLocation;
  image: string;
  url: string;
};

export type Characters = {
  info: CharactersInfo;
  results: Character[];
};
