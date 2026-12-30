-- Expand At Work to forty challenges; preserve all existing entries.
insert into public.findit_challenges (challenge_id, name, description, active, pack_id) values
('W026','Find something that folds away','Photograph a safe workplace object with permission, without moving equipment. Avoid people, identifying details, private documents and screens.',true,'AT_WORK'),
('W027','Find something that measures something','Photograph a safe workplace object with permission, without moving equipment. Avoid people, identifying details, private documents and screens.',true,'AT_WORK'),
('W028','Find something with a warning symbol','Photograph a generic safety symbol without showing private details. Avoid people, identifying details, private documents and screens.',true,'AT_WORK'),
('W029','Find something with more than three buttons','Do not touch or operate controls. Avoid people, identifying details, private documents and screens.',true,'AT_WORK'),
('W030','Find something that can be used without electricity','Photograph a safe workplace object with permission, without moving equipment. Avoid people, identifying details, private documents and screens.',true,'AT_WORK'),
('W031','Find something with wheels','Photograph stationary equipment from a safe position. Avoid people, identifying details, private documents and screens.',true,'AT_WORK'),
('W032','Find something that protects an object from damage','Photograph a safe workplace object with permission, without moving equipment. Avoid people, identifying details, private documents and screens.',true,'AT_WORK'),
('W033','Find something made from recycled materials','Use an identifiable recycled object without showing private labels. Avoid people, identifying details, private documents and screens.',true,'AT_WORK'),
('W034','Find something that has a matching pair','Photograph a safe workplace object with permission, without moving equipment. Avoid people, identifying details, private documents and screens.',true,'AT_WORK'),
('W035','Find something that has a handle but isn''t a door','Photograph a safe workplace object with permission, without moving equipment. Avoid people, identifying details, private documents and screens.',true,'AT_WORK'),
('W036','Find something that is transparent','Photograph a safe workplace object with permission, without moving equipment. Avoid people, identifying details, private documents and screens.',true,'AT_WORK'),
('W037','Find something with an unusual reflection','Check that your reflection and other people''s faces are not visible. Avoid people, identifying details, private documents and screens.',true,'AT_WORK'),
('W038','Find something that has been repurposed','Photograph a safe workplace object with permission, without moving equipment. Avoid people, identifying details, private documents and screens.',true,'AT_WORK'),
('W039','Find something that is shaped like a triangle','Photograph a safe workplace object with permission, without moving equipment. Avoid people, identifying details, private documents and screens.',true,'AT_WORK'),
('W040','Find something that sums up a good day at work','Photograph a safe workplace object with permission, without moving equipment. Avoid people, identifying details, private documents and screens.',true,'AT_WORK')
on conflict (challenge_id) do nothing;
