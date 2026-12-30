import source from '../../prompts/致谢.txt?raw'

const lines=source.trim().split(/\r?\n/)
export const greeting=lines.pop().split('（')[0]
const index=lines.indexOf('以下是一位开发者的话')
export const roster=lines.slice(0,index)
export const notes=lines.slice(index)
export const cards=notes.flatMap(line=>{
  const pages=['']
  for(const sentence of line.split(/(?<=[。？！])(?![”」])/u)){
    if(pages.at(-1).length+sentence.length>105 && pages.at(-1))pages.push('')
    pages[pages.length-1]+=sentence
  }
  return pages
})
