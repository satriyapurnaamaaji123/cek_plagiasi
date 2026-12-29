create table documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  filename text not null,
  content text not null,
  similarity int not null default 0,
  created_at timestamptz not null default now()
);
create table fingerprints (
  document_id uuid not null references documents on delete cascade,
  hash bigint not null
);
create index on fingerprints (hash);
create index on fingerprints (document_id);

alter table documents enable row level security;
alter table fingerprints enable row level security;  -- tanpa policy: hanya server
create policy "lihat dokumen sendiri" on documents for select using (auth.uid() = user_id);
create policy "hapus dokumen sendiri" on documents for delete using (auth.uid() = user_id);
