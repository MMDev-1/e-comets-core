export type LaravelProfile = {
  id: string;
  email: string | null;
  full_name: string | null;
  avatar_url: string | null;
  phone: string | null;
};

export type LaravelUser = {
  id: string;
  name: string;
  email: string;
  email_verified_at: string | null;
  profile: LaravelProfile | null;
  roles: string[];
};

export type LaravelAuthPayload = {
  user: LaravelUser;
  token: string;
  token_type: string;
};
