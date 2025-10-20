export interface User {
  id: number;
  name: string;
  email: string;
  created: string;
  updated: string | null;
}

export interface UserCreate {
  name: string;
  email: string;
  password: string;
}

export interface UserUpdate {
  name: string;
  email: string;
}
