-- Testing: enquiries go to Justin, with a reference copy to Charter.
-- To go live:  update private.app_config set value = 'mail@charterpropertyrepairs.co.uk' where key = 'ENQUIRY_TO';
insert into private.app_config (key, value) values
  ('ENQUIRY_TO',       'justin@broadlanddigital.co.uk'),
  ('ENQUIRY_COPY',     'mail@charterpropertyrepairs.co.uk'),
  ('ENQUIRY_REPLY_TO', 'mail@charterpropertyrepairs.co.uk')
on conflict (key) do update set value = excluded.value;
