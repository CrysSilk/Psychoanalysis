PRAGMA foreign_keys = ON;

-- 心理机制配图：ruya.co 免费梦境插画（CC BY 4.0）+ 3 张 AI 生成插画（详见页面底部署名）
-- 20 条机制各用一张不同的图，无重复；按 name 关联，重复执行幂等

-- ===== 梦的改装机制 =====
UPDATE dream_mechanisms SET image = '/images/dreams/condense.png'  WHERE name = '凝缩';
UPDATE dream_mechanisms SET image = '/images/dreams/cultures.png'  WHERE name = '移置';
UPDATE dream_mechanisms SET image = '/images/dreams/snake.png'     WHERE name = '象征化';
UPDATE dream_mechanisms SET image = '/images/dreams/lucid.png'     WHERE name = '润饰';

-- ===== 防御机制 =====
UPDATE dream_mechanisms SET image = '/images/dreams/paralysis.png' WHERE name = '压抑';
UPDATE dream_mechanisms SET image = '/images/dreams/anxiety.png'   WHERE name = '否认';
UPDATE dream_mechanisms SET image = '/images/dreams/mirror.png'    WHERE name = '投射';
UPDATE dream_mechanisms SET image = '/images/dreams/intimacy.png'  WHERE name = '反向形成';
UPDATE dream_mechanisms SET image = '/images/dreams/keys.png'      WHERE name = '合理化';
UPDATE dream_mechanisms SET image = '/images/dreams/ladder.png'    WHERE name = '升华';
UPDATE dream_mechanisms SET image = '/images/dreams/remember.png'  WHERE name = '退行';
UPDATE dream_mechanisms SET image = '/images/dreams/mandala.png'   WHERE name = '抵消';
UPDATE dream_mechanisms SET image = '/images/dreams/deceased.png'  WHERE name = '隔离';
UPDATE dream_mechanisms SET image = '/images/dreams/teeth.png'     WHERE name = '转向自身';

-- ===== 梦与解析相关概念 =====
UPDATE dream_mechanisms SET image = '/images/dreams/future.png'    WHERE name = '愿望满足';
UPDATE dream_mechanisms SET image = '/images/dreams/stairs.png'    WHERE name = '梦的补偿';
UPDATE dream_mechanisms SET image = '/images/dreams/recurring.png' WHERE name = '原型意象';
UPDATE dream_mechanisms SET image = '/images/dreams/sadiqa.png'    WHERE name = 'α功能';
UPDATE dream_mechanisms SET image = '/images/dreams/scholar.png'   WHERE name = '转换';
UPDATE dream_mechanisms SET image = '/images/dreams/falling.png'   WHERE name = '投射性认同';

-- 同步到 media_assets（队友 008 seed 以 INSERT OR IGNORE 写入，API 优先读此表）
-- 按 entity_id 关联 dream_mechanisms，确保 API 返回的是最新配图
UPDATE media_assets
SET file_url = (SELECT dm.image FROM dream_mechanisms dm WHERE dm.id = media_assets.entity_id)
WHERE entity_type = 'dream_mechanism' AND file_type = 'illustration'
  AND EXISTS (SELECT 1 FROM dream_mechanisms dm WHERE dm.id = media_assets.entity_id);
