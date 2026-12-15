-- Ten more Christmas photo challenges. The host still chooses the game length.
insert into public.findit_challenges (challenge_id, name, description, active, pack_id) values
('X011','Find Christmas in a reflection','Photograph something festive reflected in a mirror or a shiny surface.',true,'CHRISTMAS'),
('X012','Find a Christmas stocking','Photograph a stocking hanging up or ready to be filled.',true,'CHRISTMAS'),
('X013','Find a festive treat','Photograph a mince pie, gingerbread biscuit, candy cane or another Christmas treat.',true,'CHRISTMAS'),
('X014','Find a Christmas countdown','Photograph an Advent calendar or another way of counting down to Christmas.',true,'CHRISTMAS'),
('X015','Find a festive pair','Photograph two matching Christmas items, such as socks, mugs or napkins.',true,'CHRISTMAS'),
('X016','Find a Christmas greeting','Photograph a festive message on a card, sign or ornament. Keep names and addresses out of the shot.',true,'CHRISTMAS'),
('X017','Find something from a Christmas song','Photograph an object that could be a clue to a Christmas song, such as a bell for Jingle Bells.',true,'CHRISTMAS'),
('X018','Find Christmas in the kitchen','Photograph a festive mug, plate, tea towel or apron.',true,'CHRISTMAS'),
('X019','Find the biggest bauble','Photograph the biggest bauble you can spot, with an everyday object beside it for scale.',true,'CHRISTMAS'),
('X020','Find something Santa left behind','Set up and photograph a clue that Santa’s been, like a half-eaten biscuit or an empty milk glass.',true,'CHRISTMAS')
on conflict (challenge_id) do update
set name=excluded.name, description=excluded.description, active=excluded.active, pack_id=excluded.pack_id;
