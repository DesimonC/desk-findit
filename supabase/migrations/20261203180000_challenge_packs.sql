alter table public.findit_challenges
  add column if not exists pack_id text not null default 'CLASSIC';

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'findit_challenges_pack_id_check'
  ) then
    alter table public.findit_challenges
      add constraint findit_challenges_pack_id_check
      check (pack_id in ('CLASSIC', 'HALLOWEEN', 'CHRISTMAS', 'AT_WORK'));
  end if;
end
$$;

create index if not exists findit_challenges_pack_active_idx
  on public.findit_challenges (pack_id, active);

insert into public.findit_challenges (challenge_id, name, description, active, pack_id) values
('H001','Find something orange and black','Find a safe object or decoration that is orange and black.',true,'HALLOWEEN'),
('H002','Find a friendly spooky face','Find a friendly face on a Halloween decoration or create one with objects.',true,'HALLOWEEN'),
('H003','Find a spooky shadow','Find a shadow that looks spooky. Do not use open flames.',true,'HALLOWEEN'),
('H004','Find a pumpkin decoration','Find a pumpkin or a pumpkin decoration.',true,'HALLOWEEN'),
('H005','Find a tiny Halloween decoration','Find the smallest Halloween decoration you can spot.',true,'HALLOWEEN'),
('H006','Find a monster made from objects','Arrange safe household objects to make a friendly monster.',true,'HALLOWEEN'),
('H007','Find a pretend spider web','Find or make a pretend spider web using safe materials.',true,'HALLOWEEN'),
('H008','Find a Halloween treat','Find a wrapped Halloween treat or a picture of one.',true,'HALLOWEEN'),
('H009','Find a ghostly figure','Find a friendly ghost decoration or make one from safe materials.',true,'HALLOWEEN'),
('H010','Find an eerie silhouette','Find or create a spooky silhouette using a lamp or daylight only.',true,'HALLOWEEN'),
('X001','Find a festive star','Find a star-shaped Christmas decoration or object.',true,'CHRISTMAS'),
('X002','Find something red and green','Find two festive colours together in one safe scene.',true,'CHRISTMAS'),
('X003','Find a cosy Christmas corner','Find a cosy festive corner or arrange a small scene.',true,'CHRISTMAS'),
('X004','Find an unusual gift wrap','Find an unusual way a gift or box has been wrapped.',true,'CHRISTMAS'),
('X005','Find a decoration that lights up','Find a festive light decoration. Keep it switched off if it is damaged.',true,'CHRISTMAS'),
('X006','Find a handmade decoration','Find a Christmas decoration made by hand.',true,'CHRISTMAS'),
('X007','Find something that looks like snow','Find a safe object or decoration that looks like snow.',true,'CHRISTMAS'),
('X008','Find a festive character hiding','Find a festive character partly hidden in a safe scene.',true,'CHRISTMAS'),
('X009','Find a tiny Christmas decoration','Find the smallest festive decoration you can spot.',true,'CHRISTMAS'),
('X010','Find a winter scene indoors','Find or arrange an indoor scene that looks wintry.',true,'CHRISTMAS'),
('W001','Find a tool you use at work','Find a work tool or item you use often. Do not include private information.',true,'AT_WORK'),
('W002','Find something that keeps work organised','Find a safe object that helps organise a task or workspace.',true,'AT_WORK'),
('W003','Find your workplace colours','Find an object showing colours used at your workplace.',true,'AT_WORK'),
('W004','Find a workplace safety item','Find a safety item or sign without showing confidential details.',true,'AT_WORK'),
('W005','Find a useful workplace label','Find a label or sign that is okay to share; hide names and private details.',true,'AT_WORK'),
('W006','Find something that makes a task easier','Find an object that helps make a work task easier.',true,'AT_WORK'),
('W007','Find a small detail at work','Find a small, easy-to-miss detail in a permitted area.',true,'AT_WORK'),
('W008','Find a piece of workplace equipment','Find a piece of equipment you have permission to photograph.',true,'AT_WORK'),
('W009','Find a tidy workspace','Find or arrange a tidy work surface with no private screens or documents.',true,'AT_WORK'),
('W010','Find something that belongs with a colleague','Find two shared work objects that belong together; do not photograph people.',true,'AT_WORK')
on conflict (challenge_id) do update
set name=excluded.name, description=excluded.description, active=excluded.active, pack_id=excluded.pack_id;
