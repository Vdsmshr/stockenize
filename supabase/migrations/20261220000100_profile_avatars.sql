insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('profile-avatars', 'profile-avatars', false, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create policy profile_avatar_own_object on storage.objects
for all to authenticated
using (
  bucket_id = 'profile-avatars' and name = (select auth.uid())::text || '/avatar'
)
with check (
  bucket_id = 'profile-avatars' and name = (select auth.uid())::text || '/avatar'
);
