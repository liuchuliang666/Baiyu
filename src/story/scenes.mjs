import {script} from './script.js'

// 每个切点从该句开始，直到下一个切点；读档、后退也由当前行确定画面。
const cuts = {
  intro: {0:'black',3:'1927',4:'cg1',8:'bg1'},
  group1: {0:'bg3'},
  group2: {0:'bg1',[script.group2.length-1]:'bg3'},
  before01: {0:'1920'},
  after08: {0:'1917'},
  after03: {0:'1918'},
  after06: {0:'1925',7:'bg2'},
  back3: {0:'bg1',3:'1921',6:'bg1'},
  finale: {0:'bg3',1:'bg1',17:'1920',20:'bg1'},
  finalChoice: {0:'cg2'},
  recall: {0:'black',3:'1921'},
  bad: {0:'quiet',5:'1926'},
  normal: {0:'bg1',4:'quiet',5:'1922'},
  good: {0:'bg1',9:'good',20:'1924',[script.good.length-1]:'happy'},
  quiet: {0:'1927',1:'bg1',7:'quiet',8:'1923'},
}
export function backdropFor({node,line}){
  const track=cuts[node]
  if(!track)return node.startsWith('after')?'bg2':'bg1'
  return track[Object.keys(track).findLast(start=>Number(start)<=line)]
}
