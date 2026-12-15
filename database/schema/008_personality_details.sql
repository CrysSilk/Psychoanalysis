-- 为精神分析方向（本我/自我/超我）补充人格属性卡字段
-- 与现有 psychic_directions 表结构兼容；使用 ALTER TABLE ADD COLUMN（幂等性由 schema_migrations 保证只执行一次）
ALTER TABLE psychic_directions ADD COLUMN slogan TEXT;
ALTER TABLE psychic_directions ADD COLUMN role TEXT;
ALTER TABLE psychic_directions ADD COLUMN symbol TEXT;   -- 'circle' | 'square' | 'triangle'
ALTER TABLE psychic_directions ADD COLUMN traits TEXT;   -- JSON 数组 [["意识位置","..."],...]
