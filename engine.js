export const TOYS = [
  {id:'ball',name:'Bouncy ball',icon:'ball',colour:'peach'},
  {id:'kite',name:'Rainbow kite',icon:'kite',colour:'blue'},
  {id:'bunny',name:'Cuddly bunny',icon:'bunny',colour:'pink'},
  {id:'car',name:'Toy car',icon:'car',colour:'green'},
  {id:'robot',name:'Little robot',icon:'robot',colour:'purple'},
  {id:'boat',name:'Sailboat',icon:'boat',colour:'yellow'}
];
export const money = cents => `$${(cents / 100).toFixed(2)}`;
export const price = cents => cents < 100 ? `${cents}c` : money(cents);
export function shuffle(items,random=Math.random){
  const a=[...items]; for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a;
}
export function makeRound(level='starter', random=Math.random){
  const prices=shuffle(level==='explorer'?[125,175,250,325,400,550,650,750]:[50,80,100,120,150,190,200,250],random).slice(0,6);
  const items=shuffle(TOYS,random).map((t,i)=>({...t,cents:prices[i]}));
  const max=level==='explorer'?1000:500;
  const types=shuffle(['exact','change','more','pair'],random).concat(shuffle(['exact','change','more','pair'],random));
  const questions=types.map((type,i)=>{
    const target=items[i%items.length];
    if(type==='exact')return {type,budget:target.cents,answer:[target.id],prompt:'Which toy costs exactly all your money?',hint:'Look for a price tag with the same value as your budget.',explanation:`${target.name} costs ${price(target.cents)}. That is exactly ${money(target.cents)}, so there is no money left.`};
    if(type==='change'){
      const budget=Math.min(max,Math.ceil((target.cents+50)/100)*100),answer=budget-target.cents;
      return {type,budget,target,answer,prompt:`You buy the ${target.name.toLowerCase()}. How much money is left?`,hint:`Start at ${price(target.cents)} and count up to ${money(budget)}. Or subtract the price from your budget.`,explanation:`${money(budget)} − ${money(target.cents)} = ${money(answer)}. You have ${price(answer)} left.`};
    }
    if(type==='more'){
      const gaps=(level==='explorer'?[25,50,75,125,150,200]:[10,20,30,50,70,100]).filter(n=>n<=target.cents);
      const answer=gaps[Math.floor(random()*gaps.length)],budget=target.cents-answer;
      return {type,budget,target,answer,prompt:`You want the ${target.name.toLowerCase()}. How much more money do you need?`,hint:`The toy costs ${price(target.cents)}. Find the difference between its price and your budget.`,explanation:`${money(target.cents)} − ${money(budget)} = ${money(answer)}. You need ${price(answer)} more.`};
    }
    const pairs=[];for(let a=0;a<items.length;a++)for(let b=a+1;b<items.length;b++)if(items[a].cents+items[b].cents<=max)pairs.push([items[a],items[b]]);
    const pair=pairs[Math.floor(random()*pairs.length)],budget=pair[0].cents+pair[1].cents;
    return {type,budget,answer:pair.map(t=>t.id),prompt:'Choose two different toys that use exactly all your money.',hint:'Add two price tags. If the total is too much, try a cheaper toy. More than one pair may work!',explanation:`${pair[0].name} (${price(pair[0].cents)}) + ${pair[1].name.toLowerCase()} (${price(pair[1].cents)}) = ${money(budget)}.`,items};
  });
  return {items,questions};
}
export function isCorrect(question,selection,items){
  if(question.type==='exact')return selection.length===1&&selection[0]===question.answer[0];
  if(question.type==='pair')return selection.length===2&&new Set(selection).size===2&&selection.every(id=>items.some(t=>t.id===id))&&selection.reduce((sum,id)=>sum+items.find(t=>t.id===id).cents,0)===question.budget;
  return Number.isInteger(selection)&&selection===question.answer;
}
export function parseAmount(value,unit){
  const text=value.trim();if(!/^\d+(\.\d{1,2})?$/.test(text))return null;
  const number=Number(text);if(unit==='cents'&&!Number.isInteger(number))return null;
  return unit==='cents'?number:Math.round(number*100);
}
