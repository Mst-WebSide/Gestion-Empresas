-- =========================================================================
-- Storage: bucket para archivos de facturas (PDF / imágenes)
-- =========================================================================

insert into storage.buckets (id, name, public)
values ('facturas', 'facturas', false)
on conflict (id) do nothing;

-- Los archivos se guardan con el path: {company_id}/{archivo}
-- Solo miembros de esa empresa pueden leer/escribir sus propios archivos.

create policy "facturas_storage_select"
on storage.objects for select
using (
  bucket_id = 'facturas'
  and is_company_member((storage.foldername(name))[1]::uuid)
);

create policy "facturas_storage_insert"
on storage.objects for insert
with check (
  bucket_id = 'facturas'
  and is_company_member((storage.foldername(name))[1]::uuid)
);

create policy "facturas_storage_update"
on storage.objects for update
using (
  bucket_id = 'facturas'
  and is_company_member((storage.foldername(name))[1]::uuid)
);

create policy "facturas_storage_delete"
on storage.objects for delete
using (
  bucket_id = 'facturas'
  and is_company_member((storage.foldername(name))[1]::uuid)
);
