-- Nine approved Christmas challenges, bringing the pack to 40.
insert into public.findit_challenges (challenge_id, name, description, active, pack_id) values
('X032','Find a Christmas wreath','Photograph a wreath on a door, on a table or in a display.',true,'CHRISTMAS'),
('X033','Find a Christmas cracker','Photograph a cracker or one of the paper hats or jokes that came out of it.',true,'CHRISTMAS'),
('X034','Find a Christmas robin','Photograph a robin on a card, on a decoration or outside if one happens to visit.',true,'CHRISTMAS'),
('X035','Find a Christmas paper chain','Photograph a paper chain or make a short one from scrap paper.',true,'CHRISTMAS'),
('X036','Find an outdoor Christmas tree','Photograph a decorated tree outdoors. A view from a window counts.',true,'CHRISTMAS'),
('X037','Find a Christmas story','Photograph the cover of a Christmas book or an illustration from a festive story.',true,'CHRISTMAS'),
('X038','Find a sprig of holly','Photograph real or pretend holly. No need to pick it.',true,'CHRISTMAS'),
('X039','Find a gingerbread house','Photograph one you spot, or build a pretend one from folded cardboard.',true,'CHRISTMAS'),
('X040','Find a Christmas jumper','Photograph a festive jumper laid out so we can see the design. Nobody has to wear it.',true,'CHRISTMAS')
on conflict (challenge_id) do update
set name=excluded.name, description=excluded.description, active=excluded.active, pack_id=excluded.pack_id;
