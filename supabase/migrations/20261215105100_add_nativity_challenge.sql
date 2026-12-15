-- Add the approved nativity scene challenge.
insert into public.findit_challenges (challenge_id, name, description, active, pack_id) values
('X031','Find a nativity scene','Photograph a nativity display or make a simple scene using figures, toys or paper cut-outs.',true,'CHRISTMAS')
on conflict (challenge_id) do update
set name=excluded.name, description=excluded.description, active=excluded.active, pack_id=excluded.pack_id;
