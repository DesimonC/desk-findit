-- Seven approved creative Christmas challenges.
insert into public.findit_challenges (challenge_id, name, description, active, pack_id) values
('X021','Find a Christmas tree without a tree','Arrange everyday objects into the shape of a Christmas tree and photograph it from above.',true,'CHRISTMAS'),
('X022','Find a snowman','Photograph a snowman, a snowman decoration or a picture of one.',true,'CHRISTMAS'),
('X023','Find a word hiding in Christmas','Spell NOEL with household objects instead of written letters and photograph it from above.',true,'CHRISTMAS'),
('X024','Find a sleigh for a toy','Turn a slipper, box or spoon into a sleigh for a small toy, then photograph it ready for take-off.',true,'CHRISTMAS'),
('X025','Find Christmas through a mouse’s eyes','Take a photo from floor level that makes ordinary Christmas objects look enormous.',true,'CHRISTMAS'),
('X027','Find two objects having Christmas dinner','Give two toys or everyday objects their own tiny table and snap them mid-feast.',true,'CHRISTMAS'),
('X029','Find a Christmas picture made of shadows','Use daylight or a lamp to cast a festive shape on a wall. Photograph just the shadow.',true,'CHRISTMAS')
on conflict (challenge_id) do update
set name=excluded.name, description=excluded.description, active=excluded.active, pack_id=excluded.pack_id;
