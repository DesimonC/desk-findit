-- Three approved replacements complete the 30-challenge Christmas pack.
insert into public.findit_challenges (challenge_id, name, description, active, pack_id) values
('X026','Find a festive face on a plate','Use whatever snack you already have to make a Christmas face, then take a photo before you eat it.',true,'CHRISTMAS'),
('X028','Find Christmas where it doesn’t belong','Put a decoration somewhere unexpected, like a bauble in an egg cup, and photograph it there.',true,'CHRISTMAS'),
('X030','Find a Christmas pattern','Alternate two everyday objects, such as red pegs and green leaves, to make a festive border. Photograph it from above.',true,'CHRISTMAS')
on conflict (challenge_id) do update
set name=excluded.name, description=excluded.description, active=excluded.active, pack_id=excluded.pack_id;
