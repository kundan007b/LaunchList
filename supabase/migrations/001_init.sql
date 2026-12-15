-- LaunchList Supabase Schema - Free tier is plenty

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Profiles table: stores master product profile per user
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  product_name text not null,
  url text not null,
  tagline text,
  description text,
  long_description text,
  logo text,
  twitter text,
  launch_date date,
  categories text,
  pricing text,
  is_paid boolean default false,
  stripe_customer_id text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Submissions table: tracks progress per directory
create table submissions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade not null,
  directory_id text not null,
  status text not null check (status in ('todo','submitted','approved','rejected')),
  notes text,
  submitted_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now(),
  unique(user_id, directory_id)
);

-- Enable RLS
alter table profiles enable row level security;
alter table submissions enable row level security;

-- Policies: users can only see own data
create policy "Users can view own profile" on profiles for select using (auth.uid() = id);
create policy "Users can upsert own profile" on profiles for insert with check (auth.uid() = id);
create policy "Users can update own profile" on profiles for update using (auth.uid() = id);

create policy "Users can view own submissions" on submissions for select using (auth.uid() = user_id);
create policy "Users can upsert own submissions" on submissions for insert with check (auth.uid() = user_id);
create policy "Users can update own submissions" on submissions for update using (auth.uid() = user_id);
create policy "Users can delete own submissions" on submissions for delete using (auth.uid() = user_id);

-- Function to auto-update updated_at
create or replace function update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger update_profiles_updated_at before update on profiles for each row execute procedure update_updated_at_column();
create trigger update_submissions_updated_at before update on submissions for each row execute procedure update_updated_at_column();

-- Indexes
create index idx_submissions_user_id on submissions(user_id);
create index idx_submissions_directory_id on submissions(directory_id);
create index idx_profiles_is_paid on profiles(is_paid);
