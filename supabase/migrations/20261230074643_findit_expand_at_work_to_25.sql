-- Add the 15 approved At Work challenges. Preserve the original ten.
insert into public.findit_challenges (challenge_id, name, description, active, pack_id) values
('W011','Find something at work that is older than you','Choose an old workplace object without sharing personal information. Avoid people and private information.',true,'AT_WORK'),
('W012','Find something that needs replacing','Photograph it in place; do not use damaged equipment. Avoid people and private information.',true,'AT_WORK'),
('W013','Find something that hasn''t been used for a long time','Stay in permitted areas and do not open private storage. Avoid people and private information.',true,'AT_WORK'),
('W014','Find something that makes an annoying noise','Photograph the object without switching it on or interfering with it. Avoid people and private information.',true,'AT_WORK'),
('W015','Find something that is surprisingly heavy','Photograph the object in place; do not lift or move it. Avoid people and private information.',true,'AT_WORK'),
('W016','Find something that is used every day but rarely noticed','Photograph a safe workplace object you have permission to photograph. Avoid people and private information.',true,'AT_WORK'),
('W017','Find something with a funny or unusual shape','Photograph a safe workplace object you have permission to photograph. Avoid people and private information.',true,'AT_WORK'),
('W018','Find something that has three different uses','Photograph a safe workplace object you have permission to photograph. Avoid people and private information.',true,'AT_WORK'),
('W019','Find something that has been repaired','Photograph the repair without touching or interfering with equipment. Avoid people and private information.',true,'AT_WORK'),
('W020','Find something that starts with the letter P','Photograph a safe workplace object you have permission to photograph. Avoid people and private information.',true,'AT_WORK'),
('W021','Find something that looks out of place','Leave workplace items where they are. Avoid people and private information.',true,'AT_WORK'),
('W022','Find five identical objects together','Find five matching items already together or arrange safe items with permission. Avoid people and private information.',true,'AT_WORK'),
('W023','Find something that makes your working day better','Photograph a safe workplace object you have permission to photograph. Avoid people and private information.',true,'AT_WORK'),
('W024','Find something that looks like it belongs in a museum','Photograph a safe workplace object you have permission to photograph. Avoid people and private information.',true,'AT_WORK'),
('W025','Find something that you wouldn''t normally find at home','Photograph a safe workplace object you have permission to photograph. Avoid people and private information.',true,'AT_WORK')
on conflict (challenge_id) do nothing;
