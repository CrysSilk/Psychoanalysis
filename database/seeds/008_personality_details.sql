-- 填充人格属性卡字段（slogan / role / symbol / traits）
-- traits 以 JSON 数组存储四项 [label, value] 对，与前端 PersonalitySection 渲染结构一致
UPDATE psychic_directions
SET slogan = '我想要，现在就要',
    role = '人格的原始动力',
    symbol = 'circle',
    traits = '[["意识位置","完全在潜意识之中"],["形成时间","与生俱来"],["核心内容","原始欲望与本能冲动"],["运作方式","追求即时满足，不顾现实"]]'
WHERE code = 'id';

UPDATE psychic_directions
SET slogan = '让我想想，怎样可行',
    role = '人格的调解者',
    symbol = 'square',
    traits = '[["意识位置","横跨意识、前意识、潜意识"],["形成时间","约 2–3 岁从本我分化"],["核心内容","协调欲望、道德与现实"],["运作方式","理性思考、延迟满足、防御机制"]]'
WHERE code = 'ego';

UPDATE psychic_directions
SET slogan = '我应该这样，不该那样',
    role = '人格的法官',
    symbol = 'triangle',
    traits = '[["意识位置","部分可进入意识"],["形成时间","约 4–6 岁内化规范"],["核心内容","良心与自我理想"],["运作方式","道德评价、自我惩罚"]]'
WHERE code = 'superego';
