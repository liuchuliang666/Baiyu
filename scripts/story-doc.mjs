// Run `node scripts/story-doc.mjs` after editing the dialogue or programme list.
import {writeFileSync} from 'node:fs'
import lineup from '../electron/programs.json' with {type:'json'}
import {script,choices,points} from '../src/story/script.js'
import {labels,thresholds,programs} from '../src/story/flow.mjs'

const doc=[
  '# 白羽 · 元旦晚会演出本',
  '> 高三十五班元旦晚会演出本。由 `node scripts/story-doc.mjs` 从游戏对白生成。含全部分支及结局。',
  '## 主持人流程',
  '我坐在后排靠门的位置，白羽是站在班门口的报幕员。通过一起主持游戏、拍班级合照和录制十秒视频，我逐渐发现她被困在了这场循环的晚会里，一走进教室时间就会定格。',
  '节目单分正反两面，每面四场，组内顺序由观众决定。先演完正面，再翻到背面。每场按「候场 → 现场演出 → 确认结束 → 收尾」进行。表演不代写；祝同学的游戏演示暂用报幕页。',
  '第 2、4、6 场后依次插入问答和小游戏。选一项，只读对应回应。小游戏可连玩，按「回到剧情」继续，三轮共用同一奖池。组内串词按节目列出，不代表演出顺序。',
  `**被看见值**：三次中场、一次心结、一次终选，每题 0～2 分，共 10 分。同题改选替换旧分。演出顺序、小游戏胜负和抽奖不计分。确认提前离场固定进入《有人来过》；否则终选计分后，0～${thresholds.normal-1} 分为《无人看见》（坏结局），${thresholds.normal}～${thresholds.good-1} 分为《仍在门口》（中等结局），${thresholds.good}～10 分为《被看见》（好结局）。`,
  '坏结局与中等结局可选择「下一场晚会 · 重新相遇」。清空本轮回答，直接回忆并重答五段对话，不再重演节目、不再进入小游戏、不重置奖池。好结局不显示重新相遇，显示「END · 被看见」。',
]
function scene(key,title=labels[key],level=2,inserts={}){
  if(title)doc.push('#'.repeat(level)+' '+title)
  script[key].forEach(([speaker,line],idx)=>{
    if(inserts['before:'+idx])doc.push(...inserts['before:'+idx])
    if(line==='LOOP · 下一场晚会' || line==='END · 被看见')doc.push(`**${line}**`)
    else doc.push(speaker?`**${speaker}**：${line}`:line)
    if(inserts['after:'+idx])doc.push(...inserts['after:'+idx])
  })
}
function question(key,prefix){
  scene(key)
  choices[key].forEach((text,i)=>{
    const letter='ABC'[i]
    const title=`${letter} · ${text}（+${points[key][i]}）`
    if(prefix)scene(prefix+letter,title,3)
    else doc.push(`- ${title}`)
  })
}
scene('intro')
for(const group of [1,2]){
  scene('group'+group)
  for(const p of lineup.filter(p=>p.group===group)){
    scene('before'+p.id,`${p.id} · ${programs[p.id]}`,3)
    doc.push('> 现场演出。主持人确认结束后继续。')
    scene('after'+p.id,null)
  }
  for(const k of group===1?[1,2]:[3]){
    doc.push(`---\n\n**触发时机：第 ${2*k} 场结束后。**`)
    question('interaction'+k,'react'+k)
    doc.push('> 进入小游戏 → 回到剧情。')
    scene('back'+k,'回场 · '+labels['back'+k],3)
  }
}
scene('finale')
question('heart','heart')
question('finalChoice')
doc.push(`> 判定：确认提前离场 →《有人来过》。否则终选计分后：0～${thresholds.normal-1}《无人看见》，${thresholds.normal}～${thresholds.good-1}《仍在门口》，${thresholds.good}～10《被看见》。`)
scene('bad','结局 · 无人看见（坏结局）',2,{
  'after:9':['【CG：CG_BAD_LOOP_WHITE_FEATHER｜恐怖：空教室、门框外白羽半张脸、失真笑、空观众席、屏幕反光中只有鼠标在动】'],
  'after:10':['按钮：下一场晚会 · 重新相遇'],
})
scene('normal','结局 · 仍在门口（中等结局）',2,{
  'after:8':['【CG：CG_NORMAL_DOORWAY_NEW_YEAR｜暖灯、白羽站在门框外微笑、手持节目单、合照最左边空位、门框阴影】'],
  'after:10':['按钮：下一场晚会 · 重新相遇'],
})
scene('good','结局 · 被看见（好结局）',2,{
  'after:23':['【CG：CG_GOOD_EMBRACE_NEW_YEAR｜白羽坐进门内，抓主角袖口、额头轻抵肩，暖光，全班模糊，节目单落在椅边，真挚笑容】'],
})
scene('recall','重新相遇 · 回忆（仅坏/中结局显示）',2)
scene('quiet','结局 · 有人来过',2,{
  'after:9':['【CG：CG_SPECIAL_UMBRELLA｜折叠伞（可选）】'],
})
writeFileSync(new URL('../prompts/galgame/story.md',import.meta.url),doc.join('\n\n')+'\n')
