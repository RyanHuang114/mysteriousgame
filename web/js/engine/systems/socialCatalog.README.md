# Social catalog（易增补）

内容都在 [`socialCatalog.js`](./socialCatalog.js)。逻辑在 [`socialSystem.js`](./socialSystem.js)。

## 加同学名字

```js
import { addName } from './socialCatalog.js';
addName({ name: '新名字', gender: '小南梁', tags: ['戏精'] });
// gender / tags 可省略 → 生成时随机
```

## 加搞怪性别标签

往 `GENDER_POOL` 里推一条：

```js
GENDER_POOL.push({ id: 'xxx', label: '新标签', weight: 3 });
```

现成池已含：男/女、小南梁、未定义生物、阿帕奇武装直升机、沃尔玛购物袋、科比、柔情猫娘，以及 trans/les/gay/binary/nonbinary/asexual/prokaryote、trinary…decanary、s/m。

## 加性格 tag

```js
TAG_POOL.push('新标签');
```

## 加主动互动

```js
import { addSeekAction } from './socialCatalog.js';
addSeekAction({
  id: 'coffee',
  label: '去喝一杯',
  minStage: 2,       // 关系阶梯下标，见 RELATION_STAGES
  favor: 3,
  energy: 1,
  texts: ['……'],
  advance: false,
});
```

## 加八卦

```js
import { addGossip } from './socialCatalog.js';
addGossip({
  kind: 'rumor',
  text: '{name}（{gender}）又上论坛热搜了，标签是 {tag}。',
  mood: 1,
  social: 1,
  favorSplash: 1,
});
```

占位符：`{name}` `{gender}` `{tag}`。

## 调频率

改 `SOCIAL_TUNING`：`playerSeeksPerDay`、`gossipChance`、`npcSeekChance` 等。
