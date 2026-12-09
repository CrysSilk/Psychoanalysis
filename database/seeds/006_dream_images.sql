PRAGMA foreign_keys = ON;

-- 梦境配图：ruya.co 免费梦境插画（CC BY 4.0）+ 3 张 AI 生成插画（详见页面底部署名）
-- 20 条梦境各用一张不同的图，无重复；按 title 关联，重复执行幂等

-- ===== 梦的改装机制组 =====
UPDATE dream_symbols SET image = '/images/dreams/falling.png'   WHERE title = '坠落';
UPDATE dream_symbols SET image = '/images/dreams/lucid.png'     WHERE title = '飞翔';
UPDATE dream_symbols SET image = '/images/dreams/intimacy.png'  WHERE title = '俄狄浦斯情结';
UPDATE dream_symbols SET image = '/images/dreams/anxiety.png'   WHERE title = '被追赶';

-- ===== 防御机制组 =====
UPDATE dream_symbols SET image = '/images/dreams/teeth.png'     WHERE title = '牙齿脱落';
UPDATE dream_symbols SET image = '/images/dreams/keys.png'      WHERE title = '考试迟到';
UPDATE dream_symbols SET image = '/images/dreams/stairs.png'    WHERE title = '溺水';
UPDATE dream_symbols SET image = '/images/dreams/sadiqa.png'    WHERE title = '赤身裸体';
UPDATE dream_symbols SET image = '/images/dreams/paralysis.png' WHERE title = '无法动弹';
UPDATE dream_symbols SET image = '/images/dreams/remember.png'  WHERE title = '回到过去的家';
UPDATE dream_symbols SET image = '/images/dreams/mandala.png'   WHERE title = '迷路';
UPDATE dream_symbols SET image = '/images/dreams/snake.png'     WHERE title = '被蛇缠绕';
UPDATE dream_symbols SET image = '/images/dreams/cultures.png'  WHERE title = '多出的密室';
UPDATE dream_symbols SET image = '/images/dreams/deceased.png'  WHERE title = '与逝去的亲人重逢';
UPDATE dream_symbols SET image = '/images/dreams/condense.png'  WHERE title = '电梯坠落';
UPDATE dream_symbols SET image = '/images/dreams/scholar.png'   WHERE title = '坐过站';
UPDATE dream_symbols SET image = '/images/dreams/mirror.png'    WHERE title = '找不到厕所';

-- ===== 梦与解析相关概念组 =====
UPDATE dream_symbols SET image = '/images/dreams/recurring.png' WHERE title = '同一幕反复重演';
UPDATE dream_symbols SET image = '/images/dreams/ladder.png'    WHERE title = '情节无缝衔接';
UPDATE dream_symbols SET image = '/images/dreams/future.png'    WHERE title = '洪水上涨';

-- 同步到 media_assets（队友 008 seed 以 INSERT OR IGNORE 写入，API 优先读此表）
-- 按 entity_id 关联 dream_symbols，确保 API 返回的是最新配图
UPDATE media_assets
SET file_url = (SELECT s.image FROM dream_symbols s WHERE s.id = media_assets.entity_id)
WHERE entity_type = 'dream_symbol' AND file_type = 'illustration'
  AND EXISTS (SELECT 1 FROM dream_symbols s WHERE s.id = media_assets.entity_id);
