-- Website enquiries: property address (from the postcode lookup or typed in).
alter table private.enquiries add column if not exists address text;

create or replace function public.enquiry_log(
  p_name text, p_email text, p_phone text, p_postcode text, p_type text,
  p_reference text, p_message text, p_page text, p_ip_hash text, p_max_per_hour int default 5,
  p_address text default null)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare v_id uuid;
begin
  if p_ip_hash is not null and (
    select count(*) from private.enquiries
    where ip_hash = p_ip_hash and created_at > now() - interval '1 hour') >= p_max_per_hour then
    return null;  -- rate limited
  end if;
  insert into private.enquiries (name, email, phone, postcode, address, type, reference, message, page, ip_hash)
  values (p_name, p_email, nullif(p_phone, ''), nullif(p_postcode, ''), nullif(p_address, ''), p_type, nullif(p_reference, ''), p_message, nullif(p_page, ''), p_ip_hash)
  returning id into v_id;
  return v_id;
end $$;

revoke execute on function public.enquiry_log(text, text, text, text, text, text, text, text, text, int, text) from public, anon, authenticated;
grant execute on function public.enquiry_log(text, text, text, text, text, text, text, text, text, int, text) to service_role;
