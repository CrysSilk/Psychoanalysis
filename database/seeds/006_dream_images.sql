PRAGMA foreign_keys = ON;

-- 梦境配图：使用 ruya.co 免费梦境插画（CC BY 4.0，详见页面底部署名）
-- 按 title UPSERT，重复执行不会覆盖不出错
UPDATE dream_symbols SET image = '/images/dreams/falling.png'   WHERE title = '坠落';
UPDATE dream_symbols SET image = '/images/dreams/lucid.png'     WHERE title = '飞翔';
UPDATE dream_symbols SET image = '/images/dreams/intimacy.png'  WHERE title = '俄狄浦斯情结';
UPDATE dream_symbols SET image = '/images/dreams/anxiety.png'   WHERE title = '被追赶';
UPDATE dream_symbols SET image = '/images/dreams/teeth.png'     WHERE title = '牙齿脱落';
UPDATE dream_symbols SET image = '/images/dreams/keys.png'      WHERE title = '考试迟到';
UPDATE dream_symbols SET image = '/images/dreams/remember.png'  WHERE title = '溺水';
UPDATE dream_symbols SET image = '/images/dreams/intimacy.png'  WHERE title = '赤身裸体';
UPDATE dream_symbols SET image = '/images/dreams/paralysis.png' WHERE title = '无法动弹';
UPDATE dream_symbols SET image = '/images/dreams/future.png'    WHERE title = '回到过去的家';
UPDATE dream_symbols SET image = '/images/dreams/mandala.png'   WHERE title = '迷路';
UPDATE dream_symbols SET image = '/images/dreams/snake.png'     WHERE title = '被蛇缠绕';
UPDATE dream_symbols SET image = '/images/dreams/cultures.png'  WHERE title = '多出的密室';
UPDATE dream_symbols SET image = '/images/dreams/deceased.png'  WHERE title = '与逝去的亲人重逢';
UPDATE dream_symbols SET image = '/images/dreams/falling.png'   WHERE title = '电梯坠落';
UPDATE dream_symbols SET image = '/images/dreams/remember.png'  WHERE title = '坐过站';
UPDATE dream_symbols SET image = '/images/dreams/anxiety.png'   WHERE title = '找不到厕所';
UPDATE dream_symbols SET image = '/images/dreams/recurring.png' WHERE title = '同一幕反复重演';
UPDATE dream_symbols SET image = '/images/dreams/recurring.png' WHERE title = '情节无缝衔接';
UPDATE dream_symbols SET image = '/images/dreams/cultures.png'  WHERE title = '洪水上涨';
