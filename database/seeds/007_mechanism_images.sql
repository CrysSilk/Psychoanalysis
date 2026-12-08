PRAGMA foreign_keys = ON;

-- 心理机制配图：复用 ruya.co 免费梦境插画（CC BY 4.0，详见页面底部署名）
-- 按 name 关联，重复执行幂等；图片路径与梦境配图共用 public/images/dreams/

-- ===== 梦的改装机制 =====
UPDATE dream_mechanisms SET image = '/images/dreams/mandala.png'    WHERE name = '凝缩';
UPDATE dream_mechanisms SET image = '/images/dreams/cultures.png'   WHERE name = '移置';
UPDATE dream_mechanisms SET image = '/images/dreams/intimacy.png'   WHERE name = '象征化';
UPDATE dream_mechanisms SET image = '/images/dreams/lucid.png'      WHERE name = '润饰';

-- ===== 防御机制 =====
UPDATE dream_mechanisms SET image = '/images/dreams/paralysis.png'  WHERE name = '压抑';
UPDATE dream_mechanisms SET image = '/images/dreams/anxiety.png'    WHERE name = '否认';
UPDATE dream_mechanisms SET image = '/images/dreams/deceased.png'   WHERE name = '投射';
UPDATE dream_mechanisms SET image = '/images/dreams/intimacy.png'   WHERE name = '反向形成';
UPDATE dream_mechanisms SET image = '/images/dreams/keys.png'       WHERE name = '合理化';
UPDATE dream_mechanisms SET image = '/images/dreams/future.png'     WHERE name = '升华';
UPDATE dream_mechanisms SET image = '/images/dreams/remember.png'   WHERE name = '退行';
UPDATE dream_mechanisms SET image = '/images/dreams/mandala.png'    WHERE name = '抵消';
UPDATE dream_mechanisms SET image = '/images/dreams/paralysis.png'  WHERE name = '隔离';
UPDATE dream_mechanisms SET image = '/images/dreams/anxiety.png'    WHERE name = '转向自身';

-- ===== 梦与解析相关概念 =====
UPDATE dream_mechanisms SET image = '/images/dreams/future.png'     WHERE name = '愿望满足';
UPDATE dream_mechanisms SET image = '/images/dreams/mandala.png'    WHERE name = '梦的补偿';
UPDATE dream_mechanisms SET image = '/images/dreams/lucid.png'      WHERE name = '原型意象';
UPDATE dream_mechanisms SET image = '/images/dreams/cultures.png'   WHERE name = 'α功能';
UPDATE dream_mechanisms SET image = '/images/dreams/keys.png'       WHERE name = '转换';
UPDATE dream_mechanisms SET image = '/images/dreams/intimacy.png'   WHERE name = '投射性认同';
